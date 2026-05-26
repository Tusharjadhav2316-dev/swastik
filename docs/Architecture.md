# SWASTIK — System Architecture
**Project:** Swastik | **Version:** 2.0

---

## 1. High-Level Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER'S BROWSER                                │
│                                                                      │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────────────────┐ │
│  │  VOICE LAYER  │  │  UI / DISPLAY │  │  STATE MANAGEMENT        │ │
│  │               │  │               │  │                          │ │
│  │ Porcupine     │  │ Next.js 15    │  │ Zustand store:           │ │
│  │ Wake word     │  │ App Router    │  │  - voiceState            │ │
│  │               │  │               │  │  - currentMode           │ │
│  │ MediaRecorder │  │ Globe.gl      │  │  - conversation          │ │
│  │ Audio capture │  │ Recharts      │  │  - userMemory            │ │
│  │               │  │ Leaflet.js    │  │  - goals + tasks         │ │
│  │ Sarvam STT    │  │ Shiki         │  │  - worldData             │ │
│  │ (via API)     │  │ Plasma (OGL)  │  │                          │ │
│  │               │  │ face-api.js   │  │ SWR for server data      │ │
│  │ Sarvam TTS    │  │               │  │                          │ │
│  │ (via API)     │  │               │  │                          │ │
│  └──────┬────────┘  └──────┬────────┘  └──────────────────────────┘ │
│         │                  │                                          │
└─────────┼──────────────────┼──────────────────────────────────────── ┘
          │                  │
          ▼                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     NEXT.JS API LAYER (Vercel)                       │
│                                                                      │
│  /api/chat    → Groq LLM (streaming SSE)                            │
│  /api/stt     → Sarvam STT proxy                                    │
│  /api/tts     → Sarvam TTS proxy                                    │
│  /api/mcp     → FastMCP tool proxy                                  │
│  /api/news    → NewsAPI + GDELT aggregator                          │
│  /api/world   → ACLED + ADS-B + market aggregator                  │
│  /api/dsa     → DSA engine (reads Firebase)                         │
│  /api/memory  → User memory CRUD                                    │
│  /api/auth    → Face recognition verify                             │
│                                                                      │
└─────────────────────┬──────────────────────┬───────────────────────┘
                      │                      │
          ┌───────────┘                      └──────────────┐
          ▼                                                  ▼
┌─────────────────────┐                    ┌────────────────────────────┐
│  FASTMCP SERVER      │                    │  SUPABASE                  │
│  (Python / Railway) │                    │  (PostgreSQL + Auth)        │
│                      │                    │                            │
│  Tools:              │                    │  Tables:                   │
│  - get_world_news    │                    │  profiles                  │
│  - get_world_events  │                    │  conversations             │
│  - open_app          │                    │  user_memory               │
│  - send_message      │                    │  goals                     │
│  - set_reminder      │                    │  daily_tasks               │
│  - get_dsa_problem   │                    │  study_sessions            │
│  - explain_code      │                    │  reminders                 │
│  - debug_code        │                    │  dsa_problems              │
│  - run_scenario      │                    │  streaks                   │
│  - remember_fact     │◄──────────────────►│  app_settings              │
│  - search_web        │                    │                            │
│  - get_weather       │                    │  Auth: email + WebAuthn    │
│  - get_market_data   │                    │  Realtime: reminders sync  │
│                      │                    │  Storage: face descriptors │
│  Calls:              │                    │                            │
│  → Groq LLM          │                    └────────────────────────────┘
│  → NewsAPI           │
│  → GDELT             │
│  → Finnhub           │
│  → OpenWeatherMap    │
│  → ACLED             │
│  → ADS-B Exchange    │
└─────────────────────┘
```

---

## 2. Voice Pipeline — Detailed Flow

```
┌──────────────┐
│  User speaks  │
└──────┬───────┘
       │ Audio captured by MediaRecorder API
       ▼
┌──────────────────────────────────────┐
│  Picovoice Porcupine (browser WASM)  │
│  Listening for "Hey Swastik"...      │
│  → Detected → triggers pipeline      │
└──────┬───────────────────────────────┘
       │ Wake word confirmed
       ▼
┌──────────────────────────────────────┐
│  MediaRecorder continues capturing   │
│  Silence detection → stop recording  │
│  Audio blob: audio/webm, ~2-10 sec   │
└──────┬───────────────────────────────┘
       │ Audio blob
       ▼
┌──────────────────────────────────────┐
│  POST /api/stt                       │
│  → Sarvam AI saaras:v2               │
│  → Returns: transcript string        │
└──────┬───────────────────────────────┘
       │ "what is happening in the world"
       ▼
┌──────────────────────────────────────┐
│  POST /api/chat                      │
│  → Build context:                    │
│    - System prompt (SWASTIK persona) │
│    - Last 20 messages from history   │
│    - User memory facts               │
│    - Current mode (student/work...)  │
│  → Send to Groq llama-3.1-70b        │
│  → Groq decides: tool call needed?   │
└──────┬───────────────────────────────┘
       │
       ├──── NO TOOL NEEDED ─────────────────────────────────┐
       │     (direct answer)                                  │
       │                                                      ▼
       │                                        Stream text tokens to frontend
       │
       └──── TOOL CALL NEEDED ─────────────────┐
             e.g. get_world_news()              │
             e.g. open_app("whatsapp")          │
             e.g. get_dsa_problem()             │
                                                ▼
                              ┌──────────────────────────────┐
                              │  POST /api/mcp               │
                              │  → FastMCP Python server      │
                              │  → Executes tool              │
                              │  → Returns structured data    │
                              └──────────┬───────────────────┘
                                         │ Tool result
                                         ▼
                              ┌──────────────────────────────┐
                              │  Groq synthesises response    │
                              │  using tool data              │
                              │  → Streams final text         │
                              └──────────┬───────────────────┘
                                         │
       ┌─────────────────────────────────┘
       │ Final text response (streaming)
       ▼
┌──────────────────────────────────────┐
│  Frontend receives stream            │
│  → Renders text in chat bubble       │
│  → Triggers visual (globe/chart/map) │
│    based on tool_call type           │
│  → Saves to Firebase conversations   │
└──────┬───────────────────────────────┘
       │ Text response
       ▼
┌──────────────────────────────────────┐
│  POST /api/tts                       │
│  → Sarvam AI bulbul:v1               │
│  → Sentence by sentence              │
│  → Each chunk plays as it arrives    │
└──────┬───────────────────────────────┘
       │ Audio plays
       ▼
┌──────────────────────────────────────┐
│  Voice Orb: SPEAKING animation       │
│  User hears SWASTIK respond          │
│  Ready for next command              │
└──────────────────────────────────────┘
```

---

## 3. Tool Execution → Visual Rendering

When a tool is called, the frontend automatically renders the correct visual:

```typescript
// /lib/visual-router.ts

const TOOL_TO_VISUAL: Record<string, string> = {
  'get_world_news':    'NEWS_CARDS',     // → News card panel slides in
  'get_world_events':  'GLOBE_PINS',     // → Globe.gl pins populate
  'get_market_data':   'MARKET_CHART',   // → Recharts line/bar chart
  'get_weather':       'WEATHER_CARD',   // → Weather card component
  'run_scenario':      'GLOBE_SCENARIO', // → Globe highlights + arcs
  'get_dsa_problem':   'CODE_PANEL',     // → DSA problem panel
  'explain_code':      'CODE_ANNOTATE',  // → Annotated code with steps
  'debug_code':        'CODE_DIFF',      // → Before/after diff view
  'open_app':          'APP_LAUNCH',     // → Confirmation modal + open tab
  'send_message':      'MSG_COMPOSE',    // → Message preview + confirm
  'set_reminder':      'REMINDER_CARD',  // → Reminder confirmation card
  'search_web':        'SEARCH_RESULTS', // → Web result cards
}

export function routeVisual(toolName: string, toolData: any) {
  const visualType = TOOL_TO_VISUAL[toolName]
  // Dispatch to correct display component
  useVisualStore.setState({ activeVisual: visualType, visualData: toolData })
}
```

---

## 4. State Management Architecture

```typescript
// /stores/swastik-store.ts — Zustand global store

interface SwastikStore {
  // Voice state
  voiceState: 'idle' | 'wake' | 'listening' | 'processing' | 'speaking' | 'error'
  transcript: string
  isMuted: boolean
  
  // Conversation
  messages: Message[]
  sessionId: string
  isStreaming: boolean
  
  // Active visual
  activeVisual: VisualType | null
  visualData: any
  
  // World intelligence
  globePins: GlobePin[]
  activeScenario: Scenario | null
  marketData: MarketData | null
  
  // User context
  currentMode: 'student' | 'work' | 'chill'
  userMemory: MemoryFact[]
  todaysTasks: Task[]
  activeGoals: Goal[]
  streak: number
  
  // App state
  isLoading: boolean
  error: string | null
  
  // Actions
  setVoiceState: (state: VoiceState) => void
  addMessage: (msg: Message) => void
  setActiveVisual: (type: VisualType, data: any) => void
  setMode: (mode: Mode) => void
  updateStreak: () => void
}
```

---

## 5. Authentication Flow

```
FACE RECOGNITION LOGIN:
┌─────────────────────────────────────────────────────────────┐
│  1. User visits /login                                       │
│  2. Camera activates (getUserMedia)                          │
│  3. face-api.js loads TensorFlow models (lazy, cached)       │
│  4. Real-time face detection loop starts                     │
│  5. Face detected → compute 128D descriptor                  │
│  6. POST /api/auth/face-login { descriptor: [...] }         │
│  7. Server: fetch stored descriptor from Firebase Storage    │
│  8. Compute Euclidean distance                               │
│  9. distance < 0.6 → MATCH                                  │
│  10. Create Firebase session → set HttpOnly cookie           │
│  11. Redirect to /dashboard                                  │
│  12. SWASTIK speaks: "Identity confirmed. Welcome back, boss."│
└─────────────────────────────────────────────────────────────┘

WEBAUTHN (FINGERPRINT / FACE ID):
┌─────────────────────────────────────────────────────────────┐
│  Registration:                                               │
│  1. User clicks fingerprint icon                             │
│  2. navigator.credentials.create({ publicKey: options })    │
│  3. Device prompts: Touch ID / Windows Hello / Face ID      │
│  4. Credential stored in Firebase (credential ID + public key)│
│                                                              │
│  Login:                                                      │
│  1. navigator.credentials.get({ publicKey: options })       │
│  2. Device biometric check                                   │
│  3. Verify signature on server                               │
│  4. Grant Firebase session                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Multi-Device Sync Architecture

```
Device A (Phone)                    Device B (Laptop)
     │                                    │
     │ User sets reminder                  │
     ▼                                    │
Firebase reminders table                  │
     │                                    │
     │ Realtime CHANGE event              │
     ├──────────────────────────────────► │
     │                                    ▼
     │                           Firebase Realtime subscription
     │                           → Triggers notification
     │                           → SWASTIK speaks reminder
     │
     
Device A: "Open my notes"
     ▼
Firebase Realtime channel: 'device-sync-{userId}'
     ▼
Broadcast: { action: 'open_url', url: 'https://notion.so/...' }
     ▼
Device B receives → opens URL in tab
```

---

## 7. Offline Architecture

```
Service Worker (/public/sw.js)
├── Cache strategy: Stale-While-Revalidate for static assets
├── Cache strategy: Cache-First for face-api.js models (large, rarely change)
├── Background sync: Queue failed API calls → retry when online
├── Push notifications: Handle reminder notifications offline
└── Offline fallback: /offline.html with cached conversation display

IndexedDB (via idb library):
├── last_50_responses: Cache last 50 LLM responses
├── face_descriptor: User's face data (never sent to server in privacy mode)
├── pending_reminders: Reminders to fire when notification service unavailable
└── offline_notes: Notes created while offline → sync when reconnected
```

---

## 8. Folder Structure

```
swastik/ (renamed to swastik/)
├── app/
│   ├── layout.tsx              # Root layout with Plasma ambient bg
│   ├── page.tsx                # Boot sequence → redirect to /login
│   ├── (auth)/
│   │   ├── login/page.tsx      # Face scan + WebAuthn + fallback form
│   │   └── register/page.tsx   # Face capture + goal setup onboarding
│   ├── (app)/
│   │   ├── layout.tsx          # App shell: sidebar + header + voice bar
│   │   ├── dashboard/page.tsx  # Morning brief + tasks + stats
│   │   ├── chat/page.tsx       # Main voice chat + visual panel
│   │   ├── world/page.tsx      # 3D globe full screen
│   │   ├── code/page.tsx       # Coding lab: explain + debug + DSA
│   │   ├── tasks/page.tsx      # Daily tasks + goals manager
│   │   ├── settings/page.tsx   # Voice, mode, privacy settings
│   │   └── profile/page.tsx    # Profile + face re-enrol
│   └── api/
│       ├── chat/route.ts
│       ├── stt/route.ts
│       ├── tts/route.ts
│       ├── mcp/route.ts
│       ├── news/route.ts
│       ├── world/route.ts
│       ├── dsa/route.ts
│       ├── memory/route.ts
│       ├── goals/route.ts
│       ├── tasks/route.ts
│       ├── reminders/route.ts
│       └── auth/route.ts
├── components/
│   ├── swastik/
│   │   ├── VoiceOrb.tsx        # The main interaction orb
│   │   ├── ChatBubble.tsx      # Message bubbles
│   │   ├── VisualPanel.tsx     # Switches between visual types
│   │   └── ModeSelector.tsx    # Student/Work/Chill toggle
│   ├── visuals/
│   │   ├── GlobeView.tsx       # Globe.gl wrapper
│   │   ├── NewsCards.tsx       # News article cards
│   │   ├── MarketChart.tsx     # Recharts market data
│   │   ├── WeatherCard.tsx     # Weather display
│   │   ├── CodePanel.tsx       # Shiki highlighted code
│   │   ├── CodeDiff.tsx        # Before/after diff
│   │   ├── MapView.tsx         # Leaflet map
│   │   └── ScenarioView.tsx    # Globe scenario overlay
│   ├── auth/
│   │   ├── FaceScanner.tsx     # face-api.js camera component
│   │   └── WebAuthnButton.tsx  # Fingerprint auth button
│   └── plasma/
│       └── Plasma.tsx          # OGL WebGL component (from spec)
├── lib/
│   ├── groq.ts                 # Groq client + streaming helpers
│   ├── sarvam.ts               # Sarvam STT + TTS helpers
│   ├── firebase.ts             # Firebase client
│   ├── visual-router.ts        # Tool → Visual mapping
│   ├── voice-pipeline.ts       # Full voice flow orchestration
│   ├── face-auth.ts            # face-api.js helpers
│   └── prompts.ts              # System prompt builders
├── stores/
│   └── swastik-store.ts        # Zustand global state
├── hooks/
│   ├── useVoice.ts             # Voice recording + STT hook
│   ├── useSwastik.ts           # Main SWASTIK interaction hook
│   ├── useGlobe.ts             # Globe data + control hook
│   └── useGoals.ts             # Goals + tasks hook
├── server/                     # FastMCP Python server
│   ├── server.py
│   ├── tools/
│   └── requirements.txt
└── public/
    ├── sw.js                   # Service worker
    ├── models/                 # face-api.js TF models (cached)
    └── sounds/                 # UI sound effects
```
