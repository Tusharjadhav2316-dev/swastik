import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { Timestamp } from "firebase-admin/firestore";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const uid = decoded.uid;

    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Missing reminder ID" }, { status: 400 });

    const body = await req.json();
    const { action } = body;

    const reminderRef = adminDb
      .collection("users")
      .doc(uid)
      .collection("reminders")
      .doc(id);

    if (action === "dismiss") {
      await reminderRef.update({
        status: "dismissed",
        updatedAt: Timestamp.now()
      });
      return NextResponse.json({ success: true, action: "dismiss" });
    } 
    
    if (action === "snooze") {
      const now = new Date();
      // Snooze by 10 minutes
      const snoozeDate = new Date(now.getTime() + 10 * 60 * 1000);
      
      await reminderRef.update({
        status: "pending", // Reset status to pending so it fires again
        remindAt: Timestamp.fromDate(snoozeDate),
        snoozedUntil: Timestamp.fromDate(snoozeDate),
        updatedAt: Timestamp.now()
      });
      
      return NextResponse.json({ 
        success: true, 
        action: "snooze",
        remindAt: snoozeDate.toISOString() 
      });
    }

    if (action === "complete") {
      await reminderRef.update({
        status: "completed",
        updatedAt: Timestamp.now()
      });
      return NextResponse.json({ success: true, action: "complete" });
    }

    if (action === "sent") {
      await reminderRef.update({
        status: "sent",
        updatedAt: Timestamp.now()
      });
      return NextResponse.json({ success: true, action: "sent" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("PATCH /api/reminders/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const uid = decoded.uid;

    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Missing reminder ID" }, { status: 400 });

    await adminDb
      .collection("users")
      .doc(uid)
      .collection("reminders")
      .doc(id)
      .delete();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("DELETE /api/reminders/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
