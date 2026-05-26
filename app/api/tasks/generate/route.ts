import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "dummy_key_for_build" });

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

    // 1. Check if daily tasks already exist for today
    const existingTasksSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("daily_tasks")
      .where("dueDate", "==", todayStr)
      .get();

    if (existingTasksSnapshot.size > 0) {
      const existingTasks = existingTasksSnapshot.docs.map((doc: any) => ({
        id: doc.id,
        ...doc.data(),
      }));
      return NextResponse.json({ tasks: existingTasks, generated: false });
    }

    // 2. Read active goals
    const goalsSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("goals")
      .where("status", "==", "active")
      .get();

    const activeGoals = goalsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      title: doc.data().title,
      description: doc.data().description,
      category: doc.data().category,
    }));

    // 3. Read weak topic from memory
    const memorySnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("memory")
      .get();
    
    let weakTopic = "None";
    memorySnapshot.docs.forEach((doc: any) => {
      const data = doc.data();
      if (data.key === "weak_topic" || data.key === "weakTopic" || doc.id === "weak_topic" || doc.id === "weakTopic") {
        weakTopic = data.value || "None";
      }
    });

    // 4. Read study sessions for last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
    const sessionsSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("study_sessions")
      .where("createdAt", ">=", sevenDaysAgo)
      .get();

    const recentSessions = sessionsSnapshot.docs.map((doc: any) => ({
      type: doc.data().type,
      topic: doc.data().topic,
      durationMin: doc.data().durationMin,
    }));

    // 5. Generate tasks via Groq
    const prompt = `Generate exactly 3 specific, highly actionable daily study or practice tasks for today.
Goals: ${JSON.stringify(activeGoals)}
Weak Topic/Concept: ${weakTopic}
Recent Study Sessions (last 7 days): ${JSON.stringify(recentSessions)}

Return a JSON object containing a 'tasks' array. Each task object in the array must look like:
{
  "title": "Title of the task",
  "description": "Brief instruction on how to complete it",
  "type": "dsa | study | project | review | debug | read",
  "difficulty": "easy | medium | hard",
  "estimatedMin": number (e.g. 30, 45, 60),
  "goalId": "string (the matching goal ID from the active goals list, or null if it doesn't match one)"
}

You must return valid JSON only. Do not wrap in markdown backticks or include other text.`;

    let generatedTasks = [];

    try {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are an expert personal growth coach for programmers. Always output valid JSON strictly matching the schema requested."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const responseText = completion.choices[0].message.content || "{}";
      const resultObj = JSON.parse(responseText);
      generatedTasks = resultObj.tasks || [];
    } catch (e) {
      console.error("Groq generation failed, using fallback:", e);
      // Fallback
      generatedTasks = [
        {
          title: "Solve a Coding Problem",
          description: "Pick an active goal or weak area and solve one Medium difficulty problem.",
          type: "dsa",
          difficulty: "medium",
          estimatedMin: 45,
          goalId: activeGoals[0]?.id || null,
        },
        {
          title: "Review Recent Study Material",
          description: "Spend 15-20 minutes reviewing notes or documentation of topics covered this week.",
          type: "review",
          difficulty: "easy",
          estimatedMin: 20,
          goalId: null,
        },
        {
          title: "Code for 30 minutes on your Project",
          description: "Build a single small feature or fix an open issue on your current application.",
          type: "project",
          difficulty: "medium",
          estimatedMin: 30,
          goalId: activeGoals.find((g: any) => g.category === "project")?.id || null,
        }
      ];
    }

    // 6. Write tasks to Firestore daily_tasks
    const batch = adminDb.batch();
    const tasksWithIds: any[] = [];

    for (const t of generatedTasks) {
      const taskRef = adminDb.collection("users").doc(uid).collection("daily_tasks").doc();
      const taskDoc = {
        title: t.title,
        description: t.description,
        type: t.type || "study",
        difficulty: t.difficulty || "medium",
        estimatedMin: Number(t.estimatedMin) || 30,
        status: "pending",
        goalId: t.goalId || null,
        dueDate: todayStr,
        completedAt: null,
        createdAt: new Date(),
      };
      batch.set(taskRef, taskDoc);
      tasksWithIds.push({ id: taskRef.id, ...taskDoc });
    }

    await batch.commit();

    return NextResponse.json({ tasks: tasksWithIds, generated: true });
  } catch (error: any) {
    console.error("POST /api/tasks/generate error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
