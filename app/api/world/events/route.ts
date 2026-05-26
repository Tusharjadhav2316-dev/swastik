import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8000";

// Fallback data — shown when Python server is down
const FALLBACK_PINS = [
  { lat: 31.5, lon: 34.4, label: "Gaza — Active Conflict", type: "conflict" },
  { lat: 48.4, lon: 37.8, label: "Ukraine — Eastern Front", type: "conflict" },
  { lat: 15.5, lon: 32.5, label: "Sudan — Civil War", type: "conflict" },
  { lat: 33.8, lon: 35.5, label: "Lebanon — Hezbollah Front", type: "conflict" },
  { lat: 13.5, lon: 2.1, label: "Sahel Region — Insurgency", type: "conflict" },
  { lat: 32.4, lon: 53.7, label: "Iran — Regional Tensions", type: "conflict" },
  { lat: 34.8, lon: 38.9, label: "Syria — Instability", type: "conflict" },
  { lat: 19.8, lon: 96.2, label: "Myanmar — Military Junta", type: "conflict" },
  { lat: 28.2, lon: 84.0, label: "Nepal — Earthquake Zone", type: "disaster" },
  { lat: -6.2, lon: 106.8, label: "Indonesia — Volcanic Zone", type: "disaster" },
  { lat: 38.9, lon: -77.0, label: "Washington DC — US Policy", type: "news" },
  { lat: 39.9, lon: 116.4, label: "Beijing — China Moves", type: "news" },
  { lat: 28.6, lon: 77.2, label: "New Delhi — India Policy", type: "news" },
];

const FALLBACK_NEWS = [
  {
    title: "Iran-US tensions escalate as nuclear talks collapse",
    source: { name: "Reuters" },
    url: "https://reuters.com",
    publishedAt: new Date().toISOString(),
    urlToImage: "https://images.unsplash.com/photo-1529068755536-a5ade0dcb4e8?w=400",
    description: "Diplomatic relations reach new low",
  },
  {
    title: "Ukraine counteroffensive pushes into Donetsk region",
    source: { name: "BBC News" },
    url: "https://bbc.com",
    publishedAt: new Date().toISOString(),
    urlToImage: "https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=400",
    description: "Military operations intensify along front lines",
  },
  {
    title: "Gaza humanitarian crisis deepens amid continued strikes",
    source: { name: "Al Jazeera" },
    url: "https://aljazeera.com",
    publishedAt: new Date().toISOString(),
    urlToImage: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=400",
    description: "UN calls for immediate ceasefire",
  },
  {
    title: "India strengthens defense ties with Southeast Asia",
    source: { name: "The Hindu" },
    url: "https://thehindu.com",
    publishedAt: new Date().toISOString(),
    urlToImage: "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=400",
    description: "Modi announces new strategic partnerships",
  },
  {
    title: "China conducts military drills near Taiwan Strait",
    source: { name: "CNN" },
    url: "https://cnn.com",
    publishedAt: new Date().toISOString(),
    urlToImage: "https://images.unsplash.com/photo-1517976487492-5750f3195933?w=400",
    description: "Regional tensions spike following diplomatic incident",
  },
  {
    title: "Sudan conflict displaces 2 million in Darfur",
    source: { name: "AP News" },
    url: "https://apnews.com",
    publishedAt: new Date().toISOString(),
    urlToImage: "https://images.unsplash.com/photo-1504711434969-e33886168d6c?w=400",
    description: "Humanitarian organizations struggle to deliver aid",
  },
];

function deepParse(data: any): any {
  if (!data) return null;
  // If wrapped in {result: "...json string..."}
  if (data.result && typeof data.result === "string") {
    try { return JSON.parse(data.result); } catch { return data; }
  }
  if (data.result && typeof data.result === "object") {
    return data.result;
  }
  return data;
}

async function fetchWithTimeout(url: string, options: any = {}, timeoutMs: number = 3000) {
  const controller = new AbortController();
  const timeoutPromise = new Promise<Response>((_, reject) => {
    setTimeout(() => {
      controller.abort();
      reject(new Error("Request timed out"));
    }, timeoutMs);
  });
  return Promise.race([
    fetch(url, { ...options, signal: controller.signal }),
    timeoutPromise
  ]);
}

export async function GET(req: NextRequest) {
  try {
    // 1. Verify Firebase session
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
      await adminAuth.verifySessionCookie(sessionCookie);
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    // 2. Try fetching from Python server
    let globePins = FALLBACK_PINS;
    let news = FALLBACK_NEWS;

    try {
      const res = await fetchWithTimeout(`${MCP_SERVER_URL}/tools/fetch_world_intelligence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }, 5000);

      if (res.ok) {
        const raw = await res.json();
        const parsed = deepParse(raw);
        
        if (parsed?.globePins?.length > 0) {
          globePins = parsed.globePins;
        }
        if (parsed?.news?.length > 0 || parsed?.events?.length > 0) {
          const liveNews = parsed.news || parsed.events || [];
          if (liveNews.length > 0) {
            news = liveNews;
          }
        }
      }
    } catch (e: any) {
      console.log("World API: Python server unreachable, using fallback data.", e?.message);
    }

    return NextResponse.json({
      success: true,
      globePins,
      news,
    });

  } catch (error: any) {
    console.error("World API Error:", error.message);
    // Even on total failure, return fallback
    return NextResponse.json({
      success: true,
      globePins: FALLBACK_PINS,
      news: FALLBACK_NEWS,
    });
  }
}
