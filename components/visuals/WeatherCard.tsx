"use client";

import React from "react";

interface WeatherCardProps {
  data: {
    city: string;
    temperature: number;
    condition: string;
    humidity?: number;
    wind_speed?: number;   // from Python tool
    windSpeed?: number;    // alias
    feels_like?: number;
    description?: string;
    briefText?: string;
    showTextBrief?: boolean;
  };
}

export default function WeatherCard({ data }: WeatherCardProps) {
  if (!data) return null;

  if (data.showTextBrief) {
    return (
      <div className="w-full h-full p-8 flex items-center justify-center">
        <div className="w-full max-w-md bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 relative overflow-hidden shadow-2xl">
          {/* Glassmorphism gradient blob */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-500/20 rounded-full blur-[50px] pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-cyan-500/20 rounded-full blur-[50px] pointer-events-none" />

          <div className="relative z-10 flex flex-col text-left">
            <h2 className="text-white text-xl font-display uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="text-amber-500">◈</span> Morning Briefing
            </h2>
            <p className="text-white/80 font-mono text-xs leading-relaxed border-t border-white/10 pt-4 whitespace-pre-line">
              {data.briefText}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full p-8 flex items-center justify-center">
      <div className="w-full max-w-sm bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 relative overflow-hidden shadow-2xl">
        {/* Glassmorphism gradient blob */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-500/20 rounded-full blur-[50px] pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/20 rounded-full blur-[50px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <h2 className="text-white text-3xl font-display uppercase tracking-widest mb-1">{data.city}</h2>
          <p className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-8">{data.condition}</p>

          <div className="text-7xl font-light text-white mb-8 tracking-tighter">
            {data.temperature}°<span className="text-3xl text-white/50 align-top">C</span>
          </div>

          <div className="w-full grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
            <div className="flex flex-col items-center">
              <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest mb-1">Humidity</span>
              <span className="text-white font-mono text-lg">{data.humidity ?? "--"}%</span>
            </div>
            <div className="flex flex-col items-center border-l border-white/10">
              <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest mb-1">Wind</span>
              <span className="text-white font-mono text-lg">{data.wind_speed || data.windSpeed || "--"} <span className="text-xs text-white/50">km/h</span></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
