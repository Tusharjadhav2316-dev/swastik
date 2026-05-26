import { create } from "zustand";

export interface Example {
  input: string;
  output: string;
  explanation?: string;
}

export interface DSAProblemData {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  pattern: string;
  description: string;
  examples: Example[];
  hints: string[];
}

export interface Editorial {
  java?: string;
  javascript?: string;
  explanation?: string;
}

export interface SubmissionResult {
  success: boolean;
  feedback: string;
  solution: Editorial;
}

interface DSAState {
  activeProblem: DSAProblemData | null;
  language: "javascript" | "java";
  code: string;
  timer: number;
  isTimerRunning: boolean;
  isSubmitting: boolean;
  submissionResult: SubmissionResult | null;
  hintLevel: number;
  activeTab: "details" | "solution";
  isPlayingAudio: boolean;
  
  setProblem: (problem: DSAProblemData) => void;
  setLanguage: (lang: "javascript" | "java") => void;
  setCode: (code: string) => void;
  setTimer: (timer: number) => void;
  setIsTimerRunning: (running: boolean) => void;
  setIsSubmitting: (submitting: boolean) => void;
  setSubmissionResult: (result: SubmissionResult | null) => void;
  setHintLevel: (level: number) => void;
  setActiveTab: (tab: "details" | "solution") => void;
  setIsPlayingAudio: (playing: boolean) => void;
  playAudio: (text: string) => Promise<void>;
  stopAudio: () => void;
  resetProblemState: () => void;
}

// Module-level variable to store the actual HTMLAudioElement instance safely on the client
let activeAudioInstance: HTMLAudioElement | null = null;

export const useDSAStore = create<DSAState>((set, get) => ({
  activeProblem: null,
  language: "javascript",
  code: "",
  timer: 0,
  isTimerRunning: false,
  isSubmitting: false,
  submissionResult: null,
  hintLevel: 0,
  activeTab: "details",
  isPlayingAudio: false,

  setProblem: (problem) => {
    // Stop any playing audio first
    get().stopAudio();

    const funcName = problem.id.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    const lang = get().language;
    const starterCode = lang === "javascript"
      ? `function ${funcName}() {\n    // Write your JavaScript solution here\n    \n}`
      : `class Solution {\n    public void ${funcName}() {\n        // Write your Java solution here\n        \n    }\n}`;

    set({
      activeProblem: problem,
      code: starterCode,
      timer: 0,
      isTimerRunning: true,
      isSubmitting: false,
      submissionResult: null,
      hintLevel: 0,
      activeTab: "details"
    });
  },

  setLanguage: (lang) => {
    const problem = get().activeProblem;
    let starterCode = get().code;
    if (problem) {
      const funcName = problem.id.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
      starterCode = lang === "javascript"
        ? `function ${funcName}() {\n    // Write your JavaScript solution here\n    \n}`
        : `class Solution {\n    public void ${funcName}() {\n        // Write your Java solution here\n        \n    }\n}`;
    }
    set({ language: lang, code: starterCode });
  },

  setCode: (code) => set({ code }),
  setTimer: (timer) => set({ timer }),
  setIsTimerRunning: (isTimerRunning) => set({ isTimerRunning }),
  setIsSubmitting: (isSubmitting) => set({ isSubmitting }),
  setSubmissionResult: (submissionResult) => set({ submissionResult }),
  setHintLevel: (hintLevel) => set({ hintLevel }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setIsPlayingAudio: (isPlayingAudio) => set({ isPlayingAudio }),

  playAudio: async (text) => {
    if (get().isPlayingAudio) {
      get().stopAudio();
      return;
    }

    set({ isPlayingAudio: true });
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.audioChunks && data.audioChunks[0]) {
        if (typeof window !== "undefined") {
          // Pause existing audio if any
          if (activeAudioInstance) {
            activeAudioInstance.pause();
          }
          const audio = new Audio(`data:audio/wav;base64,${data.audioChunks[0]}`);
          activeAudioInstance = audio;
          audio.onended = () => set({ isPlayingAudio: false });
          audio.play().catch((e) => {
            console.error("TTS play error:", e);
            set({ isPlayingAudio: false });
          });
        }
      } else {
        set({ isPlayingAudio: false });
      }
    } catch (e) {
      console.error("TTS fetch failed:", e);
      set({ isPlayingAudio: false });
    }
  },

  stopAudio: () => {
    if (activeAudioInstance) {
      activeAudioInstance.pause();
      activeAudioInstance = null;
    }
    set({ isPlayingAudio: false });
  },

  resetProblemState: () => {
    get().stopAudio();
    set({
      activeProblem: null,
      code: "",
      timer: 0,
      isTimerRunning: false,
      isSubmitting: false,
      submissionResult: null,
      hintLevel: 0,
      activeTab: "details"
    });
  }
}));
