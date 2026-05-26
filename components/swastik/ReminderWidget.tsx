"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, X, BellPlus, BellOff } from "lucide-react";
import GlassCard from "../ui/GlassCard";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function ReminderWidget() {
  const { data, mutate } = useSWR("/api/reminders", fetcher, { refreshInterval: 10000 });
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const reminders = data?.reminders || [];
  const upcoming = reminders.slice(0, 3); // Max 3 upcoming reminders

  const handleSnooze = async (id: string) => {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/reminders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "snooze" }),
      });
      if (res.ok) {
        mutate();
      }
    } catch (e) {
      console.error("Failed to snooze reminder:", e);
    } finally {
      setLoadingId(null);
    }
  };

  const handleDismiss = async (id: string) => {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/reminders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "dismiss" }),
      });
      if (res.ok) {
        mutate();
      }
    } catch (e) {
      console.error("Failed to dismiss reminder:", e);
    } finally {
      setLoadingId(null);
    }
  };

  const formatTime = (isoString: string) => {
    if (!isoString) return "";
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch (e) {
      return "";
    }
  };

  return (
    <GlassCard className="p-6 border-white/5 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <h3 className="text-white font-display text-base flex items-center gap-2">
          <Clock className="text-accent-cyan w-4 h-4" />
          Active Reminders
        </h3>
        <span className="font-mono text-[10px] text-text-secondary bg-white/5 px-2 py-0.5 rounded-full">
          {reminders.length} Active
        </span>
      </div>

      <div className="flex flex-col gap-3 min-h-[60px]">
        <AnimatePresence mode="popLayout">
          {upcoming.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-6 text-center text-text-muted gap-2"
            >
              <BellOff className="w-6 h-6 opacity-30 text-white/40" />
              <span className="text-xs font-mono tracking-wider">No pending reminders</span>
            </motion.div>
          ) : (
            upcoming.map((reminder: any) => (
              <motion.div
                key={reminder.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className={`flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 hover:border-cyan-500/20 rounded-xl transition-all duration-300 ${
                  loadingId === reminder.id ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <div className="flex flex-col gap-1 overflow-hidden pr-2">
                  <span className="text-sm font-semibold text-white/90 truncate block">
                    {reminder.title}
                  </span>
                  <span className="text-[10px] font-mono text-accent-cyan font-bold tracking-wider">
                    ⏰ {formatTime(reminder.remindAt)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Snooze button (+10m) */}
                  <button
                    onClick={() => handleSnooze(reminder.id)}
                    title="Snooze 10m"
                    className="w-7 h-7 rounded-lg border border-white/5 bg-white/5 text-white/40 hover:text-cyan-400 hover:bg-cyan-950/20 hover:border-cyan-500/30 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <BellPlus className="w-3.5 h-3.5" />
                  </button>

                  {/* Dismiss button */}
                  <button
                    onClick={() => handleDismiss(reminder.id)}
                    title="Dismiss"
                    className="w-7 h-7 rounded-lg border border-white/5 bg-white/5 text-white/40 hover:text-rose-400 hover:bg-rose-950/20 hover:border-rose-500/30 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
