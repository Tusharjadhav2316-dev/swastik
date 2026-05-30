"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu } from "lucide-react";
import SwastikLogo from "../ui/SwastikLogo";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: "◈" },
  { name: "Neural Chat", href: "/chat", icon: "⌨" },
  { name: "Coding Lab", href: "/code", icon: "💻" },
  { name: "App Matrix", href: "/apps", icon: "☷" },
  { name: "Master Goals", href: "/goals", icon: "⦿" },
  { name: "Daily Tasks", href: "/tasks", icon: "✓" },
  { name: "World Intel", href: "/world", icon: "🌐" },
  { name: "Markets", href: "/markets", icon: "📊" },
  { name: "Settings", href: "/settings", icon: "⚙" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    // Notify window of sidebar state change
    window.dispatchEvent(new CustomEvent("sidebar-state-change", { detail: { isOpen } }));
  }, [isOpen]);

  useEffect(() => {
    const handleToggle = () => {
      setIsMobileOpen((prev) => !prev);
    };
    window.addEventListener("toggle-mobile-sidebar", handleToggle);
    return () => window.removeEventListener("toggle-mobile-sidebar", handleToggle);
  }, []);

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isOpen ? 256 : 80 }}
        className="h-screen fixed left-0 top-0 z-50 border-r border-white/5 bg-[#06060c]/60 backdrop-blur-2xl hidden md:flex flex-col"
      >
        <div className={`p-6 flex items-center ${isOpen ? "justify-between" : "justify-center"}`}>
          {isOpen ? (
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <SwastikLogo className="w-8 h-8 group-hover:scale-110 transition-transform duration-700" />
              <span className="text-white font-display font-bold tracking-[0.2em] text-lg">SWASTIK</span>
            </Link>
          ) : (
            <button onClick={() => setIsOpen(true)} className="group cursor-pointer">
               <SwastikLogo className="w-8 h-8 group-hover:scale-110 transition-transform duration-700" />
            </button>
          )}
          
          {isOpen && (
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white/40 hover:text-cyan-400 transition-colors p-1 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 flex flex-col gap-2 overflow-hidden">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-300 group relative ${
                  isActive ? "text-cyan-400 bg-cyan-400/5" : "text-white/40 hover:text-white/70 hover:bg-white/5"
                } ${isOpen ? "" : "justify-center"}`}
                title={!isOpen ? item.name : undefined}
              >
                <span className="text-lg opacity-70 group-hover:opacity-100 min-w-[20px] text-center">{item.icon}</span>
                
                <AnimatePresence>
                  {isOpen && (
                    <motion.span 
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      className="font-mono text-[11px] uppercase tracking-widest whitespace-nowrap"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
                
                {isActive && (
                  <motion.div 
                    layoutId="sidebar-active"
                    className="absolute left-0 w-1 h-6 bg-cyan-400 rounded-r-full shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className={`p-5 border-t border-white/5 bg-white/[0.02] ${isOpen ? "" : "flex justify-center"}`}>
          <div className={`flex items-center gap-3 ${isOpen ? "" : "flex-col"}`}>
            <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center font-mono text-cyan-400">
              TS
            </div>
            
            {isOpen && (
              <div className="flex flex-col flex-1 overflow-hidden">
                <span className="text-[10px] font-mono text-white/80 uppercase tracking-wider truncate">Tushar</span>
                <span className="text-[8px] font-mono text-cyan-400/50 uppercase tracking-widest truncate">Level 12 Specialist</span>
              </div>
            )}

            <button 
              onClick={async () => {
                document.cookie = "__session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
                window.location.href = "/login";
              }}
              className={`w-8 h-8 shrink-0 rounded-lg border border-white/10 flex items-center justify-center text-white/40 hover:text-rose-400 hover:border-rose-400/30 hover:bg-rose-400/5 transition-all cursor-pointer ${!isOpen ? "mt-2" : ""}`}
              title="Logout"
            >
              <span className="text-xs">✕</span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col md:hidden p-6"
          >
            <div className="flex items-center justify-between mb-8">
              <Link href="/dashboard" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3">
                <SwastikLogo className="w-8 h-8" />
                <span className="text-white font-display font-bold tracking-[0.2em] text-lg">SWASTIK</span>
              </Link>
              <button 
                onClick={() => setIsMobileOpen(false)}
                className="text-white/40 hover:text-white w-11 h-11 flex items-center justify-center border border-white/10 rounded-xl bg-white/5 cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <nav className="flex-grow flex flex-col gap-2 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 min-h-[48px] ${
                      isActive ? "text-cyan-400 bg-cyan-400/5 border border-cyan-400/20" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="font-mono text-xs uppercase tracking-widest">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            
            {/* Profile Avatar */}
            <div className="p-4 border-t border-white/5 flex items-center justify-between mt-auto">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center font-mono text-cyan-400">
                  TS
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-mono text-white/80 uppercase tracking-wider">Tushar</span>
                  <span className="text-[9px] font-mono text-cyan-400/50 uppercase tracking-widest">Level 12 Specialist</span>
                </div>
              </div>
              <button
                onClick={async () => {
                  document.cookie = "__session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
                  window.location.href = "/login";
                }}
                className="w-11 h-11 rounded-lg border border-white/10 flex items-center justify-center text-white/40 hover:text-rose-400 hover:border-rose-400/30 hover:bg-rose-400/5 transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
