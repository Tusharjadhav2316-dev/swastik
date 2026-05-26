import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "dummy_key_for_build" });

// Utility to get today and yesterday date strings in IST
function getISTDateStrings() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const todayStr = formatter.format(now); // e.g. "2026-05-21"

  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = formatter.format(yesterday);

  return { todayStr, yesterdayStr };
}

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let uid: string;
    try {
      const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
      uid = decoded.uid;
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    // 1. Fetch user data and memory
    const userDoc = await adminDb.collection("users").doc(uid).get();
    const userData = userDoc.exists ? userDoc.data() || {} : {};

    let weakTopic = userData.weakTopic || userData.weak_topic || "";
    if (!weakTopic) {
      const memorySnapshot = await adminDb.collection("users").doc(uid).collection("memory").get();
      for (const doc of memorySnapshot.docs) {
        const data = doc.data();
        if (data.key === "weak_topic" || data.key === "weakTopic") {
          weakTopic = data.value;
          break;
        }
      }
    }
    if (!weakTopic) {
      weakTopic = "arrays"; // Fallback default
    }

    const userLevel = (userData.level || userData.experienceLevel || "beginner").toLowerCase();
    const targetDifficulty = ["intermediate", "advanced"].includes(userLevel) ? "hard" : "medium";

    // 2. Fetch completed attempts to exclude
    const attemptsSnapshot = await adminDb.collection("users").doc(uid).collection("attempts").get();
    const attemptedSlugs = attemptsSnapshot.docs.map((doc: any) => doc.id);

    // 3. Fetch all DSA problems
    const problemsSnapshot = await adminDb.collection("dsa_problems").get();
    const allProblems: any[] = [];
    problemsSnapshot.forEach((doc: any) => {
      allProblems.push({ id: doc.id, ...doc.data() });
    });

    if (allProblems.length === 0) {
      return NextResponse.json({ error: "No DSA problems found. Database not seeded?" }, { status: 404 });
    }

    // 4. Select Problems
    const selectedProblems: any[] = [];
    const selectedIds = new Set<string>();

    // A. Select Targeted Problem (Weak Topic)
    const targetedCandidates = allProblems.filter(
      (p) => p.topic === weakTopic && !attemptedSlugs.includes(p.id)
    );
    let targetedMatch = null;
    if (targetedCandidates.length > 0) {
      const diffMatch = targetedCandidates.filter((p) => p.difficulty === targetDifficulty);
      if (diffMatch.length > 0) {
        targetedMatch = diffMatch[Math.floor(Math.random() * diffMatch.length)];
      } else {
        targetedMatch = targetedCandidates[Math.floor(Math.random() * targetedCandidates.length)];
      }
    } else {
      // Fallback: Pick any from the topic if all are attempted
      const allTopicProblems = allProblems.filter((p) => p.topic === weakTopic);
      if (allTopicProblems.length > 0) {
        targetedMatch = allTopicProblems[Math.floor(Math.random() * allTopicProblems.length)];
      }
    }

    if (targetedMatch) {
      selectedProblems.push(targetedMatch);
      selectedIds.add(targetedMatch.id);
    }

    // B. Select Medium Problem (Any Topic, not attempted, not already selected)
    let mediumCandidates = allProblems.filter(
      (p) => p.difficulty === "medium" && !attemptedSlugs.includes(p.id) && !selectedIds.has(p.id)
    );
    if (mediumCandidates.length === 0) {
      mediumCandidates = allProblems.filter((p) => p.difficulty === "medium" && !selectedIds.has(p.id));
    }
    if (mediumCandidates.length > 0) {
      const mediumMatch = mediumCandidates[Math.floor(Math.random() * mediumCandidates.length)];
      selectedProblems.push(mediumMatch);
      selectedIds.add(mediumMatch.id);
    }

    // C. Select Easy Problem (Any Topic, not attempted, not already selected)
    let easyCandidates = allProblems.filter(
      (p) => p.difficulty === "easy" && !attemptedSlugs.includes(p.id) && !selectedIds.has(p.id)
    );
    if (easyCandidates.length === 0) {
      easyCandidates = allProblems.filter((p) => p.difficulty === "easy" && !selectedIds.has(p.id));
    }
    if (easyCandidates.length > 0) {
      const easyMatch = easyCandidates[Math.floor(Math.random() * easyCandidates.length)];
      selectedProblems.push(easyMatch);
      selectedIds.add(easyMatch.id);
    }

    // 5. Clean editorial and return
    const cleanedProblems = selectedProblems.map((p) => {
      const { editorial, ...rest } = p;
      return rest;
    });

    return NextResponse.json({
      problems: cleanedProblems,
      weakTopic,
      message: `I've fetched today's DSA practice problems for you. I targeted your weak area: ${weakTopic}.`,
    });
  } catch (error: any) {
    console.error("GET /api/dsa error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let uid: string;
    try {
      const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
      uid = decoded.uid;
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const { slug, solution, status, timeTaken, language } = await req.json();
    if (!slug || !solution || !status || !language) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Fetch the private editorial solutions from Firestore
    const problemDoc = await adminDb.collection("dsa_problems").doc(slug).get();
    if (!problemDoc.exists) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }
    const problemData = problemDoc.data() || {};
    const editorial = problemData.editorial || {};

    // 2. Save the attempt details
    const attemptRef = adminDb.collection("users").doc(uid).collection("attempts").doc(slug);
    const attemptData = {
      status,
      solution,
      language,
      timeTaken: Number(timeTaken) || 0,
      solvedAt: status === "solved" ? new Date() : null,
      createdAt: new Date(),
    };
    await attemptRef.set(attemptData, { merge: true });

    // 3. Update the coding streak (only if solved successfully)
    let streakUpdated = false;
    let currentStreakVal = 0;
    if (status === "solved") {
      const streakRef = adminDb.collection("users").doc(uid).collection("streak").doc("status");
      const streakDoc = await streakRef.get();
      const { todayStr, yesterdayStr } = getISTDateStrings();

      let streakData = {
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: todayStr,
        totalDays: 1,
      };

      if (streakDoc.exists) {
        const existing = streakDoc.data() || {};
        const lastActive = existing.lastActiveDate || "";
        let current = Number(existing.currentStreak) || 0;
        let longest = Number(existing.longestStreak) || 0;
        let total = Number(existing.totalDays) || 0;

        if (lastActive === todayStr) {
          // Already active today, streak doesn't change
          streakData = {
            currentStreak: current,
            longestStreak: longest,
            lastActiveDate: todayStr,
            totalDays: total,
          };
        } else if (lastActive === yesterdayStr) {
          // Increment streak
          current += 1;
          total += 1;
          if (current > longest) {
            longest = current;
          }
          streakData = {
            currentStreak: current,
            longestStreak: longest,
            lastActiveDate: todayStr,
            totalDays: total,
          };
          streakUpdated = true;
        } else {
          // Streak broken
          current = 1;
          total += 1;
          streakData = {
            currentStreak: current,
            longestStreak: longest,
            lastActiveDate: todayStr,
            totalDays: total,
          };
          streakUpdated = true;
        }
      } else {
        streakUpdated = true;
      }

      await streakRef.set(streakData, { merge: true });
      currentStreakVal = streakData.currentStreak;

      // Update primary user document streak field
      await adminDb.collection("users").doc(uid).set({
        streak: currentStreakVal,
      }, { merge: true });
    }

    // 4. Generate SWASTIK feedback using Groq LLM
    let swastikFeedback = "Good attempt! Let's examine the optimal solutions.";
    try {
      const systemPrompt = `You are SWASTIK, an expert AI coding mentor.
Analyze the user's solution for "${problemData.title}" (${problemData.topic}, ${problemData.difficulty}).
The user marked this attempt as "${status}".
Keep your analysis very concise (max 3-4 sentences), encouraging, and clear.
Highlight any code optimizations or logical differences relative to the standard approaches.
DO NOT use markdown code blocks, backticks for code, or JSON formatting in your output. Just output the plain speech feedback.`;

      const userMessage = `Problem: ${problemData.title}
Difficulty: ${problemData.difficulty}
Topic: ${problemData.topic}
User status: ${status}
Time taken: ${timeTaken} seconds
User Code (${language}):
\`\`\`${language}
${solution}
\`\`\`

Standard Explanation:
${editorial.explanation || "No explanation available."}`;

      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        swastikFeedback = content.trim();
      }
    } catch (groqErr) {
      console.error("Groq error generating feedback:", groqErr);
    }

    return NextResponse.json({
      success: true,
      feedback: swastikFeedback,
      solution: editorial,
      streakUpdated,
      currentStreak: currentStreakVal,
    });
  } catch (error: any) {
    console.error("POST /api/dsa error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
