# SWASTIK — Security Specification
**Project:** Swastik | **Version:** 2.0

---

## 1. Security Philosophy

SWASTIK handles sensitive data: your face, your voice, your conversations, your goals, your contacts. Every design decision must answer: **"What happens if this is compromised?"**

Rules:
1. **Never trust the client** — all auth verified server-side
2. **Minimum data** — don't collect what you don't need
3. **User controls everything** — delete any data at any time
4. **Offline = private** — privacy mode sends nothing external
5. **No third party tracking** — zero analytics SDKs, zero ads

---

## 2. Authentication Security

### 2.1 Face Recognition

```
THREAT: Someone holds a photo of you to the camera
MITIGATION:
  - Liveness detection: require blinking or head movement
  - Anti-spoofing: face-api.js expression detection (real face moves)
  - Rate limiting: max 5 failed attempts → 30 second lockout
  - Fallback required: always show password option (face is convenience, not only gate)

THREAT: Face descriptor stolen from Firebase
MITIGATION:
  - Descriptors are 128-float arrays — not reversible to original photo
  - Cannot reconstruct a face from a descriptor
  - Stored in private Firebase Storage bucket (RLS: only owner can read)
  - Descriptor never logged or sent to any third party

THRESHOLD: Euclidean distance < 0.6 = match
  - distance < 0.4 = strong match (ideal)
  - distance 0.4-0.6 = weak match → require secondary confirmation
  - distance > 0.6 = no match → denied
```

### 2.2 WebAuthn (Fingerprint/Face ID)

```
SECURITY PROPERTIES (by spec):
  ✓ Private key never leaves the device hardware (TPM/Secure Enclave)
  ✓ Phishing resistant: credential bound to your domain
  ✓ No biometric data sent to server — only cryptographic signature
  ✓ Works with: Touch ID, Windows Hello, Face ID, Android fingerprint

IMPLEMENTATION:
  - Registration: store credential ID + public key in Firebase (not the biometric)
  - Verification: verify signature using stored public key on server
  - Session: create Firebase session on successful verification
```

### 2.3 Session Management

```typescript
// All sessions via Firebase Auth
// HttpOnly cookies — JavaScript cannot read them (XSS safe)
// SameSite=Strict — CSRF protection
// Secure flag — HTTPS only

// Session duration: 7 days
// Refresh: automatic via @firebase/auth-helpers-nextjs

// Every API route checks session:
const { data: { session } } = await firebase.auth.getSession()
if (!session) return new Response('Unauthorized', { status: 401 })
```

### 2.4 Rate Limiting

```typescript
// /middleware.ts — Applied to all API routes

const rateLimits = {
  '/api/chat':   { requests: 30, window: '1m' },   // 30 chat req/min (Groq limit)
  '/api/stt':    { requests: 20, window: '1m' },   // 20 STT req/min
  '/api/tts':    { requests: 20, window: '1m' },   // 20 TTS req/min
  '/api/auth':   { requests: 5,  window: '1m' },   // 5 auth attempts/min
}

// Use Firebase edge function or Upstash Redis for rate limit counters
// Return 429 with retry-after header when exceeded
```

---

## 3. Data Privacy

### 3.1 What Data Is Collected

| Data | Stored where | Retention | User can delete |
|------|-------------|-----------|-----------------|
| Conversations | Firebase (encrypted at rest) | Until user deletes | Yes — /settings/data |
| Face descriptor | Firebase Storage (private bucket) | Until user deletes | Yes — /settings/data |
| Voice audio | NOT stored — transcribed then discarded | Never persisted | N/A |
| Goals + tasks | Firebase | Until user deletes | Yes |
| Memory facts | Firebase | Until user deletes | Yes — per-fact |
| API keys | Server env vars only | Never in DB | N/A |

### 3.2 What Is Never Collected

```
✗ Voice audio recordings (only transcript is kept)
✗ Original face photos (only the 128D descriptor)
✗ Keystrokes or clipboard content
✗ Browser history
✗ Location data (unless user explicitly asks "weather near me")
✗ Contact lists
✗ Analytics / tracking pixels
✗ Third-party advertising data
```

### 3.3 Privacy Mode

When Privacy Mode is ON:
```typescript
// /lib/privacy-mode.ts

const PRIVACY_MODE_RULES = {
  noExternalLLM: true,        // Don't call Groq API — use cached responses only
  noConversationLog: true,    // Don't save to Firebase conversations table
  noNewsAPI: true,            // Don't call external news APIs
  noWeatherAPI: true,         // Don't call weather APIs
  localSTT: true,             // Use Web Speech API instead of Sarvam
  localTTS: true,             // Use Web Speech Synthesis instead of Sarvam
  localFaceDescriptor: true,  // Face descriptor stays in IndexedDB only
}

// Visual indicator: lock icon in header, red dot on voice orb
// SWASTIK announces: "Privacy mode is active, boss. Staying local."
```

---

## 4. API Key Security

```
RULE: No API keys in frontend code. Ever.

All external API calls go through Next.js API routes:
  Browser → /api/chat → Groq (key in server env)
  Browser → /api/stt  → Sarvam (key in server env)
  Browser → /api/tts  → Sarvam (key in server env)
  Browser → /api/news → NewsAPI (key in server env)

Environment variables:
  .env.local     → Never committed to git
  .gitignore     → .env.local, .env, server/.env listed
  Vercel         → Set in project settings (encrypted)
  Railway        → Set in service variables (encrypted)

Exposed to browser (NEXT_PUBLIC_ prefix — safe, non-secret):
  NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_PROJECT_ID      → Not a secret (public URL)
  NEXT_PUBLIC_NEXT_PUBLIC_FIREBASE_API_KEY → Not a secret (RLS protects data)

Never exposed to browser:
  GROQ_API_KEY
  SARVAM_API_KEY
  NEWSAPI_KEY
  SUPABASE_SERVICE_ROLE_KEY
  ACLED_KEY
  FINNHUB_KEY
```

---

## 5. Database Security (Firebase RLS)

Row Level Security ensures every user can only see their own data. This is enforced at the database level — even if the application code has a bug, the DB rejects cross-user access.

```sql
-- Pattern used on every table:
ALTER TABLE public.{table} ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_data_{table}" ON public.{table}
  FOR ALL
  USING (auth.uid() = user_id);

-- This means:
-- SELECT: can only read own rows
-- INSERT: can only insert with own user_id
-- UPDATE: can only update own rows
-- DELETE: can only delete own rows

-- The SUPABASE_SERVICE_ROLE_KEY (server-side only) bypasses RLS
-- NEXT_PUBLIC_FIREBASE_API_KEY (frontend) respects RLS — safe to expose
```

---

## 6. Input Validation & Sanitisation

```typescript
// All API route inputs validated with Zod

// /app/api/chat/route.ts
import { z } from 'zod'

const ChatSchema = z.object({
  message: z.string().min(1).max(2000),
  session_id: z.string().uuid(),
  mode: z.enum(['student', 'work', 'chill']),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(4000)
  })).max(40)
})

// Voice transcript: sanitise before sending to LLM
// Remove: SQL injection attempts, prompt injection patterns
function sanitiseTranscript(text: string): string {
  return text
    .replace(/[<>]/g, '')           // No HTML
    .replace(/```/g, '')            // No code fences
    .slice(0, 1000)                 // Max length
    .trim()
}
```

### Prompt Injection Protection

```typescript
// /lib/prompts.ts
// User input is always in the 'user' role — never injected into system prompt

// SAFE:
messages: [
  { role: 'system', content: SWASTIK_SYSTEM_PROMPT },  // Fixed, never from user
  { role: 'user', content: sanitiseTranscript(userInput) }
]

// NEVER do this:
// system: `You are SWASTIK. User said: ${userInput}` ← prompt injection risk
```

---

## 7. HTTPS and Transport Security

```
Development:
  Cloudflared tunnel → automatic HTTPS (required for microphone)
  localhost:3000 → used only for non-voice testing

Production:
  Vercel → automatic HTTPS + HSTS
  Railway → automatic HTTPS

Security headers (next.config.ts):
  Content-Security-Policy:
    default-src 'self';
    script-src 'self' 'unsafe-eval' (needed for WebAssembly/Porcupine);
    connect-src 'self' https://api.groq.com https://api.sarvam.ai
                https://*.firebase.co wss://*.firebase.co;
    media-src 'self' blob:;
    worker-src 'self' blob:;
  
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: microphone=(self), camera=(self)
```

---

## 8. Face Data Handling — Complete Flow

```
REGISTRATION:
  1. Camera → face-api.js detects face
  2. Compute 128D descriptor (Float32Array) — in browser, never raw photo leaves
  3. POST /api/auth/face-register (HTTPS, authenticated)
  4. Server stores descriptor in Firebase Storage: face-data/{user_id}/descriptor.json
  5. Storage policy: only service_role can write, only matching user can read
  6. Original camera frame: DISCARDED immediately after descriptor computed

LOGIN:
  1. Camera → face-api.js detects face
  2. Compute descriptor in browser
  3. POST /api/auth/face-login { descriptor: [...] }
  4. Server fetches stored descriptor from Firebase
  5. Euclidean distance computed server-side
  6. Match → create session. No match → increment fail counter
  7. Descriptor from request: DISCARDED after comparison

DELETE:
  1. User clicks "Delete my face data" in /settings/data
  2. DELETE /api/auth/face-delete
  3. Server: firebase.storage.remove(['face-data/{user_id}/descriptor.json'])
  4. Profile updated: face_descriptor = null
  5. Face login disabled until re-enrolled
```

---

## 9. Voice Data Handling

```
Audio is NEVER stored. Here is the exact lifecycle:

1. MediaRecorder API captures audio → Blob in browser memory
2. Blob sent to /api/stt (HTTPS, in-flight encrypted)
3. /api/stt forwards to Sarvam AI → gets transcript string
4. Blob: DISCARDED after transcript received
5. Transcript stored in Firebase conversations table (if privacy mode off)
6. Transcript: user can delete via /settings/data → "Delete all conversations"

Sarvam AI's data policy: audio not retained after transcription
Groq's data policy: requests not used for training (enterprise API)
```

---

## 10. Security Checklist Before Deployment

```
Authentication:
  □ Face login rate limited (5 attempts/min)
  □ WebAuthn credentials stored correctly
  □ Session cookies: HttpOnly, Secure, SameSite=Strict
  □ All API routes check session before processing

Database:
  □ RLS enabled on every table
  □ Service role key only in server env
  □ No sensitive data in anon-accessible columns

API Keys:
  □ No NEXT_PUBLIC_ prefix on secret keys
  □ .env.local in .gitignore
  □ Vercel/Railway env vars set
  □ No keys in source code or git history

Input:
  □ Zod validation on all API routes
  □ Input length limits enforced
  □ No user input in system prompt
  □ HTML/SQL characters stripped from voice transcript

Transport:
  □ HTTPS only (Cloudflared / Vercel)
  □ Security headers configured in next.config.ts
  □ CSP allows only needed domains

Data:
  □ Voice audio never stored
  □ Face descriptor in private bucket
  □ Privacy mode tested end-to-end
  □ Data deletion working for: conversations, face, memory, goals
```
