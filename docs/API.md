# SWASTIK — API Reference
**Project:** Swastik | **Version:** 3.0 | **Backend:** Firebase

---

## Part A: Next.js API Routes

All routes in /app/api/. Auth: verify Firebase session cookie via Admin SDK on every route.

---

### A1. /api/chat — LLM Streaming

```
POST /api/chat
Auth: Firebase session cookie
Response: Server-Sent Events stream
```

Request:
```json
{ "message": "explain HashMap in Java", "sessionId": "uuid", "mode": "student", "emotion": "calm" }
```

SSE stream events:
```
data: {"type":"text","content":"Yes boss. "}
data: {"type":"tool_call","tool":"explain_code","input":{...}}
data: {"type":"tool_result","tool":"explain_code","data":{...}}
data: {"type":"visual_trigger","visual":"CODE_PANEL","data":{...}}
data: {"type":"done","tokens":342}
```

Flow:
1. Verify Firebase session
2. Read last 20 messages from Firestore users/{uid}/conversations
3. Read user memory from users/{uid}/memory
4. Build SWASTIK system prompt (from AI_instructions.md)
5. Call Groq with streaming + tool definitions
6. On tool_call: POST to /api/mcp, get result, continue
7. Stream response tokens to browser
8. On complete: save to Firestore users/{uid}/conversations

---

### A2. /api/stt — Sarvam Speech-to-Text

```
POST /api/stt
Content-Type: multipart/form-data
Fields: audio (Blob), language (string, default "en-IN")
```

Response:
```json
{ "transcript": "play kesariya song", "confidence": 0.97 }
```

Implementation:
```typescript
const res = await fetch('https://api.sarvam.ai/speech-to-text', {
  method: 'POST',
  headers: { 'api-subscription-key': process.env.SARVAM_API_KEY },
  body: formData  // audio file + model: saaras:v2 + language_code
})
```

---

### A3. /api/tts — Sarvam Text-to-Speech

```
POST /api/tts
Body: { text: string, voice?: string }
```

Response:
```json
{ "audioChunks": ["base64wav1", "base64wav2"], "format": "wav" }
```

Implementation: splits text into sentences, calls Sarvam TTS for each.
Frontend plays chunks sequentially as they arrive.

---

### A4. /api/mcp — FastMCP Tool Proxy

```
POST /api/mcp
Body: { tool: string, input: object, userId: string }
```

Proxies to Python FastMCP server at MCP_SERVER_URL.
Returns tool result as JSON.

---

### A5. /api/auth/face-login — Face Recognition

```
POST /api/auth/face-login
Body: { descriptor: number[], uid: string }
```

Flow:
1. Fetch stored descriptor from Firebase Storage: users/{uid}/face-descriptor.json
2. Compute Euclidean distance between descriptors
3. If distance < 0.6: create Firebase custom token via adminAuth.createCustomToken(uid)
4. Return { token, distance, match: true }

Frontend: signInWithCustomToken(auth, token)

---

### A6. /api/auth/face-register — Store Face Descriptor

```
POST /api/auth/face-register
Body: { descriptor: number[] }
Auth: Firebase session required
```

Saves descriptor JSON to Firebase Storage: users/{uid}/face-descriptor.json

---

### A7. /api/goals — Goals CRUD

```
GET    /api/goals           → list active goals from Firestore
POST   /api/goals           → create new goal
PATCH  /api/goals/:id       → update progress/status/milestones
DELETE /api/goals/:id       → delete goal
```

---

### A8. /api/tasks — Daily Tasks

```
GET  /api/tasks             → today's tasks from Firestore
POST /api/tasks/generate    → Groq generates 3 tasks from goals + weak areas
PATCH /api/tasks/:id        → mark done/skipped → triggers updateStreak()
```

---

### A9. /api/reminders — Reminders

```
GET    /api/reminders       → upcoming reminders (status=pending)
POST   /api/reminders       → create (parses natural language datetime)
PATCH  /api/reminders/:id   → dismiss / snooze
DELETE /api/reminders/:id   → delete
```

---

### A10. /api/dsa — DSA Engine

```
GET  /api/dsa/daily         → today's 3 problems (personalised by weak area)
POST /api/dsa/attempt       → submit solution → updates Firestore + streak
GET  /api/dsa/stats         → user stats (solved count by topic, weak areas)
```

Response for daily:
```json
{
  "problems": [
    { "slug": "two-sum", "difficulty": "easy", "topic": "arrays" },
    { "slug": "longest-substring", "difficulty": "medium", "topic": "strings" },
    { "slug": "coin-change", "difficulty": "hard", "topic": "dp" }
  ],
  "weakTopic": "dp",
  "message": "Focus on DP today boss — you have skipped it 3 times."
}
```

---

### A11. /api/world — World Intelligence

```
GET /api/world/events    → ACLED + GDELT conflict events with lat/lon
GET /api/world/news      → NewsAPI + GDELT articles
GET /api/world/markets   → Finnhub quotes (Sensex, Nifty, BTC, Gold)
GET /api/world/weather   → OpenWeatherMap for user city
```

---

### A12. /api/youtube — YouTube Video Search

```
GET /api/youtube?q=kesariya+song&limit=3
Auth: Firebase session
```

Calls YouTube Data API v3 search endpoint.
Returns:
```json
{
  "videos": [
    { "videoId": "abc123", "title": "Kesariya", "thumbnail": "...", "channelName": "T-Series" }
  ]
}
```

---

### A13. /api/spotify — Spotify Track Search

```
GET /api/spotify?q=arijit+singh&type=track&limit=1
Auth: Firebase session
```

Flow:
1. Get client credentials token from Spotify accounts API (cache for 55 min)
2. Search Spotify /v1/search API
3. Return trackId + embedUrl

```json
{
  "trackId": "xyz789",
  "embedUrl": "https://open.spotify.com/embed/track/xyz789",
  "title": "Tum Hi Ho",
  "artist": "Arijit Singh"
}
```

---

### A14. /api/profile — User Profile

```
GET   /api/profile          → reads users/{uid} Firestore document
PATCH /api/profile          → updates displayName, mode, city etc.
```

---

### A15. /api/memory — User Memory

```
GET    /api/memory          → all memory facts for current user
POST   /api/memory          → add/update a fact
DELETE /api/memory/:key     → delete specific fact
```

---

## Part B: FastMCP Python Tool Server (port 8000)

### B1. get_time(timezone="Asia/Kolkata")
Returns current time, date, day for any timezone.

### B2. get_weather(city, units="metric")
OpenWeatherMap current + 3-day forecast.

### B3. get_news(query="", region="global", limit=5)
NewsAPI + GDELT fallback. Returns articles + globe pin coordinates.

### B4. search_web(query, limit=5)
General web search results.

### B5. get_world_events()
ACLED conflict data with lat/lon. GDELT events. Returns globe pin data.

### B6. get_market_data(symbols=["SENSEX","NIFTY","BTC","GOLD"])
Finnhub quotes for any symbol.

### B7. open_app(app_name)
Returns { webUrl, deepLink, supportsEmbed, action: "open_tab" }
60+ apps mapped. Frontend calls smartOpen() with result.

### B8. play_music(query, platform="youtube")
YouTube: searches Data API v3 → returns embedUrl for InlinePlayer.
Spotify: gets token → searches API → returns embed URL.

### B9. send_message(platform, recipient, message, user_id)
WhatsApp: looks up contact phone in Firebase memory → builds wa.me URL.
Gmail: builds Gmail compose URL.
ALWAYS returns requiresConfirmation: true.

### B10. set_reminder(user_id, title, datetime_str, repeat="none")
Parses natural language datetime. Writes to Firebase users/{uid}/reminders.

### B11. explain_code(code, language="java", level="auto")
Calls Groq → returns JSON steps array for CodePanel.tsx annotations.

### B12. debug_code(code, error_message, language="java")
Calls Groq → returns { rootCause, fixedCode, explanation, preventionTip }.

### B13. get_dsa_problem(topic="auto", difficulty="auto")
Reads Firebase users/{uid}/memory for weak_topic.
Queries Firestore dsa_problems collection.

### B14. remember_fact(user_id, key, value, category)
Writes to Firebase users/{uid}/memory/{key}.

### B15. recall_memory(user_id)
Reads all Firebase users/{uid}/memory documents.
Called at start of every conversation session.

### B16. run_scenario(entity_a, entity_b, scenario_type="conflict")
ACLED + news data + Groq analysis.
Returns { analysis, highlights, arcs, marketImpact }.

---

## Part C: External APIs

| API | Base URL | Auth | Free |
|-----|---------|------|------|
| Sarvam STT | api.sarvam.ai/speech-to-text | api-subscription-key header | Yes |
| Sarvam TTS | api.sarvam.ai/text-to-speech | api-subscription-key header | Yes |
| Groq | api.groq.com/openai/v1 | Bearer token | 14,400 TPM |
| NewsAPI | newsapi.org/v2 | ?apiKey= | 100/day |
| GDELT | api.gdeltproject.org/api/v2 | None | Unlimited |
| Finnhub | finnhub.io/api/v1 | ?token= | 60/min |
| OpenWeatherMap | api.openweathermap.org/data/2.5 | ?appid= | 1000/day |
| ACLED | api.acleddata.com/acled/read | ?key=&email= | Free |
| YouTube Data v3 | googleapis.com/youtube/v3 | ?key= | 10k units/day |
| Spotify accounts | accounts.spotify.com/api/token | Basic base64 | Free |
| Spotify search | api.spotify.com/v1/search | Bearer token | Free |
