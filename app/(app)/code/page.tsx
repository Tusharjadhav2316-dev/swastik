"use client";

import React, { useState, useEffect } from "react";
import { Mic, Code, Play, Bug, LayoutTemplate } from "lucide-react";
import VisualPanel from "@/components/visuals/VisualPanel";
import { routeVisual } from "@/lib/visual-router";
import { useVisualStore, VisualType } from "@/store/useVisualStore";
import { useDSAStore } from "@/store/useDSAStore";
import DSACodeEditor from "@/components/visuals/DSACodeEditor";

export default function CodingLabPage() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [errorMsg, setErrorMsg] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const [dsaProblems, setDsaProblems] = useState<any[]>([]);
  const [isLoadingDSA, setIsLoadingDSA] = useState(true);
  const { activeVisual, setVisual } = useVisualStore();
  const { setProblem } = useDSAStore();

  useEffect(() => {
    async function loadDSA() {
      try {
        const res = await fetch("/api/dsa");
        if (res.ok) {
          const data = await res.json();
          setDsaProblems(data.problems || []);
        }
      } catch (err) {
        console.error("Failed to load DSA problems:", err);
      } finally {
        setIsLoadingDSA(false);
      }
    }
    loadDSA();
  }, []);

  const processRequest = async (promptMsg: string) => {
    if (!code.trim() || isProcessing) return;
    setIsProcessing(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptMsg,
          sessionId: "code-lab-session",
          mode: "student",
          emotion: "focused",
        }),
      });

      if (!response.ok) throw new Error("Failed to process");

      const reader = response.body?.getReader();
      const textDecoder = new TextDecoder();
      if (!reader) return;

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += textDecoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || !trimmedLine.startsWith("data: ")) continue;
          
          try {
            const data = JSON.parse(trimmedLine.slice(6));
            if (data.type === "visual_trigger") {
              routeVisual(data.visual, data.data);
            }
          } catch (e) {
            console.error("Error parsing SSE line in Code Lab:", trimmedLine, e);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    setIsProcessing(false);
  };

  const handleExplain = () => {
    processRequest(`Explain this ${language} code:\n${code}`);
  };

  const handleDebug = () => {
    if (!errorMsg.trim()) {
      alert("Please enter an error message to debug.");
      return;
    }
    processRequest(`Debug this ${language} code:\n${code}\nError: ${errorMsg}`);
  };

  return (
    <div className="w-full h-full overflow-y-auto overflow-x-hidden custom-scrollbar pb-6 pr-2">
      <div className="flex flex-col gap-6 w-full min-h-full">
        {/* Top Split Area */}
        <div className="flex flex-col md:flex-row gap-6 w-full items-start relative">
          {/* Left 55%: Input Area or DSA Editor */}
          {activeVisual.type === "DSA_PROBLEM" ? (
            <div className="w-full md:w-[55%] h-auto md:h-[calc(100vh-220px)] min-h-[400px] md:min-h-[600px] shrink-0">
              <DSACodeEditor />
            </div>
          ) : (
            <div className="w-full md:w-[55%] flex flex-col bg-[#06060c]/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md p-4 md:p-6 shrink-0">
              <div className="flex items-center justify-between mb-4 shrink-0">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Code className="w-5 h-5 text-cyan-400" /> Coding Lab
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/50 font-mono uppercase tracking-wider">Language:</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-400 outline-none focus:border-cyan-400/50"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="rust">Rust</option>
                    <option value="go">Go</option>
                  </select>
                </div>
              </div>

              <textarea
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = e.target.scrollHeight + 'px';
                }}
                style={{ minHeight: '300px' }}
                placeholder="Paste your code here..."
                className="w-full bg-[#0d0d14] border border-white/10 rounded-2xl p-3 md:p-4 font-mono text-sm text-white/90 focus:border-cyan-500/50 outline-none resize-none overflow-hidden custom-scrollbar shadow-inner transition-all duration-200"
                spellCheck={false}
              />

              <div className="mt-4 flex items-center gap-4 shrink-0">
                <button
                  onClick={handleExplain}
                  disabled={isProcessing || !code.trim()}
                  className="flex-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  <Play className="w-4 h-4" /> Explain Code Step-by-Step
                </button>
                <button className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 text-white/50 hover:text-white transition-all shrink-0">
                  <Mic className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-6 border-t border-white/10 pt-6 shrink-0">
                <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2 mb-3">
                  <Bug className="w-4 h-4" /> Got an error?
                </h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={errorMsg}
                    onChange={(e) => setErrorMsg(e.target.value)}
                    placeholder="Paste the error message or stack trace..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 text-sm font-mono text-rose-200 outline-none focus:border-rose-500/50 min-w-0"
                  />
                  <button
                    onClick={handleDebug}
                    disabled={isProcessing || !code.trim() || !errorMsg.trim()}
                    className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 shrink-0"
                  >
                    Debug
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Right 45%: Visual Panel */}
          <div className="w-full md:w-[45%] h-auto md:h-[calc(100vh-220px)] min-h-[400px] md:min-h-[600px] sticky top-0">
            <VisualPanel />
          </div>
        </div>

      {/* Bottom Area: Today's DSA (Day 13 Wired) */}
      <div className="min-h-[110px] shrink-0 bg-[#06060c]/40 border border-white/5 rounded-3xl p-4 flex flex-col justify-center backdrop-blur-md">
        <h3 className="text-[11px] font-bold text-white/80 uppercase tracking-widest flex items-center gap-2 mb-2">
          <LayoutTemplate className="w-3.5 h-3.5 text-cyan-500" /> Today's DSA Practice
        </h3>
        <div className="flex flex-col sm:flex-row gap-4 h-full">
          {isLoadingDSA ? (
            <div className="flex-1 flex items-center justify-center font-mono text-cyan-400 text-xs animate-pulse">
              Syncing Daily DSA Core...
            </div>
          ) : dsaProblems.length === 0 ? (
            <div className="flex-1 flex items-center justify-center font-mono text-white/20 text-xs">
              No daily problems loaded.
            </div>
          ) : (
            dsaProblems.map((p) => {
              const diffColors = {
                easy: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                hard: "text-rose-400 bg-rose-500/10 border-rose-500/20",
              };
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    setProblem(p);
                    setVisual(VisualType.DSA_PROBLEM, p);
                  }}
                  className="flex-1 border border-white/5 hover:border-cyan-500/40 bg-white/[0.02] hover:bg-white/[0.06] rounded-xl flex flex-col justify-center px-4 py-2.5 cursor-pointer transition-all duration-300 transform hover:-translate-y-0.5 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-white font-semibold text-xs tracking-wide group-hover:text-cyan-400 transition-colors">
                      {p.title}
                    </span>
                    <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 border rounded-full ${diffColors[p.difficulty as "easy"|"medium"|"hard"]}`}>
                      {p.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 font-mono text-[9px] text-white/40">
                    <span className="capitalize">{p.topic}</span>
                    <span>•</span>
                    <span className="truncate">{p.pattern}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
