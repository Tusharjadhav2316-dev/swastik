"use client";

import React, { useEffect, useState } from "react";
import useSWR from "swr";
import { useModeStore } from "@/store/useModeStore";
import { usePrivacyStore } from "@/store/usePrivacyStore";
import ModeSelector from "@/components/swastik/ModeSelector";
import { Lock, Menu } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const badgeStyles = {
  student: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.15)]",
  work: "bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.15)]",
  chill: "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.15)]",
};

export default function Header() {
  const { currentMode, setCurrentMode } = useModeStore();
  const { privacyMode } = usePrivacyStore();
  const { data: profile } = useSWR("/api/profile", fetcher);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync Zustand mode store with user profile database field on initial load
  useEffect(() => {
    if (profile?.mode) {
      setCurrentMode(profile.mode);
    }
  }, [profile, setCurrentMode]);

  const handleMobileMenuToggle = () => {
    window.dispatchEvent(new CustomEvent("toggle-mobile-sidebar"));
  };

  return (
    <header className="h-20 fixed top-0 left-0 md:left-64 right-0 z-40 border-b border-white/5 bg-[#06060c]/40 backdrop-blur-md px-3 md:px-8 flex items-center justify-between gap-2 overflow-hidden">
      <div className="flex items-center gap-2 md:gap-6 overflow-hidden">
        {/* Hamburger Menu on mobile */}
        <button 
          onClick={handleMobileMenuToggle}
          className="md:hidden w-11 h-11 flex items-center justify-center text-white/60 hover:text-white bg-white/5 border border-white/10 rounded-xl cursor-pointer"
          title="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <ModeSelector />

        {mounted && (
          <div className={`hidden sm:block px-3 py-1 border rounded-full font-mono text-[8px] md:text-[9px] uppercase font-bold tracking-widest transition-all duration-500 ${badgeStyles[currentMode]}`}>
            {currentMode === "student" && "📚 Student Mode"}
            {currentMode === "work" && "💼 Work Mode"}
            {currentMode === "chill" && "🧘 Chill Mode"}
          </div>
        )}

        {mounted && privacyMode && (
          <div className="flex items-center gap-1 px-2 py-1 bg-red-500/10 border border-red-500/20 rounded-full font-mono text-[8px] md:text-[9px] uppercase font-bold tracking-widest text-red-400 ml-1 animate-pulse">
            <Lock className="w-2.5 h-2.5" />
            <span className="hidden sm:inline">Privacy Active</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 md:gap-3 font-mono text-[8px] md:text-[9px] text-white/20 uppercase tracking-[0.2em] ml-1">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
          <span className="hidden md:inline">Neural Link: Secure</span>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-6 shrink-0">
        <div className="hidden md:block text-right min-w-[80px]">
          <div className="text-[11px] font-mono text-white/80 tracking-widest uppercase">
            {mounted ? new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }) : "--:--"}
          </div>
          <div className="text-[8px] font-mono text-white/20 tracking-tighter uppercase">
            {mounted ? new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' }) : "--- -- ---"}
          </div>
        </div>
        
        <div className="hidden md:block w-px h-8 bg-white/10" />
        
        <button className="relative w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/20 transition-all cursor-pointer">
          <span className="text-sm md:text-base">🔔</span>
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-rose-500 rounded-full border border-[#06060c]" />
        </button>
      </div>
    </header>
  );
}
