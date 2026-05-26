import React from 'react';

export default function SwastikLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute inset-0 border border-cyan-500/50 rotate-45 rounded-sm" />
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className="w-1/2 h-1/2 text-cyan-400">
        <path d="M6 12H18M12 6V18" />
        <path d="M12 6H18 M18 12V18 M12 18H6 M6 12V6" />
      </svg>
    </div>
  );
}
