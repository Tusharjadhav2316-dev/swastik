"use client";

import { useEffect, useState, useRef } from "react";
import { codeToHtml } from "shiki";
import { motion, AnimatePresence } from "framer-motion";
import { Bug, CheckCircle2, AlertTriangle, Volume2, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";

interface CodeDiffProps {
  originalCode?: string;
  fixedCode?: string;
  language?: string;
  rootCause?: string;
  explanation?: string;
  preventionTip?: string;
}

export default function CodeDiff({
  originalCode = "// No original code provided",
  fixedCode = "// No fixed code provided",
  language = "javascript",
  rootCause = "Syntax or execution error detected.",
  explanation = "Analyzing the stack trace and identifying problematic logic.",
  preventionTip = "Implement strict type checking and validate all boundary conditions.",
}: CodeDiffProps) {
  const [originalHtml, setOriginalHtml] = useState<string>("");
  const [fixedHtml, setFixedHtml] = useState<string>("");
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"split" | "original" | "fixed">("split");

  // Generate Shiki HTML for both original and fixed code
  useEffect(() => {
    async function highlight() {
      try {
        const orig = await codeToHtml(originalCode, {
          lang: language || "javascript",
          theme: "github-dark",
        });
        setOriginalHtml(orig);

        const fixed = await codeToHtml(fixedCode, {
          lang: language || "javascript",
          theme: "github-dark",
        });
        setFixedHtml(fixed);
      } catch (e) {
        console.error("Shiki diff highlight error:", e);
        setOriginalHtml(`<pre class="shiki github-dark" style="background-color:#0d1117;color:#c9d1d9;padding:1rem;"><code>${originalCode}</code></pre>`);
        setFixedHtml(`<pre class="shiki github-dark" style="background-color:#0d1117;color:#c9d1d9;padding:1rem;"><code>${fixedCode}</code></pre>`);
      }
    }
    highlight();
  }, [originalCode, fixedCode, language]);

  // Play TTS audio for root cause and explanation
  const playSummaryAudio = async () => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
    const text = `Bug analysis complete. Root cause: ${rootCause}. Explanation: ${explanation}. Tip: ${preventionTip}`;
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.audioChunks && data.audioChunks[0]) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioChunks[0]}`);
        audio.onended = () => setIsPlayingAudio(false);
        audio.play().catch((e) => {
          console.error("Diff TTS play error:", e);
          setIsPlayingAudio(false);
        });
      } else {
        setIsPlayingAudio(false);
      }
    } catch (e) {
      console.error("Diff TTS fetch failed:", e);
      setIsPlayingAudio(false);
    }
  };

  // Auto play audio on mount/change
  useEffect(() => {
    if (rootCause) {
      playSummaryAudio();
    }
  }, [rootCause]);

  return (
    <div className="w-full h-full bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col overflow-hidden select-none">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-500/20 border border-rose-500/40 rounded-xl text-rose-400 shadow-lg shadow-rose-500/10">
            <Bug className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              SWASTIK Bug Analyzer & Auto-Fix
              <Sparkles className="w-4 h-4 text-rose-400 animate-pulse" />
            </h2>
            <p className="text-xs text-white/60 capitalize flex items-center gap-2 mt-0.5">
              <span>Language: <strong className="text-rose-400 font-semibold">{language || "JavaScript"}</strong></span>
            </p>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl text-xs font-medium text-white/80">
          <button
            onClick={() => setActiveTab("split")}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === "split" ? "bg-rose-500 text-black font-bold shadow-md shadow-rose-500/20" : "hover:text-white"}`}
          >
            Split Diff
          </button>
          <button
            onClick={() => setActiveTab("original")}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === "original" ? "bg-rose-500 text-black font-bold shadow-md shadow-rose-500/20" : "hover:text-white"}`}
          >
            Original
          </button>
          <button
            onClick={() => setActiveTab("fixed")}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === "fixed" ? "bg-rose-500 text-black font-bold shadow-md shadow-rose-500/20" : "hover:text-white"}`}
          >
            Fixed
          </button>
        </div>
      </div>

      {/* Root Cause & Explanation Alert */}
      <div className="shrink-0 bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 mb-4 flex items-start gap-4 shadow-xl shadow-rose-500/5">
        <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-rose-300 mb-1 flex items-center justify-between">
            <span>Root Cause Analysis</span>
            <button
              onClick={playSummaryAudio}
              disabled={isPlayingAudio}
              className={`shrink-0 px-2.5 py-1 rounded-lg border transition-all duration-300 flex items-center gap-1.5 text-[10px] font-semibold ${
                isPlayingAudio
                  ? "bg-rose-500/30 border-rose-500 text-rose-300 animate-pulse"
                  : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:border-white/20"
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 text-rose-400" />
              {isPlayingAudio ? "Speaking..." : "Listen"}
            </button>
          </h3>
          <p className="text-rose-100/90 text-xs font-semibold mb-1">{rootCause}</p>
          <p className="text-white/70 text-xs leading-relaxed">{explanation}</p>
        </div>
      </div>

      {/* Code Diff Display Area */}
      <div className="flex-1 min-h-0 relative overflow-hidden bg-black/60 rounded-xl border border-white/10 font-mono text-sm shadow-inner flex">
        {activeTab === "split" ? (
          <div className="w-full h-full flex overflow-hidden divide-x divide-white/10">
            {/* Original Code (Left) */}
            <div className="w-1/2 h-full flex flex-col overflow-hidden bg-rose-950/10">
              <div className="shrink-0 bg-rose-500/20 border-b border-rose-500/30 px-4 py-2 text-xs font-bold text-rose-300 flex items-center gap-2 shadow-sm">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Original Code (Buggy)
              </div>
              <div className="flex-1 min-h-0 overflow-auto p-4 custom-scrollbar">
                {originalHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: originalHtml }} className="text-xs" />
                ) : (
                  <div className="text-white/40 text-xs animate-pulse">Loading original code...</div>
                )}
              </div>
            </div>

            {/* Fixed Code (Right) */}
            <div className="w-1/2 h-full flex flex-col overflow-hidden bg-emerald-950/10">
              <div className="shrink-0 bg-emerald-500/20 border-b border-emerald-500/30 px-4 py-2 text-xs font-bold text-emerald-300 flex items-center gap-2 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Fixed Code (Resolved)
              </div>
              <div className="flex-1 min-h-0 overflow-auto p-4 custom-scrollbar">
                {fixedHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: fixedHtml }} className="text-xs" />
                ) : (
                  <div className="text-white/40 text-xs animate-pulse">Loading fixed code...</div>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === "original" ? (
          <div className="w-full h-full flex flex-col overflow-hidden bg-rose-950/10">
            <div className="shrink-0 bg-rose-500/20 border-b border-rose-500/30 px-4 py-2 text-xs font-bold text-rose-300 flex items-center gap-2 shadow-sm">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Original Code (Buggy)
            </div>
            <div className="flex-1 min-h-0 overflow-auto p-4 custom-scrollbar">
              {originalHtml ? (
                <div dangerouslySetInnerHTML={{ __html: originalHtml }} className="text-xs" />
              ) : (
                <div className="text-white/40 text-xs animate-pulse">Loading original code...</div>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col overflow-hidden bg-emerald-950/10">
            <div className="shrink-0 bg-emerald-500/20 border-b border-emerald-500/30 px-4 py-2 text-xs font-bold text-emerald-300 flex items-center gap-2 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Fixed Code (Resolved)
            </div>
            <div className="flex-1 min-h-0 overflow-auto p-4 custom-scrollbar">
              {fixedHtml ? (
                <div dangerouslySetInnerHTML={{ __html: fixedHtml }} className="text-xs" />
              ) : (
                <div className="text-white/40 text-xs animate-pulse">Loading fixed code...</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Prevention Tip Footer */}
      <div className="shrink-0 mt-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 shadow-xl shadow-emerald-500/5">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-bold text-emerald-300 mb-0.5">Prevention Tip</h4>
          <p className="text-white/80 text-xs leading-relaxed">{preventionTip}</p>
        </div>
      </div>
    </div>
  );
}
