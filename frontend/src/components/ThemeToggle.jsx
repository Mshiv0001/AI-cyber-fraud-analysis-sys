import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Sophisticated Straight (0deg) Flat CNC Unibody Torch Theme Toggle
 * (Braun / Arkfeld / Leica inspired — strict 90/10 monochrome).
 *
 * Features:
 * - Matte anodized-aluminum flat unibody chassis (94x22 inside 102x36)
 * - Prominent, easy-to-find slide-to-turn-on recessed track (29x8)
 *   with etched I / O markers and a raised ribbed thumb (15px forward travel)
 * - Micro pinpoint status indicator + flush sapphire glass aperture
 * - Zero hard-edge feathered conic-gradient + mask-composite horizontal beam
 *   (no clip-path polygon edges, no full-viewport SVG feGaussianBlur)
 */
export default function ThemeToggle({ theme = 'light', onToggle }) {
  const isDark = theme === 'dark';
  const isLit = !isDark;
  const label = isDark ? 'Slide torch ON (Light mode)' : 'Slide torch OFF (Dark mode)';
  const buttonRef = useRef(null);
  const [lensPos, setLensPos] = useState(null);

  const measureLens = useCallback(() => {
    const el = buttonRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    // Flush sapphire emitter sits on the straight left face
    const pos = {
      x: rect.left + 6,
      y: rect.top + rect.height / 2,
    };
    setLensPos(pos);
    return pos;
  }, []);

  useLayoutEffect(() => {
    measureLens();
  }, [measureLens, theme]);

  useEffect(() => {
    const handleResize = () => measureLens();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize);
    };
  }, [measureLens]);

  const handleClick = () => {
    const pos = measureLens() || { x: window.innerWidth - 130, y: 24 };
    onToggle?.(isDark ? 'light' : 'dark', pos);
  };

  // True feathered conic-gradient horizontal beam (zero hard polygon edges, zero SVG blur)
  const coneMask =
    'radial-gradient(ellipse 95% 74% at 100% 50%, #000 0%, rgba(0,0,0,0.58) 32%, rgba(0,0,0,0.14) 66%, transparent 94%), linear-gradient(to left, #000 0%, rgba(0,0,0,0.88) 34%, transparent 96%)';

  const beamOverlay =
    typeof document !== 'undefined' && lensPos
      ? createPortal(
          <div
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none overflow-hidden select-none z-[1]"
          >
            {/* Feathered Horizontal Optical Cone (conic-gradient + mask-composite) */}
            <div
              className="fixed will-change-[transform,opacity]"
              style={{
                top: `${lensPos.y - 260}px`,
                right: `${Math.max(0, window.innerWidth - lensPos.x)}px`,
                width: `${Math.max(520, Math.min(lensPos.x, window.innerWidth * 0.85))}px`,
                height: '520px',
                transformOrigin: 'right center',
                transform: isLit
                  ? 'scale3d(1, 1, 1) translate3d(0, 0, 0)'
                  : 'scale3d(0.02, 0.35, 1) translate3d(0, 0, 0)',
                opacity: isLit ? 0.16 : 0,
                background:
                  'conic-gradient(from 270deg at 100% 50%, transparent 0deg, rgba(255,255,255,0.03) 8deg, rgba(255,255,255,0.16) 17deg, rgba(255,255,255,0.42) 24deg, rgba(255,255,255,0.16) 31deg, rgba(255,255,255,0.03) 40deg, transparent 48deg)',
                WebkitMaskImage: coneMask,
                maskImage: coneMask,
                WebkitMaskComposite: 'source-in',
                maskComposite: 'intersect',
                transitionProperty: 'transform, opacity',
                transitionDuration: '1450ms',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />

            {/* Crisp Sapphire Aperture Micro-Bloom */}
            <div
              className="fixed rounded-full will-change-[transform,opacity]"
              style={{
                left: `${lensPos.x - 18}px`,
                top: `${lensPos.y - 18}px`,
                width: '36px',
                height: '36px',
                transform: isLit ? 'scale(1)' : 'scale(0.15)',
                opacity: isLit ? 0.68 : 0,
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(244,244,245,0.45) 42%, transparent 74%)',
                transitionProperty: 'transform, opacity',
                transitionDuration: '1450ms',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {beamOverlay}
      <button
        ref={buttonRef}
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={label}
        title={label}
        onClick={handleClick}
        className="group relative w-[80px] h-[36px] flex items-center justify-center cursor-pointer shrink-0 bg-transparent border-0 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 rounded-lg"
      >
        <svg
          viewBox="0 0 80 36"
          className="w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            {/* Satin Bead-Blasted Anodized Aluminum Unibody — Light Mode (Space Black) */}
            <linearGradient id="fg-uni-body-light" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3F3F46" />
              <stop offset="12%" stopColor="#27272A" />
              <stop offset="42%" stopColor="#18181B" />
              <stop offset="82%" stopColor="#111113" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>

            {/* Satin Bead-Blasted Anodized Aluminum Unibody — Dark Mode (Titanium) */}
            <linearGradient id="fg-uni-body-dark" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#71717A" />
              <stop offset="14%" stopColor="#52525B" />
              <stop offset="48%" stopColor="#3F3F46" />
              <stop offset="86%" stopColor="#27272A" />
              <stop offset="100%" stopColor="#18181B" />
            </linearGradient>

            {/* High-Contrast Machined Thumb Button */}
            <linearGradient id="fg-uni-thumb-on" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F4F4F5" />
              <stop offset="100%" stopColor="#D4D4D8" />
            </linearGradient>

            <linearGradient id="fg-uni-thumb-off" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E4E4E7" />
              <stop offset="55%" stopColor="#A1A1AA" />
              <stop offset="100%" stopColor="#71717A" />
            </linearGradient>

            {/* Recessed Sapphire Emitter Lens */}
            <linearGradient id="fg-uni-lens-on" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E4E4E7" />
              <stop offset="30%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#D4D4D8" />
            </linearGradient>

            <linearGradient id="fg-uni-lens-off" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#09090B" />
              <stop offset="42%" stopColor="#3F3F46" />
              <stop offset="58%" stopColor="#27272A" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>

          {/* Subtle Ground Contact Shadow */}
          <rect
            x="6"
            y="29.5"
            width="69"
            height="2.6"
            rx="1.3"
            fill="#09090B"
            opacity={isLit ? '0.16' : '0.4'}
          />

          {/* Main Flat CNC Unibody Bar (71.5x22, strictly straight 0deg) */}
          <rect
            x="4.5"
            y="7"
            width="71.5"
            height="22"
            rx="4.5"
            fill={isLit ? 'url(#fg-uni-body-light)' : 'url(#fg-uni-body-dark)'}
            stroke={isLit ? '#09090B' : '#71717A'}
            strokeWidth="0.7"
          />

          {/* Subtle Top Chamfer Specular Edge */}
          <line
            x1="9"
            y1="7.7"
            x2="71.5"
            y2="7.7"
            stroke="#FFFFFF"
            strokeWidth="0.6"
            opacity={isLit ? '0.28' : '0.32'}
            strokeLinecap="round"
          />

          {/* Flush Sapphire Glass Emitter Aperture (Left Face) */}
          <rect
            x="4.5"
            y="9.6"
            width="4.8"
            height="16.8"
            rx="1.4"
            fill="#09090B"
            stroke={isLit ? '#52525B' : '#27272A'}
            strokeWidth="0.5"
          />
          <rect
            x="5.3"
            y="10.6"
            width="2.6"
            height="14.8"
            rx="1"
            fill={isLit ? 'url(#fg-uni-lens-on)' : 'url(#fg-uni-lens-off)'}
            className="transition-[fill] duration-[1450ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          {/* Subtle Sapphire Glass Glint */}
          <line
            x1="6.3"
            y1="12"
            x2="6.3"
            y2="24"
            stroke="#FFFFFF"
            strokeWidth="0.5"
            strokeLinecap="round"
            opacity={isLit ? '0.9' : '0.28'}
          />

          {/* Braun-Style Micro Status Pinpoint Dot */}
          <circle
            cx="15"
            cy="18"
            r="1.5"
            fill={isLit ? '#FFFFFF' : '#27272A'}
            stroke={isLit ? '#D4D4D8' : '#52525B'}
            strokeWidth="0.4"
            opacity={isLit ? '1' : '0.85'}
            className="transition-colors duration-500"
          />

          {/* Etched "|" (ON) Legend — Left Side of Slide Track */}
          <line
            x1="23.5"
            y1="15.8"
            x2="23.5"
            y2="20.2"
            stroke={isLit ? '#FFFFFF' : '#A1A1AA'}
            strokeWidth="1"
            strokeLinecap="round"
            opacity={isLit ? '0.95' : '0.5'}
          />

          {/* Prominent Recessed Slide-to-Turn-On Track (29x8) */}
          <rect
            x="27.5"
            y="14"
            width="29"
            height="8"
            rx="4"
            fill="#09090B"
            stroke={isLit ? '#52525B' : '#18181B'}
            strokeWidth="0.7"
          />
          {/* Inner Track Groove Highlight */}
          <line
            x1="31"
            y1="21.4"
            x2="53"
            y2="21.4"
            stroke="#FFFFFF"
            strokeWidth="0.4"
            opacity="0.18"
            strokeLinecap="round"
          />

          {/* Raised High-Contrast Ribbed Slide Thumb (12x10, 15px forward travel toward lens) */}
          <g
            className="transition-transform duration-[420ms] ease-[cubic-bezier(0.34,1.4,0.64,1)] will-change-transform"
            style={{
              transform: isLit ? 'translateX(0px)' : 'translateX(15px)',
            }}
          >
            <rect
              x="28.5"
              y="13"
              width="12"
              height="10"
              rx="3"
              fill={isLit ? 'url(#fg-uni-thumb-on)' : 'url(#fg-uni-thumb-off)'}
              stroke="#09090B"
              strokeWidth="0.75"
            />
            {/* 3 Crisp Milled Grip Ribs */}
            <line x1="32" y1="14.9" x2="32" y2="21.1" stroke="#3F3F46" strokeWidth="0.7" strokeLinecap="round" opacity="0.72" />
            <line x1="34.5" y1="14.9" x2="34.5" y2="21.1" stroke="#3F3F46" strokeWidth="0.7" strokeLinecap="round" opacity="0.72" />
            <line x1="37" y1="14.9" x2="37" y2="21.1" stroke="#3F3F46" strokeWidth="0.7" strokeLinecap="round" opacity="0.72" />
          </g>

          {/* Etched "○" (OFF) Legend — Right Side of Slide Track */}
          <circle
            cx="61.5"
            cy="18"
            r="2"
            fill="none"
            stroke={isLit ? '#71717A' : '#E4E4E7'}
            strokeWidth="0.9"
            opacity={isLit ? '0.55' : '0.9'}
          />

          {/* 2 Laser-Etched Parallel Grip Striations */}
          {[66.8, 69.4].map((x) => (
            <line
              key={x}
              x1={x}
              y1="10.8"
              x2={x}
              y2="25.2"
              stroke={isLit ? '#71717A' : '#18181B'}
              strokeWidth="0.7"
              strokeLinecap="round"
              opacity={isLit ? '0.32' : '0.55'}
            />
          ))}

          {/* Rear Precision Seam Groove & End Cap */}
          <line
            x1="72.2"
            y1="7.5"
            x2="72.2"
            y2="28.5"
            stroke="#09090B"
            strokeWidth="0.7"
            opacity="0.55"
          />
          <line
            x1="73"
            y1="7.8"
            x2="73"
            y2="28.2"
            stroke="#FFFFFF"
            strokeWidth="0.4"
            opacity="0.18"
          />
        </svg>
      </button>
    </>
  );
}
