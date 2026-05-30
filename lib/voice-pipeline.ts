"use client";

import { useEffect, useCallback } from "react";
import { useVoiceStore } from "@/store/useVoiceStore";
import { useVisualStore } from "@/store/useVisualStore";
import { useModeStore } from "@/store/useModeStore";
import { usePrivacyStore } from "@/store/usePrivacyStore";
import { startWakeWordDetection } from "@/lib/wake-word";
import { routeVisual } from "@/lib/visual-router";
import { analyseEmotion } from "@/lib/emotion-detection";

// Global singletons to prevent multiple instances from overlapping
let globalMediaRecorder: MediaRecorder | null = null;
let globalAudioChunks: Blob[] = [];
let globalAudioQueue: string[] = [];
let globalIsPlaying = false;
let globalIsInitializing = false;
let currentAudio: HTMLAudioElement | null = null;
let globalTimerInterval: NodeJS.Timeout | null = null;
let recordingStartTime = 0;

// Module-level speech recognition globals
let activeSpeechRecognition: any = null;
let currentRecognitionTranscript = "";
let globalStopWakeWord: (() => void) | null = null;

let globalPendingVisual: { visual?: string; visualType?: any; data: any } | null = null;
let globalPendingMode: "student" | "work" | "chill" | null = null;

async function executePendingActions() {
  if (globalPendingVisual) {
    const pending = globalPendingVisual;
    globalPendingVisual = null;
    if (pending.visual) {
      routeVisual(pending.visual, pending.data);
    } else if (pending.visualType) {
      useVisualStore.getState().setVisual(pending.visualType, pending.data);
    }
  }

  if (globalPendingMode) {
    const mode = globalPendingMode;
    globalPendingMode = null;
    
    useModeStore.getState().setCurrentMode(mode);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      window.dispatchEvent(new CustomEvent("profile-update"));
    } catch (err) {
      console.error("Failed to sync mode change:", err);
    }
  }
}

function sanitizeAndFormatText(text: string): string {
  let cleanText = text.trim();

  // If text looks like a JSON object
  if (cleanText.startsWith("{") && cleanText.endsWith("}")) {
    try {
      const parsed = JSON.parse(cleanText);
      const price = parsed.price ?? parsed.price_usd ?? parsed.rate ?? parsed.markets?.[0]?.price;
      const change = parsed.change ?? parsed.changePercent ?? parsed.change_percent ?? parsed.markets?.[0]?.changePercent;
      const symbol = parsed.symbol ?? parsed.name ?? parsed.markets?.[0]?.symbol ?? "Asset";
      if (price !== undefined) {
        const pct = parseFloat(change || 0);
        const dir = pct >= 0 ? "up" : "down";
        cleanText = `${symbol} is currently at ${Number(price).toLocaleString()} dollars, ${dir} ${Math.abs(pct).toFixed(2)} percent today.`;
      }
    } catch (e) {
      // If parsing fails, replace JSON syntax characters
      cleanText = cleanText.replace(/[{}"\[\]:]/g, " ");
    }
  }

  // Strip all \n, \t, backticks, asterisks, hashtags and multiple spaces
  return cleanText
    .replace(/[\n\t`*#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function generateQueryHash(text: string): Promise<string> {
  const normalized = text.trim().toLowerCase();
  const msgBuffer = new TextEncoder().encode(normalized);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  return hashHex;
}

function speakOffline(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;

  window.speechSynthesis.cancel();
  
  const cleanText = sanitizeAndFormatText(text);
  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang.startsWith("en-IN")) || voices.find(v => v.lang.startsWith("en")) || null;
  if (voice) {
    utterance.voice = voice;
  }
  
  useVoiceStore.getState().setVoiceState("speaking");
  
  utterance.onend = () => {
    useVoiceStore.getState().setVoiceState("idle");
    executePendingActions();
  };
  
  utterance.onerror = (e) => {
    console.error("SpeechSynthesis error:", e);
    useVoiceStore.getState().setVoiceState("idle");
    executePendingActions();
  };
  
  window.speechSynthesis.speak(utterance);
}

export function useVoicePipeline(enableGlobalListeners = false) {
  const currentMode = useModeStore(state => state.currentMode);
  const { 
    voiceState, 
    setVoiceState, 
    setTranscript, 
    setIsRecording, 
    setError,
    isTransitioning,
    setIsTransitioning,
    setRecordingSeconds,
    setIsVoiceUIOpen,
    detectedEmotion,
    setDetectedEmotion
  } = useVoiceStore();

  const playNextInQueue = useCallback(() => {
    if (globalAudioQueue.length === 0 || globalIsPlaying) {
      if (globalAudioQueue.length === 0 && !globalIsPlaying) {
        setVoiceState("idle");
        executePendingActions();
      }
      return;
    }

    globalIsPlaying = true;
    setVoiceState("speaking");
    const base64 = globalAudioQueue.shift();
    if (!base64) return;

    currentAudio = new Audio(`data:audio/wav;base64,${base64}`);
    currentAudio.onended = () => {
      globalIsPlaying = false;
      playNextInQueue();
    };
    currentAudio.play().catch(e => {
      console.error("[Analytics] Audio playback failed:", e);
      globalIsPlaying = false;
      playNextInQueue();
    });
  }, [setVoiceState]);

  const fetchTTS = async (text: string) => {
    const cleanText = sanitizeAndFormatText(text);
    if (!cleanText) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      speakOffline(text);
      return;
    }
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanText }),
      });
      if (!res.ok) throw new Error("TTS response not ok");
      const data = await res.json();
      if (data.audioChunks) {
        globalAudioQueue.push(...data.audioChunks);
        playNextInQueue();
      } else {
        throw new Error("No audio chunks returned");
      }
    } catch (e) {
      console.warn("[Analytics] TTS fetch failed, using speechSynthesis fallback:", e);
      speakOffline(text);
    }
  };

  const submitToLLM = async (text: string) => {
    setVoiceState("processing");

    // Detect mode switches from input transcript
    const normalized = text.toLowerCase();
    if (normalized.includes("chill mode") || normalized.includes("switch to chill") || normalized.includes("change to chill")) {
      globalPendingMode = "chill";
    } else if (normalized.includes("work mode") || normalized.includes("switch to work") || normalized.includes("change to work")) {
      globalPendingMode = "work";
    } else if (normalized.includes("student mode") || normalized.includes("study mode") || normalized.includes("switch to student") || normalized.includes("change to student")) {
      globalPendingMode = "student";
    }
    
    const isOfflineOrPrivacy = !navigator.onLine || usePrivacyStore.getState().privacyMode;
    if (isOfflineOrPrivacy) {
      try {
        const hash = await generateQueryHash(text);
        const { getResponse } = await import("@/lib/offline-store");
        const cached = await getResponse(hash);
        
        let responseText = cached;
        if (!responseText) {
          responseText = "Privacy mode is active, boss. Staying local. I don't have a cached response for that query.";
        }
        
        speakOffline(responseText);
      } catch (err) {
        console.error("[Offline LLM] Submission failed:", err);
        setVoiceState("error");
        setError("Local execution failed, boss.");
        setTimeout(() => {
          setVoiceState("idle");
          executePendingActions();
        }, 2000);
      }
      return;
    }

    let fullResponse = "";
    let currentSentence = "";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: text, 
          mode: currentMode,
          emotion: useVoiceStore.getState().detectedEmotion,
          detectedEmotion: useVoiceStore.getState().detectedEmotion
        }),
      });

      if (!response.ok) throw new Error("Chat failed");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) return;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            if (data.type === "text") {
              const content = data.content;
              fullResponse += content;
              currentSentence += content;

              // Check for sentence completion
              if (/[.!?]/.test(content)) {
                fetchTTS(currentSentence);
                currentSentence = "";
              }
            } else if (data.type === "visual") {
              globalPendingVisual = { visualType: data.visualType, data: data.data };
            } else if (data.type === "visual_trigger") {
              globalPendingVisual = { visual: data.visual, data: data.data };
            }
          }
        }
      }
      
      if (currentSentence.trim()) {
        fetchTTS(currentSentence);
      }

      // Save response to IndexedDB cache
      try {
        const hash = await generateQueryHash(text);
        const { saveResponse } = await import("@/lib/offline-store");
        await saveResponse(hash, fullResponse);
      } catch (saveErr) {
        console.warn("Failed to cache response in IndexedDB:", saveErr);
      }

      // Check if response indicates mode change
      const responseLower = fullResponse.toLowerCase();
      if (responseLower.includes("switched to chill") || responseLower.includes("switching to chill") || responseLower.includes("chill mode active")) {
        globalPendingMode = "chill";
      } else if (responseLower.includes("switched to work") || responseLower.includes("switching to work") || responseLower.includes("work mode active")) {
        globalPendingMode = "work";
      } else if (responseLower.includes("switched to student") || responseLower.includes("switching to student") || responseLower.includes("student mode active")) {
        globalPendingMode = "student";
      }

      // Trigger pending actions if nothing played or speaking isn't active/scheduled
      setTimeout(() => {
        if (!globalIsPlaying && useVoiceStore.getState().voiceState !== "speaking") {
          executePendingActions();
        }
      }, 500);
    } catch (e) {
      console.error("[Analytics] LLM submission failed:", e);
      setVoiceState("error");
      setError("My brain timed out boss. Internet issue maybe.");
      setTimeout(() => {
        setVoiceState("idle");
        executePendingActions();
      }, 2000);
    }
  };

  const startRecording = async () => {
    if (isTransitioning || globalMediaRecorder?.state === "recording" || globalIsInitializing) {
      console.log("[Analytics] startRecording blocked: Transition lock active.");
      return;
    }
    
    setIsTransitioning(true);
    setIsVoiceUIOpen(true);
    
    // Stop any currently playing audio immediately
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    // Cancel any ongoing offline speaking
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    globalAudioQueue = [];
    globalIsPlaying = false;
    
    console.log("[Analytics] SWASTIK: Initializing recording stream...");
    globalIsInitializing = true;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      globalMediaRecorder = new MediaRecorder(stream);
      globalAudioChunks = [];

      globalMediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          globalAudioChunks.push(e.data);
        }
      };

      globalMediaRecorder.onstop = async () => {
        const recordingDuration = Date.now() - recordingStartTime;
        console.log(`[Analytics] SWASTIK: Recording stopped. Duration: ${recordingDuration}ms. Processing chunks:`, globalAudioChunks.length);
        
        // Timer cleanup
        if (globalTimerInterval) {
          clearInterval(globalTimerInterval);
          globalTimerInterval = null;
        }
        setRecordingSeconds(0);

        // Stop activeSpeechRecognition if running
        if (activeSpeechRecognition) {
          try {
            activeSpeechRecognition.stop();
          } catch (err) {
            console.warn("Error stopping activeSpeechRecognition:", err);
          }
          activeSpeechRecognition = null;
        }

        // Stop all tracks in the stream to release the mic hardware
        if (stream) {
          stream.getTracks().forEach(track => {
            console.log(`[Analytics] SWASTIK: Stopping stream track: ${track.label}`);
            track.stop();
          });
        }

        if (globalAudioChunks.length === 0 && !currentRecognitionTranscript) {
          console.error("[Analytics] SWASTIK: No audio chunks captured.");
          setVoiceState("idle");
          setIsTransitioning(false);
          return;
        }

        setVoiceState("processing");
        const mimeType = "audio/webm";
        const audioBlob = new Blob(globalAudioChunks, { type: mimeType });
        console.log("[Analytics] SWASTIK: Blob created. Size:", audioBlob.size, "Type:", mimeType);
        
        const isOfflineOrPrivacy = !navigator.onLine || usePrivacyStore.getState().privacyMode;
        if (!isOfflineOrPrivacy && audioBlob.size < 100) {
          console.warn("[Analytics] SWASTIK: Audio blob is too small.");
          setVoiceState("idle");
          setIsTransitioning(false);
          return;
        }

        // Run Emotion Analysis on client side
        try {
          if (audioBlob.size >= 100) {
            const emotionResult = await analyseEmotion(audioBlob);
            setDetectedEmotion(emotionResult.emotion);
          }
        } catch (e) {
          console.error("[Analytics] SWASTIK: Emotion analysis failed:", e);
        }

        if (isOfflineOrPrivacy) {
          const transcript = currentRecognitionTranscript.trim();
          if (transcript) {
            console.log(`[Offline STT] Using local transcript: "${transcript}"`);
            setTranscript(transcript);
            submitToLLM(transcript);
          } else {
            console.warn("[Offline STT] No local transcript gathered.");
            setVoiceState("idle");
          }
          setIsTransitioning(false);
          return;
        }

        const formData = new FormData();
        formData.append("audio", audioBlob, "audio.webm");

        try {
          const res = await fetch("/api/stt", { method: "POST", body: formData });
          const data = await res.json();
          
          if (data.transcript) {
            console.log(`[Analytics] SWASTIK: Transcription succeeded: "${data.transcript}"`);
            setTranscript(data.transcript);
            submitToLLM(data.transcript);
          } else {
            console.warn("[Analytics] SWASTIK: Transcription returned empty transcript.");
            setVoiceState("idle");
          }
        } catch (e) {
          console.error("[Analytics] SWASTIK: STT transcription failed:", e);
          setVoiceState("error");
          setError("Could not hear you clearly boss. Please try again.");
          setTimeout(() => setVoiceState("idle"), 2000);
        } finally {
          setIsTransitioning(false);
        }
      };

      // Reset and start elapsed timer
      setRecordingSeconds(0);
      recordingStartTime = Date.now();
      if (globalTimerInterval) clearInterval(globalTimerInterval);
      globalTimerInterval = setInterval(() => {
        const elapsed = Math.round((Date.now() - recordingStartTime) / 1000);
        setRecordingSeconds(elapsed);
      }, 1000);

      // Start local SpeechRecognition if offline/privacy
      const isOfflineOrPrivacy = !navigator.onLine || usePrivacyStore.getState().privacyMode;
      if (isOfflineOrPrivacy) {
        console.log("[Voice Pipeline] Starting Web Speech API recognition for offline/privacy mode...");
        currentRecognitionTranscript = "";
        const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        if (SR) {
          activeSpeechRecognition = new SR();
          activeSpeechRecognition.continuous = true;
          activeSpeechRecognition.interimResults = true;
          activeSpeechRecognition.lang = "en-IN";
          
          activeSpeechRecognition.onresult = (e: any) => {
            const text = Array.from(e.results)
              .map((r: any) => (r as any)[0].transcript)
              .join("");
            currentRecognitionTranscript = text;
            setTranscript(text);
          };
          
          activeSpeechRecognition.onerror = (e: any) => {
            console.error("[Voice Pipeline] SpeechRecognition error:", e);
          };
          
          try {
            activeSpeechRecognition.start();
          } catch (err) {
            console.error("[Voice Pipeline] Failed to start SpeechRecognition:", err);
          }
        }
      }

      globalMediaRecorder.start(200);
      (globalMediaRecorder as any).startTime = Date.now();
      setVoiceState("listening");
      setIsRecording(true);
    } catch (e) {
      console.error("[Analytics] SWASTIK: Mic access denied:", e);
      setVoiceState("error");
      setError("SWASTIK: Microphone access denied. Please allow mic permission boss.");
      setIsTransitioning(false);
    } finally {
      globalIsInitializing = false;
      // Allow user to click "Stop"
      setIsTransitioning(false);
    }
  };

  const stopRecording = () => {
    if (isTransitioning) {
      console.log("[Analytics] stopRecording blocked: Transition lock active.");
      return;
    }

    setIsTransitioning(true);

    const stop = () => {
      if (globalMediaRecorder && globalMediaRecorder.state === "recording") {
        // Ensure at least 300ms of recording to capture at least one chunk
        const startTime = (globalMediaRecorder as any).startTime || 0;
        const duration = Date.now() - startTime;
        
        if (duration < 300) {
          console.log("SWASTIK: Recording too short, buffering...");
          setTimeout(stop, 300 - duration);
          return;
        }

        try {
          globalMediaRecorder.stop();
        } catch (e) {
          console.error("[Analytics] Failed to stop MediaRecorder:", e);
          setIsTransitioning(false);
        }
        setIsRecording(false);
      } else {
        setIsTransitioning(false);
      }
    };

    // If still initializing, wait a bit then stop
    if (globalIsInitializing) {
      setTimeout(stop, 300);
    } else {
      stop();
    }
  };

  // Reactive wake-word controller
  useEffect(() => {
    if (!enableGlobalListeners) return;
    if (voiceState === "idle") {
      if (!globalStopWakeWord) {
        globalStopWakeWord = startWakeWordDetection(() => {
          console.log("SWASTIK: Wake word triggered!");
          setVoiceState("wake");
          
          // Play a quick chime
          const chime = new Audio("https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3");
          chime.volume = 0.5;
          chime.play().catch(() => {});

          setTimeout(() => {
            startRecording();
          }, 500);
        });
      }
    } else {
      if (globalStopWakeWord) {
        globalStopWakeWord();
        globalStopWakeWord = null;
      }
    }
  }, [enableGlobalListeners, voiceState, setVoiceState, startRecording]);

  useEffect(() => {
    if (!enableGlobalListeners) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !e.repeat && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        startRecording();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        stopRecording();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      if (globalStopWakeWord) {
        globalStopWakeWord();
        globalStopWakeWord = null;
      }
      if (globalTimerInterval) {
        clearInterval(globalTimerInterval);
        globalTimerInterval = null;
      }
    };
  }, [enableGlobalListeners, startRecording, stopRecording]);

  return { 
    startRecording, 
    stopRecording,
    isRecording: !!globalMediaRecorder && globalMediaRecorder.state === "recording" 
  };
}

export function switchToOfflineTTS() {
  console.log("SWASTIK: Switched to offline TTS.");
}

export function switchToOnlineTTS() {
  console.log("SWASTIK: Switched to online TTS.");
}
