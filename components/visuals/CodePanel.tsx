"use client";

import { useEffect, useState, useRef } from "react";
import { codeToHtml } from "shiki";
import { motion, AnimatePresence } from "framer-motion";
import { Code, ChevronLeft, ChevronRight, Volume2, Sparkles, BookOpen } from "lucide-react";

interface Step {
  stepNumber: number;
  lineRange: [number, number];
  title: string;
  explanation: string;
}

interface CodePanelProps {
  code: string;
  language: string;
  steps?: Step[];
}

export default function CodePanel({ code, language, steps = [] }: CodePanelProps) {
  const [html, setHtml] = useState<string>("");
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [badgePositions, setBadgePositions] = useState<{ [key: number]: number }>({});
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentStep = steps[currentStepIndex] || {
    stepNumber: 1,
    lineRange: [1, maxLineCount(code)],
    title: "Code Overview",
    explanation: "Analyzing the overall structure and logic of the code snippet.",
  };

  function maxLineCount(str: string): number {
    return Math.max(1, str.split("\n").length);
  }

  // Generate Shiki HTML
  useEffect(() => {
    async function highlight() {
      try {
        const highlighted = await codeToHtml(code, {
          lang: language || "javascript",
          theme: "github-dark",
        });
        setHtml(highlighted);
      } catch (e) {
        console.error("Shiki highlight error:", e);
        // Fallback simple pre
        setHtml(`<pre class="shiki github-dark" style="background-color:#0d1117;color:#c9d1d9;padding:1rem;"><code>${code}</code></pre>`);
      }
    }
    highlight();
  }, [code, language]);

  // Apply line highlighting and calculate badge positions
  useEffect(() => {
    if (!html || !containerRef.current) return;
    const pre = containerRef.current.querySelector("pre");
    if (!pre) return;

    const lines = pre.querySelectorAll(".line");

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const el = line as HTMLElement;

      if (lineNum >= currentStep.lineRange[0] && lineNum <= currentStep.lineRange[1]) {
        el.style.backgroundColor = "rgba(245, 158, 11, 0.2)"; // amber-500/20
        el.style.borderLeft = "4px solid #f59e0b";
        el.style.display = "inline-block";
        el.style.width = "100%";
        el.style.paddingLeft = "8px";
      } else {
        el.style.backgroundColor = "transparent";
        el.style.borderLeft = "none";
        el.style.display = "inline-block";
        el.style.width = "100%";
        el.style.paddingLeft = "12px";
      }
    });

    // Calculate badge positions
    const pos: { [key: number]: number } = {};
    steps.forEach((step) => {
      const startLineIdx = Math.max(0, step.lineRange[0] - 1);
      const lineEl = lines[startLineIdx] as HTMLElement;
      if (lineEl) {
        pos[step.stepNumber] = lineEl.offsetTop;
      }
    });
    setBadgePositions(pos);

    // Auto scroll to the highlighted line
    const activeStartEl = lines[Math.max(0, currentStep.lineRange[0] - 1)] as HTMLElement;
    if (activeStartEl && containerRef.current) {
      containerRef.current.scrollTo({
        top: Math.max(0, activeStartEl.offsetTop - 50),
        behavior: "smooth",
      });
    }
  }, [html, currentStepIndex, steps, currentStep.lineRange]);

  // Play TTS audio for current step explanation
  const playStepAudio = async (text: string) => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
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
          console.error("Step TTS play error:", e);
          setIsPlayingAudio(false);
        });
      } else {
        setIsPlayingAudio(false);
      }
    } catch (e) {
      console.error("Step TTS fetch failed:", e);
      setIsPlayingAudio(false);
    }
  };

  // Auto play audio on step change
  useEffect(() => {
    if (currentStep.explanation) {
      playStepAudio(currentStep.explanation);
    }
  }, [currentStepIndex]);

  const nextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  return (
    <div className="w-full h-full bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col overflow-hidden select-none">
      {/* Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-400 shadow-lg shadow-amber-500/10 shrink-0">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
              Code Walkthrough
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            </h2>
            <p className="text-[10px] text-white/60 capitalize flex items-center gap-1.5 mt-0.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-400/80" />
              Language: <span className="text-amber-400 font-semibold">{language || "JavaScript"}</span>
            </p>
          </div>
        </div>

        {steps.length > 0 && (
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-medium text-white/80 self-start sm:self-auto">
            Step <span className="text-amber-400 font-bold">{currentStepIndex + 1}</span> of {steps.length}
          </div>
        )}
      </div>

      {/* Main Code View Area */}
      <div className="flex-1 min-h-0 relative overflow-auto bg-black/60 rounded-xl border border-white/10 p-4 font-mono text-sm shadow-inner" ref={containerRef}>
        {html ? (
          <div className="relative">
            <div dangerouslySetInnerHTML={{ __html: html }} className="overflow-x-auto pb-4" />

            {/* Absolute Positioned Step Callout Badges */}
            {steps.map((step) => {
              const topPos = badgePositions[step.stepNumber];
              if (topPos === undefined) return null;

              const isActive = step.stepNumber === currentStep.stepNumber;

              return (
                <motion.div
                  key={step.stepNumber}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: isActive ? 1.1 : 1, opacity: isActive ? 1 : 0.6 }}
                  className={`absolute right-4 z-10 flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs cursor-pointer transition-all duration-300 shadow-lg ${
                    isActive
                      ? "bg-amber-500 text-black shadow-amber-500/50 ring-4 ring-amber-500/30"
                      : "bg-white/10 text-white/60 border border-white/20 hover:bg-white/20"
                  }`}
                  style={{ top: `${topPos}px` }}
                  onClick={() => setCurrentStepIndex(steps.findIndex(s => s.stepNumber === step.stepNumber))}
                >
                  {step.stepNumber}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-white/40 animate-pulse">
            Analyzing code structure & highlighting syntax...
          </div>
        )}
      </div>

      {/* Step Explanation & Navigation Bar */}
      <div className="shrink-0 mt-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 md:p-5 flex flex-col gap-4 shadow-xl shadow-amber-500/5">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm md:text-base font-bold text-amber-300 flex items-center gap-2 mb-1">
              <span className="flex items-center justify-center bg-amber-500 text-black w-5 h-5 rounded-full text-xs font-black">
                {currentStep.stepNumber}
              </span>
              {currentStep.title}
            </h3>
            <AnimatePresence mode="wait">
              <motion.p
                key={currentStep.stepNumber}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-amber-100/90 text-xs md:text-sm leading-relaxed"
              >
                {currentStep.explanation}
              </motion.p>
            </AnimatePresence>
          </div>

          <button
            onClick={() => playStepAudio(currentStep.explanation)}
            disabled={isPlayingAudio}
            className={`w-full sm:w-auto shrink-0 p-3 rounded-xl border transition-all duration-300 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer ${
              isPlayingAudio
                ? "bg-amber-500/30 border-amber-500 text-amber-300 animate-pulse"
                : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:border-white/20"
            }`}
          >
            <Volume2 className="w-4 h-4 text-amber-400" />
            {isPlayingAudio ? "Speaking..." : "Listen"}
          </button>
        </div>

        {/* Prev / Next Controls */}
        {steps.length > 1 && (
          <div className="flex items-center justify-between border-t border-amber-500/20 pt-4 mt-1 gap-2">
            <button
              onClick={prevStep}
              disabled={currentStepIndex === 0}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 font-medium text-[10px] sm:text-xs hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4" /> <span className="hidden sm:inline">Previous Step</span><span className="sm:hidden">Prev</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5">
              {steps.map((s, idx) => (
                <div
                  key={s.stepNumber}
                  onClick={() => setCurrentStepIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full cursor-pointer transition-all duration-300 ${
                    idx === currentStepIndex ? "bg-amber-400 w-6 shadow-md shadow-amber-400/50" : "bg-white/20 hover:bg-white/40"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              disabled={currentStepIndex === steps.length - 1}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 text-black font-bold text-[10px] sm:text-xs hover:bg-amber-400 disabled:opacity-30 disabled:pointer-events-none shadow-lg shadow-amber-500/20 transition-all cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline">Next Step</span><span className="sm:hidden">Next</span> <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
