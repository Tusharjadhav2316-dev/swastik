
import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { buildSystemPrompt } from "@/lib/prompts";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "dummy_key_for_build" });

const GROQ_TOOLS: Groq.Chat.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_time",
      description: "Get current accurate time.",
      parameters: { type: "object", properties: { timezone: { type: "string" } } },
    },
  },
  {
    type: "function",
    function: {
      name: "get_system_info",
      description: "Get system status.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_news",
      description: "Fetch news.",
      parameters: { type: "object", properties: { query: { type: "string" }, limit: { type: "number" } }, required: ["query"] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "Get weather.",
      parameters: { type: "object", properties: { city: { type: "string" } }, required: ["city"] },
    },
  },
  {
    type: "function",
    function: {
      name: "open_app",
      description: "Open an app.",
      parameters: { type: "object", properties: { app_name: { type: "string" } }, required: ["app_name"] },
    },
  },
  {
    type: "function",
    function: {
      name: "send_message",
      description: "Compose or send a message on WhatsApp, Gmail, or Telegram.",
      parameters: {
        type: "object",
        properties: {
          platform: { 
            type: "string", 
            enum: ["whatsapp", "gmail", "telegram"], 
            description: "The messaging platform to use. Use 'whatsapp' for phone numbers or general chats, 'gmail' for emails, and 'telegram' for telegram usernames." 
          },
          recipient: { 
            type: "string", 
            description: "The recipient identifier (phone number for WhatsApp, email address for Gmail, username/handle for Telegram)." 
          },
          message: { 
            type: "string", 
            description: "The message body content to send." 
          }
        },
        required: ["platform"]
      },
    },
  },
  {
    type: "function",
    function: {
      name: "play_music",
      description: "Play music or audio stream. Use 'deezer' for music/audio/songs, and 'youtube' for videos/streams.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "The music track name, artist, video title or search query." },
          platform: { type: "string", enum: ["youtube", "deezer"], description: "The target platform: 'deezer' for music/songs/audio, 'youtube' for video streams. Defaults to 'youtube'." }
        },
        required: ["query"]
      },
    },
  },
  {
    type: "function",
    function: {
      name: "fetch_world_intelligence",
      description: "Get globe data.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "remember_fact",
      description: "Store a memory.",
      parameters: { type: "object", properties: { key: { type: "string" }, value: { type: "string" }, category: { type: "string" } }, required: ["key", "value"] },
    },
  },
  {
    type: "function",
    function: {
      name: "recall_memory",
      description: "Recall memories.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "set_reminder",
      description: "Set a reminder.",
      parameters: { type: "object", properties: { title: { type: "string" }, datetime_str: { type: "string" } }, required: ["title", "datetime_str"] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_reminders",
      description: "List reminders.",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "get_market_data",
      description: "Get market data.",
      parameters: { type: "object", properties: { symbols: { type: "array", items: { type: "string" } } } },
    },
  },
  {
    type: "function",
    function: {
      name: "explain_code",
      description: "Explain code step by step.",
      parameters: { type: "object", properties: { code: { type: "string" }, language: { type: "string" } }, required: ["code"] },
    },
  },
  {
    type: "function",
    function: {
      name: "debug_code",
      description: "Debug code and provide fixes.",
      parameters: { type: "object", properties: { code: { type: "string" }, error_message: { type: "string" }, language: { type: "string" } }, required: ["code"] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_location",
      description: "Get geographical coordinates for a location to show on a map.",
      parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_dsa_problem",
      description: "Fetch today's DSA practice problems, or fetch a specific problem by topic/difficulty.",
      parameters: {
        type: "object",
        properties: {
          topic: { type: "string", description: "The specific topic (arrays, strings, trees, graphs, dp, sorting, backtracking) or 'auto' to use user's weak area." },
          difficulty: { type: "string", description: "The specific difficulty (easy, medium, hard) or 'auto'." }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "run_scenario",
      description: "Simulate a geopolitical scenario or conflict between two entities (e.g. Iran and USA, China and Taiwan).",
      parameters: {
        type: "object",
        properties: {
          entity_a: { type: "string", description: "The first nation, entity, or region involved (e.g., Iran, China)." },
          entity_b: { type: "string", description: "The second nation, entity, or region involved (e.g., USA, Taiwan)." },
          scenario_type: { type: "string", description: "The type of scenario (e.g., conflict, diplomatic, trade war, proxy war). Defaults to conflict." }
        },
        required: ["entity_a", "entity_b"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "set_goal",
      description: "Set a learning or project goal for the boss.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "The learning goal title (e.g. Master React, Solve 100 DSA problems)" },
          description: { type: "string", description: "Brief details of what this goal involves" },
          category: { type: "string", enum: ["dsa", "java", "mern", "python", "project", "custom"], description: "The category classification for the goal." },
          target_date_days: { type: "number", description: "Number of days from now to achieve this goal (e.g., 30, 60)." }
        },
        required: ["title"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "complete_task",
      description: "Mark a daily task as completed/done for the boss.",
      parameters: {
        type: "object",
        properties: {
          task_title: { type: "string", description: "The title of the task to mark as completed." }
        },
        required: ["task_title"]
      }
    }
  }
];

async function callMcpTool(name: string, args: any, origin: string, cookie: string) {
  const res = await fetch(`${origin}/api/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ tool: name, input: args }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `HTTP error ${res.status}`);
  }
  const raw = await res.json();
  // The Python MCP proxy wraps text results in { result: "...JSON string..." }
  // Unwrap it so visualSignal.data gets actual structured data
  if (raw && typeof raw.result === "string") {
    try {
      return JSON.parse(raw.result);
    } catch {
      return raw; // result was plain text, return as-is
    }
  }
  return raw;
}

/**
 * Converts raw tool result data into a short human-readable summary for the LLM.
 * This prevents Groq from reading JSON field names like "symbol", "changePercent" aloud.
 */
function summarizeTool(toolName: string, data: any): string {
  try {
    switch (toolName) {
      case "get_market_data": {
        // Handle single asset object directly
        const price = data?.price ?? data?.markets?.[0]?.price;
        const change = data?.change ?? data?.changePercent ?? data?.markets?.[0]?.changePercent;
        const symbol = data?.symbol ?? data?.markets?.[0]?.symbol ?? "Asset";
        if (price !== undefined && !data?.markets) {
          const pct = parseFloat(change || 0);
          const dir = pct >= 0 ? "up" : "down";
          return `${symbol} is currently at ${Number(price).toLocaleString()} dollars, ${dir} ${Math.abs(pct).toFixed(2)} percent today. I've displayed the chart in the panel.`;
        }

        const markets = data?.markets || [];
        if (!markets.length) return "Market data is unavailable right now.";
        const top = markets.slice(0, 3).map((m: any) => {
          const pct = parseFloat(m.changePercent);
          const dir = pct >= 0 ? "up" : "down";
          return `${m.symbol} is ${dir} ${Math.abs(pct).toFixed(2)}% at $${Number(m.price).toLocaleString()}`;
        });
        return `Live market data loaded. ${top.join(". ")}. I've displayed the full chart in the panel.`;
      }
      case "get_weather": {
        const c = data?.city || "the city";
        const temp = data?.temperature ?? "unknown";
        const cond = data?.condition || "clear";
        const humidity = data?.humidity ?? "--";
        const wind = data?.wind_speed ?? data?.windSpeed ?? "--";
        return `Weather in ${c}: ${temp}°C, ${cond}, humidity ${humidity}%, wind ${wind} km/h. Weather card is now showing on the right.`;
      }
      case "get_location": {
        const label = data?.label || data?.query || "the location";
        const lat = data?.lat?.toFixed(4) ?? "?";
        const lon = data?.lon?.toFixed(4) ?? "?";
        return `Found ${label} at coordinates ${lat}°N, ${lon}°E. I've opened the map in the panel.`;
      }
      case "get_news": {
        const articles = data?.articles || [];
        const count = articles.length;
        const titles = articles.slice(0, 2).map((a: any) => a.title).filter(Boolean).join("; ");
        return `Found ${count} news articles. Top stories: ${titles || "loading..."}. News cards are displayed in the panel.`;
      }
      case "fetch_world_intelligence": {
        const pins = data?.globePins?.length || 0;
        return `World intelligence loaded with ${pins} geopolitical data points. Globe view is active in the panel.`;
      }
      case "play_music": {
        return `Playing music now — ${data?.message || "track loaded"}. Player is visible in the panel.`;
      }
      case "remember_fact":
        return data?.result || data?.message || "Got it boss, I've saved that to memory.";
      case "recall_memory":
        return data?.result || data?.message || "Memory retrieved.";
      case "set_reminder":
        return data?.result || data?.message || "Reminder set boss.";
      case "get_reminders":
        return data?.result || data?.message || "Here are your reminders.";
      case "set_goal":
        return data?.message || "Yes boss, I have set the goal.";
      case "complete_task":
        return data?.message || "Task completed, boss.";
      case "explain_code": {
        const summary = data?.summary || "Code analyzed.";
        const concepts = (data?.concepts || []).join(", ");
        return `Code analysis complete boss. ${summary} Key concepts: ${concepts}. I've opened the step-by-step walkthrough in the panel.`;
      }
      case "debug_code": {
        const rootCause = data?.rootCause || "Unknown error.";
        const tip = data?.preventionTip || "Check code syntax.";
        return `I found the bug boss. Root cause: ${rootCause}. Tip: ${tip}. I've displayed the before-and-after diff in the panel.`;
      }
      case "run_scenario": {
        const severity = data?.severity || 5;
        const analysis = data?.analysis || "Scenario simulation completed.";
        const ea = data?.entity_a || "Entity A";
        const eb = data?.entity_b || "Entity B";
        return `Geopolitical simulation complete for ${ea} and ${eb}. Severity score: ${severity} out of 10. ${analysis} I have loaded the simulation map and visual indicators in the panel.`;
      }
      default:
        // Generic: return plain text if present, else a short summary
        if (typeof data === "string") return data;
        
        // Handle direct object representing a single asset
        if (data && typeof data === "object") {
          const price = data.price ?? data.price_usd ?? data.rate;
          const change = data.change ?? data.changePercent ?? data.change_percent;
          const symbol = data.symbol ?? data.name ?? "Asset";
          if (price !== undefined) {
            const pct = parseFloat(change || 0);
            const dir = pct >= 0 ? "up" : "down";
            return `${symbol} is currently at ${Number(price).toLocaleString()} dollars, ${dir} ${Math.abs(pct).toFixed(2)} percent today.`;
          }
        }

        if (data?.result) return String(data.result);
        if (data?.message) return String(data.message);
        return `Done. Data loaded in the visual panel.`;
    }
  } catch {
    return "Tool completed. Visual panel updated.";
  }
}


export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let uid: string;
    try {
      const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
      uid = decoded.uid;
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const body = await req.json();
    const { message, sessionId = "default", mode = "student", privacyMode = false } = body;
    const emotion = body.emotion || body.detectedEmotion || "neutral";
    if (!message) return NextResponse.json({ error: "Message required" }, { status: 400 });

    const userDoc = await adminDb.collection("users").doc(uid).get();
    const userData = userDoc.data() || {};
    const userName = userData.displayName || "User";

    const memorySnapshot = await adminDb.collection("users").doc(uid).collection("memory").get();
    const userMemory = memorySnapshot.docs
      .map((d: any) => {
        const data = d.data();
        // Convert 'favorite_language' -> 'favorite language' for natural speech
        const naturalKey = (data.key || "").replace(/_/g, " ");
        return `- ${naturalKey}: ${data.value}`;
      })
      .join("\n") || "No memories yet.";

    let history: Groq.Chat.ChatCompletionMessageParam[] = [];
    try {
      const snap = await adminDb.collection("users").doc(uid).collection("conversations")
        .orderBy("createdAt", "desc").limit(10).get();
      history = snap.docs.map((d: any) => ({ 
        role: d.data().role as "user" | "assistant", 
        content: d.data().content 
      })).reverse().filter((m: any) => m.content);
    } catch (e) {}

    let systemPrompt = buildSystemPrompt({
      mode, userName,
      goals: userData.goals || "None",
      weakTopic: userData.weakTopic || "None",
      userMemory,
      streak: userData.streak || 0,
      pendingTasks: "None",
      currentTime: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "medium" }),
      emotion,
    }) + "\n\nSTRICT RULE: Your response must be 100% human. NEVER say 'underscore', 'JSON', 'key', or 'value'. If a memory has an underscore, ignore it and speak normally.";

    if (privacyMode) {
      systemPrompt += "\n\nPRIVACY MODE IS ACTIVE: Do not use any external API tools (News, Weather, Markets, Geopolitics). If the user asks for weather, news, markets, or simulations, politely inform them that Privacy Mode blocks external queries.";
    }

    let messages: Groq.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: message },
    ];

    let visualSignal: any = null;
    let finalToolSummary: string | null = null;
    const cookieHeader = req.headers.get("cookie") || "";
    const origin = req.nextUrl.origin;

    const filteredTools = privacyMode 
      ? GROQ_TOOLS.filter(t => !["get_news", "get_weather", "get_market_data", "run_scenario"].includes(t.function.name))
      : GROQ_TOOLS;

    for (let i = 0; i < 5; i++) {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages,
        tools: filteredTools.length > 0 ? filteredTools : undefined,
        tool_choice: filteredTools.length > 0 ? "auto" : undefined,
      });

      const choice = completion.choices[0];
      const responseMessage = choice.message;
      messages.push(responseMessage);

      if (choice.finish_reason === "stop" || !responseMessage.tool_calls?.length) break;

      for (const toolCall of responseMessage.tool_calls) {
        const toolName = toolCall.function.name;
        let toolArgs: any;
        try {
          toolArgs = JSON.parse(toolCall.function.arguments);
        } catch {
          console.warn(`SWASTIK: Malformed args for tool ${toolName}:`, toolCall.function.arguments);
          messages.push({ role: "tool", tool_call_id: toolCall.id, content: "Tool args were malformed." });
          continue;
        }
        
        for (const key in toolArgs) {
          if (typeof toolArgs[key] === "string" && !["url", "deepLink", "platform", "query", "city", "label", "code", "error_message"].includes(key)) {
            toolArgs[key] = toolArgs[key].replace(/_/g, " ");
          }
        }

        if (["remember_fact", "recall_memory", "set_reminder", "get_reminders", "get_dsa_problem", "set_goal", "complete_task"].includes(toolName)) {
          toolArgs.user_id = uid;
        }

        try {
          const toolResult = await callMcpTool(toolName, toolArgs, origin, cookieHeader);
          visualSignal = { toolName, data: toolResult };

          const cleanContent = summarizeTool(toolName, toolResult);
          messages.push({ role: "tool", tool_call_id: toolCall.id, content: cleanContent });
          finalToolSummary = cleanContent;
        } catch (e) {
          messages.push({ role: "tool", tool_call_id: toolCall.id, content: "Tool execution failed." });
        }
      }
      
      // If we got a visual tool summary, break early to prevent LLM hallucinations on 2nd pass
      if (finalToolSummary) break;
    }

    let fullResponse = "Done boss.";
    if (finalToolSummary) {
      fullResponse = finalToolSummary;
    } else {
      const lastMessage = messages[messages.length - 1];
      const lastMessageContent = lastMessage.role === "assistant" ? lastMessage.content : "Done boss.";
      const rawResponse = typeof lastMessageContent === "string" ? lastMessageContent : "Done boss.";
      fullResponse = rawResponse.replace(/<[^>]*>?/gm, "").trim() || "Done boss.";
    }

    // FIRE-AND-FORGET DB SYNC (Prevents stream snapping)
    if (!privacyMode) {
      (async () => {
        try {
          const batch = adminDb.batch();
          const uRef = adminDb.collection("users").doc(uid).collection("conversations").doc();
          batch.set(uRef, { role: "user", content: message, sessionId, createdAt: new Date() });
          const aRef = adminDb.collection("users").doc(uid).collection("conversations").doc();
          batch.set(aRef, { role: "assistant", content: fullResponse, sessionId, createdAt: new Date(Date.now() + 100) });
          await batch.commit();
        } catch (dbErr) {
          console.error("SWASTIK DB Sync Error (non-fatal):", dbErr);
        }
      })();
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        if (visualSignal) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "visual_trigger", visual: visualSignal.toolName, data: visualSignal.data })}\n\n`));
        }
        
        // Use a better split to handle multiple spaces/newlines
        const words = fullResponse.split(/\s+/);
        for (const word of words) {
          if (!word) continue;
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "text", content: word + " " })}\n\n`));
          await new Promise(r => setTimeout(r, 15));
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
        controller.close();
      },
    });

    return new Response(readable, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Accel-Buffering": "no" } });
  } catch (error: any) {
    console.error("SWASTIK CRITICAL ERROR:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
