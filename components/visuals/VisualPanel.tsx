"use client";

import React from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { useVisualStore } from "@/store/useVisualStore";
import MarketChart from "./MarketChart";
import WeatherCard from "./WeatherCard";
import NewsCards from "./NewsCards";
import GlobeView from "./GlobeView";
import CodePanel from "./CodePanel";
import CodeDiff from "./CodeDiff";
import DSAProblem from "./DSAProblem";
import ScenarioView from "./ScenarioView";
import InlinePlayer from "./InlinePlayer";
import AppLaunch from "./AppLaunch";
import MessageCompose from "./MessageCompose";

// Dynamically import MapView to prevent SSR issues with Leaflet
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="w-full h-full flex items-center justify-center font-mono text-cyan-400 text-xs animate-pulse">Initializing Geospatial Engine...</div> });

export default function VisualPanel() {
  const { activeVisual } = useVisualStore();

  return (
    <div className="w-full h-full border border-white/5 bg-white/[0.02] rounded-3xl relative overflow-hidden">
      <AnimatePresence mode="wait">
        {activeVisual.type === "none" ? (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center p-8"
          >
            <motion.div
              className="w-16 h-16 border border-cyan-500/20 rounded-full flex items-center justify-center mb-6"
              animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <span className="text-cyan-400 text-2xl">◈</span>
            </motion.div>
            <h3 className="font-display text-white/40 uppercase tracking-[0.3em] text-[10px] mb-2">
              Neural Visualisation Engine
            </h3>
            <p className="font-mono text-[9px] text-white/20 uppercase tracking-widest leading-relaxed max-w-[200px]">
              Ask SWASTIK anything, boss. Charts, maps, code analysis, and media will manifest here.
            </p>
          </motion.div>
        ) : activeVisual.type === "MARKET_CHART" ? (
          <motion.div key="MARKET_CHART" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="absolute inset-0 w-full h-full p-4">
            {(() => {
              let marketsData = activeVisual.data?.markets;
              if (!marketsData && activeVisual.data && typeof activeVisual.data === "object") {
                const price = activeVisual.data.price ?? activeVisual.data.price_usd ?? activeVisual.data.rate;
                const changePercent = activeVisual.data.change ?? activeVisual.data.changePercent ?? activeVisual.data.change_percent ?? "0.00";
                const symbol = activeVisual.data.symbol ?? activeVisual.data.name ?? "BTC";
                if (price !== undefined) {
                  marketsData = [{
                    symbol,
                    price,
                    change: String(changePercent),
                    changePercent: String(changePercent)
                  }];
                }
              }
              return (
                <MarketChart 
                  markets={marketsData || []} 
                />
              );
            })()}
          </motion.div>
        ) : activeVisual.type === "WEATHER_CARD" ? (
          <motion.div key="WEATHER_CARD" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="absolute inset-0 w-full h-full">
            <WeatherCard data={activeVisual.data} />
          </motion.div>
        ) : activeVisual.type === "NEWS_CARDS" ? (
          <motion.div key="NEWS_CARDS" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute inset-0 w-full h-full">
            <NewsCards articles={activeVisual.data?.articles || []} />
          </motion.div>
        ) : activeVisual.type === "MAP_VIEW" ? (
          <motion.div key="MAP_VIEW" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 w-full h-full p-4">
            <MapView 
              lat={activeVisual.data?.lat ?? 18.5204} 
              lon={activeVisual.data?.lon ?? 73.8567} 
              label={activeVisual.data?.label || "Location"} 
              zoom={activeVisual.data?.zoom || 12} 
            />
          </motion.div>
        ) : activeVisual.type === "GLOBE_PINS" ? (
          <motion.div key="GLOBE_PINS" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 w-full h-full">
            <GlobeView pins={activeVisual.data?.pins || activeVisual.data?.globePins || []} />
          </motion.div>
        ) : activeVisual.type === "GLOBE_SCENARIO" ? (
          <motion.div key="GLOBE_SCENARIO" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 w-full h-full">
            <ScenarioView data={activeVisual.data} />
          </motion.div>
        ) : activeVisual.type === "INLINE_PLAYER" ? (
          <motion.div key="INLINE_PLAYER" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute inset-0 w-full h-full">
            <InlinePlayer
              type={activeVisual.data?.platform === "youtube" ? "youtube" : "deezer"}
              embedUrl={activeVisual.data?.embedUrl}
              title={activeVisual.data?.title || "Music Player"}
              artist={activeVisual.data?.artist}
              onClose={() => useVisualStore.getState().clearVisual()}
            />
          </motion.div>
        ) : activeVisual.type === "APP_LAUNCH" ? (
          <motion.div key="APP_LAUNCH" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="absolute inset-0 w-full h-full">
            <AppLaunch 
              data={activeVisual.data} 
              onClose={() => useVisualStore.getState().clearVisual()}
            />
          </motion.div>
        ) : activeVisual.type === "MSG_COMPOSE" ? (
          <motion.div key="MSG_COMPOSE" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute inset-0 w-full h-full">
            <MessageCompose 
              data={activeVisual.data} 
              onClose={() => useVisualStore.getState().clearVisual()}
            />
          </motion.div>
        ) : activeVisual.type === "CODE_PANEL" ? (
          <motion.div key="CODE_PANEL" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute inset-0 w-full h-full p-4">
            <CodePanel 
              code={activeVisual.data?.code || "// No code provided"} 
              language={activeVisual.data?.language || "javascript"} 
              steps={activeVisual.data?.steps || []} 
            />
          </motion.div>
        ) : activeVisual.type === "CODE_DIFF" ? (
          <motion.div key="CODE_DIFF" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute inset-0 w-full h-full p-4">
            <CodeDiff 
              originalCode={activeVisual.data?.originalCode || activeVisual.data?.code || "// No original code provided"} 
              fixedCode={activeVisual.data?.fixedCode || "// No fixed code provided"} 
              language={activeVisual.data?.language || "javascript"} 
              rootCause={activeVisual.data?.rootCause || "Syntax or execution error detected."} 
              explanation={activeVisual.data?.explanation || "Analyzing the stack trace and identifying problematic logic."} 
              preventionTip={activeVisual.data?.preventionTip || "Implement strict type checking and validate all boundary conditions."} 
            />
          </motion.div>
        ) : activeVisual.type === "DSA_PROBLEM" ? (
          <motion.div key="DSA_PROBLEM" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="absolute inset-0 w-full h-full p-4">
            <DSAProblem data={activeVisual.data} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="absolute top-8 left-8 w-8 h-8 border-t border-l border-white/10 pointer-events-none" />
      <div className="absolute bottom-8 right-8 w-8 h-8 border-b border-r border-white/10 pointer-events-none" />
    </div>
  );
}
