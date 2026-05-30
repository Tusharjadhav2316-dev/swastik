"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useVoiceStore } from "@/store/useVoiceStore";
import { useVoicePipeline } from "@/lib/voice-pipeline";
import { X, Mic, Activity } from "lucide-react";

const getEmotionColorClass = (emotion: string) => {
  switch (emotion) {
    case "calm":
      return "bg-emerald-400 shadow-emerald-400/50";
    case "stressed":
      return "bg-rose-500 shadow-rose-500/50 animate-pulse";
    case "frustrated":
      return "bg-orange-500 shadow-orange-500/50";
    case "tired":
      return "bg-slate-400 shadow-slate-400/50";
    case "excited":
      return "bg-yellow-400 shadow-yellow-400/50";
    default:
      return "bg-white/30 shadow-white/10";
  }
};

const getEmotionBadgeStyles = (emotion: string) => {
  switch (emotion) {
    case "calm":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "stressed":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    case "frustrated":
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    case "tired":
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    case "excited":
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    default:
      return "bg-white/5 text-white/40 border-white/10";
  }
};

export default function VoiceBar() {
  const [mounted, setMounted] = useState(false);
  const { voiceState, transcript, recordingSeconds, isTransitioning, isVoiceUIOpen, setIsVoiceUIOpen, detectedEmotion } = useVoiceStore();
  const { startRecording, stopRecording } = useVoicePipeline();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isListening = voiceState === "listening";

  if (!mounted) return null;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const getStatusText = () => {
    switch (voiceState) {
      case "listening":
        return `Listening... ${formatTime(recordingSeconds)}`;
      case "processing":
        return "Analyzing patterns...";
      case "speaking":
        return "SWASTIK is responding...";
      case "error":
        return "System error";
      default:
        return "SWASTIK standing by, boss";
    }
  };

  const getStatusColor = () => {
    switch (voiceState) {
      case "listening":
        return "bg-cyan-400 shadow-cyan-400/50";
      case "processing":
        return "bg-amber-400 shadow-amber-400/50";
      case "speaking":
        return "bg-emerald-400 shadow-emerald-400/50";
      case "error":
        return "bg-rose-500 shadow-rose-500/50";
      default:
        return "bg-white/30 shadow-white/10";
    }
  };

  return (
    <div className="fixed bottom-6 right-4 left-4 md:left-auto md:right-6 z-50 font-sans pointer-events-none select-none flex flex-col items-end">
      <AnimatePresence mode="wait">
        {!isVoiceUIOpen ? (
          /* Minimized Floating Orb (FAB) */
          <motion.button
            key="minimized"
            initial={{ scale: 0, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0, y: 20 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsVoiceUIOpen(true)}
            className="pointer-events-auto w-14 h-14 rounded-full bg-gradient-to-br from-cyan-950/80 via-[#0d0d14]/90 to-blue-950/80 border border-cyan-500/30 flex items-center justify-center shadow-[0_8px_32px_rgba(0,212,255,0.2)] hover:shadow-[0_8px_32px_rgba(0,212,255,0.4)] cursor-pointer group transition-all duration-300"
            title="Open Voice Assistant"
          >
            {/* Pulsing outer rings if active */}
            {voiceState !== "idle" && (
              <>
                <span className="absolute inset-0 rounded-full border border-cyan-400/40 animate-ping opacity-75" />
                <span className="absolute -inset-2 rounded-full border border-cyan-400/20 animate-pulse" />
              </>
            )}
            
            <div className="relative w-10 h-10 rounded-full bg-[#06060c]/60 border border-white/5 flex items-center justify-center group-hover:border-cyan-400/40 transition-colors">
              {voiceState === "speaking" ? (
                <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
              ) : voiceState === "processing" ? (
                <div className="w-4 h-4 rounded-full border-2 border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              ) : (
                <Mic className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              )}
            </div>
            
            {/* Emotion Indicator Dot */}
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <span className={`w-3 h-3 rounded-full border-2 border-[#06060c] shadow-[0_0_10px_rgba(255,255,255,0.1)] transition-colors duration-500 ${getEmotionColorClass(detectedEmotion)}`} title={`Emotion: ${detectedEmotion}`} />
            </div>
          </motion.button>
        ) : (
          /* Expanded Floating Panel */
          <motion.div
            key="expanded"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            className="pointer-events-auto w-full md:w-96 bg-[#06060c]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 md:p-5 shadow-[0_20px_50px_rgba(0,212,255,0.15)] flex flex-col gap-4 relative overflow-hidden"
          >
            {/* Cyber Grid Background lines */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(0,212,255,0.05)_0%,transparent_70%)] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-3 relative z-10">
              <div className="flex items-center gap-2.5">
                <span className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`} />
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400 drop-shadow-[0_0_5px_rgba(0,212,255,0.3)]">
                  SWASTIK Neural Link
                </span>
                <span className={`px-2 py-0.5 rounded-full border font-mono text-[7px] uppercase tracking-wider transition-all duration-500 ${getEmotionBadgeStyles(detectedEmotion)}`}>
                  {detectedEmotion}
                </span>
              </div>
              <button
                onClick={() => setIsVoiceUIOpen(false)}
                className="w-6 h-6 rounded-lg border border-white/5 bg-white/5 text-white/40 hover:text-white hover:bg-white/10 hover:border-white/20 flex items-center justify-center transition-all cursor-pointer"
                title="Minimize"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Body: Transcript Area */}
            <div className="relative z-10 flex flex-col gap-1">
              <span className="font-mono text-[9px] uppercase tracking-wider text-white/30">
                Active Stream
              </span>
              <div className="h-28 bg-white/[0.02] border border-white/5 rounded-xl p-3 overflow-y-auto custom-scrollbar font-mono text-xs text-white/80 select-text leading-relaxed">
                {transcript ? (
                  <p className="text-white/90">{transcript}</p>
                ) : (
                  <p className="text-white/30 italic">
                    {voiceState === "listening" ? "Listening to your voice..." : "No voice stream active. Click mic or say wake word to start."}
                  </p>
                )}
              </div>
            </div>

            {/* Footer: Visualizer & Controls */}
            <div className="flex items-center justify-between gap-4 border-t border-white/5 pt-3 relative z-10">
              {/* Visualizer Waves */}
              <div className="flex items-center gap-1 h-6">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-1 bg-cyan-400/20 rounded-full"
                    animate={{ 
                      height: voiceState === "listening" ? [6, 24, 10, 20, 6] : voiceState === "speaking" ? [14, 6, 22, 10, 14] : 6,
                      backgroundColor: voiceState === "listening" || voiceState === "speaking" 
                        ? "rgba(34,211,238,0.8)" 
                        : "rgba(255,255,255,0.15)"
                    }}
                    transition={{ 
                      duration: 0.6, 
                      repeat: Infinity, 
                      delay: i * 0.05,
                      ease: "easeInOut"
                    }}
                  />
                ))}
              </div>

              {/* Status and Action */}
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-white/40 uppercase tracking-wide">
                  {getStatusText()}
                </span>
                
                <button
                  disabled={isTransitioning}
                  onClick={() => {
                    if (isListening) {
                      stopRecording();
                    } else {
                      startRecording();
                    }
                  }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                    isListening 
                      ? "bg-rose-500 hover:bg-rose-600 shadow-rose-500/25 border border-rose-400/30" 
                      : "bg-cyan-500 hover:bg-cyan-600 shadow-cyan-500/25 border border-cyan-400/30"
                  }`}
                >
                  {isListening ? (
                    <div className="w-3 h-3 bg-white rounded-sm" />
                  ) : (
                    <Mic className="w-4 h-4 text-white" />
                  )}
                </button>
              </div>
            </div>

            {/* Scanline decoration */}
            <motion.div 
              className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-cyan-400/[0.02] to-transparent pointer-events-none"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
