"use client";

export interface EmotionResult {
  emotion: "calm" | "stressed" | "frustrated" | "tired" | "excited";
  confidence: number;
  energy: number;
  zcr: number;
}

export async function analyseEmotion(audioBlob: Blob): Promise<EmotionResult> {
  try {
    if (!audioBlob || audioBlob.size < 100) {
      return { emotion: "calm", confidence: 1.0, energy: 0, zcr: 0 };
    }

    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const buf = await audioCtx.decodeAudioData(arrayBuffer);
    const pcm = buf.getChannelData(0);

    if (!pcm || pcm.length === 0) {
      return { emotion: "calm", confidence: 1.0, energy: 0, zcr: 0 };
    }

    // 1. RMS Energy Calculation
    let sumSquared = 0;
    for (let i = 0; i < pcm.length; i++) {
      sumSquared += pcm[i] * pcm[i];
    }
    const energy = Math.sqrt(sumSquared / pcm.length);

    // 2. Zero Crossing Rate (ZCR) Calculation
    let crossings = 0;
    for (let i = 1; i < pcm.length; i++) {
      const prevSign = pcm[i - 1] >= 0 ? 1 : -1;
      const currSign = pcm[i] >= 0 ? 1 : -1;
      if (prevSign !== currSign) {
        crossings++;
      }
    }
    const zcr = (crossings / pcm.length) * buf.sampleRate;

    // Close audio context to free resource locks
    await audioCtx.close();

    // 3. Mapping Logic
    // Map: energy<0.015→tired, energy>0.08&&zcr>100→excited, energy>0.06&&zcr<60→frustrated, zcr>150→stressed, else→calm
    let emotion: "calm" | "stressed" | "frustrated" | "tired" | "excited" = "calm";
    let confidence = 0.85;

    if (energy < 0.015) {
      emotion = "tired";
    } else if (energy > 0.08 && zcr > 100) {
      emotion = "excited";
    } else if (energy > 0.06 && zcr < 60) {
      emotion = "frustrated";
    } else if (zcr > 150) {
      emotion = "stressed";
    }

    console.log(`[Emotion Engine] Analyzed audio signal: Energy=${energy.toFixed(4)}, ZCR=${zcr.toFixed(1)} => Emotion classified as: ${emotion}`);

    return { emotion, confidence, energy, zcr };
  } catch (error) {
    console.error("[Emotion Engine] Failed to analyze audio signal, falling back to calm:", error);
    return { emotion: "calm", confidence: 1.0, energy: 0, zcr: 0 };
  }
}
