"use client";

import React, { useEffect, useState } from "react";
import { smartOpen, AppConfig } from "@/lib/app-launcher";
import BrandIcon from "@/components/ui/BrandIcon";
import { X } from "lucide-react";

interface AppLaunchProps {
  data: {
    appName: string;
    webUrl: string;
    deepLink?: string;
    category: string;
    message?: string;
    error?: string;
  };
  onClose: () => void;
}

// Map app names to brand colors
const APP_METADATA: Record<string, { icon: string; color: string; displayName: string }> = {
  whatsapp: { icon: "MessageSquare", color: "#25D366", displayName: "WhatsApp" },
  telegram: { icon: "Send", color: "#0088cc", displayName: "Telegram" },
  instagram: { icon: "Instagram", color: "#E1306C", displayName: "Instagram" },
  twitter: { icon: "Twitter", color: "#1DA1F2", displayName: "Twitter" },
  x: { icon: "Twitter", color: "#ffffff", displayName: "X" },
  facebook: { icon: "Facebook", color: "#1877F2", displayName: "Facebook" },
  linkedin: { icon: "Linkedin", color: "#0077B5", displayName: "LinkedIn" },
  discord: { icon: "MessageSquare", color: "#5865F2", displayName: "Discord" },
  slack: { icon: "Slack", color: "#4A154B", displayName: "Slack" },
  zoom: { icon: "Video", color: "#2D8CFF", displayName: "Zoom" },
  meet: { icon: "Video", color: "#00897B", displayName: "Google Meet" },
  gmail: { icon: "Mail", color: "#EA4335", displayName: "Gmail" },
  outlook: { icon: "Mail", color: "#0078D4", displayName: "Outlook" },
  spotify: { icon: "Music", color: "#1DB954", displayName: "Spotify" },
  youtube: { icon: "Youtube", color: "#FF0000", displayName: "YouTube" },
  netflix: { icon: "Tv", color: "#E50914", displayName: "Netflix" },
  hotstar: { icon: "Tv", color: "#006192", displayName: "Disney+ Hotstar" },
  primevideo: { icon: "Tv", color: "#00A8E1", displayName: "Prime Video" },
  jiocinema: { icon: "Tv", color: "#E20074", displayName: "JioCinema" },
  soundcloud: { icon: "Music", color: "#FF5500", displayName: "SoundCloud" },
  gaana: { icon: "Music", color: "#E72C33", displayName: "Gaana" },
  jiosaavn: { icon: "Music", color: "#00d2c4", displayName: "JioSaavn" },
  notion: { icon: "BookOpen", color: "#000000", displayName: "Notion" },
  drive: { icon: "HardDrive", color: "#34A853", displayName: "Google Drive" },
  docs: { icon: "FileText", color: "#4285F4", displayName: "Google Docs" },
  sheets: { icon: "Grid3x3", color: "#0F9D58", displayName: "Google Sheets" },
  calendar: { icon: "Calendar", color: "#EA4335", displayName: "Google Calendar" },
  translate: { icon: "Globe", color: "#4285F4", displayName: "Google Translate" },
  maps: { icon: "MapPin", color: "#4285F4", displayName: "Google Maps" },
  keep: { icon: "FileText", color: "#FBBC05", displayName: "Google Keep" },
  photos: { icon: "Image", color: "#EA4335", displayName: "Google Photos" },
  trello: { icon: "Trello", color: "#0079BF", displayName: "Trello" },
  github: { icon: "Github", color: "#181717", displayName: "GitHub" },
  leetcode: { icon: "Code2", color: "#FFA116", displayName: "LeetCode" },
  stackoverflow: { icon: "Code", color: "#F48024", displayName: "Stack Overflow" },
  replit: { icon: "Code", color: "#F26207", displayName: "Replit" },
  vercel: { icon: "ArrowUp", color: "#000000", displayName: "Vercel" },
  amazon: { icon: "ShoppingBag", color: "#FF9900", displayName: "Amazon" },
  flipkart: { icon: "ShoppingBag", color: "#2874F0", displayName: "Flipkart" },
  meesho: { icon: "ShoppingBag", color: "#F43397", displayName: "Meesho" },
  myntra: { icon: "ShoppingBag", color: "#FF3F6C", displayName: "Myntra" },
  ajio: { icon: "ShoppingBag", color: "#2F4F4F", displayName: "Ajio" },
  swiggy: { icon: "Coffee", color: "#FC8019", displayName: "Swiggy" },
  zomato: { icon: "Coffee", color: "#CB202D", displayName: "Zomato" },
  blinkit: { icon: "ShoppingBag", color: "#F7EC13", displayName: "Blinkit" },
  zepto: { icon: "ShoppingBag", color: "#7F2C91", displayName: "Zepto" },
  ola: { icon: "Compass", color: "#80C000", displayName: "Ola Cabs" },
  uber: { icon: "Compass", color: "#000000", displayName: "Uber" },
  irctc: { icon: "Tv", color: "#0F2F90", displayName: "IRCTC" },
  makemytrip: { icon: "Compass", color: "#D11A2A", displayName: "MakeMyTrip" },
  goibibo: { icon: "Compass", color: "#2D67B2", displayName: "Goibibo" },
  rapido: { icon: "Compass", color: "#F5C300", displayName: "Rapido" },
  paytm: { icon: "CreditCard", color: "#00b9f5", displayName: "Paytm" },
  phonepe: { icon: "CreditCard", color: "#5f259f", displayName: "PhonePe" },
  gpay: { icon: "CreditCard", color: "#4285F4", displayName: "Google Pay" },
  googlepay: { icon: "CreditCard", color: "#4285F4", displayName: "Google Pay" },
  cred: { icon: "CreditCard", color: "#000000", displayName: "CRED" },
  groww: { icon: "TrendingUp", color: "#00D09C", displayName: "Groww" },
  zerodha: { icon: "TrendingUp", color: "#387ed1", displayName: "Zerodha Kite" },
  upstox: { icon: "TrendingUp", color: "#422867", displayName: "Upstox" },
  settings: { icon: "Settings", color: "#6B7280", displayName: "Settings" },
  world: { icon: "Globe", color: "#22d3ee", displayName: "World Intel" },
  markets: { icon: "TrendingUp", color: "#34d399", displayName: "Markets" },
  tasks: { icon: "FileText", color: "#fb7185", displayName: "Tasks" },
  code: { icon: "Code", color: "#60a5fa", displayName: "Coding Lab" },
  chat: { icon: "MessageSquare", color: "#a78bfa", displayName: "Chat Assistant" },
};

export default function AppLaunch({ data, onClose }: AppLaunchProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
    }
  }, []);

  // Guard against missing data, appName, or explicit errors
  if (!data || typeof data.appName !== "string" || data.error) {
    const errorMsg = data?.error || "The launcher did not receive valid application launch details.";
    return (
      <div className="w-full h-full flex flex-col p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden relative select-none">
        <div className="flex justify-between items-center mb-6">
          <span className="text-[10px] font-mono text-cyan-400/80 tracking-[0.25em] uppercase flex items-center gap-2">
            Launcher Error
          </span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-white/50 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-2">
          <p className="text-xs font-mono text-white/40 uppercase tracking-wider">
            {data?.error ? "Tool Execution Failed" : "Invalid Launch Details"}
          </p>
          <p className="text-[10px] text-white/20 max-w-[200px]">
            {errorMsg}
          </p>
        </div>
      </div>
    );
  }

  const appKey = data.appName.toLowerCase().trim();
  const meta = APP_METADATA[appKey] || {
    icon: "ExternalLink",
    color: "#06B6D4",
    displayName: data.appName,
  };

  const handleLaunch = () => {
    const config: AppConfig = {
      name: meta.displayName,
      webUrl: data.webUrl,
      deepLink: data.deepLink,
      icon: meta.icon,
      color: meta.color,
      category: data.category,
    };
    smartOpen(config);
    onClose(); // Automatically reset active visual state
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden relative select-none">
      {/* Dynamic Background Glow */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full filter blur-[80px] opacity-15 pointer-events-none transition-all duration-700"
        style={{ backgroundColor: meta.color }}
      />

      <div className="flex flex-col items-center text-center max-w-[280px] z-10">
        {/* App Icon Circle */}
        <div 
          className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6 border transition-all duration-300"
          style={{ 
            borderColor: `${meta.color}35`, 
            backgroundColor: `${meta.color}10`,
            boxShadow: `0 8px 30px ${meta.color}15`
          }}
        >
          <BrandIcon name={meta.icon} className="w-10 h-10" style={{ color: meta.color }} />
        </div>

        {/* Title & Description */}
        <h3 className="text-lg font-bold text-white tracking-wide mb-2">
          Launch {meta.displayName}
        </h3>
        <p className="text-xs text-white/40 leading-relaxed font-mono truncate w-full mb-6">
          {data.webUrl}
        </p>

        {/* Status Prompt */}
        <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/5 text-[9px] font-mono text-white/50 tracking-wider uppercase mb-8">
          {isMobile && data.deepLink ? (
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Opening in native app...
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Opening in browser tab...
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col gap-3">
          <button
            onClick={handleLaunch}
            className="w-full py-4 rounded-xl font-mono text-xs tracking-wider uppercase transition-all duration-300 text-white font-bold"
            style={{ 
              backgroundColor: meta.color === "#000000" || meta.color === "#ffffff" ? "#06B6D4" : meta.color,
              boxShadow: `0 4px 20px ${(meta.color === "#000000" || meta.color === "#ffffff" ? "#06B6D4" : meta.color)}30`
            }}
          >
            Open Now
          </button>
          
          <button
            onClick={onClose}
            className="w-full py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white/70 hover:text-white transition-all text-xs font-mono tracking-wider uppercase"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Corners */}
      <div className="absolute top-8 left-8 w-8 h-8 border-t border-l border-white/10 pointer-events-none" />
      <div className="absolute bottom-8 right-8 w-8 h-8 border-b border-r border-white/10 pointer-events-none" />
    </div>
  );
}
