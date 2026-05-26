"use client";

import React from "react";

interface NewsArticle {
  title: string;
  source: string;
  url: string;
  time: string;
}

interface NewsCardsProps {
  articles: NewsArticle[];
}

export default function NewsCards({ articles }: NewsCardsProps) {
  if (!articles || articles.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p className="text-white/30 font-mono text-sm">No news available.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto p-6 space-y-4 custom-scrollbar">
      {articles.map((article, i) => (
        <a
          key={i}
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full bg-white/[0.02] border border-white/5 rounded-2xl p-5 hover:bg-white/[0.05] hover:border-cyan-500/30 transition-all group"
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest px-2 py-1 bg-cyan-500/10 rounded-md">
              {article.source}
            </span>
            <span className="text-[10px] font-mono text-white/30 uppercase">
              {article.time}
            </span>
          </div>
          <h3 className="text-white/90 font-display text-sm leading-relaxed group-hover:text-cyan-300 transition-colors">
            {article.title}
          </h3>
        </a>
      ))}
    </div>
  );
}
