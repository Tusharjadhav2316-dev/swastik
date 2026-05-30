"use client";

import React from "react";
import useSWR from "swr";
import {
  TrendingUp, TrendingDown, BarChart3, Loader2, ArrowUpRight,
  ArrowDownRight, DollarSign, Zap, Activity
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function MarketsPage() {
  const { data, isLoading } = useSWR("/api/world/markets", fetcher, {
    refreshInterval: 30 * 1000, // 30 seconds
  });

  const markets = data?.markets || [];

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#050508] rounded-2xl border border-white/5">
      {/* Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 bg-black/60 border-b border-white/5 backdrop-blur-xl gap-2">
        <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          <h1 className="text-white font-bold tracking-[0.15em] text-sm uppercase">Market Intelligence</h1>
          <div className="flex items-center gap-1.5 ml-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_6px_rgba(34,197,94,0.8)]" />
            <span className="text-green-400/80 text-[10px] font-mono uppercase tracking-widest">Live</span>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto mt-1 sm:mt-0 border-t border-white/5 sm:border-0 pt-2 sm:pt-0">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400/40" />
            <span className="text-[10px] font-mono text-white/40 tracking-wider">
              Updates every 30s
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
              <span className="text-cyan-400/60 text-xs font-mono tracking-widest">SYNCING MARKETS...</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {markets.map((m: any, idx: number) => {
              const change = parseFloat(m.change);
              const changePct = parseFloat(m.changePercent);
              const isUp = change >= 0;

              return (
                <div
                  key={idx}
                  className={`relative p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] ${
                    isUp
                      ? "bg-green-500/5 border-green-500/10 hover:border-green-500/30 hover:bg-green-500/10"
                      : "bg-red-500/5 border-red-500/10 hover:border-red-500/30 hover:bg-red-500/10"
                  }`}
                >
                  {/* Top Row */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        isUp ? "bg-green-500/15" : "bg-red-500/15"
                      }`}>
                        <DollarSign className={`w-4 h-4 ${isUp ? "text-green-400" : "text-red-400"}`} />
                      </div>
                      <span className="text-white font-bold tracking-wider text-sm">{m.symbol}</span>
                    </div>
                    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      isUp
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                    }`}>
                      {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {Math.abs(changePct).toFixed(2)}%
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-3">
                    <span className="text-2xl font-bold text-white tracking-tight">
                      {typeof m.price === "number"
                        ? m.price.toLocaleString(undefined, { maximumFractionDigits: 2 })
                        : m.price}
                    </span>
                    <span className={`ml-2 text-sm font-medium ${isUp ? "text-green-400" : "text-red-400"}`}>
                      {isUp ? "+" : ""}{change.toFixed(2)}
                    </span>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/5">
                    <div>
                      <div className="text-[9px] font-mono text-white/30 uppercase tracking-wider">Open</div>
                      <div className="text-xs text-white/70 mt-0.5">{m.open?.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-white/30 uppercase tracking-wider">High</div>
                      <div className="text-xs text-green-400/70 mt-0.5">{m.high?.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-white/30 uppercase tracking-wider">Low</div>
                      <div className="text-xs text-red-400/70 mt-0.5">{m.low?.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
