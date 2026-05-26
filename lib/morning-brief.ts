/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useVoiceStore } from "@/store/useVoiceStore";
import { useVisualStore, VisualType } from "@/store/useVisualStore";

let briefHasPlayed = false;

async function callMcpHelper(toolName: string, input: any) {
  try {
    const res = await fetch("/api/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tool: toolName, input }),
    });
    if (!res.ok) return null;
    const raw = await res.json();
    if (raw && typeof raw.result === "string") {
      try {
        return JSON.parse(raw.result);
      } catch {
        return raw.result;
      }
    }
    return raw;
  } catch (e) {
    console.error(`Error calling MCP tool ${toolName}:`, e);
    return null;
  }
}

export async function triggerMorningBrief(profile: any) {
  // 1. Prevent duplicate audio using a module-level briefHasPlayed flag
  if (briefHasPlayed) {
    console.log("Morning Brief: Already played or currently playing in this session.");
    return;
  }

  // 2. Use new Date().toLocaleDateString("en-CA") for timezone safety
  const today = new Date().toLocaleDateString("en-CA");
  if (profile.lastBriefDate === today) {
    console.log("Morning Brief: Already played today.");
    return;
  }

  console.log("Morning Brief: Initializing protocols...");
  briefHasPlayed = true;

  try {
    // 3. Set voice state to processing
    useVoiceStore.getState().setVoiceState("processing");

    // 4. Fetch Weather via SWASTIK proxy /api/mcp call
    let weatherInfo = "moderate seasonal conditions";
    const weatherData = await callMcpHelper("get_weather", { city: profile.city || "Mumbai" });
    if (weatherData && (weatherData.temperature !== undefined || weatherData.temp !== undefined)) {
      const temp = weatherData.temperature ?? weatherData.temp;
      const cond = weatherData.condition ?? weatherData.cond ?? "clear sky";
      weatherInfo = `${temp}°C and ${cond}`;
    } else {
      console.warn("Morning Brief: Weather data missing or invalid, using fallback.");
    }

    // 5. Fetch News and cache headlines for 30 minutes
    let newsArticles: any[] = [];
    try {
      const cacheStr = localStorage.getItem("swastik_brief_news_cache");
      if (cacheStr) {
        const cached = JSON.parse(cacheStr);
        // Cache validity: 30 minutes
        if (Date.now() - cached.timestamp < 30 * 60 * 1000) {
          newsArticles = cached.articles;
        }
      }
    } catch (e) {
      console.error("Morning Brief: News cache read error:", e);
    }

    if (!newsArticles || newsArticles.length === 0) {
      const worldData = await callMcpHelper("fetch_world_intelligence", {});
      if (worldData && (worldData.events || worldData.news)) {
        newsArticles = worldData.events || worldData.news || [];
        try {
          localStorage.setItem(
            "swastik_brief_news_cache",
            JSON.stringify({
              timestamp: Date.now(),
              articles: newsArticles,
            })
          );
        } catch (e) {
          console.error("Morning Brief: News cache write error:", e);
        }
      }
    }

    const top3News = newsArticles
      .slice(0, 3)
      .map((a: any) => a.title)
      .filter(Boolean);

    // 6. Fetch Market quote data
    let marketSummary = "Markets are stable.";
    const marketData = await callMcpHelper("get_market_data", {
      symbols: ["SENSEX", "NIFTY", "BTC", "GOLD"],
    });
    if (marketData && marketData.markets && marketData.markets.length > 0) {
      marketSummary = marketData.markets
        .slice(0, 3)
        .map((m: any) => {
          const pct = parseFloat(m.changePercent);
          const dir = pct >= 0 ? "up" : "down";
          return `${m.symbol} is ${dir} ${Math.abs(pct).toFixed(2)}%`;
        })
        .join(", ");
    }

    // 7. Request the brief from Chat API with aggregated information
    const prompt = `Generate a highly polished morning briefing for the user profile.
    Current local time: ${new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })}.
    Weather: ${weatherInfo}.
    Top 3 news stories:
    ${top3News.map((t, idx) => `${idx + 1}. ${t}`).join("\n")}
    Market highlights: ${marketSummary}.
    User active goals: ${profile.goals?.join(", ") || "No goals set"}.
    
    You must speak naturally and witty as SWASTIK (start with greeting like "Yes boss" or "On it boss"). Keep it to exactly 4 sentences, no bullet points, no markdown, and extremely conversational.`;

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt, sessionId: "morning-brief" }),
    });

    if (!res.ok) throw new Error("Brief LLM request failed");

    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "text") {
                fullText += data.content;
              }
            } catch {}
          }
        }
      }
    }

    if (!fullText) throw new Error("Generated brief was empty");

    console.log("Morning Brief Content:", fullText);

    // 8. Try TTS playback
    try {
      const ttsRes = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: fullText }),
      });

      if (!ttsRes.ok) throw new Error("TTS proxy request failed");

      const ttsData = await ttsRes.json();
      if (ttsData.audioChunks && ttsData.audioChunks.length > 0) {
        useVoiceStore.getState().setVoiceState("speaking");
        const audio = new Audio(`data:audio/wav;base64,${ttsData.audioChunks[0]}`);
        audio.onended = () => {
          useVoiceStore.getState().setVoiceState("idle");
          updateBriefTimestamp(today);
        };
        await audio.play();
        
        // Show weather/briefing card on UI alongside spoken brief
        useVisualStore.getState().setVisual(VisualType.WEATHER_CARD, {
          showTextBrief: true,
          briefText: fullText,
          city: profile.city || "Mumbai",
          temperature: 25,
          condition: "Briefing Active",
        });
      } else {
        throw new Error("No audio chunks returned");
      }
    } catch (ttsErr) {
      console.warn("Morning Brief TTS/Audio failed, falling back to UI card:", ttsErr);
      
      // Fallback: update voice state and show UI text brief card
      useVoiceStore.getState().setVoiceState("idle");
      useVisualStore.getState().setVisual(VisualType.WEATHER_CARD, {
        showTextBrief: true,
        briefText: fullText,
        city: profile.city || "Mumbai",
        temperature: 25,
        condition: "Briefing Fallback",
      });

      // Still update Firestore profile doc so they aren't retried continuously
      await updateBriefTimestamp(today);
    }
  } catch (error) {
    console.error("Morning Brief Critical Failure:", error);
    useVoiceStore.getState().setVoiceState("idle");
    // Fallback card if LLM fails completely
    useVisualStore.getState().setVisual(VisualType.WEATHER_CARD, {
      showTextBrief: true,
      briefText: "Yes boss, welcome back. I encountered a signal interruption, but systems are fully online. Ready for your instructions.",
      city: profile.city || "Mumbai",
      temperature: 25,
      condition: "System Alert",
    });
  }
}

async function updateBriefTimestamp(dateStr: string) {
  try {
    await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lastBriefDate: dateStr }),
    });
    console.log("Morning Brief: Timestamp updated successfully.");
  } catch (e) {
    console.error("Failed to update brief timestamp in profile:", e);
  }
}
