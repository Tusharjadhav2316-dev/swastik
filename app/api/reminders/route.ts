import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { Timestamp } from "firebase-admin/firestore";

function firestoreFieldToISOString(field: any): string | null {
  if (!field) return null;
  if (typeof field.toDate === "function") {
    return field.toDate().toISOString();
  }
  if (typeof field === "string") {
    return new Date(field).toISOString();
  }
  if (field._seconds !== undefined) {
    return new Date(field._seconds * 1000).toISOString();
  }
  return null;
}

// Helper to parse natural language datetime strings into Date objects
function parseNaturalLanguageDate(datetimeStr: string): Date {
  const now = new Date();
  const text = datetimeStr.toLowerCase().trim();

  // 1. "in X minutes"
  const inMinsMatch = text.match(/in\s+(\d+)\s*min/);
  if (inMinsMatch) {
    const mins = parseInt(inMinsMatch[1], 10);
    return new Date(now.getTime() + mins * 60 * 1000);
  }

  // 2. "in X hours"
  const inHoursMatch = text.match(/in\s+(\d+)\s*hour/);
  if (inHoursMatch) {
    const hours = parseInt(inHoursMatch[1], 10);
    return new Date(now.getTime() + hours * 60 * 60 * 1000);
  }

  // 3. "in X days"
  const inDaysMatch = text.match(/in\s+(\d+)\s*day/);
  if (inDaysMatch) {
    const days = parseInt(inDaysMatch[1], 10);
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  // Helper for "tomorrow" base date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  // 4. "tomorrow morning/afternoon/evening/night"
  if (text.includes("tomorrow")) {
    if (text.includes("morning")) {
      tomorrow.setHours(9, 0, 0, 0);
      return tomorrow;
    }
    if (text.includes("afternoon")) {
      tomorrow.setHours(14, 0, 0, 0);
      return tomorrow;
    }
    if (text.includes("evening")) {
      tomorrow.setHours(18, 0, 0, 0);
      return tomorrow;
    }
    if (text.includes("night")) {
      tomorrow.setHours(21, 0, 0, 0);
      return tomorrow;
    }

    // "tomorrow at X"
    const atMatch = text.match(/tomorrow\s+at\s+(\d+)(?::(\d+))?\s*(am|pm)?/);
    if (atMatch) {
      let hours = parseInt(atMatch[1], 10);
      const minutes = atMatch[2] ? parseInt(atMatch[2], 10) : 0;
      const ampm = atMatch[3];
      if (ampm === "pm" && hours < 12) hours += 12;
      if (ampm === "am" && hours === 12) hours = 0;
      tomorrow.setHours(hours, minutes, 0, 0);
      return tomorrow;
    }

    // Default tomorrow at 9am
    tomorrow.setHours(9, 0, 0, 0);
    return tomorrow;
  }

  // 5. "today at X" or just "at X"
  const todayMatch = text.match(/(?:today\s+)?at\s+(\d+)(?::(\d+))?\s*(am|pm)?/);
  if (todayMatch) {
    let hours = parseInt(todayMatch[1], 10);
    const minutes = todayMatch[2] ? parseInt(todayMatch[2], 10) : 0;
    const ampm = todayMatch[3];
    if (ampm === "pm" && hours < 12) hours += 12;
    if (ampm === "am" && hours === 12) hours = 0;

    const targetDate = new Date();
    targetDate.setHours(hours, minutes, 0, 0);

    // If target time is in the past today, default to tomorrow
    if (targetDate.getTime() < now.getTime()) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    return targetDate;
  }

  // 6. Just time e.g. "6pm" or "18:00"
  const timeMatch = text.match(/^(\d+)(?::(\d+))?\s*(am|pm)?$/);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const ampm = timeMatch[3];
    if (ampm === "pm" && hours < 12) hours += 12;
    if (ampm === "am" && hours === 12) hours = 0;

    const targetDate = new Date();
    targetDate.setHours(hours, minutes, 0, 0);

    if (targetDate.getTime() < now.getTime()) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    return targetDate;
  }

  // Fallback to standard JS parsing
  const parsed = new Date(datetimeStr);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }

  // Default to 1 hour from now if unparseable
  return new Date(now.getTime() + 60 * 60 * 1000);
}

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const uid = decoded.uid;

    const snapshot = await adminDb
      .collection("users")
      .doc(uid)
      .collection("reminders")
      .where("status", "in", ["pending", "snoozed"])
      .get();

    const reminders = snapshot.docs.map((doc: any) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        description: data.description || "",
        remindAt: firestoreFieldToISOString(data.remindAt),
        repeat: data.repeat || "none",
        status: data.status,
        snoozedUntil: firestoreFieldToISOString(data.snoozedUntil),
        createdAt: firestoreFieldToISOString(data.createdAt)
      };
    });

    // Sort by remindAt ascending
    reminders.sort((a: any, b: any) => {
      const aTime = a.remindAt ? new Date(a.remindAt).getTime() : 0;
      const bTime = b.remindAt ? new Date(b.remindAt).getTime() : 0;
      return aTime - bTime;
    });

    return NextResponse.json({ reminders });
  } catch (error: any) {
    console.error("GET /api/reminders error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const uid = decoded.uid;

    const body = await req.json();
    const { title, description = "", datetime_str, repeat = "none" } = body;

    if (!title) {
      return NextResponse.json({ error: "Missing title" }, { status: 400 });
    }
    if (!datetime_str) {
      return NextResponse.json({ error: "Missing datetime_str" }, { status: 400 });
    }

    const remindAtDate = parseNaturalLanguageDate(datetime_str);

    const reminderData = {
      title,
      description,
      remindAt: Timestamp.fromDate(remindAtDate),
      repeat,
      status: "pending",
      snoozedUntil: null,
      createdAt: Timestamp.now()
    };

    const docRef = await adminDb
      .collection("users")
      .doc(uid)
      .collection("reminders")
      .add(reminderData);

    return NextResponse.json({
      success: true,
      reminder: {
        id: docRef.id,
        ...reminderData,
        remindAt: remindAtDate.toISOString(),
        createdAt: new Date().toISOString()
      }
    });
  } catch (error: any) {
    console.error("POST /api/reminders error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
