# SWASTIK — Database Design
**Project:** Swastik | **Backend:** Firebase Firestore (NoSQL) | **Version:** 3.0

> Supabase has been fully replaced by Firebase. No SQL migrations needed.
> Firestore collections are created automatically when first data is written.

---

## Firebase Project Setup

```
Project name: swastik-Swastik
Region: asia-south1 (Mumbai — lowest latency in India)
Services: Firestore, Firebase Auth, Storage, FCM
```

---

## Firestore Security Rules

Paste in Firebase Console → Firestore → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users can only read/write their own data
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }

    // DSA problems: all auth users read, only admin writes (via Admin SDK)
    match /dsa_problems/{doc} {
      allow read: if request.auth != null;
      allow write: if false;
    }
  }
}
```

---

## Collection 1: users/{uid}

User profile document. Created on first login via onboarding.

```javascript
{
  displayName: "Tushar",
  goals: ["Java Backend", "DSA", "MERN"],
  mode: "student",          // "student" | "work" | "chill"
  language: "en",
  timezone: "Asia/Kolkata",
  city: "Mumbai",
  faceDescriptorPath: "users/{uid}/face-descriptor.json",  // Firebase Storage path
  onboardingComplete: true,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## Collection 2: users/{uid}/conversations/{id}

Every chat message — used to rebuild context for LLM.

```javascript
{
  role: "user" | "assistant" | "tool",
  content: "what is a HashMap?",
  toolName: "explain_code",      // if role === "tool"
  toolInput: {},                 // tool call parameters
  toolOutput: {},                // tool response
  sessionId: "uuid-v4",          // groups one voice session
  mode: "student",
  tokenCount: 342,
  model: "llama-3.1-70b-versatile",
  createdAt: Timestamp
}
```

**Index:** composite index on (userId, sessionId, createdAt DESC)

---

## Collection 3: users/{uid}/memory/{key}

Long-term facts SWASTIK remembers. Key is the fact identifier.

```javascript
// Document ID = key (e.g. "best_friend", "weak_dsa_topic")
{
  key: "best_friend",
  value: "Rahul",
  category: "contacts",   // "personal" | "goals" | "contacts" | "preferences" | "skills" | "habits"
  confidence: 1.0,        // 0.0 to 1.0
  updatedAt: Timestamp
}
```

**Example documents:**
- `name` → "Tushar" (personal)
- `best_friend` → "Rahul" (contacts)
- `weak_dsa_topic` → "Dynamic Programming" (skills)
- `goals` → "Java Backend, DSA, MERN" (goals)
- `contact_rahul_phone` → "+919876543210" (contacts — for WhatsApp)
- `city` → "Mumbai" (personal)
- `coding_language` → "Java" (preferences)

---

## Collection 4: users/{uid}/goals/{id}

Learning goals with progress.

```javascript
{
  title: "Master DSA",
  description: "Complete 150 problems across all topics",
  category: "dsa",    // "dsa" | "java" | "mern" | "python" | "project" | "custom"
  progress: 47,       // 0 to 100 (percentage)
  targetDate: Timestamp,
  status: "active",   // "active" | "paused" | "completed"
  milestones: [
    { id: "m1", title: "Complete arrays", done: true, dueDate: "2026-05-15" },
    { id: "m2", title: "Complete trees", done: false, dueDate: "2026-05-30" }
  ],
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## Collection 5: users/{uid}/daily_tasks/{id}

Tasks created by Groq each morning based on goals.

```javascript
{
  title: "Solve 2 DP problems on LeetCode",
  description: "Focus on Coin Change and Climbing Stairs",
  type: "dsa",          // "dsa" | "study" | "project" | "review" | "debug" | "read"
  difficulty: "medium", // "easy" | "medium" | "hard"
  estimatedMin: 45,
  status: "pending",    // "pending" | "in_progress" | "done" | "skipped"
  goalId: "goal_id_ref",
  dueDate: "2026-05-05",
  completedAt: Timestamp | null,
  createdAt: Timestamp
}
```

---

## Collection 6: users/{uid}/study_sessions/{id}

Records each coding/study session for streak and progress tracking.

```javascript
{
  type: "dsa",          // "dsa" | "java" | "mern" | "python" | "project" | "debug" | "read"
  topic: "Binary Trees",
  durationMin: 45,
  problemsSolved: 2,
  quality: 4,           // 1-5 self-rating
  notes: "Struggled with diameter of binary tree",
  date: "2026-05-05",
  createdAt: Timestamp
}
```

---

## Collection 7: users/{uid}/reminders/{id}

Voice-set reminders. Frontend polls every 60 seconds.

```javascript
{
  title: "Submit the assignment",
  description: "",
  remindAt: Timestamp,      // exact time to fire
  repeat: "none",           // "none" | "daily" | "weekly" | "weekdays"
  status: "pending",        // "pending" | "sent" | "dismissed" | "snoozed"
  snoozedUntil: Timestamp | null,
  createdAt: Timestamp
}
```

---

## Collection 8: dsa_problems/{id} (shared — not user-specific)

Problem bank seeded via Firebase MCP. Read-only to users.

```javascript
{
  title: "Two Sum",
  slug: "two-sum",
  difficulty: "easy",   // "easy" | "medium" | "hard"
  topic: "arrays",      // "arrays"|"strings"|"trees"|"graphs"|"dp"|"sorting"|"backtracking"
  description: "Given an array of integers and a target...",
  examples: [
    { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0]+nums[1]=9" }
  ],
  hints: ["Try using a hash map", "Store complement as key", "One-pass solution exists"],
  solutionJava: "Map<Integer,Integer> map = new HashMap<>();...",
  solutionJs: "const map = new Map();...",
  leetcodeId: 1
}
```

**Distribution for seeding:**
- 10 Arrays, 10 Strings, 8 Trees, 8 Graphs, 8 DP, 4 Sorting, 2 Backtracking = 50 total

---

## Collection 9: users/{uid}/attempts/{problemId}

Per-user attempt record for each DSA problem.

```javascript
// Document ID = problem slug (e.g. "two-sum")
{
  problemId: "two-sum",
  status: "solved",     // "solved" | "attempted" | "skipped" | "reviewing"
  attempts: 2,
  solution: "class Solution { public int[] twoSum...",
  language: "java",
  timeTaken: 23,        // minutes
  swastikFeedback: "Good HashMap approach! Could be slightly cleaner with...",
  solvedAt: Timestamp,
  createdAt: Timestamp
}
```

---

## Collection 10: users/{uid}/streak

Single document per user tracking the coding streak.

```javascript
{
  currentStreak: 7,
  longestStreak: 14,
  lastActiveDate: "2026-05-04",   // ISO date string
  totalDays: 47,
  freezeUsed: false,    // one free skip per week
  freezeResets: "2026-05-08"
}
```

**Update logic (run on any task completion or DSA solve):**
```javascript
async function updateStreak(uid: string) {
  const streakRef = doc(db, 'users', uid, 'streak')
  const snap = await getDoc(streakRef)
  const { lastActiveDate, currentStreak } = snap.data()
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  if (lastActiveDate === today) return  // already logged

  const updates = lastActiveDate === yesterday
    ? { currentStreak: currentStreak + 1, longestStreak: Math.max(...) }
    : { currentStreak: 1 }  // streak broken

  await updateDoc(streakRef, { ...updates, lastActiveDate: today, totalDays: increment(1) })
}
```

---

## Collection 11: users/{uid}/settings

User preferences and app configuration.

```javascript
{
  voiceEnabled: true,
  ttsVoice: "anushka",      // "anushka" | "aarav" | "neel"
  sttLanguage: "en-IN",
  wakeWordEnabled: true,
  currentMode: "student",   // "student" | "work" | "chill"
  emotionDetect: true,
  notifications: true,
  privacyMode: false,       // stored in localStorage too for offline access
  offlineMode: false,
  plasmaOpacity: 0.07,      // ambient bg opacity
  dailyDsaCount: 3,
  studyReminderHour: 20,    // 8pm push if no coding done
  updatedAt: Timestamp
}
```

---

## Firebase Storage Buckets

```
Bucket: swastik-Swastik.appspot.com (default)

Paths:
  users/{uid}/face-descriptor.json   → 128D Float32Array as JSON (private)
  users/{uid}/avatar.jpg             → Profile picture (public read)
```

**Storage rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

---

## Firebase Realtime Listeners (multi-device sync)

```typescript
// Reminder listener — fires TTS on any device when reminder is due
onSnapshot(
  query(
    collection(db, 'users', uid, 'reminders'),
    where('status', '==', 'pending'),
    orderBy('remindAt')
  ),
  (snapshot) => {
    snapshot.docs.forEach(doc => {
      const reminder = doc.data()
      if (reminder.remindAt.toDate() <= new Date()) {
        playTTS(reminder.title)
        sendBrowserNotification(reminder.title)
        updateDoc(doc.ref, { status: 'sent' })
      }
    })
  }
)

// Task sync — update dashboard across devices
onSnapshot(
  collection(db, 'users', uid, 'daily_tasks'),
  () => { mutate('/api/tasks') }  // SWR revalidate
)
```

---

## Migration from Supabase

There is NO migration needed. This is a fresh Firebase project.
The jarvis-ai-1 project used localStorage — we replace everything with Firestore.
All data models above are designed specifically for SWASTIK's Firebase backend.
