# SWASTIK — Product Requirements Document (PRD)
**Project codename:** Swastik  
**Version:** 2.0 | **Owner:** Tushar Jadhav | **Stack:** Next.js 15 + Groq + Sarvam + FastMCP  
**Last updated:** April 2026

---

## 1. Executive Summary

SWASTIK is a Tony Stark–grade, voice-first AI operating system that runs in the browser. It is not a chatbot. It is an intelligent layer that **listens, thinks, acts, and visualises** — simultaneously. You speak, SWASTIK responds in your language, executes real actions, and renders the right visual automatically.

The existing `swastik` codebase is the starting shell. We keep the dark futuristic UI design, rip out all fake logic (hardcoded if/else, localStorage auth, fake stats), and replace it with real systems: Groq LLM, Sarvam voice, FastMCP tools, Firebase DB, and a live Plasma WebGL background.

---

## 2. The Problem

Today's AI assistants fail in four ways:
1. **Voice only** — Siri/Alexa speak but show nothing visual in response
2. **Passive** — they suggest, never do (can't actually send a WhatsApp message)
3. **Generic** — they don't know your goals, habits, or weaknesses
4. **Expensive** — GPT-4 + ElevenLabs + servers = $100+/month for a student

SWASTIK solves all four. Real voice. Real actions. Personal memory. Zero cost.

---

## 3. Vision

> "Hey Swastik, what's happening in the world?"  
> *3D globe appears. Conflict zones light up. Live news cards slide in. SWASTIK speaks a briefing in your language.*

> "Hey Swastik, I'm stuck on this Java NullPointerException."  
> *Code editor opens. Error is highlighted. SWASTIK explains step-by-step, out loud.*

> "Hey Swastik, tell Rahul I'll be 30 minutes late."  
> *WhatsApp Web opens. Message is composed. SWASTIK asks for confirmation. Sends.*

This is the product.

---

## 4. Users

| User | Description | Primary need |
|------|-------------|--------------|
| **You (primary)** | Engineering student, learning Java/DSA/MERN | Coding assistant + voice control |
| **Student users** | College students, self-learners | Study planner, DSA coach, debugging |
| **Professional users** | Working devs, freelancers | Task automation, world intelligence |
| **Power users** | Tech enthusiasts | Full OS-level voice control |

---

## 5. Core Principles

1. **One feature at a time** — build → test → ship → next. Never build two features in parallel.
2. **Voice-first** — every feature must work 100% by voice. Touch/keyboard is secondary.
3. **Show, don't just tell** — every response that can have a visual, gets one automatically.
4. **Free-tier first** — every API must have a usable free tier. No credit card required to run.
5. **Personality** — SWASTIK always says "Yes boss" or similar acknowledgement. It has character.

---

## 6. Feature Map (All 10 Features)

```
SWASTIK
│
├── 1. Voice Assistant Core          ← Foundation. Everything else builds on this.
│      Sarvam STT + Groq LLM + Sarvam TTS + FastMCP tools
│
├── 2. World Intelligence Display    ← "What's happening in the world?"
│      3D Globe + Live news + Conflict data + Markets + Scenarios
│
├── 3. Visual + Interactive Display  ← Auto-charts, maps, code panels
│      Recharts + Globe.gl + Leaflet + Shiki
│
├── 4. Coding & Study Assistant      ← YOUR most important feature
│      Code explain + Debugger + DSA coach + Project builder + Goal tracker
│
├── 5. Automation + Task Execution   ← "Open WhatsApp, tell Rahul..."
│      App launcher + Message sender + Reminders + System control
│
├── 6. Personal Growth Coach         ← "You skipped coding yesterday."
│      Goal tracking + Daily tasks + Streaks + Weekly report
│
├── 7. Voice + Emotion Understanding ← Detects mood, adjusts tone
│      Hume AI / Web Audio + Tone switching
│
├── 8. Multi-Device Control          ← Sync across phone + laptop
│      Firebase Realtime + Web Push
│
├── 9. Custom Modes                  ← Student / Work / Chill
│      Per-mode UI + Per-mode personality + Per-mode tools
│
└── 10. Offline + Privacy Mode       ← Works without internet
       Service Worker + Local cache + Web Speech API fallback
```

---

## 7. Build Phases (One Feature Per Phase)

| Phase | Feature | Est. Time | Deliverable |
|-------|---------|-----------|-------------|
| **P1** | Voice Core (real STT + LLM + TTS) | 1 week | Talking SWASTIK, no fake chat |
| **P2** | World Intelligence (3D globe + news) | 1 week | Globe lights up on voice command |
| **P3** | Visual Display (charts + maps auto) | 3 days | Data always shown visually |
| **P4** | Coding Assistant (explain + debug + DSA) | 1 week | Your daily study partner |
| **P5** | Automation (open apps + send messages) | 1 week | Real actions, not simulated |
| **P6** | Growth Coach (goals + streaks) | 3 days | Daily push to code |
| **P7** | Emotion detection + tone adjustment | 3 days | SWASTIK reads your mood |
| **P8** | Custom modes (Student/Work/Chill) | 3 days | Context-aware behavior |
| **P9** | Multi-device sync | 3 days | Continue anywhere |
| **P10** | Offline + Privacy | 1 week | Works without internet |

---

## 8. Free-Tier API Budget

| Service | Used for | Free limit | Cost at scale |
|---------|----------|-----------|---------------|
| Groq | LLM (Llama 3.1 70B) | 14,400 TPM, 30 RPM | Pay as you go |
| Sarvam AI | STT + TTS (multilingual) | Free plan | ~$0.006/min |
| Firebase | DB + Auth + Realtime | 500MB, 50k users | $25/month |
| NewsAPI | Live news | 100 req/day | $449/month (production) |
| GDELT | Global events | Unlimited | Free forever |
| Finnhub | Stock prices | 60 req/min | Free tier |
| OpenWeatherMap | Weather | 1000 req/day | Free tier |
| Vercel | Frontend hosting | Hobby: free | $20/month |
| Railway | Python backend | $5 credit/month | $5/month |
| Cloudflared | Dev tunneling | Free always | Free |

**Total dev cost: $0/month**

---

## 9. Non-Goals for v1

- Native mobile app (web-first)
- Custom LLM training or fine-tuning
- Physical smart home (requires hardware)
- Real fingerprint scanner (use WebAuthn device biometrics instead)
- Enterprise multi-tenant (single user system first)

---

## 10. Success Metrics

| Metric | Target |
|--------|--------|
| Voice-to-first-word latency | < 2 seconds |
| Tool execution success rate | > 90% |
| DSA problems suggested daily | 3 per day |
| Zero-cost operation | 100% free tiers |
| Hindi + English support | Both from day 1 |
| Streak maintained | User codes daily |

---

## Addendum v3.0 — New Features

### App Launcher (Feature 5 — updated)
- 60+ apps from jarvis-ai-1 reference + expanded with deep links
- 3-tier strategy: web tab → mobile deep link → inline embed
- YouTube + Spotify inline player inside SWASTIK
- WhatsApp deep linking: wa.me/{phone}?text= on mobile

### New APIs Added
- YouTube Data API v3 (console.cloud.google.com) — music/video search
- Spotify Web API (developer.spotify.com) — music search + embed player

### Firebase replaces Supabase
- All database references updated to Firestore collections
- No SQL migrations — Firestore creates collections automatically
- Firebase Admin SDK used in both Next.js routes and Python FastMCP server

### Reference project
- jarvis-ai-1 is design reference only — NOT the codebase
- All 8 app categories from jarvis-ai-1 integrated into swastik/ app launcher
- AppCard component redesigned for SWASTIK dark theme
