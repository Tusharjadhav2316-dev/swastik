import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get("date");
    const todayStr = dateParam || new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

    const tasksSnapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("daily_tasks")
      .where("dueDate", "==", todayStr)
      .get();

    const tasks = tasksSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ tasks });
  } catch (error: any) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get("id");

    if (!taskId) {
      return NextResponse.json({ error: "Task ID is required" }, { status: 400 });
    }

    const { status } = await req.json();

    if (!status || !["pending", "in_progress", "done", "skipped"].includes(status)) {
      return NextResponse.json({ error: "Valid status is required" }, { status: 400 });
    }

    const taskRef = adminDb.collection("users").doc(uid).collection("daily_tasks").doc(taskId);
    const taskDoc = await taskRef.get();

    if (!taskDoc.exists) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const taskData = taskDoc.data();
    const oldStatus = taskData?.status;

    const updates: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === "done") {
      updates.completedAt = new Date();
    } else {
      updates.completedAt = null;
    }

    await taskRef.update(updates);

    // Streak update logic
    if (status === "done" && oldStatus !== "done") {
      const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      const yesterday = new Date(Date.now() - 86400000);
      const yesterdayStr = yesterday.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

      const streakRef = adminDb.collection("users").doc(uid).collection("streak").doc("status");
      const streakDoc = await streakRef.get();

      if (!streakDoc.exists) {
        // Initialize streak
        const initialStreak = {
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: todayStr,
          totalDays: 1,
          freezeUsed: false,
          freezeResets: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
        };
        await streakRef.set(initialStreak);
      } else {
        const streakData = streakDoc.data();
        const lastActiveDate = streakData?.lastActiveDate;
        const currentStreak = streakData?.currentStreak || 0;
        const longestStreak = streakData?.longestStreak || 0;
        const totalDays = streakData?.totalDays || 0;

        if (lastActiveDate !== todayStr) {
          let newStreak = 1;
          if (lastActiveDate === yesterdayStr) {
            newStreak = currentStreak + 1;
          }

          const newLongest = Math.max(longestStreak, newStreak);
          await streakRef.update({
            currentStreak: newStreak,
            longestStreak: newLongest,
            lastActiveDate: todayStr,
            totalDays: totalDays + 1,
          });
        }
      }

      // If task is associated with a goal, let's update goal progress!
      const goalId = taskData?.goalId;
      if (goalId) {
        const goalRef = adminDb.collection("users").doc(uid).collection("goals").doc(goalId);
        const goalDoc = await goalRef.get();

        if (goalDoc.exists) {
          // Increment progress by, say, 10% or dynamically based on milestones.
          // For simplicity, let's increment progress by 10% (up to 100) or check milestones.
          const goalData = goalDoc.data();
          const currentProgress = goalData?.progress || 0;
          const newProgress = Math.min(100, currentProgress + 10);
          await goalRef.update({
            progress: newProgress,
            status: newProgress === 100 ? "completed" : goalData?.status || "active",
            updatedAt: new Date(),
          });
        }
      }
    }

    return NextResponse.json({ success: true, status });
  } catch (error: any) {
    console.error("PATCH /api/tasks error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
