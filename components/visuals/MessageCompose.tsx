"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, Mail, Send, X, Edit3, Check } from "lucide-react";
import { smartOpen, AppConfig } from "@/lib/app-launcher";

interface MessageComposeProps {
  data: {
    platform: string;
    webUrl: string;
    deepLink?: string;
    error?: string;
  };
  onClose: () => void;
}

export default function MessageCompose({ data, onClose }: MessageComposeProps) {
  const [recipient, setRecipient] = useState("");
  const [messageText, setMessageText] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Parse recipient and message text on mount
  useEffect(() => {
    if (!data || !data.webUrl) return;
    try {
      const urlObj = new URL(data.webUrl);
      const platLower = (data.platform || "").toLowerCase();
      if (platLower === "whatsapp") {
        setRecipient(urlObj.searchParams.get("phone") || "");
        setMessageText(urlObj.searchParams.get("text") || "");
      } else if (platLower === "gmail") {
        setRecipient(urlObj.searchParams.get("to") || "");
        setMessageText(urlObj.searchParams.get("body") || "");
      } else if (platLower === "telegram") {
        setRecipient(urlObj.pathname.replace(/^\//, ""));
        setMessageText("");
      } else {
        setRecipient("");
        setMessageText("");
      }
    } catch (e) {
      // Fallbacks if webUrl is not a full URL
      setRecipient("");
      setMessageText("");
    }
  }, [data]);

  // Guard against missing data, platform, or explicit errors
  if (!data || typeof data.platform !== "string" || data.error) {
    const errorMsg = data?.error || "The composer did not receive valid messaging platform configuration.";
    return (
      <div className="w-full h-full flex flex-col p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden relative select-none">
        <div className="flex justify-between items-center mb-6">
          <span className="text-[10px] font-mono text-cyan-400/80 tracking-[0.25em] uppercase flex items-center gap-2">
            Composer Error
          </span>
          <button
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center rounded-lg border border-white/5 bg-white/5 text-white/50 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-2">
          <p className="text-xs font-mono text-white/40 uppercase tracking-wider">
            {data?.error ? "Tool Execution Failed" : "Invalid Message Configuration"}
          </p>
          <p className="text-[10px] text-white/20 max-w-[200px]">
            {errorMsg}
          </p>
        </div>
      </div>
    );
  }

  const handleSend = () => {
    let finalWebUrl = data.webUrl;
    let finalDeepLink = data.deepLink;

    // Reconstruct URLs if message was edited
    const plat = data.platform.toLowerCase();
    if (plat === "whatsapp") {
      const cleanPhone = recipient.replace(/[+\s-]/g, "");
      finalWebUrl = `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(messageText)}`;
      finalDeepLink = `whatsapp://send?phone=${cleanPhone}&text=${encodeURIComponent(messageText)}`;
      
      // WhatsApp Desktop on Windows often fails to pre-populate text from deep links.
      // Copy the text to clipboard as a fallback so the user can easily paste it.
      if (typeof navigator !== "undefined" && navigator.clipboard && messageText) {
        navigator.clipboard.writeText(messageText).catch(e => console.error("Clipboard copy failed", e));
      }
    } else if (plat === "gmail") {
      finalWebUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(recipient)}&body=${encodeURIComponent(messageText)}`;
      finalDeepLink = `googlegmail:///co?to=${encodeURIComponent(recipient)}&body=${encodeURIComponent(messageText)}`;
    }

    const appConfig: AppConfig = {
      name: data.platform,
      webUrl: finalWebUrl,
      deepLink: finalDeepLink,
      icon: plat === "gmail" ? "mail" : "message",
      color: plat === "gmail" ? "#EA4335" : "#25D366",
      category: "communication",
    };

    smartOpen(appConfig);
    onClose();
  };

  const isWhatsApp = data.platform.toLowerCase() === "whatsapp";

  return (
    <div className="w-full h-full flex flex-col p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden relative select-none">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <span className="text-[10px] font-mono text-cyan-400/80 tracking-[0.25em] uppercase flex items-center gap-2">
          {isWhatsApp ? (
            <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
          ) : (
            <Mail className="w-3.5 h-3.5 text-[#EA4335]" />
          )}
          Compose {data.platform}
        </span>
        <button
          onClick={onClose}
          className="w-11 h-11 flex items-center justify-center rounded-lg border border-white/5 bg-white/5 text-white/50 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Composer Box */}
      <div className="flex-1 flex flex-col bg-white/[0.01] border border-white/5 rounded-2xl p-5 overflow-hidden">
        {/* Recipient Row */}
        <div className="flex items-center gap-2 pb-4 border-b border-white/5 mb-4">
          <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">TO:</span>
          {isEditing ? (
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded px-2 py-0.5 text-xs font-mono text-white outline-none focus:border-cyan-500/30"
            />
          ) : (
            <span className="text-xs font-mono text-white/80">{recipient || "No recipient specified"}</span>
          )}
        </div>

        {/* Message Content */}
        <div className="flex-1 flex flex-col min-h-0">
          <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider mb-2">Message Preview:</span>
          {isEditing ? (
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1 w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-mono text-white outline-none focus:border-cyan-500/30 resize-none custom-scrollbar"
            />
          ) : (
            <div className="flex-1 bg-white/[0.02] border border-white/[0.02] rounded-xl p-3 text-xs font-mono text-white/80 overflow-y-auto whitespace-pre-wrap select-text custom-scrollbar">
              {messageText || "No content."}
            </div>
          )}
        </div>
      </div>

      {/* Footer / Control Row */}
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`px-4 py-2 min-h-[44px] rounded-xl border font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            isEditing 
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25"
              : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20"
          }`}
        >
          {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
          {isEditing ? "Save" : "Edit"}
        </button>

        <button
          onClick={handleSend}
          className="flex-1 py-2 min-h-[44px] rounded-xl bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 hover:border-cyan-500/50 text-cyan-400 hover:text-white transition-all text-xs font-mono tracking-wider uppercase flex items-center justify-center gap-2 group cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          Send Message
        </button>
      </div>
    </div>
  );
}
