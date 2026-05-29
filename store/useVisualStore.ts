import { create } from "zustand";

export enum VisualType {
  NONE = "none",
  PLAYER = "player",
  GLOBE = "globe",
  CHART = "chart",
  MARKETS = "markets",
  NEWS_CARDS = "NEWS_CARDS",
  MARKET_CHART = "MARKET_CHART",
  WEATHER_CARD = "WEATHER_CARD",
  GLOBE_PINS = "GLOBE_PINS",
  GLOBE_SCENARIO = "GLOBE_SCENARIO",
  MAP_VIEW = "MAP_VIEW",
  APP_LAUNCH = "APP_LAUNCH",
  INLINE_PLAYER = "INLINE_PLAYER",
  MSG_COMPOSE = "MSG_COMPOSE",
  CODE_PANEL = "CODE_PANEL",
  CODE_DIFF = "CODE_DIFF",
  DSA_PROBLEM = "DSA_PROBLEM",
}

interface VisualState {
  activeVisual: {
    type: VisualType;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setVisual: (type: VisualType, data?: any) => void;
  clearVisual: () => void;

  // Helpers for code panel compatibility
  codePanelOpen: boolean;
  codeContent: any;
  setCodePanelOpen: (open: boolean) => void;
  setCodeContent: (content: any) => void;
}

export const useVisualStore = create<VisualState>((set) => ({
  activeVisual: { type: VisualType.NONE, data: null },
  setVisual: (type, data = null) => set({ activeVisual: { type, data } }),
  clearVisual: () => set({ activeVisual: { type: VisualType.NONE, data: null } }),

  codePanelOpen: false,
  codeContent: null,
  setCodePanelOpen: (open) => set((state) => {
    if (open) {
      return { 
        codePanelOpen: true,
        activeVisual: { type: VisualType.CODE_PANEL, data: state.activeVisual.data || state.codeContent } 
      };
    } else {
      return { codePanelOpen: false };
    }
  }),
  setCodeContent: (content) => set((state) => ({ 
    codeContent: content,
    activeVisual: state.codePanelOpen || state.activeVisual.type === VisualType.CODE_PANEL 
      ? { type: VisualType.CODE_PANEL, data: content } 
      : state.activeVisual 
  })),
}));

