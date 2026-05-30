"use client";

import { useEffect } from "react";
import { useVoicePipeline, switchToOfflineTTS, switchToOnlineTTS } from "@/lib/voice-pipeline";
import { usePrivacyStore } from "@/store/usePrivacyStore";

if (typeof window !== "undefined") {
  const originalFetch = window.fetch;
  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : (input as Request).url;
    const isPrivacy = usePrivacyStore.getState().privacyMode;

    if (isPrivacy) {
      const isAuth = url.includes("/api/auth/") || 
                     url.includes("identitytoolkit.googleapis.com") || 
                     url.includes("securetoken.googleapis.com");
      const isNextInternal = url.includes("/_next/") || url.includes("/hot-reloader");

      if (!isAuth && !isNextInternal) {
        console.warn(`[Privacy Mode] Blocked fetch to: ${url}`);
        return new Response(JSON.stringify(null), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    return originalFetch.apply(this, arguments as any);
  };
}

export default function VoiceInitializer() {
  useVoicePipeline(true);

  useEffect(() => {
    const handleOffline = () => switchToOfflineTTS();
    const handleOnline = () => switchToOnlineTTS();

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  return null;
}
