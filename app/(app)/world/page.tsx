"use client";

import React, { useState, useCallback } from "react";
import useSWR from "swr";
import GlobeView, { GlobePin } from "@/components/visuals/GlobeView";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Loader2, TrendingUp, TrendingDown, Globe, Newspaper, AlertTriangle,
  Radio, ExternalLink, MapPin, Shield, Zap
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function WorldIntelligencePage() {
  const { data: eventsData, isLoading: loadingEvents } = useSWR(
    "/api/world/events",
    fetcher,
    { refreshInterval: 60 * 1000 }
  );

  const { data: marketsData, isLoading: loadingMarkets } = useSWR(
    "/api/world/markets",
    fetcher,
    { refreshInterval: 60 * 1000 }
  );

  const [selectedPin, setSelectedPin] = useState<GlobePin | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [countryNews, setCountryNews] = useState<any[]>([]);
  const [loadingCountryNews, setLoadingCountryNews] = useState(false);

  const globePins = eventsData?.globePins || [];
  const news = eventsData?.news || [];
  const markets = marketsData?.markets || [];

  const [isGlobalNewsOpen, setIsGlobalNewsOpen] = useState(true);

  // When a country is clicked on the globe
  const handleCountryClick = useCallback(async (countryName: string) => {
    setSelectedCountry(countryName);
    setLoadingCountryNews(true);

    try {
      const res = await fetch(`/api/world/country-news?country=${encodeURIComponent(countryName)}`);
      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      setCountryNews(data.news || []);
    } catch (e) {
      setCountryNews([{
        title: `Intelligence proxy failed for ${countryName}. Click to search manually.`,
        source: { name: "SWASTIK System" },
        url: `https://news.google.com/search?q=${encodeURIComponent(countryName)}`,
        publishedAt: new Date().toISOString(),
        urlToImage: "",
        description: "Error fetching data.",
      }]);
    }

    setLoadingCountryNews(false);
  }, []);

  // Count pins by type
  const conflictCount = globePins.filter((p: GlobePin) => p.type === "conflict").length;
  const newsCount = globePins.filter((p: GlobePin) => p.type === "news").length;
  const disasterCount = globePins.filter((p: GlobePin) => p.type === "disaster").length;

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-[#050508] rounded-2xl border border-white/5">

      {/* ═══ TOP STATUS BAR ═══ */}
      <div className="shrink-0 flex items-center justify-between px-5 py-2.5 bg-black/60 border-b border-white/5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-cyan-400" />
          <h1 className="text-white font-bold tracking-[0.15em] text-sm uppercase">World Intelligence</h1>
          <div className="flex items-center gap-1.5 ml-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_6px_rgba(34,197,94,0.8)]" />
            <span className="text-green-400/80 text-[10px] font-mono uppercase tracking-widest">Live</span>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-5 text-[10px] font-mono tracking-wider">
          <span className="flex items-center gap-1.5 text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500" /> {conflictCount} CONFLICTS
          </span>
          <span className="flex items-center gap-1.5 text-blue-400">
            <span className="w-2 h-2 rounded-full bg-blue-500" /> {newsCount} NEWS
          </span>
          <span className="flex items-center gap-1.5 text-yellow-400">
            <span className="w-2 h-2 rounded-full bg-yellow-500" /> {disasterCount} DISASTERS
          </span>
        </div>
      </div>

      {/* ═══ MAIN CONTENT ═══ */}
      <div className="flex-1 flex min-h-0 overflow-hidden">

        {/* ─── GLOBE SECTION ─── */}
        <div className="relative flex-1 min-h-0 overflow-hidden border-r border-white/5 bg-black/20">
          {loadingEvents && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
                <span className="text-cyan-400/60 text-xs font-mono tracking-widest">SYNCING INTEL...</span>
              </div>
            </div>
          )}

          <GlobeView
            pins={globePins}
            onPinClick={(pin) => setSelectedPin(pin)}
            onCountryClick={handleCountryClick}
          />

          {/* Legend Overlay (bottom-left) */}
          <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-64 z-10 bg-black/70 backdrop-blur-xl rounded-xl border border-white/10 p-3 space-y-2 pointer-events-none">
            <div className="text-[9px] font-mono text-white/40 uppercase tracking-[0.2em] mb-1">Event Legend</div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_6px_red]" />
              <span className="text-white/70">Active Conflicts</span>
            </div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_6px_blue]" />
              <span className="text-white/70">Geopolitical News</span>
            </div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="w-3 h-3 rounded-full bg-yellow-500 shadow-[0_0_6px_yellow]" />
              <span className="text-white/70">Natural Disasters</span>
            </div>
          </div>
        </div>

        {/* ─── SIDE NEWS PANEL (Only visible when a country is selected) ─── */}
        {selectedCountry && (
          <div className="w-full md:w-[360px] shrink-0 flex-none bg-black/95 md:bg-black/40 flex flex-col min-h-0 absolute inset-y-0 right-0 md:relative z-20 shadow-[-10px_0_30px_rgba(0,0,0,0.5)] border-l border-white/5 animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-black/60">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span className="text-[10px] font-mono text-white/80 uppercase tracking-[0.2em]">
                  {selectedCountry} Intel
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Radio className="w-3 h-3 text-red-400 animate-pulse" />
                <button
                  onClick={() => setSelectedCountry("")}
                  className="text-white/40 hover:text-white transition-colors text-xs uppercase tracking-widest font-mono bg-white/5 px-2 py-1 rounded"
                >
                  Clear
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {loadingCountryNews ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                  <span className="text-[10px] font-mono text-cyan-400/60 tracking-widest uppercase">Fetching Local Intel...</span>
                </div>
              ) : countryNews.length > 0 ? (
                countryNews.map((item: any, idx: number) => (
                  <a
                    key={idx}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block group rounded-xl overflow-hidden bg-white/5 hover:bg-white/10 border border-white/5 hover:border-cyan-500/20 transition-all"
                  >
                    {item.urlToImage && (
                      <div className="relative h-32 overflow-hidden">
                        <img
                          src={item.urlToImage}
                          alt=""
                          className="w-full h-full object-cover brightness-75 group-hover:brightness-100 group-hover:scale-105 transition-all duration-500"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                        <div className="absolute bottom-2 left-2">
                          <span className="text-[9px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full font-mono uppercase tracking-wider border border-cyan-500/30">
                            {item.source?.name || "Intel"}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="p-3">
                      <h3 className="text-xs text-white font-medium line-clamp-3 leading-relaxed group-hover:text-cyan-400 transition-colors">{item.title}</h3>
                      <div className="mt-3 flex items-center justify-between text-[10px] text-white/40">
                        <span className="font-mono">{new Date(item.publishedAt || Date.now()).toLocaleDateString()}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                      </div>
                    </div>
                  </a>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-white/30 text-sm gap-3">
                  No intel available for this region
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ─── NEWS FEED SECTION (horizontal scroll) ─── */}
      <div className="shrink-0 border-t border-white/5 bg-black/40 z-20 relative">
        <button 
          onClick={() => setIsGlobalNewsOpen(!isGlobalNewsOpen)}
          className="w-full flex items-center justify-between px-5 py-2 border-b border-white/5 hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] font-mono text-white/60 uppercase tracking-[0.2em]">Global Intel Feed</span>
            {isGlobalNewsOpen && <Radio className="w-3 h-3 text-red-400 ml-2 animate-pulse" />}
          </div>
          <span className="text-white/40 text-xs font-mono">{isGlobalNewsOpen ? "▲ COLLAPSE" : "▼ EXPAND"}</span>
        </button>
        
        {isGlobalNewsOpen && (
          <div className="flex overflow-x-auto gap-4 p-4 custom-scrollbar" style={{ scrollbarWidth: "thin" }}>
            {news.length > 0 ? (
              news.map((item: any, idx: number) => (
                <a
                  key={idx}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 w-[260px] group rounded-xl overflow-hidden bg-white/5 hover:bg-white/8 border border-white/5 hover:border-cyan-500/20 transition-all"
                >
                  {item.urlToImage && (
                    <div className="relative h-28 overflow-hidden">
                      <img
                        src={item.urlToImage}
                        alt=""
                        className="w-full h-full object-cover brightness-75 group-hover:brightness-100 group-hover:scale-105 transition-all duration-500"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                      <div className="absolute bottom-2 left-2">
                        <span className="text-[9px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full font-mono uppercase tracking-wider border border-cyan-500/30">
                          {item.source?.name || "Intel"}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="p-3">
                    <h3 className="text-xs text-white font-medium line-clamp-2 leading-relaxed group-hover:text-cyan-400 transition-colors">{item.title}</h3>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-white/40">
                      <span className="font-mono text-[9px]">{new Date(item.publishedAt || Date.now()).toLocaleDateString()}</span>
                      <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                    </div>
                  </div>
                </a>
              ))
            ) : (
              <div className="flex items-center justify-center w-full py-6 text-white/30 text-sm">
                <Loader2 className="w-4 h-4 animate-spin mr-2" /> Monitoring global chatter...
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── MARKET TICKER BAR ─── */}
      <div className="shrink-0 h-[44px] bg-black/80 border-t border-white/5 flex items-center px-4 overflow-hidden relative z-30">
        <div className="flex items-center gap-2 border-r border-white/10 pr-4 mr-4 shrink-0">
          <Zap className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[9px] font-mono text-cyan-400/60 uppercase tracking-[0.2em] whitespace-nowrap">Markets</span>
        </div>

        <div className="flex-1 overflow-hidden">
          <div className="animate-marquee flex items-center gap-8">
            {(() => {
              const items = loadingMarkets
                ? [<span key="loading" className="text-white/40 text-xs flex items-center gap-2"><Loader2 className="w-3 h-3 animate-spin" /> Syncing...</span>]
                : markets.length > 0
                  ? [...markets, ...markets].map((m: any, idx: number) => {
                      const change = parseFloat(m.change);
                      const isUp = change >= 0;
                      return (
                        <div key={idx} className="flex items-center gap-2 shrink-0">
                          <span className="text-white/90 text-xs font-bold tracking-wide">{m.symbol}</span>
                          <span className="text-white/60 text-xs">{typeof m.price === 'number' ? m.price.toLocaleString(undefined, { maximumFractionDigits: 2 }) : m.price}</span>
                          <span className={`flex items-center text-[10px] font-medium ${isUp ? "text-green-400" : "text-red-400"}`}>
                            {isUp ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                            {Math.abs(parseFloat(m.changePercent)).toFixed(2)}%
                          </span>
                        </div>
                      );
                    })
                  : [<span key="none" className="text-white/30 text-xs">Market data loading...</span>];
              return items;
            })()}
          </div>
        </div>
      </div>

      {/* ═══ PIN DETAILS MODAL ═══ */}
      <Dialog open={!!selectedPin} onOpenChange={(open) => !open && setSelectedPin(null)}>
        <DialogContent className="bg-black/95 backdrop-blur-2xl border-white/10 text-white z-50">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <span className={`w-3 h-3 rounded-full ${
                selectedPin?.type === "conflict" ? "bg-red-500 shadow-[0_0_10px_red]" :
                selectedPin?.type === "news" ? "bg-blue-500 shadow-[0_0_10px_blue]" :
                "bg-yellow-500 shadow-[0_0_10px_yellow]"
              }`} />
              {selectedPin?.label || "Intel Report"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-3">
            <div className="flex items-center gap-2 text-xs text-white/60">
              <MapPin className="w-3 h-3" />
              <span>Coordinates: {selectedPin?.lat?.toFixed(4)}, {selectedPin?.lon?.toFixed(4)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-3 h-3 text-cyan-400" />
              <span className="text-xs uppercase tracking-[0.15em] text-cyan-400">{selectedPin?.type}</span>
            </div>
            <a
              href={`https://news.google.com/search?q=${encodeURIComponent(selectedPin?.label || "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300 transition-colors mt-2"
            >
              <ExternalLink className="w-3 h-3" />
              Search latest news for this event
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
