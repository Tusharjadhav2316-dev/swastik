"use client";

import React from "react";
import { BarChart, Bar, Cell } from "recharts";

interface MarketItem {
  symbol: string;
  price: number;
  change: string;
  changePercent: string;
  high?: number;
  low?: number;
}

interface MarketChartProps {
  markets?: MarketItem[];
  data?: { time: string; price: number }[];
  symbol?: string;
  change?: number;
}

function MiniBar({ positive }: { positive: boolean }) {
  const bars = Array.from({ length: 12 }, () => ({
    v: Math.random() * 40 + 60,
  }));
  return (
    <BarChart width={80} height={32} data={bars}>
      <Bar dataKey="v" radius={2}>
        {bars.map((_, i) => (
          <Cell key={i} fill={positive ? "rgba(0,212,100,0.5)" : "rgba(255,60,60,0.5)"} />
        ))}
      </Bar>
    </BarChart>
  );
}

export default function MarketChart({ markets, data, symbol, change }: MarketChartProps) {
  // Case 1: markets array from the MCP tool
  if (markets && markets.length > 0) {
    return (
      <div className="w-full h-full flex flex-col bg-[#0d0d14] rounded-3xl p-5 border border-white/5 overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <h3 className="text-cyan-400 font-mono text-[11px] uppercase tracking-widest">Live Markets</h3>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
          {markets.map((item) => {
            const pct = parseFloat(item.changePercent);
            const isPositive = pct >= 0;
            return (
              <div key={item.symbol} className="flex items-center justify-between bg-white/[0.03] border border-white/5 rounded-2xl px-4 py-3 hover:bg-white/[0.06] transition-all">
                <div className="flex flex-col gap-1">
                  <span className="text-white font-mono font-bold text-sm uppercase">{item.symbol}</span>
                  <span className="text-white/50 font-mono text-xs">${Number(item.price).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MiniBar positive={isPositive} />
                  <div className={`text-right px-2 py-1 rounded-lg border ${isPositive ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"}`}>
                    <span className="font-mono text-xs font-bold">
                      {isPositive ? "+" : ""}{isNaN(pct) ? "0.00" : pct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Case 2: no data
  return (
    <div className="w-full h-full flex items-center justify-center">
      <p className="text-white/30 font-mono text-sm">No market data available.</p>
    </div>
  );
}
