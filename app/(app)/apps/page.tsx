"use client";

import React, { useState, useMemo } from "react";
import { Search, AlertCircle } from "lucide-react";
import { AppConfig } from "@/lib/app-launcher";
import AppLaunch from "@/components/visuals/AppLaunch";
import BrandIcon from "@/components/ui/BrandIcon";

// 60+ application configurations
const APPLICATIONS: AppConfig[] = [
  // Communication
  { name: "WhatsApp", webUrl: "https://web.whatsapp.com", deepLink: "whatsapp://", icon: "MessageSquare", color: "#25D366", category: "communication" },
  { name: "Telegram", webUrl: "https://web.telegram.org", deepLink: "tg://", icon: "Send", color: "#0088cc", category: "communication" },
  { name: "Discord", webUrl: "https://discord.com/app", deepLink: "discord://", icon: "MessageSquare", color: "#5865F2", category: "communication" },
  { name: "Slack", webUrl: "https://app.slack.com", deepLink: "slack://", icon: "Slack", color: "#4A154B", category: "communication" },
  { name: "Zoom", webUrl: "https://zoom.us/join", deepLink: "zoomus://", icon: "Video", color: "#2D8CFF", category: "communication" },
  { name: "Google Meet", webUrl: "https://meet.google.com", deepLink: "googlemeet://", icon: "Video", color: "#00897B", category: "communication" },

  // Social
  { name: "Instagram", webUrl: "https://www.instagram.com", deepLink: "instagram://", icon: "Instagram", color: "#E1306C", category: "social" },
  { name: "Twitter", webUrl: "https://twitter.com", deepLink: "twitter://", icon: "Twitter", color: "#1DA1F2", category: "social" },
  { name: "X", webUrl: "https://x.com", deepLink: "twitter://", icon: "Twitter", color: "#ffffff", category: "social" },
  { name: "Facebook", webUrl: "https://www.facebook.com", deepLink: "fb://", icon: "Facebook", color: "#1877F2", category: "social" },
  { name: "LinkedIn", webUrl: "https://www.linkedin.com", deepLink: "linkedin://", icon: "Linkedin", color: "#0077B5", category: "social" },

  // Productivity
  { name: "Gmail", webUrl: "https://mail.google.com", deepLink: "googlegmail://", icon: "Mail", color: "#EA4335", category: "productivity" },
  { name: "Outlook", webUrl: "https://outlook.live.com", deepLink: "ms-outlook://", icon: "Mail", color: "#0078D4", category: "productivity" },
  { name: "Notion", webUrl: "https://www.notion.so", deepLink: "notion://", icon: "BookOpen", color: "#000000", category: "productivity" },
  { name: "Google Drive", webUrl: "https://drive.google.com", deepLink: "googledrive://", icon: "HardDrive", color: "#34A853", category: "productivity" },
  { name: "Google Docs", webUrl: "https://docs.google.com", deepLink: "googledocs://", icon: "FileText", color: "#4285F4", category: "productivity" },
  { name: "Google Sheets", webUrl: "https://sheets.google.com", deepLink: "googlesheets://", icon: "Grid3x3", color: "#0F9D58", category: "productivity" },
  { name: "Google Calendar", webUrl: "https://calendar.google.com", deepLink: "googlecalendar://", icon: "Calendar", color: "#EA4335", category: "productivity" },
  { name: "Google Translate", webUrl: "https://translate.google.com", deepLink: "googletranslate://", icon: "Globe", color: "#4285F4", category: "productivity" },
  { name: "Google Keep", webUrl: "https://keep.google.com", deepLink: "googlekeep://", icon: "FileText", color: "#FBBC05", category: "productivity" },
  { name: "Google Photos", webUrl: "https://photos.google.com", deepLink: "googlephotos://", icon: "Image", color: "#EA4335", category: "productivity" },
  { name: "Trello", webUrl: "https://trello.com", deepLink: "trello://", icon: "Trello", color: "#0079BF", category: "productivity" },

  // Music & Media
  { name: "Spotify", webUrl: "https://open.spotify.com", deepLink: "spotify:", icon: "Music", color: "#1DB954", category: "media" },
  { name: "YouTube", webUrl: "https://www.youtube.com", deepLink: "youtube://", icon: "Youtube", color: "#FF0000", category: "media" },
  { name: "Netflix", webUrl: "https://www.netflix.com", deepLink: "netflix://", icon: "Tv", color: "#E50914", category: "media" },
  { name: "Disney+ Hotstar", webUrl: "https://www.hotstar.com", deepLink: "hotstar://", icon: "Tv", color: "#006192", category: "media" },
  { name: "Prime Video", webUrl: "https://www.primevideo.com", deepLink: "primevideo://", icon: "Tv", color: "#00A8E1", category: "media" },
  { name: "JioCinema", webUrl: "https://www.jiocinema.com", deepLink: "jiocinema://", icon: "Tv", color: "#E20074", category: "media" },
  { name: "SoundCloud", webUrl: "https://soundcloud.com", deepLink: "soundcloud://", icon: "Music", color: "#FF5500", category: "media" },
  { name: "Gaana", webUrl: "https://gaana.com", deepLink: "gaana://", icon: "Music", color: "#E72C33", category: "media" },
  { name: "JioSaavn", webUrl: "https://www.jiosaavn.com", deepLink: "jiosaavn://", icon: "Music", color: "#00d2c4", category: "media" },

  // Development
  { name: "GitHub", webUrl: "https://github.com", deepLink: "github://", icon: "Github", color: "#181717", category: "development" },
  { name: "LeetCode", webUrl: "https://leetcode.com", deepLink: "leetcode://", icon: "Code2", color: "#FFA116", category: "development" },
  { name: "Stack Overflow", webUrl: "https://stackoverflow.com", deepLink: "stackoverflow://", icon: "Code", color: "#F48024", category: "development" },
  { name: "Replit", webUrl: "https://replit.com", deepLink: "replit://", icon: "Code", color: "#F26207", category: "development" },
  { name: "Vercel", webUrl: "https://vercel.com/dashboard", deepLink: "vercel://", icon: "ArrowUp", color: "#000000", category: "development" },

  // Shopping & Delivery
  { name: "Amazon", webUrl: "https://www.amazon.in", deepLink: "amazon://", icon: "ShoppingBag", color: "#FF9900", category: "shopping" },
  { name: "Flipkart", webUrl: "https://www.flipkart.com", deepLink: "flipkart://", icon: "ShoppingBag", color: "#2874F0", category: "shopping" },
  { name: "Meesho", webUrl: "https://www.meesho.com", deepLink: "meesho://", icon: "ShoppingBag", color: "#F43397", category: "shopping" },
  { name: "Myntra", webUrl: "https://www.myntra.com", deepLink: "myntra://", icon: "ShoppingBag", color: "#FF3F6C", category: "shopping" },
  { name: "Ajio", webUrl: "https://www.ajio.com", deepLink: "ajio://", icon: "ShoppingBag", color: "#2F4F4F", category: "shopping" },
  { name: "Swiggy", webUrl: "https://www.swiggy.com", deepLink: "swiggy://", icon: "Coffee", color: "#FC8019", category: "shopping" },
  { name: "Zomato", webUrl: "https://www.zomato.com", deepLink: "zomato://", icon: "Coffee", color: "#CB202D", category: "shopping" },
  { name: "Blinkit", webUrl: "https://blinkit.com", deepLink: "blinkit://", icon: "ShoppingBag", color: "#F7EC13", category: "shopping" },
  { name: "Zepto", webUrl: "https://www.zepto.com", deepLink: "zepto://", icon: "ShoppingBag", color: "#7F2C91", category: "shopping" },

  // Travel & Finance
  { name: "Ola Cabs", webUrl: "https://www.olacabs.com", deepLink: "ola://", icon: "Compass", color: "#80C000", category: "finance" },
  { name: "Uber", webUrl: "https://m.uber.com", deepLink: "uber://", icon: "Compass", color: "#000000", category: "finance" },
  { name: "IRCTC", webUrl: "https://www.irctc.co.in", deepLink: "irctc://", icon: "Tv", color: "#0F2F90", category: "finance" },
  { name: "MakeMyTrip", webUrl: "https://www.makemytrip.com", deepLink: "mmt://", icon: "Compass", color: "#D11A2A", category: "finance" },
  { name: "Goibibo", webUrl: "https://www.goibibo.com", deepLink: "goibibo://", icon: "Compass", color: "#2D67B2", category: "finance" },
  { name: "Rapido", webUrl: "https://www.rapido.bike", deepLink: "rapido://", icon: "Compass", color: "#F5C300", category: "finance" },
  { name: "Paytm", webUrl: "https://paytm.com", deepLink: "paytm://", icon: "CreditCard", color: "#00b9f5", category: "finance" },
  { name: "PhonePe", webUrl: "https://www.phonepe.com", deepLink: "phonepe://", icon: "CreditCard", color: "#5f259f", category: "finance" },
  { name: "Google Pay", webUrl: "https://pay.google.com", deepLink: "googlepay://", icon: "CreditCard", color: "#4285F4", category: "finance" },
  { name: "CRED", webUrl: "https://cred.club", deepLink: "cred://", icon: "CreditCard", color: "#000000", category: "finance" },
  { name: "Groww", webUrl: "https://groww.in", deepLink: "groww://", icon: "TrendingUp", color: "#00D09C", category: "finance" },
  { name: "Zerodha", webUrl: "https://kite.zerodha.com", deepLink: "zerodha://", icon: "TrendingUp", color: "#387ed1", category: "finance" },
  { name: "Upstox", webUrl: "https://upstox.com", deepLink: "upstox://", icon: "TrendingUp", color: "#422867", category: "finance" },
  { name: "Settings", webUrl: "/settings", deepLink: "", icon: "Settings", color: "#6B7280", category: "productivity" },
  { name: "World Intel", webUrl: "/world", deepLink: "", icon: "Globe", color: "#22d3ee", category: "navigation" },
  { name: "Markets", webUrl: "/markets", deepLink: "", icon: "TrendingUp", color: "#34d399", category: "finance" },
  { name: "Tasks", webUrl: "/tasks", deepLink: "", icon: "FileText", color: "#fb7185", category: "productivity" },
  { name: "Coding Lab", webUrl: "/code", deepLink: "", icon: "Code", color: "#60a5fa", category: "development" },
  { name: "Chat Assistant", webUrl: "/chat", deepLink: "", icon: "MessageSquare", color: "#a78bfa", category: "communication" },
];

const CATEGORIES = [
  { id: "all", label: "All Apps" },
  { id: "communication", label: "Communication" },
  { id: "social", label: "Social" },
  { id: "productivity", label: "Productivity" },
  { id: "media", label: "Media & Music" },
  { id: "development", label: "Development" },
  { id: "shopping", label: "Shopping & Food" },
  { id: "finance", label: "Travel & Finance" },
];

export default function AppsPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedApp, setSelectedApp] = useState<AppConfig | null>(null);

  // Filter apps based on search query and category
  const filteredApps = useMemo(() => {
    return APPLICATIONS.filter((app) => {
      const matchesSearch = app.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === "all" || app.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  return (
    <div className="flex flex-col h-full overflow-hidden p-8 gap-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-white flex items-center gap-2">
            <span className="text-cyan-400">◈</span> Application Matrix
          </h1>
          <p className="text-xs text-white/40 font-mono uppercase tracking-wider mt-1">
            Access and open 60+ supported applications with native deep linking.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72">
          <input
            type="text"
            placeholder="Search applications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/[0.05] border border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-xs font-mono text-white outline-none focus:border-cyan-400/30 focus:bg-cyan-400/5 transition-all placeholder:text-white/10"
          />
          <Search className="w-4 h-4 text-white/20 absolute left-4 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Category Navigation Bar */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/10">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2.5 rounded-xl text-[10px] font-mono tracking-wider uppercase transition-all whitespace-nowrap border ${
              activeCategory === cat.id
                ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                : "bg-white/[0.02] border-white/5 text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Applications Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
        {filteredApps.length === 0 ? (
          <div className="w-full h-48 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-3xl">
            <AlertCircle className="w-8 h-8 text-white/20 mb-3" />
            <p className="text-xs font-mono text-white/30 uppercase tracking-widest">No applications found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 pb-8">
            {filteredApps.map((app) => {
              return (
                <button
                  key={app.name}
                  onClick={() => setSelectedApp(app)}
                  className="group flex flex-col items-center justify-center p-6 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] hover:border-white/15 transition-all duration-300 relative overflow-hidden"
                >
                  {/* Dynamic background glow */}
                  <div
                    className="absolute -top-10 -left-10 w-24 h-24 rounded-full filter blur-[40px] opacity-0 group-hover:opacity-10 transition-all duration-500"
                    style={{ backgroundColor: app.color }}
                  />

                  {/* App Icon Container */}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 border transition-all duration-300 group-hover:scale-105"
                    style={{
                      borderColor: `${app.color}20`,
                      backgroundColor: `${app.color}05`,
                    }}
                  >
                    <BrandIcon name={app.icon} className="w-6 h-6 transition-colors" style={{ color: app.color }} />
                  </div>

                  {/* App Name */}
                  <span className="font-bold text-xs text-white tracking-wide truncate max-w-full text-center">
                    {app.name}
                  </span>

                  {/* Category Code */}
                  <span className="text-[8px] text-white/30 font-mono uppercase tracking-widest mt-1">
                    {app.category}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modal Overlay */}
      {selectedApp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="w-full max-w-[360px] h-[480px]">
            <AppLaunch
              data={{
                appName: selectedApp.name,
                webUrl: selectedApp.webUrl,
                deepLink: selectedApp.deepLink,
                category: selectedApp.category,
              }}
              onClose={() => setSelectedApp(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
