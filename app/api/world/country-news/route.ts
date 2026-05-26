import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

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

    const { searchParams } = new URL(req.url);
    const country = searchParams.get("country");

    if (!country) {
      return NextResponse.json({ error: "Country parameter required" }, { status: 400 });
    }

    // Using RSS2JSON to parse Google News RSS
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(country + " news")}&hl=en-US&gl=US&ceid=US:en`;
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    
    // Strict 4-second timeout so the UI never hangs
    const res = await fetchWithTimeout(apiUrl, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 60 } // Cache for 60s
    }, 4000);

    if (!res.ok) {
      throw new Error(`News API error: ${res.status}`);
    }

    const data = await res.json();
    const articles = data.items || [];

    // Map RSS items to the expected UI format
    const formattedNews = articles.slice(0, 10).map((article: any) => {
      // Clean up Google News title (usually ends with " - Source Name")
      const titleParts = article.title?.split(" - ") || [""];
      const source = titleParts.length > 1 ? titleParts.pop() : "Global Feeds";
      const cleanTitle = titleParts.join(" - ");

      return {
        title: cleanTitle || article.title,
        source: { name: source },
        url: article.link,
        publishedAt: article.pubDate || new Date().toISOString(),
        urlToImage: article.enclosure?.link || article.thumbnail || "",
        description: "",
      };
    });

    // If GDELT returns nothing, provide a fallback array
    if (formattedNews.length === 0) {
      return NextResponse.json({
        success: true,
        news: [{
          title: `No recent critical intelligence found for ${country}. Monitoring local channels.`,
          source: { name: "SWASTIK Intel" },
          url: `https://news.google.com/search?q=${encodeURIComponent(country)}`,
          publishedAt: new Date().toISOString(),
          urlToImage: "",
          description: "No recent updates.",
        }]
      });
    }

    return NextResponse.json({ success: true, news: formattedNews });

  } catch (error: any) {
    console.error("Country News API Error:", error.message);
    // Return fallback so the UI doesn't crash
    return NextResponse.json({
      success: true,
      news: [{
        title: `Intelligence proxy failed for ${req.nextUrl.searchParams.get("country")}. Click to search manually.`,
        source: { name: "SWASTIK System" },
        url: `https://news.google.com/search?q=${encodeURIComponent(req.nextUrl.searchParams.get("country") || "")}`,
        publishedAt: new Date().toISOString(),
        urlToImage: "",
        description: "Error fetching data.",
      }]
    });
  }
}
