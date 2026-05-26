
import React from "react";
import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import MainContentWrapper from "../../components/layout/MainContentWrapper";
import VoiceBar from "../../components/layout/VoiceBar";
import VoiceOrb from "../../components/swastik/VoiceOrb";
import VoiceInitializer from "../../components/swastik/VoiceInitializer";
import ErrorToast from "../../components/swastik/ErrorToast";
import ReminderListener from "../../components/swastik/ReminderListener";
import VisualListener from "../../components/swastik/VisualListener";
import CoachingListener from "../../components/swastik/CoachingListener";
import { Toaster } from "sonner";
import { redirect } from "next/navigation";
import { adminAuth, adminDb } from "../../lib/firebase-admin";
import { cookies } from "next/headers";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // 1. Verify Onboarding Status (Server-side)
  const sessionCookie = (await cookies()).get("__session")?.value;
  if (!sessionCookie) redirect("/login");

  let decodedToken;
  let userDoc;
  try {
    decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
    userDoc = await adminDb.collection("users").doc(decodedToken.uid).get();
  } catch (e) {
    // If token is invalid or expired
    redirect("/login");
  }

  // Do redirects outside of the try-catch to avoid catching the NEXT_REDIRECT error
  if (!userDoc.exists || !userDoc.data()?.onboardingComplete) {
    redirect("/onboarding");
  }

  return (
    <div className="min-h-screen bg-[#06060c] text-white">
      <Sidebar />
      <Header />
      
      <MainContentWrapper>
        {children}
      </MainContentWrapper>

      <VoiceBar />
      <VoiceOrb />
      <VoiceInitializer />
      <ErrorToast />
      <ReminderListener />
      <VisualListener />
      <CoachingListener />
      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}
