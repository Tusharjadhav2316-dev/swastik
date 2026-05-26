# SWASTIK — Tech Stack
**Project:** Swastik | **Version:** 3.0 | **Budget:** ~$0/month (all free tiers)

---

## 1. Frontend (Fresh swastik/ project — NOT jarvis-ai-1)

| Tool | Version | Role |
|------|---------|------|
| Next.js | 15.x | Full-stack, App Router, API routes, SSR |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Utility-first styling |
| shadcn/ui | latest | Component library |
| Recharts | 2.x | Charts + graphs (auto-rendered) |
| lucide-react | 0.454 | Icons for app cards + UI |

### New packages to install
```bash
npm install firebase firebase-admin
npm install ogl framer-motion
npm install globe.gl
npm install leaflet react-leaflet @types/leaflet
npm install face-api.js
npm install shiki
npm install zustand swr
npm install openai
npm install html2canvas
npm install @picovoice/porcupine-web
npm install recharts lucide-react
npx shadcn@latest init
```

---

## 2. Backend: Firebase (replaces Supabase entirely)

| Service | Purpose | Free limit |
|---------|---------|-----------|
| Firebase Auth | User login (email + face + WebAuthn) | 10k users/month |
| Firestore | NoSQL database — all app data | 1GB storage |
| Firebase Storage | Face descriptors, user avatars | 5GB storage |
| Firebase FCM | Push notifications for reminders | Free |
| Firebase Admin SDK | Server-side auth + Firestore | Free |

### Firebase vs Supabase — why Firebase
- NoSQL Firestore = no SQL migrations, collections auto-created on first write
- Firebase Admin SDK available in both Node.js AND Python (for FastMCP server)
- Firebase FCM = built-in push notifications (Supabase needs third-party)
- Firebase Storage = simpler face descriptor storage
- Google Cloud ecosystem = YouTube API integration is seamless

### Firebase client (/lib/firebase.ts)
```typescript
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const app = getApps().length === 0
  ? initializeApp({
      apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    })
  : getApps()[0]

export const auth    = getAuth(app)
export const db      = getFirestore(app)
export const storage = getStorage(app)
```

---

## 3. Voice Pipeline

| Component | Service | Free |
|-----------|---------|------|
| Wake word | Picovoice Porcupine (browser WASM) | Yes |
| STT | Sarvam AI — saaras:v2 | Yes |
| LLM | Groq — llama-3.1-70b-versatile | 14,400 TPM |
| TTS | Sarvam AI — bulbul:v1 | Yes |
| Fallback STT | window.webkitSpeechRecognition | Free always |
| Fallback TTS | window.speechSynthesis | Free always |

---

## 4. Language Model: Groq

```
Base URL: https://api.groq.com/openai/v1
SDK:      openai npm package (just change baseURL)
Free:     14,400 TPM, 30 RPM

Models:
  llama-3.1-70b-versatile  → Complex reasoning, tool calling, coding
  llama-3.1-8b-instant     → Fast fallback for simple queries
```

---

## 5. Tool Server: FastMCP (Python)

```bash
pip install fastmcp groq httpx python-dotenv firebase-admin aiohttp beautifulsoup4
```

```
Transport: SSE on port 8000
Tools:     15 tools across 6 tool files
Firebase:  firebase-admin SDK for Python reads/writes Firestore
```

### Tool files
```
server/tools/
├── system_tools.py    # get_time, get_system_info
├── web_tools.py       # get_news, search_web (NewsAPI + GDELT)
├── world_tools.py     # get_world_events (ACLED), run_scenario
├── market_tools.py    # get_market_data (Finnhub)
├── weather_tools.py   # get_weather (OpenWeatherMap)
├── app_tools.py       # open_app (60+ apps), send_message, play_music
├── study_tools.py     # explain_code, debug_code, get_dsa_problem
├── memory_tools.py    # remember_fact, recall_memory (Firebase)
└── reminder_tools.py  # set_reminder, get_reminders (Firebase)
```

---

## 6. App Launching: 3-Tier Strategy

```typescript
// /lib/app-launcher.ts
function smartOpen(app: AppConfig) {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

  if (isMobile && app.deepLink) {
    // Try native app first, fallback to web after 2 seconds
    const timer = setTimeout(() => window.open(app.webUrl, '_blank'), 2000)
    window.addEventListener('blur', () => clearTimeout(timer), { once: true })
    window.location.href = app.deepLink
  } else {
    window.open(app.webUrl, '_blank')
  }
}
```

---

## 7. Media: YouTube + Spotify APIs

| Service | Purpose | Free |
|---------|---------|------|
| YouTube Data API v3 | Search videos by query, get videoId | 10,000 units/day |
| Spotify Web API | Search tracks, get trackId for embed | Generous free limits |

### Music flow
```
Voice: "play Kesariya"
  → play_music("Kesariya", "youtube")
  → YouTube search API → videoId
  → embedUrl = youtube.com/embed/{videoId}?autoplay=1
  → InlinePlayer.tsx renders iframe in VisualPanel
  → User hears music inside SWASTIK
```

---

## 8. External APIs Summary

| API | Purpose | Free limit | Key env var |
|-----|---------|-----------|-------------|
| Firebase | DB + Auth + Storage | Free (Spark) | 6 NEXT_PUBLIC vars |
| Groq | LLM | 14,400 TPM | GROQ_API_KEY |
| Sarvam AI | STT + TTS | Free plan | SARVAM_API_KEY |
| NewsAPI | News articles | 100/day | NEWSAPI_KEY |
| GDELT | Global events | Unlimited | none |
| Finnhub | Markets | 60/min | FINNHUB_KEY |
| OpenWeatherMap | Weather | 1000/day | OPENWEATHER_KEY |
| ACLED | Conflicts | Free (research) | ACLED_KEY + ACLED_EMAIL |
| Picovoice | Wake word | Free non-commercial | NEXT_PUBLIC_PICOVOICE_ACCESS_KEY |
| YouTube Data v3 | Music search | 10,000 units/day | YOUTUBE_API_KEY |
| Spotify Web API | Music search + embed | Free | SPOTIFY_CLIENT_ID + SPOTIFY_CLIENT_SECRET |

---

## 9. Hosting

| Service | What | Cost |
|---------|------|------|
| Vercel | Next.js frontend | Free (hobby) |
| Railway | Python FastMCP server | ~$3-5/month ($5 credit) |
| Cloudflared | Dev HTTPS tunnel | Free always |

---

## 10. MCP Servers in Swastik

| MCP | Purpose | When to use |
|-----|---------|------------|
| Stitch | UI/design generation | Day 2 (design), every UI day |
| GitHub | Repo + commits + push | Day 1 (create repo), end of every day |
| Firebase | Firestore read/write | Day 1 (setup), Day 13 (seed DSA problems) |

---

## 11. Complete .env.local

```bash
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=swastik-Swastik.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=swastik-Swastik
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=swastik-Swastik.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abcdef

# Firebase Admin (server only — encode service account as base64)
FIREBASE_SERVICE_ACCOUNT_B64=eyJ0eXBlIjoic2VydmljZV9hY2NvdW50...

# LLM
GROQ_API_KEY=gsk_xxxx

# Voice
SARVAM_API_KEY=your_key

# News + World
NEWSAPI_KEY=your_key
FINNHUB_KEY=your_key
OPENWEATHER_KEY=your_key
ACLED_KEY=your_key
ACLED_EMAIL=your@email.com

# Wake word
NEXT_PUBLIC_PICOVOICE_ACCESS_KEY=your_key

# Media
YOUTUBE_API_KEY=AIzaSy_your_youtube_key
SPOTIFY_CLIENT_ID=your_spotify_id
SPOTIFY_CLIENT_SECRET=your_spotify_secret

# MCP Server
MCP_SERVER_URL=http://localhost:8000
```
