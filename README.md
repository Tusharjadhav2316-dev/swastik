<p align="center">
  <img src="assets/banner.svg" alt="Swastik Banner" width="100%" />
</p>

<h1 align="center">Swastik</h1>

<p align="center">
  <strong>Personalized voice-first AI student assistant pairing a Next.js 16 workspace with a Python FastMCP tool server, Sarvam speech APIs, offline IndexedDB fallback, and privacy mode.</strong>
</p>

<p align="center">
  <a href="https://swastik-green.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-swastik--green.vercel.app-6366F1?style=flat-square&logo=vercel&logoColor=white" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-0F172A?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-5-0F172A?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/FastMCP-FastAPI-0F172A?style=flat-square&logo=fastapi&logoColor=009688" alt="FastMCP and FastAPI" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-0F172A?style=flat-square&logo=firebase&logoColor=FFCA28" alt="Firebase" />
</p>

---

## Live Demo

- **Web Application:** [https://swastik-green.vercel.app/](https://swastik-green.vercel.app/)
- **Repository:** [https://github.com/Tusharjadhav2316-dev/swastik](https://github.com/Tusharjadhav2316-dev/swastik)

---

## Application Screenshots

Live UI screenshots are tracked in [`assets/screenshots/`](assets/screenshots/README.md) for manual capture from a signed-in session (no placeholder images are used):

| View | Planned File | Route | Status |
| :--- | :--- | :--- | :--- |
| **Assistant Dashboard** | `assets/screenshots/dashboard.png` | `/dashboard` | Pending capture |
| **Voice Interaction Mode** | `assets/screenshots/voice-mode.png` | `/chat` | Pending capture |
| **World & Events Map** | `assets/screenshots/world-map.png` | `/world` | Pending capture |

---

## Overview

Swastik is built as a unified student productivity and neural-interface workspace. Instead of switching between separate dashboards for coding practice, weather, markets, reminders, and world news, users interact through a unified Next.js App Router frontend backed by a modular Python **FastMCP** server exposing 11 specialized tool domains.

---

## Key Features

1. **Voice-Driven Assistant (Sarvam STT/TTS + Groq LLM)**  
   Proxies microphone audio through `/api/stt` (`saaras:v3`) and synthesizes spoken replies through `/api/tts` (`bulbul:v3`) using Sarvam AI, paired with Groq LLM reasoning in `/api/chat`.

2. **Python FastMCP Tool Server (11 Tool Modules)**  
   Runs `server/server.py` using FastMCP + Starlette/FastAPI/Uvicorn, registering modular tool packages across `app`, `location`, `market`, `media`, `memory`, `reminder`, `study`, `system`, `weather`, `web`, and `world`.

3. **Offline Local-Storage Fallback**  
   Uses browser IndexedDB (`lib/offline-store.ts`, `swastik_offline_db`) to store cached responses and offline notes, switching to native browser speech synthesis when offline.

4. **Privacy Mode (Outbound Network Blocking)**  
   Persists a client-side privacy toggle (`store/usePrivacyStore.ts`) that intercepts and blocks outbound `fetch` requests (`components/swastik/VoiceInitializer.tsx`) and routes chat queries strictly to local cached responses.

5. **Student Productivity & Workspace Modules**  
   Dedicated Next.js routes for DSA practice (`/code`), task/goal reminders (`/tasks`), market charts (`/markets`), global event mapping (`/world`), media/app launchers (`/apps`), and Firebase Authentication (including optional `face-api.js` biometric sign-in components).

---

## Architecture

```mermaid
flowchart LR
    User["User Browser<br/>(Next.js 16 + React + Framer Motion)"] --> Privacy{"Privacy Mode<br/>or Offline?"}
    Privacy -->|Yes| Local["IndexedDB Cache & Native TTS<br/>(lib/offline-store.ts)"]
    Privacy -->|No| NextAPI["Next.js App Router APIs<br/>(/api/chat, /api/stt, /api/tts, /api/mcp)"]

    NextAPI -->|Sarvam AI| Speech["Sarvam STT (saaras:v3)<br/>& TTS (bulbul:v3)"]
    NextAPI -->|Groq SDK| LLM["Groq LLM"]
    NextAPI -->|Firebase Admin| FB["Firebase Auth & Firestore"]
    NextAPI -->|HTTP POST /tools/{name}| MCP["Python FastMCP Server<br/>(server/server.py · 11 tool modules)"]
```

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16.2.4 (App Router), React, TypeScript, Tailwind CSS v4, Framer Motion, Zustand |
| **Data Visualization & Maps** | Recharts, Leaflet / React-Leaflet, Globe.gl, OGL, Shiki |
| **Voice & AI** | Groq SDK, Sarvam AI (`saaras:v3` STT, `bulbul:v3` TTS), OpenAI SDK |
| **Python Tool Server** | Python 3.10+, FastMCP 3.2.4, FastAPI, Uvicorn, Starlette, Pydantic, HTTPX, BeautifulSoup4 |
| **Auth & Persistence** | Firebase Authentication, Cloud Firestore (`firebase`, `firebase-admin`), `face-api.js`, IndexedDB |

---

## Local Installation & Setup

### Prerequisites

- **Node.js** 18+ (20+ recommended) and `npm`
- **Python** 3.10+
- Firebase project credentials and API keys for the providers you enable

### 1. Clone the Repository

```bash
git clone https://github.com/Tusharjadhav2316-dev/swastik.git
cd swastik
```

### 2. Frontend Setup (Repository Root)

The Next.js application lives directly at the repository root:

```bash
npm ci
# Create .env.local with the frontend variables listed below
npm run dev
```

Frontend runs at `http://localhost:3000`.

### 3. Python FastMCP Server Setup (`server/`)

Open a second terminal from the repository root:

```bash
cd server
python -m venv venv
# Windows PowerShell: .\venv\Scripts\Activate.ps1
# macOS/Linux:       source venv/bin/activate
pip install -r requirements.txt
# Create server/.env (or root .env.local, which server/config.py also loads)
python server.py
```

The FastMCP server listens on `PORT` (defaults to `8000`) and exposes `GET /` (`{"status": "healthy", "service": "SWASTIK Tools"}`) and `POST /tools/{tool_name}`.

---

## Environment Variables

Do not commit real secrets. Configure `.env.local` in the repository root and `server/.env` (note `server/config.py` also loads `../.env.local`):

### Frontend (`.env.local`)

| Variable | Purpose | Placeholder |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web client API key | `your_firebase_api_key` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain | `your-project.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID | `your-project-id` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | `your-project.appspot.com` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID | `your_sender_id` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app ID | `your_app_id` |
| `FIREBASE_PROJECT_ID` | Firebase Admin project ID | `your-project-id` |
| `FIREBASE_CLIENT_EMAIL` | Firebase Admin client email | `firebase-adminsdk@...` |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin private key | `your_service_account_private_key` |
| `GROQ_API_KEY` | Groq LLM API key | `your_groq_api_key` |
| `SARVAM_API_KEY` | Sarvam STT/TTS subscription key | `your_sarvam_api_key` |
| `MCP_SERVER_URL` | Python FastMCP server URL | `http://localhost:8000` |

### Python MCP Server (`server/.env`)

| Variable | Purpose | Placeholder |
| :--- | :--- | :--- |
| `GROQ_API_KEY` | Groq API key for tool modules | `your_groq_api_key` |
| `FIREBASE_SERVICE_ACCOUNT_B64` | Base64 Firebase service account (or use individual `FIREBASE_*` vars) | `your_base64_service_account` |
| `OPENWEATHER_KEY` | Weather tool data | `your_openweather_key` |
| `NEWSAPI_KEY` | News briefing tool data | `your_newsapi_key` |
| `FINNHUB_KEY` | Market quotes tool data | `your_finnhub_key` |
| `PORT` | Server port (defaults to `8000`) | `8000` |

---

## Build & Verification Commands

```bash
# Frontend lint and production build check (from repo root)
npm run lint
npx tsc --noEmit
npm run build
```

---

## Known Limitations & Future Improvements

- **Known Limitation (`UNSOLVED_PROBLEMS.md`):** Occasional raw tool-call JSON leakage into the voice TTS stream when invoking `set_reminder` or `remember_fact` tools is documented for audio-stream sanitization.
- **Future Improvements:**
  - Add automated unit tests for `lib/offline-store.ts`, privacy-mode fetch interception, and `server/tools/*` handlers alongside GitHub Actions CI.
  - Externalize large `public/models/` face-recognition model shards to CDN/object storage to keep the Git repository lightweight.
