import { create } from "zustand";

interface PrivacyState {
  privacyMode: boolean;
  setPrivacyMode: (val: boolean) => void;
}

const getInitialPrivacyMode = (): boolean => {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("swastik_privacy_mode");
      return stored ? JSON.parse(stored) === true : false;
    } catch {
      return false;
    }
  }
  return false;
};

export const usePrivacyStore = create<PrivacyState>((set) => ({
  privacyMode: getInitialPrivacyMode(),
  setPrivacyMode: (val: boolean) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("swastik_privacy_mode", JSON.stringify(val));
      } catch (err) {
        console.warn("Failed to save privacy mode to localStorage", err);
      }
    }
    set({ privacyMode: val });
  },
}));
