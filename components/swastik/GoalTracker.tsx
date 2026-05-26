"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Calendar, ChevronRight, Edit3, X, Check, Plus } from "lucide-react";

const fetcher = (url: string) => fetch(url).then(res => res.json());

interface Milestone {
  id: string;
  title: string;
  done: boolean;
  dueDate: string;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  category: "dsa" | "java" | "mern" | "python" | "project" | "custom" | string;
  progress: number;
  targetDate: any; // Firestore Timestamp representation or string
  status: string;
  milestones: Milestone[];
}

export default function GoalTracker() {
  const { data, error, mutate } = useSWR<{ goals: Goal[] }>("/api/goals", fetcher);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [sliderVal, setSliderVal] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New goal form state
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState("custom");
  const [newTargetDays, setNewTargetDays] = useState("30");

  const activeGoals = data?.goals?.filter(g => g.status === "active") || [];

  const handleEditClick = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setSliderVal(goal.progress);
  };

  const handleSaveProgress = async (id: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/goals?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: sliderVal }),
      });
      if (res.ok) {
        setEditingGoalId(null);
        mutate();
      }
    } catch (e) {
      console.error("Failed to save goal progress:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + Number(newTargetDays));

      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          category: newCategory,
          targetDate: targetDate.toISOString(),
          status: "active",
        }),
      });

      if (res.ok) {
        setNewTitle("");
        setNewDesc("");
        setNewCategory("custom");
        setNewTargetDays("30");
        setShowAddModal(false);
        mutate();
      }
    } catch (e) {
      console.error("Failed to create goal:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "dsa": return "border-cyan-500/30 text-cyan-400 bg-cyan-950/20";
      case "java": return "border-red-500/30 text-red-400 bg-red-950/20";
      case "mern": return "border-blue-500/30 text-blue-400 bg-blue-950/20";
      case "python": return "border-emerald-500/30 text-emerald-400 bg-emerald-950/20";
      case "project": return "border-purple-500/30 text-purple-400 bg-purple-950/20";
      default: return "border-zinc-500/30 text-zinc-400 bg-zinc-950/20";
    }
  };

  const calculateDaysLeft = (targetDate: any) => {
    if (!targetDate) return 0;
    // Handle Firestore Timestamp or string date representation
    const targetMs = targetDate.seconds ? targetDate.seconds * 1000 : new Date(targetDate).getTime();
    const diff = targetMs - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  return (
    <div className="w-full bg-white/[0.01] border border-white/5 backdrop-blur-2xl rounded-3xl p-6 relative select-none">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Target className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-mono tracking-wider uppercase text-white/95">Active Focus Goals</h2>
            <p className="text-[10px] font-mono text-white/40">Track your weekly learning trajectory</p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-xs font-mono tracking-wider text-white/70 hover:text-white transition-all flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Set Goal
        </button>
      </div>

      {error && (
        <div className="text-xs font-mono text-rose-500 p-4 border border-rose-500/10 bg-rose-500/5 rounded-2xl mb-4">
          Error loading goals. Please refresh, boss.
        </div>
      )}

      {/* Goals List */}
      {data && activeGoals.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 border border-white/[0.02] bg-white/[0.005] rounded-2xl text-center">
          <p className="text-xs font-mono text-white/30 uppercase tracking-wider mb-1.5">No Active Goals</p>
          <p className="text-[10px] text-white/20 max-w-[240px]">
            Set your first study or project goal to kickstart your daily growth plan boss.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeGoals.map(goal => {
            const daysLeft = calculateDaysLeft(goal.targetDate);
            const isEditing = editingGoalId === goal.id;

            return (
              <div
                key={goal.id}
                className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Badge & Days left */}
                  <div className="flex justify-between items-start mb-3">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border ${getCategoryColor(goal.category)}`}>
                      {goal.category}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-mono text-white/40">
                      <Calendar className="w-3 h-3 text-cyan-500/60" />
                      {daysLeft} days left
                    </span>
                  </div>

                  {/* Title & Desc */}
                  <h3 className="text-sm font-mono font-medium text-white/90 mb-1">{goal.title}</h3>
                  <p className="text-xs text-white/50 font-sans line-clamp-2 mb-4 leading-relaxed">{goal.description}</p>
                </div>

                {/* Progress bar and control */}
                <div>
                  <div className="flex justify-between items-center mb-1.5 text-xs font-mono">
                    <span className="text-white/30 uppercase text-[10px] tracking-wider">Progress</span>
                    <span className="text-cyan-400 font-bold">{isEditing ? sliderVal : goal.progress}%</span>
                  </div>

                  {/* Progress track */}
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-4 relative">
                    <motion.div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                      initial={{ width: 0 }}
                      animate={{ width: `${isEditing ? sliderVal : goal.progress}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  </div>

                  {/* Controls */}
                  <div className="flex justify-end gap-2">
                    {isEditing ? (
                      <div className="w-full flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={sliderVal}
                          onChange={(e) => setSliderVal(Number(e.target.value))}
                          className="flex-1 accent-cyan-500 cursor-pointer h-1 bg-white/10 rounded-lg appearance-none"
                        />
                        <button
                          onClick={() => handleSaveProgress(goal.id)}
                          disabled={isSubmitting}
                          className="p-1 rounded bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 border border-cyan-500/30 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setEditingGoalId(null)}
                          className="p-1 rounded bg-white/5 text-white/40 hover:bg-white/10 border border-white/10"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEditClick(goal)}
                        className="px-2.5 py-1 rounded bg-white/5 text-white/50 hover:text-white hover:bg-white/10 border border-white/5 text-[10px] font-mono uppercase tracking-wider flex items-center gap-1 transition-all"
                      >
                        <Edit3 className="w-3 h-3" />
                        Update
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Goal Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-[#0b0b14] border border-white/10 rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-mono text-cyan-400 tracking-[0.2em] uppercase">Set New Learning Goal</span>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-white/40 uppercase tracking-wider mb-1.5">Goal Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Master React & NextJS"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder-white/20 outline-none focus:border-cyan-500/30"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-white/40 uppercase tracking-wider mb-1.5">Description</label>
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="e.g. Complete 5 full projects and learn server actions"
                    rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder-white/20 outline-none focus:border-cyan-500/30 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-white/40 uppercase tracking-wider mb-1.5">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono outline-none focus:border-cyan-500/30"
                    >
                      <option value="custom" className="bg-[#0b0b14]">Custom</option>
                      <option value="dsa" className="bg-[#0b0b14]">DSA</option>
                      <option value="java" className="bg-[#0b0b14]">Java</option>
                      <option value="mern" className="bg-[#0b0b14]">MERN</option>
                      <option value="python" className="bg-[#0b0b14]">Python</option>
                      <option value="project" className="bg-[#0b0b14]">Project</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-white/40 uppercase tracking-wider mb-1.5">Target Days</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newTargetDays}
                      onChange={(e) => setNewTargetDays(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono outline-none focus:border-cyan-500/30"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 mt-6 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 hover:border-cyan-500/50 text-cyan-400 hover:text-white transition-all text-xs font-mono tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  Confirm Goal
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
