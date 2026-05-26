"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useModeStore, SwastikMode } from "@/store/useModeStore";
import { useSWRConfig } from "swr";

const modes: { id: SwastikMode; name: string; color: string; bgActive: string; borderActive: string; glow: string }[] = [
  { 
    id: "student", 
    name: "Student", 
    color: "text-cyan-400", 
    bgActive: "bg-cyan-500/10 text-cyan-400", 
    borderActive: "border-cyan-500/30",
    glow: "shadow-[0_0_15px_rgba(6,182,212,0.4)]"
  },
  { 
    id: "work", 
    name: "Work", 
    color: "text-purple-400", 
    bgActive: "bg-purple-500/10 text-purple-400", 
    borderActive: "border-purple-500/30",
    glow: "shadow-[0_0_15px_rgba(168,85,247,0.4)]"
  },
  { 
    id: "chill", 
    name: "Chill", 
    color: "text-amber-400", 
    bgActive: "bg-amber-500/10 text-amber-400", 
    borderActive: "border-amber-500/30",
    glow: "shadow-[0_0_15px_rgba(245,158,11,0.4)]"
  },
];

export default function ModeSelector() {
  const { currentMode, setCurrentMode } = useModeStore();
  const { mutate } = useSWRConfig();
  const [loading, setLoading] = useState(false);

  const handleModeChange = async (mode: SwastikMode) => {
    if (mode === currentMode || loading) return;
    setLoading(true);
    
    // 1. Optimistically update Zustand store
    setCurrentMode(mode);

    try {
      // 2. PATCH to /api/profile
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });

      if (res.ok) {
        // 3. Mutate SWR profile key to update user settings everywhere
        mutate("/api/profile");
      } else {
        console.error("Failed to update mode in Firestore:", res.statusText);
      }
    } catch (err) {
      console.error("Error setting mode:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex bg-white/5 rounded-full p-1 border border-white/10 relative z-10">
      {modes.map((m) => {
        const isActive = currentMode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => handleModeChange(m.id)}
            disabled={loading}
            className={`px-5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-widest transition-all duration-300 relative select-none cursor-pointer ${
              isActive ? "text-white" : "text-white/30 hover:text-white/60"
            }`}
          >
            <span className="relative z-10">{m.name}</span>
            {isActive && (
              <motion.div
                layoutId="header-mode-pill"
                className={`absolute inset-0 rounded-full border border-white/10 bg-white/5 ${m.bgActive} ${m.borderActive} ${m.glow}`}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
