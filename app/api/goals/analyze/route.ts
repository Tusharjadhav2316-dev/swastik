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

    const { prompt } = await req.json();

    if (!prompt || !prompt.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

    const systemInstructions = `You are an expert personal growth coach. The user will provide a text describing their learning goals, study plans, or project roadmap for the next week/month.
Your task is to analyze this unstructured text and extract:
1. Long-term goals (each with title, description, category, targetDays).
2. Up to 3 daily tasks for today (each with title, description, type, difficulty, estimatedMin).

Return a JSON object containing two arrays: 'goals' and 'tasks'.
Format rules:
- Category must be one of: "dsa", "java", "mern", "python", "project", "custom"
- Task Type must be one of: "dsa", "study", "project", "review", "debug", "read"
- Task Difficulty must be one of: "easy", "medium", "hard"
- targetDays must be a number (default to 30 if not specified).
- estimatedMin must be a number (default to 45 if not specified).

JSON structure:
{
  "goals": [
    {
      "title": "Master Next.js Server Actions",
      "description": "Learn server-side mutations and route handling",
      "category": "mern",
      "targetDays": 30
    }
  ],
  "tasks": [
    {
      "title": "Build a CRUD Form with Next.js Server Actions",
      "description": "Create a simple list component and add items using form actions",
      "type": "project",
      "difficulty": "medium",
      "estimatedMin": 45
    }
  ]
}

Return ONLY valid JSON. No backticks, no markdown wrapper, no other text.`;

    let extractedData = { goals: [], tasks: [] };

    try {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemInstructions },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const responseText = completion.choices[0].message.content || "{}";
      extractedData = JSON.parse(responseText);
    } catch (e: any) {
      console.error("Groq analysis failed:", e);
      return NextResponse.json({ error: "Failed to parse roadmap prompt. Please try a simpler description." }, { status: 500 });
    }

    const goals = extractedData.goals || [];
    const tasks = extractedData.tasks || [];

    if (goals.length === 0 && tasks.length === 0) {
      return NextResponse.json({ error: "Could not extract any goals or tasks. Please refine your prompt." }, { status: 400 });
    }

    const batch = adminDb.batch();
    const goalsCreated: any[] = [];
    const tasksCreated: any[] = [];

    // Create Goals
    for (const g of goals) {
      const goalRef = adminDb.collection("users").doc(uid).collection("goals").doc();
      const targetDays = Number((g as any).targetDays) || 30;
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + targetDays);

      const goalDoc = {
        title: (g as any).title,
        description: (g as any).description || "",
        category: (g as any).category || "custom",
        progress: 0,
        targetDate: targetDate,
        status: "active",
        milestones: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      batch.set(goalRef, goalDoc);
      goalsCreated.push({ id: goalRef.id, ...goalDoc });
    }

    // Create Tasks
    for (const t of tasks) {
      const taskRef = adminDb.collection("users").doc(uid).collection("daily_tasks").doc();
      
      // Try to associate with one of the newly created goals if the categories match
      const matchingGoal = goalsCreated.find(g => g.category === (t as any).type);
      const goalId = matchingGoal ? matchingGoal.id : null;

      const taskDoc = {
        title: (t as any).title,
        description: (t as any).description || "",
        type: (t as any).type || "study",
        difficulty: (t as any).difficulty || "medium",
        estimatedMin: Number((t as any).estimatedMin) || 45,
        status: "pending",
        goalId: goalId,
        dueDate: todayStr,
        completedAt: null,
        createdAt: new Date(),
      };
      batch.set(taskRef, taskDoc);
      tasksCreated.push({ id: taskRef.id, ...taskDoc });
    }

    await batch.commit();

    return NextResponse.json({
      success: true,
      goalsCreated: goalsCreated.length,
      tasksCreated: tasksCreated.length,
    });
  } catch (error: any) {
    console.error("POST /api/goals/analyze error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
