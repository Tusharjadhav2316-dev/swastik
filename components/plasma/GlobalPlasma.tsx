"use client";

import React from "react";
import Plasma from "@/components/plasma/Plasma";
import { usePlasmaStore } from "@/store/usePlasmaStore";
import { usePlasmaColor } from "@/hooks/usePlasmaColor";

export default function GlobalPlasma() {
  const { config } = usePlasmaStore();
  const dynamicColor = usePlasmaColor();

  if (!config.isVisible) return null;

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <Plasma
        color={dynamicColor}
        speed={config.speed}
        scale={config.scale}
        opacity={config.opacity}
        mouseInteractive={config.mouseInteractive}
      />
    </div>
  );
}
