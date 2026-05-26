import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    if (!query) {
      return NextResponse.json({ error: "Missing query parameter 'q'" }, { status: 400 });
    }

    const res = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=1`, {
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Deezer API request failed" }, { status: res.status });
    }

    const data = await res.json();
    if (!data.data || data.data.length === 0) {
      return NextResponse.json({ error: "No track found matching the query" }, { status: 404 });
    }

    const track = data.data[0];
    return NextResponse.json({
      trackId: track.id,
      title: track.title,
      artist: track.artist?.name || "Unknown Artist",
      preview: track.preview,
      cover: track.album?.cover_medium || "",
      embedUrl: `https://widget.deezer.com/widget/dark/track/${track.id}`,
    });

  } catch (error: any) {
    console.error("Music search API error:", error);
    return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
  }
}
