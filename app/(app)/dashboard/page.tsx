"use client";

import React, { useEffect, useState } from "react";
import useSWR from "swr";
import { motion } from "framer-motion";
import { usePlasmaStore } from "../../../store/usePlasmaStore";
import { useModeStore } from "../../../store/useModeStore";
import GlassCard from "../../../components/ui/GlassCard";
import { 
  Trophy, 
  Flame, 
  Target, 
  Calendar, 
  ChevronRight, 
  BrainCircuit, 
  Globe, 
  Code2,
  Clock,
  Music,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { triggerMorningBrief } from "../../../lib/morning-brief";
import ReminderWidget from "../../../components/swastik/ReminderWidget";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const themeColors = {
  student: {
    accent: "text-accent-cyan",
    bgAccent: "bg-accent-cyan/10",
    borderAccent: "border-accent-cyan/20",
    glow: "shadow-[0_0_10px_rgba(0,212,255,0.2)]",
    pulseGlow: "shadow-[0_0_8px_#00d4ff]",
    dotColor: "bg-accent-cyan",
    plasmaColor: "#00d4ff",
  },
  work: {
    accent: "text-purple-400",
    bgAccent: "bg-purple-500/10",
    borderAccent: "border-purple-500/20",
    glow: "shadow-[0_0_10px_rgba(124,58,237,0.2)]",
    pulseGlow: "shadow-[0_0_8px_#7c3aed]",
    dotColor: "bg-purple-500",
    plasmaColor: "#7c3aed",
  },
  chill: {
    accent: "text-accent-amber",
    bgAccent: "bg-accent-amber/10",
    borderAccent: "border-accent-amber/20",
    glow: "shadow-[0_0_10px_rgba(245,158,11,0.2)]",
    pulseGlow: "shadow-[0_0_8px_#f59e0b]",
    dotColor: "bg-accent-amber",
    plasmaColor: "#f59e0b",
  },
};

export default function Dashboard() {
  const { currentMode } = useModeStore();
  const { data: profile, error } = useSWR("/api/profile", fetcher);
  const [currentTime, setCurrentTime] = useState(new Date());

  const theme = themeColors[currentMode] || themeColors.student;

  useEffect(() => {
    // Dynamically adjust Plasma speed and opacity based on active mode
    usePlasmaStore.getState().setConfig({
      color: theme.plasmaColor,
      speed: currentMode === "chill" ? 0.1 : currentMode === "work" ? 0.2 : 0.15,
      scale: 1.5,
      opacity: currentMode === "chill" ? 0.06 : currentMode === "work" ? 0.09 : 0.08,
      isVisible: true
    });

    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    // Trigger Morning Brief once
    if (profile && !profile.briefPlayedToday) {
      triggerMorningBrief(profile);
    }

    return () => clearInterval(timer);
  }, [profile, currentMode, theme.plasmaColor]);

  if (error) return <div className="p-20 text-red-500">System Error: Failed to load profile protocols.</div>;
  if (!profile) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <BrainCircuit className="w-12 h-12 text-cyan-500/20" />
        <p className="font-mono text-xs text-white/20 tracking-[0.3em]">INITIALIZING DASHBOARD...</p>
      </div>
    </div>
  );

  const hour = currentTime.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-10">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-2"
        >
          <h1 className="text-2xl md:text-4xl font-display font-light text-white tracking-tight">
            {greeting}, <span className={theme.accent}>{profile.displayName || "Boss"}</span>.
          </h1>
          <p className="text-text-secondary font-mono text-xs tracking-widest flex items-center gap-2">
            <Clock className="w-3 h-3" />
            {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} 
            <span className="mx-2 opacity-30">|</span> 
            <Calendar className="w-3 h-3" />
            {currentTime.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </motion.div>

        {currentMode !== "chill" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-4"
          >
            <div className="flex flex-col items-end">
              <div className="text-[10px] font-mono text-text-secondary tracking-[0.2em]">CURRENT STREAK</div>
              <div className="text-2xl font-display text-white flex items-center gap-2">
                <Flame className="text-orange-500 w-5 h-5 fill-orange-500/20" />
                {profile.streak || 0} DAYS
              </div>
            </div>
            <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center">
              <Trophy className="text-accent-amber w-6 h-6" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Main Grid: Dynamically shifted based on currentMode */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {currentMode === "student" && (
          <>
            {/* Student Left Column: Focus coding/DSA */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ActionCard 
                  title="Coding Lab" 
                  desc="Interactive DSA and system design."
                  icon={<Code2 className="w-5 h-5" />}
                  color="cyan"
                  href="/code"
                />
                <ActionCard 
                  title="World Intelligence" 
                  desc="Global events and threat analysis."
                  icon={<Globe className="w-5 h-5" />}
                  color="purple"
                  href="/world"
                />
              </div>

              {/* Study Tasks in Left Column (prioritized) */}
              <GlassCard className="p-4 md:p-8 border-white/5">
                <h3 className="text-white font-display text-lg mb-6 flex items-center gap-2">
                  <BrainCircuit className="text-accent-cyan w-5 h-5" />
                  Daily Study Tasks
                </h3>
                <div className="space-y-4">
                  {[
                    "Practice Binary Search Trees (DSA)",
                    "Review System Design Chapters",
                    "Solve LeetCode Medium Problem"
                  ].map((task, i) => (
                    <div key={i} className="group flex items-center gap-4 p-3.5 rounded-lg hover:bg-white/5 transition-all border border-transparent hover:border-white/10 cursor-pointer">
                      <div className="w-4 h-4 rounded border border-white/20 flex items-center justify-center group-hover:border-accent-cyan transition-colors">
                        <div className="w-2 h-2 bg-accent-cyan scale-0 group-hover:scale-100 transition-transform rounded-sm" />
                      </div>
                      <span className="text-sm text-text-secondary group-hover:text-white transition-colors">{task}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Active Objectives */}
              <GlassCard className="p-4 md:p-8 border-white/5">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-white font-display text-lg flex items-center gap-2">
                    <Target className="text-accent-cyan w-5 h-5" />
                    Active Objectives
                  </h3>
                  <button className="text-[10px] font-mono text-text-secondary hover:text-white transition-colors tracking-widest cursor-pointer">VIEW ALL</button>
                </div>
                
                <div className="space-y-6">
                  {(profile.goals || ["MERN Stack Mastery", "DSA Advanced"]).map((goal: string, i: number) => (
                    <div key={i} className="flex flex-col gap-2">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-text-secondary">{goal}</span>
                        <span className="text-accent-cyan">{30 + (i * 15)}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${30 + (i * 15)}%` }}
                          className="h-full bg-accent-cyan shadow-[0_0_10px_rgba(0,212,255,0.3)]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Student Right Column */}
            <div className="flex flex-col gap-6">
              <ReminderWidget />
              
              <GlassCard className="p-6 bg-accent-cyan/10 border-accent-cyan/20">
                <div className="text-[10px] font-mono text-accent-cyan tracking-widest mb-2 uppercase">System Status</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-display text-white">Student Modules Online</span>
                  <div className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse shadow-[0_0_8px_#00d4ff]" />
                </div>
              </GlassCard>
            </div>
          </>
        )}

        {currentMode === "work" && (
          <>
            {/* Work Left Column: Focus World news/Markets first */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ActionCard 
                  title="World Intelligence" 
                  desc="Global events and threat analysis."
                  icon={<Globe className="w-5 h-5" />}
                  color="purple"
                  href="/world"
                />
                <ActionCard 
                  title="Coding Lab" 
                  desc="Interactive DSA and system design."
                  icon={<Code2 className="w-5 h-5" />}
                  color="cyan"
                  href="/code"
                />
              </div>

              {/* Work Objectives */}
              <GlassCard className="p-4 md:p-8 border-white/5">
                <h3 className="text-white font-display text-lg mb-6 flex items-center gap-2">
                  <Target className="text-purple-400 w-5 h-5" />
                  Work Projects & Goals
                </h3>
                <div className="space-y-6">
                  {["System Architecture Review", "API Integration Pipeline"].map((goal, i) => (
                    <div key={i} className="flex flex-col gap-2">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-text-secondary">{goal}</span>
                        <span className="text-purple-400">{55 + (i * 20)}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${55 + (i * 20)}%` }}
                          className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Work Right Column */}
            <div className="flex flex-col gap-6">
              <GlassCard className="p-4 md:p-8 border-white/5">
                <h3 className="text-white font-display text-lg mb-6 flex items-center gap-2">
                  <BrainCircuit className="text-purple-400 w-5 h-5" />
                  Work Schedule
                </h3>
                <div className="space-y-4">
                  {[
                    "Review emails and notifications",
                    "Conduct System Integration test",
                    "Update project backlog"
                  ].map((task, i) => (
                    <div key={i} className="group flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-all border border-transparent hover:border-white/10 cursor-pointer">
                      <div className="w-4 h-4 rounded border border-white/20 flex items-center justify-center group-hover:border-purple-400 transition-colors">
                        <div className="w-2 h-2 bg-purple-500 scale-0 group-hover:scale-100 transition-transform rounded-sm" />
                      </div>
                      <span className="text-xs text-text-secondary group-hover:text-white transition-colors">{task}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <ReminderWidget />

              <GlassCard className="p-6 bg-purple-500/10 border-purple-500/20">
                <div className="text-[10px] font-mono text-purple-400 tracking-widest mb-2 uppercase">Work Interface</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-display text-white">Focus Engine Active</span>
                  <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse shadow-[0_0_8px_#7c3aed]" />
                </div>
              </GlassCard>
            </div>
          </>
        )}

        {currentMode === "chill" && (
          <>
            {/* Chill Left Column: Relaxed layout, no tasks/objectives */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <GlassCard className="p-4 md:p-8 border-white/5 bg-amber-500/[0.02] relative overflow-hidden">
                <div className="absolute right-6 top-6 opacity-10">
                  <Sparkles className="w-24 h-24 text-accent-amber" />
                </div>
                
                <h3 className="text-white font-display text-2xl mb-3 flex items-center gap-2.5">
                  <Sparkles className="text-accent-amber w-6 h-6" />
                  Swastik Ambient Lounge
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed mb-6 max-w-xl">
                  Take a breather, boss. The dashboard is off-duty. No DSA deadlines, no pending coding trackers. Put on some music, explore global intelligence, or have a relaxed conversation.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:border-amber-500/20 transition-all flex items-center gap-4 cursor-pointer">
                    <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center text-accent-amber">
                      <Music className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-white">Stream Ambient Music</span>
                      <span className="text-[10px] font-mono text-text-secondary">Open inline media player</span>
                    </div>
                  </div>
                  <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:border-amber-500/20 transition-all flex items-center gap-4 cursor-pointer">
                    <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center text-accent-amber">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-white">Check Reminders</span>
                      <span className="text-[10px] font-mono text-text-secondary">View upcoming notifications</span>
                    </div>
                  </div>
                </div>
              </GlassCard>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ActionCard 
                  title="World Intelligence" 
                  desc="Explore news feeds and geopolitical maps."
                  icon={<Globe className="w-5 h-5" />}
                  color="amber"
                  href="/world"
                />
                <ActionCard 
                  title="App Matrix" 
                  desc="Access messaging and entertainment apps."
                  icon={<Code2 className="w-5 h-5" />}
                  color="cyan"
                  href="/apps"
                />
              </div>
            </div>

            {/* Chill Right Column */}
            <div className="flex flex-col gap-6">
              <ReminderWidget />

              <GlassCard className="p-6 bg-amber-500/10 border-amber-500/20">
                <div className="text-[10px] font-mono text-accent-amber tracking-widest mb-2 uppercase">Lounge Status</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-display text-white">Relax Mode Online</span>
                  <div className="w-2 h-2 rounded-full bg-accent-amber animate-pulse shadow-[0_0_8px_#f59e0b]" />
                </div>
              </GlassCard>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

function ActionCard({ title, desc, icon, color, href }: any) {
  const modeColors = {
    cyan: "text-accent-cyan bg-accent-cyan/10 hover:text-accent-cyan",
    purple: "text-purple-400 bg-purple-500/10 hover:text-purple-400",
    amber: "text-accent-amber bg-accent-amber/10 hover:text-accent-amber"
  };

  const accentColorClass = color === "cyan" ? "text-accent-cyan" : color === "purple" ? "text-purple-400" : "text-accent-amber";
  const bgClass = color === "cyan" ? "bg-accent-cyan/10" : color === "purple" ? "bg-purple-500/10" : "bg-amber-500/10";

  return (
    <GlassCard className="p-4 md:p-8 hover:bg-white/5 transition-all cursor-pointer group border-white/5 overflow-hidden">
      <div className={`w-12 h-12 ${bgClass} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
        {React.cloneElement(icon, { className: `${accentColorClass} w-6 h-6` })}
      </div>
      <h3 className="text-white font-display text-xl mb-2 group-hover:text-accent-cyan transition-colors">{title}</h3>
      <p className="text-text-secondary text-xs leading-relaxed mb-6">{desc}</p>
      <div className="flex items-center gap-2 text-[10px] font-mono text-accent-cyan tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity">
        INITIALIZE <ChevronRight className="w-3 h-3" />
      </div>
    </GlassCard>
  );
}
