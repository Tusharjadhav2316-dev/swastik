# SWASTIK — Deployment Guide
**Project:** Swastik | **Version:** 2.0

---

## Overview

```
Development:   localhost + Cloudflared tunnel
Staging:       Vercel preview deployments (auto on PR)
Production:    Vercel (frontend) + Railway (Python server) + Firebase
```

---

## Stage 1: Local Development Setup

### 1.1 Prerequisites
```bash
node --version   # 20+
python --version # 3.11+
pnpm --version   # 8+
git --version    # any
```

### 1.2 Clone and install frontend
```bash
# Clone your existing repo
git clone https://github.com/Tusharjadhav2316-dev/swastik swastik
cd swastik

# Install all dependencies
pnpm install

# Install new dependencies
pnpm add ogl framer-motion globe.gl leaflet react-leaflet @types/leaflet
pnpm add face-api.js shiki zustand swr openai
pnpm add @firebase/firebase-js @firebase/auth-helpers-nextjs
pnpm add html2canvas
pnpm add -D @types/leaflet
```

### 1.3 Setup Python server
```bash
# From project root
cd server
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

pip install fastmcp groq httpx python-dotenv firebase aiohttp beautifulsoup4

# Create env file
cp .env.example .env
```

### 1.4 Environment variables

**`/.env.local` (Next.js — never commit)**
```bash
# Firebase
NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_PROJECT_ID=https://your-project.firebase.co
NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_API_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# LLM
GROQ_API_KEY=gsk_...

# Voice
SARVAM_API_KEY=...

# News + World data
NEWSAPI_KEY=...
FINNHUB_KEY=...
OPENWEATHER_KEY=...
ACLED_KEY=...
ACLED_EMAIL=your@email.com

# MCP Server URL
MCP_SERVER_URL=http://localhost:8000

# Picovoice wake word
NEXT_PUBLIC_PICOVOICE_ACCESS_KEY=...
```

**`/server/.env` (Python — never commit)**
```bash
GROQ_API_KEY=gsk_...
SARVAM_API_KEY=...
NEWSAPI_KEY=...
FINNHUB_KEY=...
OPENWEATHER_KEY=...
ACLED_KEY=...
ACLED_EMAIL=your@email.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=https://your-project.firebase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 1.5 Setup Firebase
```bash
# Install Firebase CLI
npm install -g firebase

# Login
firebase login

# Link to your project
firebase link --project-ref your-project-ref

# Run all migrations (from /firebase/migrations/)
firebase db push

# Or paste each table SQL manually in Firebase SQL editor
# Order: profiles → goals → daily_tasks → study_sessions → conversations
#        → user_memory → reminders → dsa_problems → user_problem_attempts
#        → streaks → app_settings
```

### 1.6 Run everything locally
```bash
# Terminal 1: Next.js frontend
pnpm dev
# → http://localhost:3000

# Terminal 2: Python FastMCP server
cd server
source venv/bin/activate
python server.py
# → http://localhost:8000

# Terminal 3: Expose frontend to internet (needed for mic = HTTPS)
cloudflared tunnel --url http://localhost:3000
# → https://abc-123.trycloudflare.com  ← use this URL

# Terminal 4 (optional): Expose Python server
cloudflared tunnel --url http://localhost:8000
# → https://def-456.trycloudflare.com
# Update MCP_SERVER_URL in .env.local to this URL
```

### 1.7 face-api.js models setup
```bash
# Download face recognition models to /public/models/
mkdir -p public/models

# Download from face-api.js GitHub releases:
# ssd_mobilenetv1_model-weights_manifest.json + shards
# face_landmark_68_model-weights_manifest.json + shards
# face_recognition_model-weights_manifest.json + shards

# Or use the CDN in code:
const MODEL_URL = '/models'
await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL)
await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
```

---

## Stage 2: Firebase Setup (Cloud)

### 2.1 Create project
```
1. Go to https://firebase.com → New project
2. Name: swastik-Swastik
3. Region: ap-south-1 (Mumbai — closest to India)
4. Password: generate strong one, save it
5. Wait ~2 minutes for provisioning
```

### 2.2 Get credentials
```
Dashboard → Settings → API:
  Project URL: https://xyz.firebase.co  → NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_PROJECT_ID
  anon/public key: eyJ...               → NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_API_KEY
  service_role key: eyJ...              → SUPABASE_SERVICE_ROLE_KEY (server only!)
```

### 2.3 Run database migrations
```
Dashboard → SQL Editor → New Query
Paste each migration file in order and run.
```

### 2.4 Storage buckets
```
Dashboard → Storage → New bucket:
  Name: face-data   | Public: NO
  Name: avatars     | Public: YES
```

### 2.5 Auth settings
```
Dashboard → Auth → Providers:
  Email: enabled
  Phone: disabled (not needed)

Dashboard → Auth → URL Configuration:
  Site URL: https://your-vercel-domain.vercel.app
  Redirect URLs: https://your-vercel-domain.vercel.app/**
```

---

## Stage 3: Vercel Deployment (Frontend)

### 3.1 Connect repo
```
1. Go to https://vercel.com → New Project
2. Import: Tusharjadhav2316-dev/swastik (GitHub)
3. Framework: Next.js (auto-detected)
4. Root directory: / (project root)
5. Build command: pnpm build
6. Output directory: .next (auto)
```

### 3.2 Set environment variables in Vercel
```
Dashboard → Project → Settings → Environment Variables:
Add each variable from .env.local:
  NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_PROJECT_ID        → All environments
  NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_API_KEY   → All environments
  SUPABASE_SERVICE_ROLE_KEY       → Production + Preview only
  GROQ_API_KEY                    → Production + Preview only
  SARVAM_API_KEY                  → Production + Preview only
  NEWSAPI_KEY                     → Production + Preview only
  FINNHUB_KEY                     → Production + Preview only
  OPENWEATHER_KEY                 → Production + Preview only
  MCP_SERVER_URL                  → Production: Railway URL
  NEXT_PUBLIC_PICOVOICE_ACCESS_KEY → All environments
```

### 3.3 Deploy
```bash
# From project root (first time):
vercel

# Or push to main branch → auto-deploys
git push origin main
```

### 3.4 Custom domain (optional)
```
Vercel Dashboard → Project → Domains → Add:
  swastik.yourdomain.com
  → Auto HTTPS via Let's Encrypt
```

---

## Stage 4: Railway Deployment (Python FastMCP Server)

### 4.1 Create service
```
1. Go to https://railway.app → New Project
2. Deploy from GitHub → select your repo
3. Root directory: /server
4. Start command: python server.py
```

### 4.2 Environment variables in Railway
```
Add all variables from server/.env in Railway service settings.
```

### 4.3 Get the Railway URL
```
Railway → Service → Settings → Domains → Generate domain:
  → https://swastik-server.up.railway.app

Update in Vercel:
  MCP_SERVER_URL = https://swastik-server.up.railway.app
```

### 4.4 Verify server is running
```bash
curl https://swastik-server.up.railway.app/health
# Expected: { "status": "ok", "tools": 15 }
```

---

## Stage 5: Cloudflared (Alternative / Dev Permanent)

If you want a permanent free tunnel instead of Railway:

```bash
# Install cloudflared
# Mac:
brew install cloudflare/cloudflare/cloudflared
# Linux:
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o cloudflared && chmod +x cloudflared

# Create free account tunnel (persistent URL, not random):
cloudflared tunnel login
cloudflared tunnel create swastik-server
cloudflared tunnel route dns swastik-server api.yourdomain.com

# Run:
cloudflared tunnel run swastik-server
```

---

## Stage 6: CI/CD Pipeline

### GitHub Actions (`.github/workflows/deploy.yml`)
```yaml
name: Deploy SWASTIK

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with: { version: 8 }
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'pnpm' }
      - run: pnpm install
      - run: pnpm build          # Fails if TypeScript errors
      - run: pnpm lint

  deploy-frontend:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'

  deploy-server:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: bervProject/railway-deploy@main
        with:
          railway_token: ${{ secrets.RAILWAY_TOKEN }}
          service: swastik-server
```

---

## Monitoring & Observability

```bash
# Vercel logs (frontend)
vercel logs --follow

# Railway logs (Python server)
railway logs --follow

# Firebase logs
# Dashboard → Logs → API / Auth / Database

# Check Groq usage
# console.groq.com → Usage tab

# Check Sarvam usage
# Dashboard at api.sarvam.ai
```

---

## Rollback Procedure

```bash
# Frontend (Vercel):
# Dashboard → Deployments → Click previous deployment → Promote to Production

# Python server (Railway):
# Dashboard → Deployments → Rollback to previous

# Database:
# Firebase → SQL Editor:
-- Before any schema change, always:
BEGIN;
-- your migration
-- verify data
ROLLBACK; -- or COMMIT;
```

---

## Deployment Checklist

```
Before first deploy:
  □ All env vars set in Vercel
  □ All env vars set in Railway
  □ Firebase migrations run
  □ Firebase storage buckets created
  □ face-api.js models in /public/models/
  □ pnpm build passes locally
  □ Python server starts without errors

After deploy:
  □ Login page loads (face scanner visible)
  □ Voice orb visible on dashboard
  □ "Hey Swastik" wake word responds
  □ STT working (voice captured + transcribed)
  □ LLM responding (Groq connection good)
  □ TTS playing (Sarvam voice works)
  □ Globe loads on /world page
  □ DSA problems loading on /code page
  □ Reminders working (browser push notification)
  □ Privacy mode: no external calls when ON
```
