"use client";

import React, { useState, useEffect } from "react";
import useSWR, { mutate } from "swr";
import GoalTracker from "@/components/swastik/GoalTracker";
import { CheckCircle2, Circle, Loader2, Sparkles, Award, Play, Volume2, TrendingUp, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface Task {
  id: string;
  title: string;
  description: string;
  type: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedMin: number;
  status: "pending" | "in_progress" | "done" | "skipped";
  dueDate: string;
}

interface Streak {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  totalDays: number;
}

export default function TasksPage() {
  const { data: taskData, error: taskError, mutate: mutateTasks, isValidating: tasksValidating } = useSWR<{ tasks: Task[] }>("/api/tasks", fetcher);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streak, setStreak] = useState<Streak | null>(null);

  // Weekly report state
  const [weeklyReport, setWeeklyReport] = useState<{ reportHtml: string; speechText: string } | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // AI Plan Generator state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAiPlanImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/goals/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`AI setup complete! Created ${data.goalsCreated} goals and ${data.tasksCreated} tasks.`);
        setAiPrompt("");
        setShowAiModal(false);
        // Refresh goals and tasks SWR cache
        mutateTasks();
        mutate("/api/goals");
      } else {
        toast.error(data.error || "Failed to analyze roadmap.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Error analyzing roadmap.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Fetch streak info
  const fetchStreak = async () => {
    try {
      const res = await fetch("/api/tasks"); // we can get it from profile or fetch dedicated
      // Let's call /api/profile to get the streak or read it directly from profile
      const profileRes = await fetch("/api/profile");
      if (profileRes.ok) {
        const profile = await profileRes.json();
        // The profile might have streak document nested or we query /api/profile
        // Let's fallback to querying streak directly or fetching users/{uid}/streak in profile
        // Let's look at the database spec: streak is users/{uid}/streak/status
      }
    } catch (e) {}
  };

  useEffect(() => {
    // Read streak from custom fetch
    const getStreak = async () => {
      try {
        const res = await fetch("/api/profile");
        if (res.ok) {
          const profile = await res.json();
          // Let's assume profile API returns streak count or we fetch from Firestore
        }
      } catch (e) {}
    };
    getStreak();
  }, [taskData]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/tasks/generate", { method: "POST" });
      if (res.ok) {
        toast.success("Daily tasks generated, boss!");
        mutateTasks();
      } else {
        toast.error("Failed to generate tasks.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Error generating tasks.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleTask = async (task: Task) => {
    const newStatus = task.status === "done" ? "pending" : "done";
    
    // Optimistic UI update
    if (taskData?.tasks) {
      const updatedTasks = taskData.tasks.map(t => 
        t.id === task.id ? { ...t, status: newStatus as any } : t
      );
      mutateTasks({ tasks: updatedTasks }, false);
    }

    try {
      const res = await fetch(`/api/tasks?id=${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        toast.success(newStatus === "done" ? "Task completed! Streak updated boss." : "Task marked pending.");
        mutateTasks();
        // Refresh streak info
        fetchStreak();
      } else {
        toast.error("Failed to update task.");
        mutateTasks(); // rollback
      }
    } catch (e) {
      console.error(e);
      toast.error("Error updating task.");
      mutateTasks(); // rollback
    }
  };

  const generateWeeklyReport = async () => {
    setLoadingReport(true);
    try {
      const res = await fetch("/api/reports/weekly?force=true");
      const data = await res.json();
      if (data.reportHtml) {
        setWeeklyReport({ reportHtml: data.reportHtml, speechText: data.speechText });
        toast.success("Weekly summary generated, boss.");
      } else if (data.message) {
        toast.info(data.message);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate report.");
    } finally {
      setLoadingReport(false);
    }
  };

  const speakReport = async () => {
    if (!weeklyReport?.speechText || speaking) return;
    setSpeaking(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: weeklyReport.speechText }),
      });
      const data = await res.json();
      if (data.audioChunks) {
        for (const chunk of data.audioChunks) {
          const audio = new Audio(`data:audio/wav;base64,${chunk}`);
          await new Promise<void>((resolve, reject) => {
            audio.onended = () => resolve();
            audio.onerror = (e) => reject(e);
            audio.play().catch(reject);
          });
        }
      }
    } catch (e) {
      console.error("TTS failed:", e);
      toast.error("Voice output failed. Please check browser audio permissions.");
    } finally {
      setSpeaking(false);
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case "easy": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
      case "medium": return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
      case "hard": return "text-rose-400 bg-rose-500/10 border-rose-500/20";
      default: return "text-white/40 bg-white/5 border-white/10";
    }
  };

  const todayTasks = taskData?.tasks || [];
  const tasksDoneCount = todayTasks.filter(t => t.status === "done").length;
  const progressPercent = todayTasks.length > 0 ? Math.round((tasksDoneCount / todayTasks.length) * 100) : 0;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-20 select-none">
      {/* Page Title & AI Assistant */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2 gap-4">
        <div>
          <h1 className="text-xl font-mono text-white font-semibold">Growth Coach Dashboard</h1>
          <p className="text-xs font-mono text-white/40">Optimize your focus goals and daily study plans</p>
        </div>
        <button
          onClick={() => setShowAiModal(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 border border-cyan-500/20 hover:border-cyan-500/40 text-xs font-mono tracking-wider text-cyan-400 hover:text-white transition-all flex items-center gap-2 group shadow-[0_0_12px_rgba(6,182,212,0.05)]"
        >
          <Sparkles className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          Plan with AI
        </button>
      </div>

      {/* Top Banner / Goal Tracker */}
      <GoalTracker />

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Today's Tasks Checklist */}
        <div className="lg:col-span-2 bg-white/[0.01] border border-white/5 backdrop-blur-2xl rounded-3xl p-4 md:p-6 relative">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-sm font-mono tracking-wider uppercase text-white/95 flex items-center gap-2">
                Today's Daily Tasks
                {tasksValidating && <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400/60" />}
              </h2>
              <p className="text-[10px] font-mono text-white/40">
                {tasksDoneCount}/{todayTasks.length} tasks completed today ({progressPercent}%)
              </p>
            </div>

            {todayTasks.length > 0 && (
              <div className="h-1.5 w-24 bg-white/5 rounded-full overflow-hidden relative">
                <motion.div 
                  className="h-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            )}
          </div>

          <div className="space-y-3 min-h-[220px] flex flex-col">
            {todayTasks.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
                <Sparkles className="w-8 h-8 text-white/10 mb-3 animate-pulse" />
                <p className="text-xs font-mono text-white/40 uppercase tracking-wider mb-1">
                  No Daily Tasks Yet
                </p>
                <p className="text-[10px] text-white/20 max-w-[280px] mb-5 leading-relaxed">
                  Ready to start your growth coach session today, boss? Click the button below to generate 3 customized tasks targeting your active goals and weak topics.
                </p>
                
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 hover:border-cyan-500/50 text-cyan-400 hover:text-white transition-all text-xs font-mono tracking-wider uppercase flex items-center gap-2 disabled:opacity-50"
                >
                  {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Generate Daily Tasks
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {todayTasks.map((task) => {
                  const isDone = task.status === "done";
                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-2xl border transition-all flex items-start gap-4 cursor-pointer select-none group ${
                        isDone 
                          ? "bg-emerald-500/[0.01] border-emerald-500/10 hover:border-emerald-500/20"
                          : "bg-white/[0.01] border-white/5 hover:border-white/15 hover:bg-white/[0.015]"
                      }`}
                      onClick={() => handleToggleTask(task)}
                    >
                      <button className={`mt-0.5 transition-colors ${isDone ? "text-emerald-400" : "text-white/25 group-hover:text-white/40"}`}>
                        {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                      </button>

                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-3 mb-1">
                          <h3 className={`text-xs font-mono transition-all ${isDone ? "text-white/40 line-through" : "text-white/95"}`}>
                            {task.title}
                          </h3>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-mono border uppercase tracking-wider ${getDifficultyColor(task.difficulty)}`}>
                            {task.difficulty}
                          </span>
                        </div>
                        <p className={`text-[11px] leading-relaxed transition-all ${isDone ? "text-white/20" : "text-white/50"}`}>
                          {task.description}
                        </p>
                        
                        <div className="mt-2.5 flex gap-3 items-center text-[9px] font-mono text-white/30">
                          <span className="uppercase">Type: {task.type}</span>
                          <span>•</span>
                          <span>Est: {task.estimatedMin} mins</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Weekly Sunday Report & Coach Metrics */}
        <div className="space-y-6">
          
          {/* Sunday Report Widget */}
          <div className="bg-white/[0.01] border border-white/5 backdrop-blur-2xl rounded-3xl p-4 md:p-6 relative flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-mono tracking-wider uppercase text-white/95 flex items-center gap-2 mb-1.5">
                <Award className="w-4 h-4 text-cyan-400" />
                Sunday Coach Review
              </h2>
              <p className="text-[10px] font-mono text-white/40 mb-5">
                Summarizes weekly focus & stats
              </p>

              {weeklyReport ? (
                <div className="space-y-4">
                  <div 
                    className="text-xs font-mono text-white/70 overflow-hidden leading-relaxed max-h-[220px] overflow-y-auto pr-1 custom-scrollbar border-y border-white/5 py-3"
                    dangerouslySetInnerHTML={{ __html: weeklyReport.reportHtml }}
                  />
                  
                  <button
                    onClick={speakReport}
                    disabled={speaking}
                    className="w-full py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 hover:border-cyan-500/50 text-cyan-400 hover:text-white transition-all text-xs font-mono tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {speaking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                    Speak Report Summary
                  </button>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-[10px] text-white/20 mb-4 leading-relaxed font-mono">
                    Sunday reports compile your weekly study duration, DSA problem attempts, and goal milestones.
                  </p>
                  
                  <button
                    onClick={generateWeeklyReport}
                    disabled={loadingReport}
                    className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-xs font-mono tracking-wider text-white/70 hover:text-white transition-all flex items-center justify-center gap-1.5 w-full"
                  >
                    {loadingReport ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    Compile Weekly Report
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Coach Motivation / Streak Summary */}
          <div className="bg-gradient-to-br from-cyan-950/10 to-indigo-950/10 border border-white/5 backdrop-blur-2xl rounded-3xl p-4 md:p-6 relative">
            <h3 className="text-xs font-mono tracking-wider uppercase text-cyan-400 mb-4 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Growth Insights
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <span className="text-[10px] font-mono text-white/40 uppercase">Task Completion</span>
                <span className="text-xs font-mono font-bold text-white/90">
                  {tasksDoneCount > 0 ? "On Track" : "Not Started Today"}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <span className="text-[10px] font-mono text-white/40 uppercase">Current Focus Mode</span>
                <span className="text-xs font-mono font-bold text-white/90 uppercase">Student</span>
              </div>
              <div className="text-[10px] font-mono text-white/30 leading-relaxed">
                <span className="text-cyan-400">Coach Tip:</span> Committing just 20 minutes of dedicated study each day prevents your neural pathways from losing coding memory. Check off your first task to maintain the streak.
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* AI Plan Import Modal */}
      <AnimatePresence>
        {showAiModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg mx-4 bg-[#0b0b14] border border-white/10 rounded-2xl p-4 md:p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-mono text-cyan-400 tracking-[0.2em] uppercase">AI Plan Generator</span>
                <button
                  onClick={() => setShowAiModal(false)}
                  className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAiPlanImport} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-white/40 uppercase tracking-wider mb-2">
                    Paste your roadmap or target plans
                  </label>
                  <textarea
                    required
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. For the next month, I want to master Next.js Server Actions. This week, I want to create a server action form, study server action security, and solve 10 array practice questions."
                    rows={6}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-xs font-mono text-white outline-none focus:border-cyan-500/30 resize-none custom-scrollbar leading-relaxed"
                  />
                  <p className="text-[9px] font-mono text-white/20 mt-2 leading-relaxed">
                    SWASTIK will analyze your roadmap, automatically define the active focus goals, and create your daily checklist tasks.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 border border-cyan-500/30 hover:border-cyan-500/50 text-cyan-400 hover:text-white transition-all text-xs font-mono tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing Plan...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Formulate Roadmap
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
