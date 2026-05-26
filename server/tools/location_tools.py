
import aiohttp

async def get_coordinates(query: str) -> dict:
    """Use Nominatim (OpenStreetMap free geocoder) to find lat/lon for a location."""
    try:
        url = "https://nominatim.openstreetmap.org/search"
        params = {
            "q": query,
            "format": "json",
            "limit": 1,
        }
        headers = {"User-Agent": "SWASTIK-AI/1.0"}
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, headers=headers, timeout=aiohttp.ClientTimeout(total=8)) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    if data:
                        result = data[0]
                        return {
                            "lat": float(result["lat"]),
                            "lon": float(result["lon"]),
                            "label": result.get("display_name", query).split(",")[0],
                            "zoom": 12,
                        }
    except Exception as e:
        print(f"Geocoding error: {e}")
    return {"lat": 18.5204, "lon": 73.8567, "label": query, "zoom": 10}


def register_location_tools(mcp):
    @mcp.tool()
    async def get_location(query: str) -> dict:
        """Get geographical coordinates for a place to show on a dark map. Use for 'where is X?' queries."""
        return await get_coordinates(query)
