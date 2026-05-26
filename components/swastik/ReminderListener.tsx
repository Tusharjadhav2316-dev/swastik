"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Clock } from "lucide-react";
import { useSWRConfig } from "swr";

export default function ReminderListener() {
  const { mutate } = useSWRConfig();
  const triggeredIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // 1. Request Notification Permission on mount
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }

    // 2. Register Service Worker on mount
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js")
        .then((reg) => console.log("SWASTIK Service Worker registered with scope:", reg.scope))
        .catch((err) => console.error("SWASTIK Service Worker registration failed:", err));
    }

    const checkReminders = async () => {
      try {
        console.log("SWASTIK: [Reminders] Fetching pending/snoozed reminders from /api/reminders...");
        const res = await fetch("/api/reminders");
        if (!res.ok) {
          console.error("SWASTIK: [Reminders] Fetching reminders returned status", res.status);
          return;
        }

        const data = await res.json();
        const reminders = data.reminders || [];
        console.log(`SWASTIK: [Reminders] Found ${reminders.length} active/snoozed reminders:`, reminders);
        const now = new Date();

        for (const reminder of reminders) {
          const remindAt = new Date(reminder.remindAt);
          const isDue = now >= remindAt;
          console.log(`SWASTIK: [Reminders] Checking ID: ${reminder.id} | Title: "${reminder.title}" | Status: ${reminder.status} | RemindAt: ${remindAt.toISOString()} | CurrentTime: ${now.toISOString()} | Due: ${isDue}`);

          if (isDue && reminder.status === "pending" && !triggeredIds.current.has(reminder.id)) {
            triggeredIds.current.add(reminder.id);
            console.log(`SWASTIK: [Reminders] Triggering reminder "${reminder.title}" (ID: ${reminder.id})!`);

            // 1. Show Browser Notification
            if ("Notification" in window && Notification.permission === "granted") {
              try {
                new Notification("SWASTIK", {
                  body: reminder.title,
                  icon: "/favicon.ico"
                });
              } catch (e) {
                // Fallback if Notification constructor fails (e.g., on some mobile browsers)
                if (navigator.serviceWorker && navigator.serviceWorker.ready) {
                  navigator.serviceWorker.ready.then((reg) => {
                    reg.showNotification("SWASTIK", {
                      body: reminder.title,
                      icon: "/favicon.ico"
                    });
                  });
                }
              }
            }

            // 2. Show Toast Notification
            toast("SWASTIK Alert", {
              description: reminder.title,
              icon: <Clock className="w-5 h-5 text-accent-cyan" />,
              duration: 10000,
            });

            // 3. Play TTS voice reminder from /api/tts
            try {
              console.log(`SWASTIK: [Reminders] Requesting TTS audio for text: "Boss, reminder: ${reminder.title}"...`);
              const ttsRes = await fetch("/api/tts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: `Boss, reminder: ${reminder.title}` }),
              });
              const ttsData = await ttsRes.json();
              if (ttsData.audioChunks) {
                console.log(`SWASTIK: [Reminders] Playing TTS audio chunks...`);
                for (const chunk of ttsData.audioChunks) {
                  const audio = new Audio(`data:audio/wav;base64,${chunk}`);
                  await new Promise<void>((resolve, reject) => {
                    audio.onended = () => resolve();
                    audio.onerror = (e) => reject(e);
                    audio.play().catch(reject);
                  });
                }
              }
            } catch (ttsErr) {
              console.error("Reminder TTS playback failed:", ttsErr);
            }

            console.log(`SWASTIK: [Reminders] Updating reminder ${reminder.id} status to 'sent'...`);
            // 4. PATCH status to sent
            const patchRes = await fetch(`/api/reminders/${reminder.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "sent" }),
            });
            if (patchRes.ok) {
              console.log(`SWASTIK: [Reminders] Reminder ${reminder.id} marked as sent.`);
            } else {
              console.error(`SWASTIK: [Reminders] Failed to update reminder status:`, patchRes.status);
            }

            // Trigger SWR cache mutation to refresh UI
            mutate("/api/reminders");
          }
        }
      } catch (err) {
        console.error("Reminder listener check failed:", err);
      }
    };

    // Run immediately on mount
    checkReminders();

    // Query every 60 seconds as specified by Day 17 protocols
    const interval = setInterval(checkReminders, 60 * 1000);

    return () => clearInterval(interval);
  }, [mutate]);

  return null; // Invisible component
}
