"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useVisualStore } from "@/store/useVisualStore";

export default function VisualListener() {
  const router = useRouter();
  const pathname = usePathname();
  const { activeVisual, clearVisual } = useVisualStore();

  useEffect(() => {
    if (activeVisual.type === "globe" && pathname !== "/world") {
      router.push("/world");
      clearVisual();
    }
    if (activeVisual.type === "chart" && pathname !== "/markets") {
      router.push("/markets");
      clearVisual();
    }
    if (activeVisual.type === "markets" && pathname !== "/markets") {
      router.push("/markets");
      clearVisual();
    }

    const panelVisualTypes = [
      "INLINE_PLAYER",
      "APP_LAUNCH",
      "MSG_COMPOSE",
      "MARKET_CHART",
      "WEATHER_CARD",
      "NEWS_CARDS",
      "MAP_VIEW",
      "GLOBE_PINS",
      "GLOBE_SCENARIO",
      "CODE_PANEL",
      "CODE_DIFF",
      "DSA_PROBLEM"
    ];

    if (panelVisualTypes.includes(activeVisual.type) && pathname !== "/chat" && pathname !== "/code") {
      router.push("/chat");
    }
  }, [activeVisual, pathname, router, clearVisual]);

  return null;
}
