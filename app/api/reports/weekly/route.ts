import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "dummy_key_for_build" });

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const { searchParams } = new URL(req.url);
    const force = searchParams.get("force") === "true";
    const today = new Date();
    const isSunday = today.getDay() === 0;

    if (!isSunday && !force) {
      return NextResponse.json({ message: "Weekly reports are only generated on Sundays.", skipped: true });
    }

    const todayStr = today.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

    // Check if report already generated today (unless forced)
    const userDoc = await adminDb.collection("users").doc(uid).get();
    const userData = userDoc.data() || {};
    if (userData.lastWeeklyReportDate === todayStr && !force) {
      return NextResponse.json({ message: "Weekly report already generated today.", skipped: true });
    }

    // Read last 7 days of tasks
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
    const tasksSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("daily_tasks")
      .where("createdAt", ">=", sevenDaysAgo)
      .get();

    const weeklyTasks = tasksSnapshot.docs.map((doc: any) => ({
      title: doc.data().title,
      status: doc.data().status,
      completedAt: doc.data().completedAt,
    }));

    // Read last 7 days of study sessions
    const sessionsSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("study_sessions")
      .where("createdAt", ">=", sevenDaysAgo)
      .get();

    const weeklySessions = sessionsSnapshot.docs.map((doc: any) => ({
      type: doc.data().type,
      topic: doc.data().topic,
      durationMin: doc.data().durationMin,
      problemsSolved: doc.data().problemsSolved || 0,
    }));

    // Get current streak
    const streakSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("streak")
      .doc("status")
      .get();
    
    const streakData = streakSnapshot.exists ? streakSnapshot.data() : { currentStreak: 0 };

    // Get goals
    const goalsSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("goals")
      .get();
    
    const goals = goalsSnapshot.docs.map((doc: any) => ({
      title: doc.data().title,
      progress: doc.data().progress,
    }));

    const totalTasks = weeklyTasks.length;
    const completedTasks = weeklyTasks.filter((t: any) => t.status === "done").length;
    const totalDuration = weeklySessions.reduce((acc: number, s: any) => acc + (s.durationMin || 0), 0);
    const dsaSolved = weeklySessions.reduce((acc: number, s: any) => acc + (s.problemsSolved || 0), 0);

    const prompt = `You are SWASTIK, the boss's personal growth coach. Generate a weekly Sunday performance report.
User Name: ${userData.displayName || "Boss"}
Streak: ${streakData?.currentStreak || 0} days
Tasks completed: ${completedTasks} out of ${totalTasks} this week
Total study time: ${totalDuration} minutes
Coding problems solved: ${dsaSolved}
Goals status: ${JSON.stringify(goals)}
Weekly study log: ${JSON.stringify(weeklySessions)}

Requirements:
1. Summarize accomplishments concisely (topics studied, tasks completed).
2. Rate their weekly performance from 1 to 10 (be honest but motivating!).
3. Propose a single primary focus area for next week.
4. Output a JSON object with two fields:
   - "reportHtml": a beautiful HTML/CSS snippet structured for our visual dashboard panel.
   - "speechText": a short, natural script (max 45 words) that SWASTIK will speak to summarize the report. Use "boss" and make it sound like a premium coach. Do not say underscores, JSON keys, or technical details in speechText.

Output valid JSON only. Do not wrap in markdown or backticks.`;

    let reportHtml = "";
    let speechText = "";

    try {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are SWASTIK, a personal growth coach for developers. Output valid JSON matching the schema requested."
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
      reportHtml = resultObj.reportHtml || "<p>Weekly report generated successfully.</p>";
      speechText = resultObj.speechText || "Weekly report ready boss.";
    } catch (e) {
      console.error("Weekly report generation via Groq failed:", e);
      reportHtml = `
        <div class="space-y-4">
          <h3 class="text-lg font-mono text-cyan-400">Weekly Performance Report</h3>
          <p class="text-sm">You completed ${completedTasks} tasks and studied for ${totalDuration} minutes this week. Keep pushing, boss!</p>
        </div>
      `;
      speechText = `Weekly report is ready boss. You completed ${completedTasks} tasks and studied for ${totalDuration} minutes. Good job.`;
    }

    // Save date to prevent repeating
    await adminDb.collection("users").doc(uid).update({
      lastWeeklyReportDate: todayStr,
    });

    return NextResponse.json({ reportHtml, speechText, generated: true });
  } catch (error: any) {
    console.error("GET /api/reports/weekly error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
