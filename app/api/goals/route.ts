import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const goalsSnapshot = await adminDb.collection("users").doc(uid).collection("goals").get();
    const goals = goalsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ goals });
  } catch (error: any) {
    console.error("GET /api/goals error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const { title, description = "", category = "custom", targetDate, status = "active", milestones = [] } = await req.json();

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const newGoal = {
      title,
      description,
      category,
      progress: 0,
      targetDate: targetDate ? new Date(targetDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
      status,
      milestones,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const docRef = await adminDb.collection("users").doc(uid).collection("goals").add(newGoal);

    return NextResponse.json({ success: true, id: docRef.id, goal: newGoal });
  } catch (error: any) {
    console.error("POST /api/goals error:", error);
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
    const goalId = searchParams.get("id");

    if (!goalId) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    const updates = await req.json();
    const allowedUpdates = ["title", "description", "category", "progress", "status", "milestones"];
    const filteredUpdates: any = {};

    for (const key of allowedUpdates) {
      if (updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    }

    if (filteredUpdates.progress !== undefined) {
      filteredUpdates.progress = Math.min(100, Math.max(0, Number(filteredUpdates.progress)));
      if (filteredUpdates.progress === 100) {
        filteredUpdates.status = "completed";
      }
    }

    filteredUpdates.updatedAt = new Date();

    await adminDb.collection("users").doc(uid).collection("goals").doc(goalId).update(filteredUpdates);

    return NextResponse.json({ success: true, updates: filteredUpdates });
  } catch (error: any) {
    console.error("PATCH /api/goals error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
