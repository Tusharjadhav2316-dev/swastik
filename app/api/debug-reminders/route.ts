import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    // Fetch reminders from all users
    const usersSnapshot = await adminDb.collection("users").get();
    const allReminders: any[] = [];

    for (const userDoc of usersSnapshot.docs) {
      const remindersSnapshot = await adminDb
        .collection("users")
        .doc(userDoc.id)
        .collection("reminders")
        .get();

      remindersSnapshot.docs.forEach((doc: any) => {
        const data = doc.data();
        allReminders.push({
          userId: userDoc.id,
          reminderId: doc.id,
          title: data.title,
          status: data.status,
          remindAtRaw: data.remindAt,
          remindAtType: typeof data.remindAt,
          remindAtIsTimestamp: data.remindAt && typeof data.remindAt.toDate === "function",
          remindAtVal: data.remindAt && typeof data.remindAt.toDate === "function" ? data.remindAt.toDate().toISOString() : data.remindAt,
        });
      });
    }

    return NextResponse.json({ count: allReminders.length, reminders: allReminders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
