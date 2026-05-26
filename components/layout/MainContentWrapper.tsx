"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function MainContentWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const handleStateChange = (e: any) => {
      setIsSidebarOpen(e.detail.isOpen);
    };
    window.addEventListener("sidebar-state-change", handleStateChange);
    return () => window.removeEventListener("sidebar-state-change", handleStateChange);
  }, []);

  return (
    <motion.main 
      initial={false}
      animate={{ paddingLeft: isSidebarOpen ? 256 : 80 }}
      className="pt-20 min-h-screen relative z-10 transition-all duration-300"
    >
      <div className="p-8 pb-32 h-[calc(100vh-80px)] overflow-y-auto custom-scrollbar">
        {children}
      </div>
    </motion.main>
  );
}
