"use client";

import React, { useState, useEffect } from "react";
import { usePrivacyStore } from "@/store/usePrivacyStore";
import { useModeStore } from "@/store/useModeStore";
import { Shield, ShieldAlert, Wifi, Trash2, Database } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function SettingsPage() {
  const { privacyMode, setPrivacyMode } = usePrivacyStore();
  const { currentMode } = useModeStore();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsOnline(navigator.onLine);
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }
  }, []);

  const clearCache = async () => {
    try {
      // Clear TTS Cache
      if ("caches" in window) {
        const deleted = await caches.delete("tts-responses");
        if (deleted) {
          console.log("TTS cache cleared successfully.");
        }
      }
      
      // Clear IndexedDB cached responses
      const DB_NAME = "swastik_offline_db";
      const req = indexedDB.deleteDatabase(DB_NAME);
      req.onsuccess = () => {
        toast.success("TTS cache and offline query databases cleared!");
      };
      req.onerror = () => {
        toast.error("Failed to clear offline databases.");
      };
    } catch (e) {
      console.error(e);
      toast.error("Error clearing caches.");
    }
  };

  // Theme color maps per mode
  const modeColors: Record<string, { accent: string; border: string; bg: string; text: string; buttonBg: string; buttonHover: string }> = {
    student: {
      accent: "text-cyan-400",
      border: "border-cyan-500/20",
      bg: "bg-cyan-500/5",
      text: "cyan",
      buttonBg: "bg-cyan-500/10",
      buttonHover: "hover:bg-cyan-500/20"
    },
    work: {
      accent: "text-purple-400",
      border: "border-purple-500/20",
      bg: "bg-purple-500/5",
      text: "purple",
      buttonBg: "bg-purple-500/10",
      buttonHover: "hover:bg-purple-500/20"
    },
    chill: {
      accent: "text-amber-400",
      border: "border-amber-500/20",
      bg: "bg-amber-500/5",
      text: "amber",
      buttonBg: "bg-amber-500/10",
      buttonHover: "hover:bg-amber-500/20"
    }
  };

  const theme = modeColors[currentMode] || modeColors.student;

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div>
          <h1 className="text-3xl font-mono font-bold text-white tracking-tight">System Settings</h1>
          <p className="text-white/40 font-mono text-sm mt-2">Manage SWASTIK offline sync, privacy controls, and local storage state.</p>
        </div>

        {/* Privacy Mode Card */}
        <div className={`p-8 rounded-3xl bg-[#06060c]/40 border ${privacyMode ? "border-red-500/30 bg-red-500/5 animate-pulse-slow" : "border-white/5"} backdrop-blur-xl transition-all duration-300`}>
          <div className="flex items-start justify-between gap-6">
            <div className="flex gap-4">
              <div className={`p-4 rounded-2xl ${privacyMode ? "bg-red-500/10 text-red-400" : "bg-white/5 text-white/60"}`}>
                {privacyMode ? <ShieldAlert className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-mono font-semibold text-white">Privacy Mode</h2>
                <p className="text-sm font-mono text-white/50 leading-relaxed max-w-xl">
                  When active, SWASTIK disables all external writes to Firestore database and blocks external API requests (news, weather, markets). Voice processing and chats will run entirely client-side using local device speech recognition and look up answers from IndexedDB cached responses.
                </p>
              </div>
            </div>
            
            <button
              onClick={() => {
                setPrivacyMode(!privacyMode);
                toast.success(
                  !privacyMode 
                    ? "Privacy Mode is now ON. Zero network requests will be made." 
                    : "Privacy Mode is OFF. SWASTIK is back online, boss."
                );
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                privacyMode ? "bg-red-500" : "bg-white/10"
              }`}
            >
              <span
                className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform ${
                  privacyMode ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Connection & Database Status Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-[#06060c]/40 border border-white/5 backdrop-blur-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-white/5 text-white/60">
                <Wifi className="w-5 h-5" />
              </div>
              <h3 className="font-mono text-sm font-semibold text-white">Network Connection</h3>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-white/40">Status:</span>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
                <span className="text-xs font-mono text-white font-medium">{isOnline ? "Online" : "Offline Fallback"}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[#06060c]/40 border border-white/5 backdrop-blur-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-white/5 text-white/60">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="font-mono text-sm font-semibold text-white">Database Sync</h3>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-white/40">Sync State:</span>
              <span className="text-xs font-mono text-white font-medium">
                {privacyMode ? "Local Mock Only" : isOnline ? "Synced to Cloud Firestore" : "Local Queue"}
              </span>
            </div>
          </div>
        </div>

        {/* Cache Management Card */}
        <div className="p-6 rounded-3xl bg-[#06060c]/40 border border-white/5 backdrop-blur-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-white/5 text-white/60">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="font-mono text-sm font-semibold text-white">Local Cache Management</h3>
          </div>
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono text-white/70">Clear TTS audio chunks & offline query logs</p>
              <p className="text-xs font-mono text-white/40">This will remove all cached text-to-speech audio segments and local search replies.</p>
            </div>
            <button
              onClick={clearCache}
              className={`w-full md:w-auto px-6 py-3 rounded-xl font-mono text-xs font-semibold text-white bg-white/5 border border-white/10 hover:bg-red-500/10 hover:border-red-500/20 transition-all`}
            >
              Flush Cache
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
