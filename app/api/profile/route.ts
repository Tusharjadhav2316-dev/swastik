
import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const userDoc = await adminDb.collection("users").doc(uid).get();
    if (!userDoc.exists) {
      return NextResponse.json({ error: "Profile not found", onboardingRequired: true }, { status: 404 });
    }

    const data = userDoc.data() || {};
    const today = new Date().toLocaleDateString("en-CA");
    data.briefPlayedToday = data.lastBriefDate === today;
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const profileData = await req.json();
    
    await adminDb.collection("users").doc(uid).set({
      ...profileData,
      updatedAt: new Date(),
    }, { merge: true });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    const uid = decodedToken.uid;

    const body = await req.json();
    const { mode } = body;

    if (!mode || !["student", "work", "chill"].includes(mode)) {
      return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
    }

    // Save to Firestore users/{uid} directly (which includes settings fields)
    await adminDb.collection("users").doc(uid).set({
      mode,
      updatedAt: new Date(),
    }, { merge: true });

    // Also update in users/{uid}/settings document if that matches features.md
    await adminDb.collection("users").doc(uid).collection("settings").doc("config").set({
      mode,
      updatedAt: new Date(),
    }, { merge: true });

    return NextResponse.json({ success: true, mode });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
