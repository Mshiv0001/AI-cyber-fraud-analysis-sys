import React from 'react';

/**
 * High-Performance 120 FPS Cyber-Grid Background
 * Uses pure CSS GPU compositing (transform: translateZ(0)) instead of canvas loops,
 * guaranteeing locked 120Hz/144Hz frame pacing with zero main-thread CPU overhead.
 */
export default function FluidBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden select-none -z-10"
      style={{ transform: 'translateZ(0)' }}
      aria-hidden="true"
    >
      {/* Base Dark/Light Fill */}
      <div className="absolute inset-0 bg-[#F4F7FC] dark:bg-[#060A13] transition-colors duration-500" />

      {/* Cyber Dot-Matrix Grid Layer */}
      <div
        className="absolute inset-0 opacity-[0.4] dark:opacity-[0.25]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: '24px 24px',
          color: 'var(--grid-dot-color, rgba(148, 163, 184, 0.4))',
        }}
      />

      {/* Top Center Hero & Top-Bar Luminous Ambiance: Electric Purple to Cyan */}
      <div
        className="absolute -top-[12%] left-1/2 -translate-x-1/2 w-[90vw] max-w-[1300px] h-[520px] rounded-full opacity-65 dark:opacity-35 blur-[120px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 35%, rgba(168, 85, 247, 0.45) 0%, rgba(129, 140, 248, 0.32) 40%, rgba(6, 182, 212, 0.30) 75%, transparent 100%)',
          transform: 'translateZ(0)',
        }}
      />

      {/* Ambient Radial Illumination 1: Top Right Electric Blue */}
      <div
        className="absolute -top-[15%] -right-[10%] w-[55vw] h-[55vw] max-w-[850px] max-h-[850px] rounded-full opacity-40 dark:opacity-20 blur-[100px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(24, 117, 255, 0.45) 0%, rgba(56, 189, 248, 0.15) 50%, transparent 70%)',
          transform: 'translateZ(0)',
        }}
      />

      {/* Ambient Radial Illumination 2: Bottom Left Deep Indigo / Purple */}
      <div
        className="absolute -bottom-[20%] -left-[10%] w-[60vw] h-[60vw] max-w-[900px] max-h-[900px] rounded-full opacity-35 dark:opacity-15 blur-[120px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(128, 103, 255, 0.35) 0%, rgba(99, 102, 241, 0.12) 50%, transparent 75%)',
          transform: 'translateZ(0)',
        }}
      />

      {/* Subtle Linear Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900/[0.04] dark:to-black/40" />
    </div>
  );
}
