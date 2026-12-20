import React from 'react';

/**
 * 90/10 Monochrome Canvas Background.
 * Pure neutral light/dark fill with a subtle single radial top falloff
 * and zero heavy purple/indigo blur blobs.
 */
export default function FluidBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden select-none -z-10"
      style={{ transform: 'translateZ(0)' }}
      aria-hidden="true"
    >
      {/* Base 90% Neutral Canvas (subtle cool off-white so the white torch beam pops cleanly) */}
      <div className="absolute inset-0 bg-[#ECEFF3] dark:bg-[#09090B] transition-colors duration-500" />

      {/* Subtle Neutral Top Radial Light Falloff */}
      <div
        className="absolute -top-[18%] left-1/2 -translate-x-1/2 w-[90vw] max-w-[1200px] h-[480px] rounded-full opacity-70 dark:opacity-40 blur-[120px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(23, 105, 255, 0.06) 0%, rgba(161, 161, 170, 0.08) 50%, transparent 100%)',
          transform: 'translateZ(0)',
        }}
      />

      {/* Subtle Linear Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-zinc-900/[0.025] dark:to-black/35" />
    </div>
  );
}
