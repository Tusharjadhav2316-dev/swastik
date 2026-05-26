"use client";

import React, { useEffect } from "react";
import { 
  Code2, 
  RotateCcw, 
  Play, 
  X, 
  Clock, 
  Terminal,
  ChevronRight
} from "lucide-react";
import { useDSAStore } from "@/store/useDSAStore";
import { useVisualStore } from "@/store/useVisualStore";

export default function DSACodeEditor() {
  const {
    activeProblem,
    code,
    setCode,
    language,
    setLanguage,
    timer,
    setTimer,
    isTimerRunning,
    setIsTimerRunning,
    isSubmitting,
    setIsSubmitting,
    setSubmissionResult,
    setActiveTab,
    playAudio,
    resetProblemState
  } = useDSAStore();

  const { clearVisual } = useVisualStore();

  // Elapsed Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && activeProblem) {
      interval = setInterval(() => {
        setTimer(timer + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timer, activeProblem, setTimer]);

  if (!activeProblem) return null;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleResetCode = () => {
    const funcName = activeProblem.id.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    if (language === "javascript") {
      setCode(`function ${funcName}() {\n    // Write your JavaScript solution here\n    \n}`);
    } else {
      setCode(`class Solution {\n    public void ${funcName}() {\n        // Write your Java solution here\n        \n    }\n}`);
    }
  };

  const handleExit = () => {
    resetProblemState();
    clearVisual();
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setIsTimerRunning(false);

    try {
      const res = await fetch("/api/dsa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activeProblem.id,
          solution: code,
          status: "solved",
          timeTaken: timer,
          language,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSubmissionResult(data);
        setActiveTab("solution");
        
        // Autoplay SWASTIK feedback voice
        if (data.feedback) {
          playAudio(data.feedback);
        }
      } else {
        console.error("Submission failed");
        setIsTimerRunning(true); // Restart timer if there's a connection error
      }
    } catch (err) {
      console.error("Error submitting code:", err);
      setIsTimerRunning(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#06060c]/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md p-6 shrink-0 relative">
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-cyan-500/20 pointer-events-none rounded-tl-3xl" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-cyan-500/20 pointer-events-none rounded-br-3xl" />

      {/* Editor Header */}
      <div className="flex items-center justify-between mb-4 shrink-0 border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-cyan-400" />
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
              Practice Workspace
            </h2>
            <div className="text-[10px] text-cyan-400/80 font-mono mt-0.5 flex items-center gap-1">
              {activeProblem.title}
              <ChevronRight className="w-2.5 h-2.5 text-white/30" />
              <span className="capitalize">{language}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Timer */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-white font-mono text-xs shadow-inner">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            {formatTime(timer)}
          </div>

          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "javascript" | "java")}
            className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-xs font-mono text-cyan-400 outline-none focus:border-cyan-400/50"
          >
            <option value="javascript">JavaScript</option>
            <option value="java">Java</option>
          </select>

          {/* Exit Button */}
          <button
            onClick={handleExit}
            title="Exit DSA Workspace"
            className="p-1 bg-white/5 hover:bg-rose-500/20 hover:border-rose-500/30 border border-white/10 rounded-lg text-white/50 hover:text-rose-400 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Editor Container */}
      <div className="flex-1 bg-[#0d0d14] border border-white/10 rounded-2xl p-4 font-mono text-sm text-white/90 relative overflow-hidden flex flex-col group focus-within:border-cyan-500/30 transition-all duration-200">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="w-full h-full bg-transparent focus:outline-none resize-none overflow-y-auto leading-relaxed custom-scrollbar text-xs md:text-sm"
          placeholder="// Enter your solution here..."
        />
      </div>

      {/* Action Footer */}
      <div className="mt-4 flex items-center justify-between gap-4 shrink-0 border-t border-white/5 pt-3">
        <button
          onClick={handleResetCode}
          title="Reset Starter Template"
          className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-1.5 hover:bg-white/10 text-white/70 hover:text-white transition-all text-xs font-mono"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Starter
        </button>

        <button
          disabled={isSubmitting || !code.trim()}
          onClick={handleSubmit}
          className="flex-1 md:flex-none px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 disabled:from-cyan-800 disabled:to-cyan-900 border border-cyan-400/30 rounded-xl text-white font-bold text-xs md:text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all duration-300"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              Evaluating...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white text-white" />
              Submit Solution
            </>
          )}
        </button>
      </div>
    </div>
  );
}
