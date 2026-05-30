"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function MainContentWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleStateChange = (e: any) => {
      setIsSidebarOpen(e.detail.isOpen);
    };
    window.addEventListener("sidebar-state-change", handleStateChange);

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("sidebar-state-change", handleStateChange);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <motion.main 
      initial={false}
      animate={{ paddingLeft: isMobile ? 0 : (isSidebarOpen ? 256 : 80) }}
      className="pt-20 min-h-screen relative z-10 transition-all duration-300"
    >
      <div className="p-4 md:p-8 pb-24 md:pb-8 h-[calc(100vh-80px)] overflow-y-auto custom-scrollbar">
        {children}
      </div>
    </motion.main>
  );
}
