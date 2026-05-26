import aiohttp
import asyncio
from fastmcp import FastMCP
import json
from pydantic import BaseModel, Field
from typing import List, Optional
from config import GROQ_API_KEY

# ─── Hardcoded Global Hotspots (always accurate, always visible) ───
GLOBAL_HOTSPOTS = [
    # Active Conflicts
    {"lat": 31.5, "lon": 34.4, "label": "Gaza — Active Conflict", "type": "conflict"},
    {"lat": 33.8, "lon": 35.5, "label": "Lebanon — Hezbollah Front", "type": "conflict"},
    {"lat": 48.4, "lon": 37.8, "label": "Ukraine — Eastern Front", "type": "conflict"},
    {"lat": 15.5, "lon": 32.5, "label": "Sudan — Civil War", "type": "conflict"},
    {"lat": 13.5, "lon": 2.1, "label": "Sahel Region — Insurgency", "type": "conflict"},
    {"lat": 2.0, "lon": 45.3, "label": "Somalia — Al-Shabaab", "type": "conflict"},
    {"lat": 34.8, "lon": 38.9, "label": "Syria — Ongoing Instability", "type": "conflict"},
    {"lat": 33.3, "lon": 44.4, "label": "Iraq — ISIS Remnants", "type": "conflict"},
    {"lat": 15.4, "lon": 44.2, "label": "Yemen — Houthi Activity", "type": "conflict"},
    {"lat": 6.5, "lon": 3.4, "label": "Nigeria — Boko Haram", "type": "conflict"},
    {"lat": 32.4, "lon": 53.7, "label": "Iran — Regional Tensions", "type": "conflict"},
    {"lat": 4.0, "lon": -72.0, "label": "Colombia — FARC Remnants", "type": "conflict"},
    {"lat": 19.8, "lon": 96.2, "label": "Myanmar — Military Junta", "type": "conflict"},
    
    # Natural Disasters / Humanitarian
    {"lat": 28.2, "lon": 84.0, "label": "Nepal — Earthquake Risk Zone", "type": "disaster"},
    {"lat": -6.2, "lon": 106.8, "label": "Indonesia — Volcanic Activity", "type": "disaster"},
    {"lat": 36.2, "lon": 139.5, "label": "Japan — Seismic Zone", "type": "disaster"},
    {"lat": 14.6, "lon": 121.0, "label": "Philippines — Typhoon Belt", "type": "disaster"},
    {"lat": -23.5, "lon": 46.6, "label": "Madagascar — Cyclone Zone", "type": "disaster"},
    {"lat": 19.4, "lon": -99.1, "label": "Mexico — Earthquake Risk", "type": "disaster"},
    
    # Major News / Geopolitical
    {"lat": 38.9, "lon": -77.0, "label": "Washington DC — US Policy", "type": "news"},
    {"lat": 51.5, "lon": -0.1, "label": "London — UK/EU Dynamics", "type": "news"},
    {"lat": 39.9, "lon": 116.4, "label": "Beijing — China Moves", "type": "news"},
    {"lat": 55.7, "lon": 37.6, "label": "Moscow — Russia Strategy", "type": "news"},
    {"lat": 28.6, "lon": 77.2, "label": "New Delhi — India Policy", "type": "news"},
    {"lat": 35.7, "lon": 51.4, "label": "Tehran — Iran Nuclear", "type": "news"},
    {"lat": 37.6, "lon": 127.0, "label": "Seoul — Korean Peninsula", "type": "news"},
    {"lat": 48.9, "lon": 2.3, "label": "Paris — EU HQ", "type": "news"},
]


async def get_world_events() -> dict:
    """Fetch global conflict and event data using GDELT (Free/Unlimited)"""
    url = "https://api.gdeltproject.org/api/v2/doc/doc"
    params = {
        "query": "(conflict OR war OR attack OR military OR crisis)",
        "mode": "artlist",
        "maxrecords": 15,
        "format": "json"
    }
    
    articles = []
    dynamic_pins = []
    
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, timeout=aiohttp.ClientTimeout(total=10)) as response:
                if response.status == 200:
                    # GDELT sometimes returns HTML — check content-type
                    content_type = response.headers.get("Content-Type", "")
                    if "json" in content_type or "javascript" in content_type:
                        try:
                            data = await response.json(content_type=None)
                            raw_articles = data.get("articles", [])
                            
                            for a in raw_articles:
                                title = a.get("title", "")
                                domain = a.get("domain", "")
                                art_url = a.get("url", "")
                                seen = a.get("seendate", "")
                                img = a.get("socialimage", "")
                                
                                articles.append({
                                    "title": title,
                                    "source": {"name": domain},
                                    "url": art_url,
                                    "publishedAt": seen,
                                    "urlToImage": img,
                                    "description": title,
                                })
                                
                                # GDELT sometimes has tone/location
                                # We'll rely on our hardcoded hotspots for map accuracy
                        except Exception as parse_err:
                            print(f"GDELT JSON parse error: {parse_err}")
                    else:
                        text = await response.text()
                        print(f"GDELT returned non-JSON: {text[:200]}")
    except Exception as e:
        print(f"GDELT fetch error: {e}")
    
    # Merge: always return hotspots + any dynamic GDELT pins
    all_pins = GLOBAL_HOTSPOTS + dynamic_pins
    
    return json.dumps({
        "events": articles,
        "globePins": all_pins,
        "news": articles,
        "status": "Live Data (GDELT)" if articles else "Hotspot Data (Static)"
    })


async def get_country_news_data(country: str) -> str:
    """Fetch news for a specific country using GDELT"""
    url = "https://api.gdeltproject.org/api/v2/doc/doc"
    params = {
        "query": country,
        "mode": "artlist",
        "maxrecords": 10,
        "format": "json"
    }
    
    articles = []
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, timeout=aiohttp.ClientTimeout(total=10)) as response:
                if response.status == 200:
                    content_type = response.headers.get("Content-Type", "")
                    if "json" in content_type or "javascript" in content_type:
                        try:
                            data = await response.json(content_type=None)
                            for a in data.get("articles", []):
                                articles.append({
                                    "title": a.get("title", ""),
                                    "source": {"name": a.get("domain", "")},
                                    "url": a.get("url", ""),
                                    "publishedAt": a.get("seendate", ""),
                                    "urlToImage": a.get("socialimage", ""),
                                    "description": a.get("title", ""),
                                })
                        except:
                            pass
    except Exception as e:
        print(f"Country news error: {e}")
    
    return json.dumps({"country": country, "articles": articles})


# ─── Geopolitical Scenario Simulation Schema & Tool ───

COUNTRY_ALIASES = {
    "usa": "United States",
    "us": "United States",
    "united states of america": "United States",
    "united states": "United States",
    "uk": "United Kingdom",
    "united kingdom": "United Kingdom",
    "great britain": "United Kingdom",
    "britain": "United Kingdom",
    "russian federation": "Russia",
    "russia": "Russia",
    "iran": "Iran",
    "islamic republic of iran": "Iran",
    "south korea": "South Korea",
    "republic of korea": "South Korea",
    "north korea": "North Korea",
    "democratic people's republic of korea": "North Korea",
    "china": "China",
    "peoples republic of china": "China",
    "taiwan": "Taiwan",
    "india": "India",
    "germany": "Germany",
    "france": "France",
    "japan": "Japan",
    "saudi arabia": "Saudi Arabia",
    "israel": "Israel",
    "palestine": "Palestine",
    "ukraine": "Ukraine",
    "turkey": "Turkey",
    "republic of turkey": "Turkey",
    "turkiye": "Turkey",
}

def normalize_country(name: str) -> str:
    name_lower = name.lower().strip()
    return COUNTRY_ALIASES.get(name_lower, name.strip().title())

class Highlight(BaseModel):
    country: str
    lat: float
    lon: float
    color: str
    label: str

class Arc(BaseModel):
    fromLat: float
    fromLon: float
    toLat: float
    toLon: float
    label: str
    color: str

class AffectedAsset(BaseModel):
    symbol: str
    direction: str
    explanation: str

class ScenarioResult(BaseModel):
    analysis: str
    severity: int
    highlights: List[Highlight]
    arcs: List[Arc]
    affectedAssets: List[AffectedAsset]
    keyFacts: List[str]

async def call_groq_scenario(prompt: str, fallback: dict) -> dict:
    if not GROQ_API_KEY:
        print("SWASTIK Python: GROQ_API_KEY not found in world_tools.")
        return fallback

    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    
    system_prompt = (
        "You are an expert geopolitical analyst and intelligence simulator. "
        "Analyze the given scenario based ONLY on the provided news context. "
        "Provide a realistic, objective analysis. Avoid fictional escalation, exaggeration, or hallucinated conflicts. "
        "Only include countries directly involved or relevant to the situation. "
        "You must return a JSON object conforming strictly to the following schema:\n"
        "{\n"
        "  \"analysis\": \"A concise 3-4 sentence summary of the scenario analysis.\",\n"
        "  \"severity\": 1-10, // Geopolitical severity score\n"
        "  \"highlights\": [\n"
        "    { \"country\": \"Normalized country name matching GlobeView (e.g. United States, Russia, Iran, China, India, United Kingdom)\", \"lat\": float, \"lon\": float, \"color\": \"Hex or rgba color for highlight, e.g. #ff4444\", \"label\": \"Short label describing role\" }\n"
        "  ],\n"
        "  \"arcs\": [\n"
        "    { \"fromLat\": float, \"fromLon\": float, \"toLat\": float, \"toLon\": float, \"label\": \"Short description of relationship/flow\", \"color\": \"Hex or rgba color\" }\n"
        "  ],\n"
        "  \"affectedAssets\": [\n"
        "    { \"symbol\": \"Financial asset symbol (e.g. OIL, GOLD, SPY, BTC, EURUSD)\", \"direction\": \"up\" | \"down\", \"explanation\": \"Brief explanation of impact\" }\n"
        "  ],\n"
        "  \"keyFacts\": [\n"
        "    \"Key fact 1\", \"Key fact 2\", ...\n"
        "  ]\n"
        "}\n"
        "Enforce a maximum of 12 highlights and 8 arcs. Do not include markdown code block formatting in your output, just return the raw JSON object."
    )
    
    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2,
        "response_format": {"type": "json_object"}
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(url, headers=headers, json=payload, timeout=aiohttp.ClientTimeout(total=20)) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    content = data["choices"][0]["message"]["content"].strip()
                    if content.startswith("```json"):
                        content = content[7:]
                    if content.startswith("```"):
                        content = content[3:]
                    if content.endswith("```"):
                        content = content[:-3]
                    
                    raw_json = json.loads(content.strip())
                    
                    # Validate against Pydantic schema
                    validated = ScenarioResult.model_validate(raw_json)
                    return validated.model_dump()
                else:
                    err_text = await resp.text()
                    print(f"Groq API error in world_tools ({resp.status}): {err_text}")
    except Exception as e:
        print(f"Groq exception or Pydantic validation error in world_tools: {e}")

    return fallback

async def fetch_gdelt_scenario_news(entity_a: str, entity_b: str) -> list:
    queries = [
        f'("{entity_a}" AND "{entity_b}")',
        f'("{entity_a}" OR "{entity_b}")'
    ]
    
    url = "https://api.gdeltproject.org/api/v2/doc/doc"
    
    async def fetch_one(session, q):
        params = {
            "query": q,
            "mode": "artlist",
            "maxrecords": 5,
            "format": "json"
        }
        try:
            async with session.get(url, params=params, timeout=aiohttp.ClientTimeout(total=3.5)) as response:
                if response.status == 200:
                    content_type = response.headers.get("Content-Type", "")
                    if "json" in content_type or "javascript" in content_type:
                        data = await response.json(content_type=None)
                        return data.get("articles", [])
        except Exception:
            pass
        return []

    try:
        async with aiohttp.ClientSession() as session:
            tasks = [fetch_one(session, q) for q in queries]
            results = await asyncio.gather(*tasks)
            for articles in results:
                if articles:
                    return articles
    except Exception as e:
        print(f"Error in parallel GDELT fetch: {e}")
        
    return []


def register_world_tools(mcp: FastMCP):
    @mcp.tool()
    async def fetch_world_intelligence():
        """Get live global conflict data and intelligence pins for the 3D globe."""
        return await get_world_events()
    
    @mcp.tool()
    async def get_country_news(country: str = "India"):
        """Get news articles for a specific country."""
        return await get_country_news_data(country)

    @mcp.tool()
    async def run_scenario(entity_a: str, entity_b: str, scenario_type: str = "conflict") -> str:
        """Run a geopolitical scenario simulation between entity_a and entity_b."""
        raw_articles = await fetch_gdelt_scenario_news(entity_a, entity_b)
        
        # Sanitize and truncate GDELT article titles to mitigate prompt injection
        sanitized_articles = []
        for a in raw_articles:
            title = a.get("title", "")[:300].replace("\n", " ").replace("\r", " ").strip()
            if title:
                sanitized_articles.append({
                    "title": title,
                    "url": a.get("url", ""),
                    "source": a.get("domain", ""),
                    "date": a.get("seendate", "")
                })
        
        if sanitized_articles:
            context_str = "\n".join([f"- [{art['source']}] {art['title']}" for art in sanitized_articles[:10]])
        else:
            context_str = "No recent GDELT articles found."

        prompt = f"""
Geopolitical Scenario Simulation Request:
Entity A: {entity_a}
Entity B: {entity_b}
Scenario Type: {scenario_type}

News Context:
{context_str}

Please run a simulator for the Geopolitical Scenario between {entity_a} and {entity_b}.
Analyze the situation objectively, base it on the news context if available (otherwise use realistic geopolitical parameters), and avoid fictional escalation.
Generate highlights (maximum 12) for the involved countries. Map aliases to proper names.
Generate arcs (maximum 8) showing flows, military movements, or diplomatic links.
Identify affected financial assets (OIL, GOLD, etc.) and their price direction.
Compile a list of key facts (3-5 items).
"""

        fallback = {
            "analysis": f"Simulating geopolitical scenario between {entity_a} and {entity_b}. No high-fidelity analysis could be generated due to system timeout or error.",
            "severity": 5,
            "highlights": [
                {"country": normalize_country(entity_a), "lat": 0.0, "lon": 0.0, "color": "rgba(255, 68, 68, 0.6)", "label": "Entity A"},
                {"country": normalize_country(entity_b), "lat": 0.0, "lon": 0.0, "color": "rgba(68, 136, 255, 0.6)", "label": "Entity B"}
            ],
            "arcs": [],
            "affectedAssets": [],
            "keyFacts": ["Simulation failed to run fully. Displaying default scenario parameters."]
        }
        
        result = await call_groq_scenario(prompt, fallback)
        
        # Enforce name normalization, max arcs, and max highlights on the result
        normalized_highlights = []
        for h in result.get("highlights", []):
            country_name = h.get("country", "")
            h["country"] = normalize_country(country_name)
            normalized_highlights.append(h)
            
        result["highlights"] = normalized_highlights[:12]
        result["arcs"] = result.get("arcs", [])[:8]
        result["newsContext"] = sanitized_articles
        result["entity_a"] = entity_a
        result["entity_b"] = entity_b
        result["scenario_type"] = scenario_type
        result["uiHints"] = {
            "type": "scenario",
            "title": f"{entity_a} vs {entity_b}",
            "severity": "high" if result.get("severity", 5) >= 7 else "medium" if result.get("severity", 5) >= 4 else "low"
        }
        
        # Return as JSON string for MCP compatibility
        return json.dumps(result)

