"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Award } from "lucide-react";

export default function CoachingListener() {
  const checkLock = useRef(false);

  useEffect(() => {
    // Request notification permission on mount
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }

    const checkTasksAndAlert = async () => {
      try {
        const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
        const lastAlert = localStorage.getItem("lastCoachingAlertDate");

        // Only alert once per day
        if (lastAlert === todayStr) return;

        const currentHour = new Date().getHours();
        
        // Trigger alert at 8:00 PM (Hour 20)
        if (currentHour === 20) {
          // Fetch today's tasks
          const res = await fetch("/api/tasks");
          if (!res.ok) return;

          const data = await res.json();
          const tasks = data.tasks || [];

          if (tasks.length > 0) {
            const completedCount = tasks.filter((t: any) => t.status === "done").length;
            
            if (completedCount === 0) {
              // Mark as alerted for today
              localStorage.setItem("lastCoachingAlertDate", todayStr);

              // 1. Show Browser Notification
              if ("Notification" in window && Notification.permission === "granted") {
                new Notification("SWASTIK Growth Coach", {
                  body: "Boss, no tasks done today. 20 minutes now?",
                  icon: "/favicon.ico"
                });
              }

              // 2. Show Toast
              toast.error("Daily tasks warning!", {
                description: "Boss, no tasks done today. 20 minutes now?",
                duration: 10000,
              });

              // 3. Play voice reminder via /api/tts
              try {
                const ttsRes = await fetch("/api/tts", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ text: "Boss, no tasks done today. 20 minutes now?" }),
                });
                const ttsData = await ttsRes.json();
                if (ttsData.audioChunks) {
                  for (const chunk of ttsData.audioChunks) {
                    const audio = new Audio(`data:audio/wav;base64,${chunk}`);
                    await new Promise<void>((resolve, reject) => {
                      audio.onended = () => resolve();
                      audio.onerror = (e) => reject(e);
                      audio.play().catch(reject);
                    });
                  }
                }
              } catch (voiceError) {
                console.error("Coaching alert voice play failed:", voiceError);
              }
            }
          }
        }
      } catch (e) {
        console.error("Coaching check failed:", e);
      }
    };

    // Run check on mount
    checkTasksAndAlert();

    // Set interval to check every hour
    const interval = setInterval(checkTasksAndAlert, 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return null; // This component is invisible
}
