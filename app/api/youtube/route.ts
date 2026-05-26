import { NextRequest, NextResponse } from "next/server";

const INVIDIOUS_INSTANCES = [
  "https://invidious.io.lol",
  "https://yewtu.be",
  "https://vid.puffyan.us",
  "https://invidious.flokinet.to",
  "https://inv.tux.im",
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    if (!query) {
      return NextResponse.json({ error: "Missing query parameter 'q'" }, { status: 400 });
    }

    let videos: any[] = [];
    let success = false;
    let lastError = "";

    // Try multiple Invidious instances in case of timeout, rate limits, or down state
    for (const instance of INVIDIOUS_INSTANCES) {
      try {
        const fetchUrl = `${instance}/api/v1/search?q=${encodeURIComponent(query)}&type=video&fields=videoId,title,author`;
        
        const res = await fetch(fetchUrl, {
          headers: { "Accept": "application/json" },
          signal: AbortSignal.timeout(5000), // 5s timeout per attempt
        });

        if (res.ok) {
          const contentType = res.headers.get("Content-Type") || "";
          if (contentType.includes("application/json")) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              videos = data.map((item: any) => ({
                videoId: item.videoId,
                title: item.title,
                channelName: item.author,
                embedUrl: `https://www.youtube.com/embed/${item.videoId}?autoplay=1`,
              }));
              success = true;
              break;
            }
          }
        }
      } catch (err: any) {
        lastError = err.message || "Request failed";
        console.warn(`Invidious search failed for instance ${instance}:`, lastError);
      }
    }

    if (!success) {
      // If all live fetches fail, return a fallback default search or error
      return NextResponse.json({
        error: "All Invidious search attempts failed",
        details: lastError,
        videos: []
      }, { status: 502 });
    }

    return NextResponse.json({ videos });

  } catch (error: any) {
    console.error("YouTube search API error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}
