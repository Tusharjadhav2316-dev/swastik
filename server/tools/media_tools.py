import aiohttp
import re
import json
import urllib.parse
from fastmcp import FastMCP

def register_media_tools(mcp: FastMCP):
    @mcp.tool()
    async def play_music(query: str, platform: str = "youtube"):
        """Play music or video using free Invidious/Deezer providers. No API keys required."""
        platform = platform.lower().strip()

        async def scrape_youtube():
            url = f"https://www.youtube.com/results?search_query={urllib.parse.quote(query)}"
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept-Language": "en-US,en;q=0.9",
            }
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.get(url, headers=headers, timeout=aiohttp.ClientTimeout(total=8)) as res:
                        if res.status == 200:
                            html = await res.text()
                            match = re.search(r"var ytInitialData\s*=\s*({.+?});", html)
                            if match:
                                data_json = json.loads(match.group(1))
                                contents = data_json["contents"]["twoColumnSearchResultsRenderer"]["primaryContents"]["sectionListRenderer"]["contents"]
                                for content in contents:
                                    item_section = content.get("itemSectionRenderer", {})
                                    for item in item_section.get("contents", []):
                                        if "videoRenderer" in item:
                                            video = item["videoRenderer"]
                                            video_id = video["videoId"]
                                            title = video["title"]["runs"][0]["text"]
                                            author = video["ownerText"]["runs"][0]["text"]
                                            return {
                                                "title": title,
                                                "embedUrl": f"https://www.youtube.com/embed/{video_id}?autoplay=1",
                                                "platform": "youtube",
                                                "videoId": video_id,
                                                "artist": author,
                                                "action": "embed_player"
                                            }
                            # Fallback to simple watch regex if ytInitialData fails
                            matches = re.findall(r"/watch\?v=([a-zA-Z0-9_-]{11})", html)
                            if matches:
                                video_id = list(set(matches))[0]
                                return {
                                    "title": query,
                                    "embedUrl": f"https://www.youtube.com/embed/{video_id}?autoplay=1",
                                    "platform": "youtube",
                                    "videoId": video_id,
                                    "artist": "YouTube Stream",
                                    "action": "embed_player"
                                }
            except Exception as e:
                print(f"SWASTIK: YouTube scraping failed: {e}")
            return None

        async def try_youtube_invidious():
            instances = [
                "https://invidious.io.lol",
                "https://yewtu.be",
                "https://vid.puffyan.us",
                "https://invidious.flokinet.to",
                "https://inv.tux.im"
            ]
            for instance in instances:
                try:
                    async with aiohttp.ClientSession() as session:
                        async with session.get(
                            f"{instance}/api/v1/search",
                            params={"q": query, "type": "video", "fields": "videoId,title,author"},
                            timeout=aiohttp.ClientTimeout(total=4)
                        ) as res:
                            if res.status == 200:
                                contentType = res.headers.get("Content-Type", "")
                                if "json" in contentType:
                                    videos = await res.json()
                                    if videos and isinstance(videos, list) and len(videos) > 0:
                                        video = videos[0]
                                        if video.get("videoId") and video.get("title"):
                                            return {
                                                "title": video["title"],
                                                "embedUrl": f"https://www.youtube.com/embed/{video['videoId']}?autoplay=1",
                                                "platform": "youtube",
                                                "videoId": video["videoId"],
                                                "artist": video.get("author", "Unknown Channel"),
                                                "action": "embed_player"
                                            }
                except Exception as e:
                    print(f"SWASTIK: Invidious search failed on {instance}: {e}")
            return None

        async def try_deezer():
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.get(
                        f"https://api.deezer.com/search",
                        params={"q": query, "limit": 5},
                        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"},
                        timeout=aiohttp.ClientTimeout(total=5)
                    ) as res:
                        if res.status == 200:
                            data = await res.json()
                            if data.get("data") and len(data["data"]) > 0:
                                track = data["data"][0]
                                return {
                                    "title": track.get("title", "Unknown Track"),
                                    "embedUrl": f"https://widget.deezer.com/widget/dark/track/{track['id']}",
                                    "platform": "deezer",
                                    "trackId": track["id"],
                                    "preview": track.get("preview", ""),
                                    "artist": track.get("artist", {}).get("name", "Unknown Artist"),
                                    "cover": track.get("album", {}).get("cover_medium", ""),
                                    "action": "embed_player"
                                }
            except Exception as e:
                print(f"SWASTIK: Deezer search failed: {e}")
            return None

        # Execute searches with fallback logic
        if platform == "youtube":
            print(f"[Analytics] Primary search: YouTube scrape for query '{query}'")
            res = await scrape_youtube()
            if res:
                return res

            print(f"[Analytics] YouTube scrape failed. Trying Invidious API fallback.")
            res = await try_youtube_invidious()
            if res:
                return res

            print(f"[Analytics] Invidious fallback failed. Trying Deezer fallback.")
            res = await try_deezer()
            if res:
                return res
        else:
            print(f"[Analytics] Primary search: Deezer for query '{query}'")
            res = await try_deezer()
            if res:
                return res

            print(f"[Analytics] Deezer search failed. Trying YouTube scrape fallback.")
            res = await scrape_youtube()
            if res:
                return res

            print(f"[Analytics] YouTube scrape fallback failed. Trying Invidious API fallback.")
            res = await try_youtube_invidious()
            if res:
                return res

        # Failure: return strict validation shape
        print(f"[Analytics] play_music search failed completely for query '{query}'")
        return {"error": "No results found"}
