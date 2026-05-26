"use client";

import React from "react";
import { Play, Music, ExternalLink, X } from "lucide-react";
import { smartOpen, AppConfig } from "@/lib/app-launcher";

interface InlinePlayerProps {
  type: "youtube" | "deezer";
  embedUrl: string;
  title: string;
  artist?: string;
  onClose: () => void;
}

export default function InlinePlayer({ type, embedUrl, title, artist, onClose }: InlinePlayerProps) {
  // Guard against missing or non-string embedUrl
  if (typeof embedUrl !== "string" || !embedUrl) {
    return (
      <div className="w-full h-full flex flex-col p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden relative select-none">
        <div className="flex justify-between items-center mb-6">
          <span className="text-[10px] font-mono text-cyan-400/80 tracking-[0.25em] uppercase flex items-center gap-2">
            Media Loading Error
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
            Media URL is unavailable
          </p>
          <p className="text-[10px] text-white/20 max-w-[200px]">
            Please try another search or query.
          </p>
        </div>
      </div>
    );
  }

  // Extract ID and construct smartOpen AppConfig based on type
  const handleOpenInApp = () => {
    if (typeof embedUrl !== "string" || !embedUrl) return;

    let appConfig: AppConfig;
    const isYouTubeUrl = !!embedUrl.match(/youtube|youtu\.be/);

    if (isYouTubeUrl || type === "youtube") {
      // Extract video ID from embedUrl
      let videoId = "";
      const match = embedUrl.match(/\/embed\/([^?#]+)/);
      if (match && match[1]) {
        videoId = match[1];
      }

      appConfig = {
        name: "YouTube",
        webUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : "https://www.youtube.com",
        deepLink: videoId ? `youtube://watch?v=${videoId}` : "youtube://",
        icon: "play",
        color: "#EF4444",
        category: "media",
      };
    } else {
      // Extract track ID from embedUrl
      let trackId = "";
      const match = embedUrl.match(/\/track\/([^?#]+)/);
      if (match && match[1]) {
        trackId = match[1];
      }

      appConfig = {
        name: "Deezer",
        webUrl: trackId ? `https://www.deezer.com/track/${trackId}` : "https://www.deezer.com",
        deepLink: trackId ? `deezer://track/${trackId}` : "deezer://",
        icon: "music",
        color: "#EC4899",
        category: "music",
      };
    }

    smartOpen(appConfig);
  };

  return (
    <div className="w-full h-full flex flex-col p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden relative select-none">
      {/* Header bar */}
      <div className="flex justify-between items-center mb-6">
        <span className="text-[10px] font-mono text-cyan-400/80 tracking-[0.25em] uppercase flex items-center gap-2">
          {type === "youtube" ? (
            <Play className="w-3 h-3 text-red-500 animate-pulse fill-red-500/20" />
          ) : (
            <Music className="w-3 h-3 text-pink-500 animate-pulse" />
          )}
          {type === "youtube" ? "YouTube Stream" : "Deezer Audio"}
        </span>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-white/50 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Embed Frame */}
      <div className="w-full flex-1 flex items-center justify-center bg-black/35 rounded-2xl border border-white/5 overflow-hidden relative group">
        {type === "youtube" ? (
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full aspect-video border-0 rounded-2xl"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        ) : (
          <iframe
            title={title}
            src={embedUrl}
            width="100%"
            height={152}
            className="border-0 rounded-2xl"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        )}
      </div>

      {/* Metadata & Actions */}
      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1 pr-6">
          <h3 className="font-bold text-sm text-white truncate tracking-wide">
            {title || "Untitled Media"}
          </h3>
          {artist && (
            <p className="text-xs text-white/40 font-mono">
              BY: {artist}
            </p>
          )}
        </div>

        <button
          onClick={handleOpenInApp}
          className="w-full py-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 hover:border-cyan-500/50 text-cyan-400 hover:text-white transition-all text-xs font-mono tracking-wider uppercase flex items-center justify-center gap-2 group"
        >
          <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          Open in native app
        </button>
      </div>
    </div>
  );
}
