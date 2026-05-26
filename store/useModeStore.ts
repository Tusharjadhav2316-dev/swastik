import { create } from "zustand";

export type SwastikMode = "student" | "work" | "chill";

interface ModeState {
  currentMode: SwastikMode;
  setCurrentMode: (mode: SwastikMode) => void;
}

export const useModeStore = create<ModeState>((set) => ({
  currentMode: "student",
  setCurrentMode: (mode) => set({ currentMode: mode }),
}));
