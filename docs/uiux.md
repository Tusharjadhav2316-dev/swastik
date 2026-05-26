# SWASTIK — UI/UX Design Specification
**Project:** Swastik | **Design System Version:** 2.0

---

## 1. Chosen Design Style

**Selected: Dynamic Minimalist**  
(From the 10 types of web design — combining Dynamic + Minimalist principles)

**Why this combination:**
- **Dynamic** — the UI literally responds to what SWASTIK is saying. Globe lights up. Charts appear. Code panels slide in. The screen is alive.
- **Minimalist** — only what matters is shown at any moment. No sidebars of unused icons. No decorative noise. The data is the design.

**Result:** A calm, focused interface that *explodes* with information exactly when needed, then returns to stillness. Like Tony Stark's HUD — invisible when idle, powerful when active.

---

## 2. Plasma WebGL Integration

The `Plasma` component (OGL WebGL shader) is the signature visual of SWASTIK. Here is exactly where it is used:

### 2.1 Login Screen — Full Background
```tsx
// /app/login/page.tsx
<div className="relative w-full h-screen overflow-hidden">
  {/* Plasma at low opacity as the living background */}
  <Plasma
    color="#00d4ff"        // Cyan — SWASTIK brand color
    speed={0.4}            // Slow, hypnotic
    direction="forward"
    scale={1.2}
    opacity={0.6}
    mouseInteractive={true}
  />
  {/* Login UI floats above */}
  <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
    {/* Face scan + login form */}
  </div>
</div>
```

### 2.2 Boot/Loading Screen
```tsx
// Full-screen Plasma while app initialises
<Plasma color="#00d4ff" speed={1.2} opacity={0.9} mouseInteractive={false} />
<div className="absolute inset-0 flex items-center justify-center">
  <p className="text-white font-orbitron text-2xl animate-pulse">INITIALISING SWASTIK...</p>
</div>
```

### 2.3 Dashboard — Ambient Background
```tsx
// Subtle plasma, barely visible, like breathing
<Plasma
  color={modeColor}     // Changes: cyan/purple/amber per mode
  speed={0.2}
  opacity={0.08}        // Very subtle — never distracts
  scale={2}
  mouseInteractive={false}
/>
```

### 2.4 Voice Orb — Active State
```tsx
// When SWASTIK is speaking, the Orb's background becomes Plasma
{isSpeaking && (
  <Plasma color="#00d4ff" speed={1.5} opacity={0.7} scale={0.5} mouseInteractive={false} />
)}
```

### 2.5 Mode Colour Mapping
```typescript
const plasmaColorByMode = {
  student: "#00d4ff",   // Cyan — focus, intelligence
  work:    "#7c3aed",   // Purple — professional, deep
  chill:   "#f59e0b",   // Amber — warm, relaxed
  alert:   "#ef4444",   // Red — critical world events
}
```

---

## 3. Color System

```css
:root {
  /* === Backgrounds === */
  --bg-base:        #060609;   /* Deepest black — body background */
  --bg-primary:     #0d0d14;   /* Card/panel background */
  --bg-secondary:   #13131e;   /* Elevated surface */
  --bg-glass:       rgba(255,255,255,0.03);  /* Glass morphism */
  --bg-glass-hover: rgba(255,255,255,0.06);

  /* === Brand — SWASTIK Cyan === */
  --accent-cyan:       #00d4ff;
  --accent-cyan-dim:   rgba(0, 212, 255, 0.12);
  --accent-cyan-glow:  rgba(0, 212, 255, 0.25);
  --accent-cyan-text:  #67e8f9;

  /* === Mode Accents === */
  --accent-purple:  #7c3aed;   /* Work mode */
  --accent-amber:   #f59e0b;   /* Chill mode */
  --accent-green:   #10b981;   /* Success / streak */
  --accent-red:     #ef4444;   /* Alert / conflict */
  --accent-orange:  #f97316;   /* Warning */

  /* === Text === */
  --text-primary:   #f0f0f8;
  --text-secondary: #8080a0;
  --text-muted:     #404060;
  --text-code:      #a8d8a8;   /* Green tint for code */

  /* === Borders === */
  --border-dim:     rgba(255,255,255,0.05);
  --border-glass:   rgba(255,255,255,0.08);
  --border-cyan:    rgba(0,212,255,0.2);
  --border-active:  rgba(0,212,255,0.5);
}
```

---

## 4. Typography

```css
/* Import in globals.css */
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --font-display: 'Orbitron', sans-serif;     /* SWASTIK logo, section headers */
  --font-body:    'Inter', sans-serif;         /* All body text, descriptions */
  --font-mono:    'JetBrains Mono', monospace; /* Code, IDs, technical values */
}

/* Scale */
--text-xs:   11px / line-height: 1.4
--text-sm:   13px / line-height: 1.5
--text-base: 15px / line-height: 1.6
--text-lg:   18px / line-height: 1.5
--text-xl:   22px / line-height: 1.4
--text-2xl:  28px / line-height: 1.3
--text-hero: 42px / line-height: 1.2
```

---

## 5. Component Library

### 5.1 Voice Orb (The Centrepiece)
The primary interaction element. Lives bottom-centre on every screen.

```
States:
  IDLE       → Slow pulse, 60% opacity, 48px diameter
  WAKE       → Fast pulse, cyan rings expand outward, 56px
  LISTENING  → Waveform inside orb, cyan glow max, rings pulsing
  PROCESSING → Spinning arc around orb, amber tint
  SPEAKING   → Outward sound waves animated, full glow
  ERROR      → Red pulse once, then back to idle

Visual:
  - Circle with glass morphism background
  - Plasma component inside (visible only in LISTENING/SPEAKING states)
  - Outer ring: animated SVG circle
  - Always visible, never hidden
```

### 5.2 Glass Card
```tsx
// All panels use this
.glass-card {
  background: var(--bg-glass);
  border: 1px solid var(--border-glass);
  border-radius: 16px;
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
}

.glass-card:hover {
  border-color: var(--border-cyan);
  background: var(--bg-glass-hover);
  transition: all 0.2s ease;
}
```

### 5.3 SWASTIK Chat Bubble
```tsx
// Assistant message
.message-swastik {
  border-left: 2px solid var(--accent-cyan);
  padding-left: 16px;
  background: var(--bg-glass);
  border-radius: 0 12px 12px 0;
  
  // When speaking: left border pulses
  animation: speakPulse 1s ease-in-out infinite;
}

// User message
.message-user {
  text-align: right;
  background: var(--accent-cyan-dim);
  border-radius: 12px 12px 0 12px;
  border: 1px solid var(--border-cyan);
}
```

### 5.4 Code Block
```tsx
// Shiki syntax highlighted + SWASTIK annotations
.code-block {
  background: #0d0d14;
  border: 1px solid var(--border-dim);
  border-radius: 12px;
  font-family: var(--font-mono);
  position: relative;
  
  // Step number callout
  .step-callout {
    position: absolute;
    left: -32px;
    background: var(--accent-cyan);
    color: #000;
    border-radius: 50%;
    width: 20px; height: 20px;
    font-size: 11px;
    font-weight: 700;
  }
}
```

### 5.5 Mode Badge
```tsx
// Shown in header
<div className={`mode-badge mode-${currentMode}`}>
  {currentMode === 'student' && '📚 Student Mode'}
  {currentMode === 'work'    && '💼 Work Mode'}
  {currentMode === 'chill'   && '🎵 Chill Mode'}
</div>

.mode-student { color: #00d4ff; border-color: rgba(0,212,255,0.3); }
.mode-work    { color: #a78bfa; border-color: rgba(124,58,237,0.3); }
.mode-chill   { color: #fbbf24; border-color: rgba(245,158,11,0.3); }
```

### 5.6 Globe Container
```tsx
// 3D globe responsive container
.globe-container {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  border-radius: 16px;
  overflow: hidden;
  background: #060609;
  border: 1px solid var(--border-dim);
}

// Sidebar mode (in chat, 40% width)
// Fullscreen mode (triggered by "expand globe" voice command)
```

---

## 6. Screen-by-Screen Layout

### Screen 1: Boot Sequence
```
[Full screen Plasma — cyan, speed 1.5, opacity 1.0]
[Center]
  ◈ S W A S T I K                 ← Orbitron, 48px, neon glow
  Neural Interface System v2.0
  
  [Progress bar: cyan fill, animated]
  Initialising voice engine...
  Loading world intelligence...
  Ready.
```

### Screen 2: Login
```
[Full screen Plasma — cyan, speed 0.5, opacity 0.5]
[Center overlay]
  
  ◈ SWASTIK                        ← Logo
  
  ┌────────────────────────────┐
  │  [Camera live feed]         │   ← face-api.js scanning
  │  ▸ Scanning identity...     │
  └────────────────────────────┘
  
  ─── or ───
  
  [Neural ID]    [input field]
  [Access Code]  [input field]
  
  [  Initialize System ◈  ]       ← Primary CTA button
  [👆 Fingerprint]                 ← WebAuthn
  [Register new identity →]
```

### Screen 3: Dashboard
```
┌─────────────────────────────────────────────────────────────────┐
│ [Plasma ambient bg — 8% opacity]                                │
│                                                                  │
│ ◈ SWASTIK   [Student Mode ▼]  [🌍] [🔔] [⚙️] [User avatar]    │ ← Header
├──────────────┬───────────────────────────────────────────────────┤
│              │                                                    │
│   NAV        │  Good morning, Tushar.                            │
│              │  11:32 AM · Tuesday · 29°C Mumbai                 │
│  🏠 Home     │                                                    │
│  🌍 World    │  TODAY'S PLAN                                      │
│  💬 Chat     │  ┌─────────────┐ ┌─────────────┐ ┌────────────┐  │
│  💻 Code     │  │ DSA Problem │ │ Java Ch. 7  │ │ Review     │  │
│  ⚡ Tasks    │  │ 2 problems  │ │ 45 min      │ │ Yesterday  │  │
│  📊 Goals    │  │ ○ ○ pending │ │ ○ pending   │ │ ○ pending  │  │
│  ⚙️ Settings │  └─────────────┘ └─────────────┘ └────────────┘  │
│              │                                                    │
│   STREAK     │  QUICK STATS          STREAK                      │
│   🔥 7 days  │  DSA: ████░ 80%      🔥 7 days in a row          │
│              │  Java: ██░░░ 40%     Goals: 2 active              │
│              │  MERN: █░░░░ 20%                                   │
│              │                                                    │
├──────────────┴───────────────────────────────────────────────────┤
│         ◉  [ Voice Orb — idle state ]  "Say 'Hey Swastik'..."   │ ← Voice Bar
└─────────────────────────────────────────────────────────────────┘
```

### Screen 4: Voice Chat
```
┌─────────────────────────────────────────────────────────────────┐
│ ◈ Neural Chat                                    [Globe] [Code] │
├────────────────────────────────┬────────────────────────────────┤
│  CONVERSATION                  │  VISUAL PANEL                  │
│                                │  (auto-populated based on      │
│  [SWASTIK]                     │   what's being discussed)      │
│  │ "Yes boss. Here's what's   │                                 │
│  │  happening in the world..." │  ← Globe.gl renders here       │
│  │ [Globe embedded]            │     OR Chart                   │
│                                │     OR Code panel              │
│  [You]                         │     OR Map                     │
│  "explain quicksort"           │     OR News cards              │
│                                │                                │
│  [SWASTIK] 🟢 Speaking...      │                                │
│  │ Step 1: Choose a pivot...   │  [Code panel with Shiki        │
│  │ [Annotated code block]      │   syntax highlight]            │
│                                │                                │
│  [You]                         │                                │
│  "open whatsapp"               │                                │
│                                │                                │
│  [SWASTIK]                     │                                │
│  │ "On it boss. Opening        │                                │
│  │  WhatsApp Web now."         │                                │
│                                │                                │
├────────────────────────────────┴────────────────────────────────┤
│  [🎤 Hold]  [Type a message...]  [📎]  [⚡ Quick commands]      │
│             ◉ Voice Orb — LISTENING                             │
└─────────────────────────────────────────────────────────────────┘
```

### Screen 5: World Intelligence
```
┌─────────────────────────────────────────────────────────────────┐
│ 🌍 GLOBAL INTELLIGENCE  ● LIVE   [Layers ▼] [Region ▼] [Time▼] │
├───────────────────────────────────────┬─────────────────────────┤
│                                       │  BREAKING NEWS           │
│   [ 3D Globe — Globe.gl ]            │  ──────────────────────  │
│   Auto-rotating                       │  □ South China Sea...    │
│   Red pins: conflict zones            │    Reuters · 2h ago      │
│   Blue pins: major news               │                          │
│   Click pin → details                 │  □ Iran missile test...  │
│                                       │    BBC · 4h ago          │
│   [Scenario active: Iran-USA]         │                          │
│   → Both nations highlighted amber   │  □ Fed rate hold...      │
│   → Arc lines: strike ranges          │    Bloomberg · 6h ago    │
│   → Military pins shown               │                          │
│                                       │  MARKETS                 │
│                                       │  ──────────────────────  │
│   [AI Brief scrolling below globe]    │  Sensex ▲ 1.2%  74,210  │
│   "Three critical events today..."    │  Nifty  ▲ 0.9%  22,500  │
│                                       │  BTC    ▼ 2.1%  $63,400 │
│                                       │  Gold   ▲ 0.3%  $2,340  │
├───────────────────────────────────────┴─────────────────────────┤
│  ◉ Ask anything: "Simulate Iran-USA" / "Show India news" / ...  │
└─────────────────────────────────────────────────────────────────┘
```

### Screen 6: Coding Lab
```
┌─────────────────────────────────────────────────────────────────┐
│ 💻 CODING LAB     [DSA Mode] [Debug] [Projects] [Study Plan]   │
├───────────────────────────────────┬─────────────────────────────┤
│  CODE PANEL                       │  SWASTIK EXPLANATION        │
│                                   │                             │
│  1  public class Solution {      │  ● Step 1 of 4              │
│  2    public int[] twoSum(       │  "We declare a static        │
│  3      int[] nums, int target   │  method. Java requires a     │
│  4    ) {                        │  static entry point for..."  │
│  5→   HashMap<Integer,Integer>  │                             │
│  6      map = new HashMap<>();   │  [▶ Next step]  [◀ Back]    │
│  7      for (int i = 0; ...     │                             │
│                                   │  VOICE STATUS               │
│  [Step 1] [Step 2] [Step 3✓]     │  🔊 Speaking step 1...      │
│                                   │                             │
├───────────────────────────────────┤  TODAY'S DSA                │
│  ERROR DETECTED   🔴              │  ──────────────────────     │
│  NullPointerException on line 12  │  □ Two Sum (Easy)           │
│  [Fix it →]                       │  □ Longest Substr (Med)     │
├───────────────────────────────────┤  □ Coin Change (Hard)       │
│  GOALS                            │                             │
│  Java Backend  ████░░ 67%         │  STREAK  🔥 7 days          │
│  DSA           ██░░░░ 33%         │  Problems solved: 47        │
└───────────────────────────────────┴─────────────────────────────┘
```

---

## 7. Animations

### Page Transitions
```css
/* Slide up + fade on every page load */
@keyframes pageEnter {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
.page-wrapper { animation: pageEnter 0.25s ease-out; }
```

### Voice Orb States
```css
@keyframes orbIdle {
  0%, 100% { transform: scale(1.0); opacity: 0.6; }
  50%       { transform: scale(1.04); opacity: 0.8; }
}
@keyframes orbListening {
  0%, 100% { box-shadow: 0 0 0 0 rgba(0,212,255,0.4); }
  50%       { box-shadow: 0 0 0 20px rgba(0,212,255,0); }
}
@keyframes orbSpeaking {
  /* Waveform — 5 bars bounce */
}
```

### Globe Pin Drop
```css
@keyframes pinDrop {
  0%   { transform: translateY(-20px) scale(0); opacity: 0; }
  60%  { transform: translateY(4px) scale(1.1); }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
```

---

## 8. Mobile Layout

### Voice-First Mobile (Priority)
- Bottom bar: just the Voice Orb (large, 72px) + Home + World + Code icons
- Hold orb: talk mode
- Tap orb: toggle listening
- All screens swipe-navigable

### Bottom Navigation
```
[ 🏠 ]  [ 🌍 ]  [ ◉ Big Orb ]  [ 💻 ]  [ ⚙️ ]
```

---

## 9. Accessibility

- Keyboard: Tab through all elements, Enter to activate
- Screen reader: ARIA labels on Voice Orb (`aria-label="Voice input, press space to start"`)
- Reduced motion: all animations disabled via `prefers-reduced-motion`
- High contrast: text always passes WCAG AA
- Font sizes: minimum 13px

---

## 10. Onboarding Flow (First Launch)

```
Step 1:  Boot sequence → Plasma full screen → "INITIALISING SWASTIK"
Step 2:  "What should I call you?" → name input (voice or type)
Step 3:  "What are your goals?" → multi-select: Java / DSA / MERN / Custom
Step 4:  "I need microphone access to hear you." → mic permission
Step 5:  "For secure login, let me scan your face." → camera permission
Step 6:  Face capture → stores descriptor in IndexedDB
Step 7:  "Say 'Hey Swastik' to test." → wake word test
Step 8:  Dashboard opens → "System online. Welcome, [name]. Let's get to work."
```
