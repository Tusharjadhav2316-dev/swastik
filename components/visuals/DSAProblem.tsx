"use client";

import { useEffect, useState } from "react";
import { codeToHtml } from "shiki";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BrainCircuit, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  Volume2, 
  VolumeX,
  Sparkles, 
  BookOpen, 
  Terminal,
  Lock,
  BookOpenCheck
} from "lucide-react";
import { useDSAStore, DSAProblemData, Editorial } from "@/store/useDSAStore";

interface DSAProblemProps {
  data: DSAProblemData | { problems: DSAProblemData[]; weakTopic?: string } | null;
}

export default function DSAProblem({ data }: DSAProblemProps) {
  // Extract active problem from data prop
  const problemFromProp = (() => {
    if (!data) return null;
    if ("problems" in data && Array.isArray(data.problems) && data.problems.length > 0) {
      return data.problems[0];
    }
    if ("title" in data) {
      return data as DSAProblemData;
    }
    return null;
  })();

  const {
    activeProblem,
    setProblem,
    submissionResult,
    hintLevel,
    setHintLevel,
    activeTab,
    setActiveTab,
    isPlayingAudio,
    playAudio
  } = useDSAStore();

  // Highlight Editorial Solutions when they arrive
  const [javaHtml, setJavaHtml] = useState<string>("");
  const [javascriptHtml, setJavascriptHtml] = useState<string>("");
  const [activeEditorialTab, setActiveEditorialTab] = useState<"javascript" | "java" | "explanation">("javascript");

  // Sync prop problem data to Zustand store
  useEffect(() => {
    if (problemFromProp && (!activeProblem || activeProblem.id !== problemFromProp.id)) {
      setProblem(problemFromProp);
    }
  }, [problemFromProp, activeProblem, setProblem]);

  useEffect(() => {
    if (!submissionResult?.solution) return;
    
    const javaSol = submissionResult.solution.java || "// No Java solution provided";
    const jsSol = submissionResult.solution.javascript || "// No JavaScript solution provided";

    async function highlight() {
      try {
        const jh = await codeToHtml(javaSol, {
          lang: "java",
          theme: "github-dark",
        });
        setJavaHtml(jh);

        const jsh = await codeToHtml(jsSol, {
          lang: "javascript",
          theme: "github-dark",
        });
        setJavascriptHtml(jsh);
      } catch (e) {
        console.error("Shiki highlight error inside DSAProblem:", e);
        setJavaHtml(`<pre class="shiki github-dark" style="background-color:#0d1117;color:#c9d1d9;padding:1rem;"><code>${javaSol}</code></pre>`);
        setJavascriptHtml(`<pre class="shiki github-dark" style="background-color:#0d1117;color:#c9d1d9;padding:1rem;"><code>${jsSol}</code></pre>`);
      }
    }

    highlight();
  }, [submissionResult]);

  // Collapsible Sections for Details Tab
  const [isDescriptionOpen, setIsDescriptionOpen] = useState<boolean>(true);
  const [isExamplesOpen, setIsExamplesOpen] = useState<boolean>(true);

  if (!activeProblem) {
    return (
      <div className="w-full h-full flex items-center justify-center font-mono text-cyan-400 text-xs animate-pulse">
        Waiting for DSA problem coordinates...
      </div>
    );
  }

  const handleRevealHint = () => {
    if (hintLevel < activeProblem.hints.length) {
      setHintLevel(hintLevel + 1);
    }
  };

  const diffColors = {
    easy: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
    medium: "bg-amber-500/10 border-amber-500/30 text-amber-400",
    hard: "bg-rose-500/10 border-rose-500/30 text-rose-400",
  };

  return (
    <div className="w-full h-full bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col overflow-hidden relative">
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-white/10 pointer-events-none rounded-tl-2xl" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-white/10 pointer-events-none rounded-br-2xl" />

      {/* Header Info */}
      <div className="shrink-0 flex items-center justify-between border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/20 border border-cyan-500/40 rounded-xl text-cyan-400 shadow-lg shadow-cyan-500/10">
            <BrainCircuit className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base md:text-lg font-bold text-white flex items-center gap-2">
              {activeProblem.title}
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1 font-mono text-[9px] md:text-[10px]">
              <span className={`px-2 py-0.5 border rounded-full capitalize ${diffColors[activeProblem.difficulty]}`}>
                {activeProblem.difficulty}
              </span>
              <span className="text-white/40">|</span>
              <span className="text-cyan-400/80 uppercase tracking-widest">{activeProblem.topic}</span>
              <span className="text-white/40">|</span>
              <span className="text-white/60 tracking-wider">Pattern: {activeProblem.pattern}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layout Tabs */}
      <div className="shrink-0 flex border-b border-white/10 mb-4 bg-white/[0.02] rounded-lg p-1">
        <button
          onClick={() => setActiveTab("details")}
          className={`flex-1 py-2 text-xs font-mono font-bold rounded-md flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "details"
              ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
              : "text-white/50 hover:text-white/80 border border-transparent"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Problem Details
        </button>

        <button
          disabled={!submissionResult}
          onClick={() => setActiveTab("solution")}
          className={`flex-1 py-2 text-xs font-mono font-bold rounded-md flex items-center justify-center gap-1.5 transition-all ${
            !submissionResult 
              ? "opacity-40 cursor-not-allowed text-white/30" 
              : activeTab === "solution"
              ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
              : "text-white/50 hover:text-white/80 border border-transparent"
          }`}
        >
          {submissionResult ? (
            <BookOpenCheck className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Lock className="w-3 h-3" />
          )}
          Solution & Feedback
        </button>
      </div>

      {/* Main Details content or Solutions Content */}
      <div className="flex-1 overflow-y-auto min-h-0 custom-scrollbar pr-1">
        <AnimatePresence mode="wait">
          {activeTab === "details" ? (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-4"
            >
              {/* Description */}
              <div className="border border-white/5 bg-white/[0.02] rounded-xl overflow-hidden">
                <button 
                  onClick={() => setIsDescriptionOpen(!isDescriptionOpen)}
                  className="w-full flex items-center justify-between p-3.5 bg-white/5 text-white hover:bg-white/10 transition-colors font-semibold text-xs md:text-sm"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    Problem Description
                  </span>
                  {isDescriptionOpen ? <ChevronUp className="w-4 h-4 text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/50" />}
                </button>
                
                <AnimatePresence initial={false}>
                  {isDescriptionOpen && (
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 text-xs md:text-sm text-white/70 leading-relaxed font-mono whitespace-pre-line border-t border-white/5">
                        {activeProblem.description}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Examples */}
              <div className="border border-white/5 bg-white/[0.02] rounded-xl overflow-hidden">
                <button 
                  onClick={() => setIsExamplesOpen(!isExamplesOpen)}
                  className="w-full flex items-center justify-between p-3.5 bg-white/5 text-white hover:bg-white/10 transition-colors font-semibold text-xs md:text-sm"
                >
                  <span className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-amber-400" />
                    Examples
                  </span>
                  {isExamplesOpen ? <ChevronUp className="w-4 h-4 text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/50" />}
                </button>

                <AnimatePresence initial={false}>
                  {isExamplesOpen && (
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 space-y-4 border-t border-white/5 bg-black/25">
                        {activeProblem.examples?.map((ex, idx) => (
                          <div key={idx} className="bg-white/5 border border-white/10 rounded-lg p-3 font-mono text-xs text-white/80">
                            <div className="text-amber-400 font-semibold mb-1">Example {idx + 1}:</div>
                            <div className="mb-1"><span className="text-white/40">Input:</span> {ex.input}</div>
                            <div className="mb-1"><span className="text-white/40">Output:</span> {ex.output}</div>
                            {ex.explanation && (
                              <div><span className="text-white/40">Explanation:</span> {ex.explanation}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Progressive Hints */}
              <div className="border border-white/5 bg-white/[0.02] rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs md:text-sm font-semibold text-white flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-purple-400" />
                    Progressive Hints
                  </div>
                  <span className="text-[10px] text-white/40 font-mono">
                    {hintLevel}/{activeProblem.hints?.length || 0} Revealed
                  </span>
                </div>

                {hintLevel > 0 && (
                  <div className="space-y-2">
                    {activeProblem.hints?.slice(0, hintLevel).map((hint, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={idx} 
                        className="bg-purple-950/20 border border-purple-500/20 rounded-lg p-3 text-xs text-purple-200/80 font-mono leading-relaxed"
                      >
                        <span className="text-purple-400 font-semibold mr-1">Hint {idx + 1}:</span>
                        {hint}
                      </motion.div>
                    ))}
                  </div>
                )}

                {hintLevel < (activeProblem.hints?.length || 0) && (
                  <button
                    onClick={handleRevealHint}
                    className="mt-1 w-full py-2.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-mono text-xs rounded-lg transition-colors duration-200"
                  >
                    Reveal Hint {hintLevel + 1}/{activeProblem.hints?.length || 0}
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="solution"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col h-full space-y-4"
            >
              {submissionResult && (
                <>
                  {/* Submission Status */}
                  <div className="shrink-0 flex items-center justify-between p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-bounce" />
                      <span className="font-semibold text-white text-sm">Solution Evaluated Successfully</span>
                    </div>
                  </div>

                  {/* SWASTIK AI Voice Feedback Panel */}
                  <div className="p-4 bg-cyan-950/15 border border-cyan-500/20 rounded-xl flex items-start gap-3 relative">
                    <div className="p-2 bg-cyan-500/20 border border-cyan-500/40 rounded-lg text-cyan-400 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-semibold">
                        SWASTIK Vocal Feedback
                      </div>
                      <p className="text-xs text-white/85 font-mono mt-1.5 leading-relaxed">
                        {submissionResult.feedback}
                      </p>
                    </div>
                    <button
                      onClick={() => playAudio(submissionResult.feedback)}
                      className={`p-2 border rounded-full transition-all duration-200 shrink-0 self-start ${
                        isPlayingAudio 
                          ? "bg-rose-500/20 border-rose-500/40 text-rose-400 hover:bg-rose-500/30"
                          : "bg-cyan-500/20 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/30"
                      }`}
                      title={isPlayingAudio ? "Mute Feedback" : "Listen to SWASTIK"}
                    >
                      {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Editorial Solutions View */}
                  <div className="border border-white/10 rounded-xl overflow-hidden bg-black/40 flex flex-col min-h-0">
                    <div className="shrink-0 flex border-b border-white/5 bg-white/5">
                      <button
                        onClick={() => setActiveEditorialTab("javascript")}
                        className={`flex-1 py-2 text-xs font-mono font-semibold transition-colors border-b-2 ${
                          activeEditorialTab === "javascript"
                            ? "border-cyan-400 text-white bg-white/5"
                            : "border-transparent text-white/40 hover:text-white/60"
                        }`}
                      >
                        JavaScript
                      </button>
                      <button
                        onClick={() => setActiveEditorialTab("java")}
                        className={`flex-1 py-2 text-xs font-mono font-semibold transition-colors border-b-2 ${
                          activeEditorialTab === "java"
                            ? "border-cyan-400 text-white bg-white/5"
                            : "border-transparent text-white/40 hover:text-white/60"
                        }`}
                      >
                        Java
                      </button>
                      <button
                        onClick={() => setActiveEditorialTab("explanation")}
                        className={`flex-1 py-2 text-xs font-mono font-semibold transition-colors border-b-2 ${
                          activeEditorialTab === "explanation"
                            ? "border-cyan-400 text-white bg-white/5"
                            : "border-transparent text-white/40 hover:text-white/60"
                        }`}
                      >
                        Explanation
                      </button>
                    </div>

                    <div className="p-4 overflow-y-auto max-h-[300px] custom-scrollbar bg-black/20">
                      {activeEditorialTab === "javascript" && (
                        <div 
                          className="text-[11px] md:text-xs font-mono select-text"
                          dangerouslySetInnerHTML={{ __html: javascriptHtml || "// Loading highlights..." }}
                        />
                      )}
                      {activeEditorialTab === "java" && (
                        <div 
                          className="text-[11px] md:text-xs font-mono select-text"
                          dangerouslySetInnerHTML={{ __html: javaHtml || "// Loading highlights..." }}
                        />
                      )}
                      {activeEditorialTab === "explanation" && (
                        <div className="text-xs text-white/70 font-mono leading-relaxed select-text">
                          <div className="text-cyan-400 font-semibold mb-2">Complexity & Conceptual Analysis:</div>
                          <p className="whitespace-pre-line leading-relaxed">
                            {submissionResult.solution?.explanation || "No explanation available."}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
