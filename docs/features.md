# SWASTIK — Complete Features Specification
**Project:** Swastik | **Version:** 3.0 | **Backend:** Firebase (replaces Supabase)

---

## FEATURE 1: Voice Assistant Core
**Phase 1 — Build First**

### 1.1 Wake Word: "Hey Swastik"
- Library: Picovoice Porcupine (browser WASM)
- Custom keyword file: hey-swastik.ppn in /public/models/
- Always-on background listening
- On detection: VoiceOrb pulses, recording starts after 300ms

### 1.2 Speech-to-Text (STT)
- Provider: Sarvam AI — saaras:v2
- Languages: English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati
- Fallback offline: window.webkitSpeechRecognition (lang: en-IN)
- Partial transcripts streamed as user speaks

### 1.3 Language Model
- Provider: Groq — llama-3.1-70b-versatile (primary), llama-3.1-8b-instant (fast)
- Streaming: yes — token by token
- Tool calling: Groq function calling → FastMCP tools
- Context: last 20 messages from Firebase Firestore users/{uid}/conversations
- Memory: recall_memory tool reads users/{uid}/memory at session start

### 1.4 Text-to-Speech (TTS)
- Provider: Sarvam AI — bulbul:v1
- Voices: anushka (English female), aarav (Hindi male), neel (Hindi male)
- Strategy: split response into sentences → TTS each → play sequentially (low latency)
- Fallback offline: window.speechSynthesis

### 1.5 Personality
- Opens every response: "Yes boss" / "On it boss" / "Understood boss" / "Right away boss"
- Hindi: "जी बॉस" / "समझ गया बॉस"
- Never says: Certainly, Of course, Absolutely, Great question
- Indian English: crore not million, mobile not cell phone, lakh not hundred thousand

---

## FEATURE 2: World Intelligence Display
**Phase 2**

### 2.1 3D Globe — Globe.gl
- Auto-rotate (0.3 RPM), stops on hover
- Red pins: conflict zones (ACLED data)
- Blue pins: news events (NewsAPI + GDELT)
- Yellow pins: natural disasters
- Country highlight: glows when country mentioned in voice
- Arc animations: scenario simulations (missile ranges, alliances, trade routes)

### 2.2 Live News Feed
- Sources: NewsAPI (100/day free) + GDELT (unlimited, no key)
- Cards: thumbnail + title + source + time
- Sorted: relevance to query + recency

### 2.3 Market Data Panel — Finnhub
- Sensex, Nifty 50, S&P 500, Nasdaq, BTC, ETH, Gold, Oil

### 2.4 Conflict + Military Layer — ACLED
- Conflict events with lat/lon — red heatmap on globe

### 2.5 Geopolitical Scenario Simulation
- Trigger: "Simulate what happens if X..."
- Globe zooms, highlights nations, draws arc animations
- Groq generates multi-paragraph analysis (streamed as TTS)
- Market impact shown

### 2.6 AI Daily Brief
- Auto-generated on dashboard load
- Weather + top 3 world events + market summary
- Spoken by SWASTIK on login

---

## FEATURE 3: Visual + Interactive Display
**Phase 3**

### 3.1 Auto-Chart Generation — Recharts
- Triggers automatically when response contains data
- Line (trends), Bar (comparisons), Pie (distributions), Area

### 3.2 Code Visualization — Shiki
- github-dark theme syntax highlighting
- Step-by-step annotations with numbered callout bubbles
- Before/after diff for debugging

### 3.3 2D Maps — Leaflet.js
- CartoDB DarkMatter tile layer (dark theme)
- Triggered for any location-based query

### 3.4 Inline Media Player
- YouTube: iframe embed — `youtube.com/embed/{videoId}?autoplay=1`
- Spotify: iframe embed — `open.spotify.com/embed/track/{trackId}`
- Triggered by play_music tool

### 3.5 Plasma WebGL Background — OGL
- Login page: full screen, cyan, opacity 0.5
- Dashboard: ambient, opacity 0.07
- VoiceOrb: visible when speaking
- Color changes per mode: cyan=student, purple=work, amber=chill

---

## FEATURE 4: Coding & Study Assistant
**Phase 4 — Most Important Feature**

### 4.1 Code Explanation Step-by-Step
- Input: paste code or voice describe
- Output: annotated code + voice walkthrough per step
- Supports: Java, JavaScript, TypeScript, Python, C++

### 4.2 Instant Debugger
- Input: paste error + code
- Output: root cause + fixed code + explanation + prevention tip

### 4.3 DSA Daily Practice Engine
- 3 problems/day (1 easy + 1 medium + 1 hard)
- Weak area detection from Firebase users/{uid}/memory
- Topics: Arrays, Strings, Trees, Graphs, DP, Sorting, Backtracking
- Problem bank: 50+ problems seeded in Firestore dsa_problems collection

### 4.4 Project Builder Companion
- Describe project → SWASTIK creates file/folder plan
- Guides through each file and function

### 4.5 Daily Study Planner
- Morning: "Good morning boss. Today: 2 DSA problems, Java Chapter 7."
- Evening: recap of what was accomplished
- Adapts if yesterday was skipped

### 4.6 Goal + Streak Tracker — Firebase
- Goals stored in Firestore users/{uid}/goals
- Streak: Firestore users/{uid}/streak (currentStreak, longestStreak, lastActiveDate)
- Push notification at 8pm if no coding done

---

## FEATURE 5: Automation + App Launcher
**Phase 5 — Day 15**

### 5.1 Three-Tier App Opening Strategy

**Tier 1 — Web Tab (desktop)**
window.open(webUrl, "_blank") — always works

**Tier 2 — Mobile Deep Link (phone)**
Try native app deep link first. Fallback to web URL after 2 seconds if app not installed.

**Tier 3 — Inline Embed (music/video)**
YouTube iframe + Spotify iframe rendered inside SWASTIK. Best for media.

### 5.2 Complete App List (from jarvis-ai-1 + expanded)

**Social**
| App | Web URL | Deep Link |
|-----|---------|-----------|
| WhatsApp | web.whatsapp.com | whatsapp:// |
| Instagram | instagram.com | instagram:// |
| Twitter/X | twitter.com | twitter:// |
| Snapchat | snapchat.com | snapchat:// |
| Facebook | facebook.com | fb:// |
| Pinterest | pinterest.com | pinterest:// |
| TikTok | tiktok.com | tiktok:// |
| LinkedIn | linkedin.com | linkedin:// |
| Telegram | web.telegram.org | tg:// |

**Media & Streaming**
| App | Web URL | Deep Link | Embed |
|-----|---------|-----------|-------|
| YouTube | youtube.com | youtube:// | ✅ YouTube Data API |
| Spotify | open.spotify.com | spotify: | ✅ Spotify Web API |
| SoundCloud | soundcloud.com | soundcloud:// | — |
| Netflix | netflix.com | nflx:// | — |
| Prime Video | primevideo.com | aiv:// | — |
| Disney+ Hotstar | hotstar.com | hotstar:// | — |

**Productivity**
| App | Web URL | Deep Link |
|-----|---------|-----------|
| Gmail | mail.google.com | googlegmail:// |
| Google Docs | docs.google.com | — |
| Google Calendar | calendar.google.com | — |
| Google Drive | drive.google.com | — |
| Google Translate | translate.google.com | — |
| Google Maps | maps.google.com | comgooglemaps:// |
| Notion | notion.so | notion:// |
| Slack | slack.com | slack:// |
| Zoom | zoom.us | zoomus:// |
| Trello | trello.com | — |
| Evernote | evernote.com | evernote:// |
| MS Word | office.com | ms-word:// |
| MS Excel | office.com | ms-excel:// |
| MS PowerPoint | office.com | ms-powerpoint:// |

**Shopping & E-commerce**
| App | Web URL | Deep Link |
|-----|---------|-----------|
| Amazon | amazon.in | amzn:// |
| Flipkart | flipkart.com | flipkart:// |
| Myntra | myntra.com | myntra:// |
| BigBasket | bigbasket.com | bigbasket:// |

**Food & Delivery**
| App | Web URL | Deep Link |
|-----|---------|-----------|
| Swiggy | swiggy.com | swiggy:// |
| Zomato | zomato.com | zomato:// |

**Finance & Payments**
| App | Web URL | Deep Link |
|-----|---------|-----------|
| Paytm | paytm.com | paytm:// |
| Google Pay | pay.google.com | gpay:// |
| PhonePe | phonepe.com | phonepe:// |

**Travel & Navigation**
| App | Web URL | Deep Link |
|-----|---------|-----------|
| Google Maps | maps.google.com | comgooglemaps:// |
| Uber | m.uber.com | uber:// |
| Ola | olacabs.com | olacabs:// |
| IRCTC | irctc.co.in | — |

**Developer Tools**
| App | Web URL |
|-----|---------|
| GitHub | github.com |
| LeetCode | leetcode.com |
| VS Code Web | vscode.dev |
| Vercel | vercel.com |
| Railway | railway.app |

**Utilities**
| App | Web URL |
|-----|---------|
| Calculator | calculator.net |
| Wikipedia | wikipedia.org |

### 5.3 Music Playback — YouTube + Spotify Embed

**YouTube Data API v3 flow:**
"play Kesariya" → play_music tool → YouTube search API → videoId → `youtube.com/embed/{videoId}?autoplay=1` → InlinePlayer renders in VisualPanel

**Spotify Web API flow:**
"play on Spotify" → play_music tool → Client Credentials token → Spotify search → trackId → `open.spotify.com/embed/track/{trackId}` → InlinePlayer renders

### 5.4 WhatsApp Message Sending
- Look up contact phone in Firebase users/{uid}/memory collection
- Build URL: `wa.me/{phone}?text={encoded_message}`
- Mobile: deeplink `whatsapp://send?phone={phone}&text={message}`
- ALWAYS confirm before sending — SWASTIK never auto-sends

### 5.5 Gmail Compose
- URL: `mail.google.com/mail/?view=cm&to={email}&su={subject}&body={body}`
- ALWAYS confirm before opening compose window

### 5.6 System Controls
- Volume: Web Audio API
- Fullscreen: document.requestFullscreen()
- Screenshot: html2canvas library
- Clipboard: navigator.clipboard.writeText()

---

## FEATURE 6: Personal Growth Coach
**Phase 6**

### 6.1 Goal Setting — Firebase Firestore
- Stored in users/{uid}/goals
- Fields: title, category, progress (0-100), targetDate, milestones[], status

### 6.2 Daily Task Generation
- Groq reads goals + weak areas + last session → generates 3 specific tasks
- Stored in users/{uid}/daily_tasks
- Generated fresh each morning

### 6.3 Streak System — Firebase
- users/{uid}/streak: currentStreak, longestStreak, lastActiveDate, totalDays
- Updates on any coding activity or DSA problem solve
- Push notification at 8pm: "Boss, no tasks done today. 20 minutes now?"

### 6.4 Weekly Sunday Report
- Auto-generated every Sunday
- Topics covered, problems solved, goals progress, next week plan

---

## FEATURE 7: Voice + Emotion Detection
**Phase 7**

### 7.1 Emotion Analysis — Web Audio API
- Analyses: RMS energy, zero crossing rate, speaking pace
- Detects: calm, stressed, frustrated, tired, excited
- Optional upgrade: Hume AI (free tier, more accurate)

### 7.2 Tone Adjustment per Emotion
| Emotion | SWASTIK response |
|---------|-----------------|
| Stressed | Slower, empathetic, acknowledge first |
| Frustrated | Skip pleasantries, give fix immediately |
| Tired | Ultra-brief, one sentence only |
| Excited | Match energy, be enthusiastic |
| Calm | Standard behaviour |

---

## FEATURE 8: Multi-Device Sync
**Phase 9**

- Firebase Firestore Realtime listeners sync across all logged-in devices
- Reminders fire on any device via Firebase Cloud Messaging (FCM)
- "Open my notes on laptop" → Web Push to other device

---

## FEATURE 9: Custom Modes
**Phase 8**

| Mode | Plasma Color | Focus | Personality |
|------|-------------|-------|-------------|
| Student | Cyan #00d4ff | DSA, Java, MERN, coding | Coach, demanding |
| Work | Purple #7c3aed | Email, tasks, news | Professional, brief |
| Chill | Amber #f59e0b | Music, movies, chat | Casual, friendly |

---

## FEATURE 10: Offline + Privacy Mode
**Phase 10**

### Offline
- STT fallback: window.SpeechRecognition (browser-native)
- TTS fallback: window.speechSynthesis (browser-native)
- Cache: Service Worker caches last 50 TTS responses
- Notes: IndexedDB via offline-store.ts

### Privacy Mode
- Toggle in settings — stored in localStorage (NOT Firebase)
- When ON: no Firestore conversation writes, no external API calls
- Face descriptor stays in IndexedDB only (not Firebase Storage)
- Lock icon in header

---

## Implementation Order

```
Phase 1:  Day 1-7   Voice Core + Firebase Auth + Real LLM
Phase 2:  Day 8-9   FastMCP Python Server
Phase 3:  Day 10    3D Globe
Phase 4:  Day 11    Visual Router + Charts
Phase 5:  Day 12-13 Coding Lab + DSA Engine
Phase 6:  Day 14    Scenarios + Week 2 Deploy
Phase 7:  Day 15    App Launcher + Music + WhatsApp (3-tier strategy)
Phase 8:  Day 16    Growth Coach + Goals
Phase 9:  Day 17    Reminders + Push Notifications
Phase 10: Day 18    Custom Modes
Phase 11: Day 19    Emotion Detection
Phase 12: Day 20    Offline + Privacy
Phase 13: Day 21    Final Deploy
```
