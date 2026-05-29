"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useVisualStore, VisualType } from "@/store/useVisualStore";

export default function VisualListener() {
  const router = useRouter();
  const pathname = usePathname();
  const { activeVisual, clearVisual } = useVisualStore();

  useEffect(() => {
    const isGlobeType = activeVisual.type === "globe" || activeVisual.type === VisualType.GLOBE_PINS || activeVisual.type === VisualType.GLOBE_SCENARIO;
    if (isGlobeType && pathname !== "/world") {
      router.push("/world");
      clearVisual();
      return;
    }

    const isMarketsType = activeVisual.type === "chart" || activeVisual.type === "markets" || activeVisual.type === VisualType.MARKET_CHART;
    if (isMarketsType && pathname !== "/markets") {
      router.push("/markets");
      clearVisual();
      return;
    }

    if (activeVisual.type === VisualType.DSA_PROBLEM && pathname !== "/code") {
      router.push("/code");
      return;
    }

    const panelVisualTypes = [
      "INLINE_PLAYER",
      "APP_LAUNCH",
      "MSG_COMPOSE",
      "WEATHER_CARD",
      "NEWS_CARDS",
      "MAP_VIEW",
      "CODE_PANEL",
      "CODE_DIFF"
    ];

    if (panelVisualTypes.includes(activeVisual.type) && pathname !== "/chat" && pathname !== "/code") {
      router.push("/chat");
    }
  }, [activeVisual.type, pathname, router, clearVisual]);

  return null;
}
