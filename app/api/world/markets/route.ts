import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:8000";

const FALLBACK_MARKETS = [
  { symbol: "SENSEX", price: 82312.45, change: "345.20", changePercent: "0.42", high: 82500, low: 81900, open: 81967 },
  { symbol: "NIFTY", price: 24985.60, change: "112.35", changePercent: "0.45", high: 25050, low: 24870, open: 24873 },
  { symbol: "BTC", price: 103542.00, change: "1245.00", changePercent: "1.22", high: 104100, low: 101800, open: 102297 },
  { symbol: "ETH", price: 2534.80, change: "-18.40", changePercent: "-0.72", high: 2580, low: 2510, open: 2553 },
  { symbol: "GOLD", price: 3245.30, change: "12.50", changePercent: "0.39", high: 3260, low: 3230, open: 3233 },
  { symbol: "AAPL", price: 198.45, change: "2.30", changePercent: "1.17", high: 199.80, low: 196.10, open: 196.15 },
  { symbol: "TSLA", price: 342.10, change: "-5.60", changePercent: "-1.61", high: 350.00, low: 340.50, open: 347.70 },
  { symbol: "NVDA", price: 135.20, change: "3.80", changePercent: "2.89", high: 136.50, low: 131.00, open: 131.40 },
];

function deepParse(data: any): any {
  if (!data) return null;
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
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    try {
      await adminAuth.verifySessionCookie(sessionCookie);
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    let markets = FALLBACK_MARKETS;

    try {
      const res = await fetchWithTimeout(`${MCP_SERVER_URL}/tools/get_market_data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbols: ["SENSEX", "NIFTY", "BTC", "ETH", "GOLD", "AAPL", "TSLA", "NVDA"] }),
      }, 5000);

      if (res.ok) {
        const raw = await res.json();
        const parsed = deepParse(raw);
        if (parsed?.markets?.length > 0) {
          markets = parsed.markets;
        }
      }
    } catch (e: any) {
      console.log("Markets API: Python server unreachable, using fallback.", e?.message);
    }

    return NextResponse.json({ success: true, markets });

  } catch (error: any) {
    console.error("Markets API Error:", error.message);
    return NextResponse.json({ success: true, markets: FALLBACK_MARKETS });
  }
}
