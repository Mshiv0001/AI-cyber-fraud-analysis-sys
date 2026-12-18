import React from 'react';

/**
 * Animated Day/Night Cityscape Theme Toggle.
 * Dark mode shows a 3D crescent moon over a starry midnight skyline with lit windows;
 * Light mode transitions smoothly to a glowing sun over a sunlit daytime skyline.
 */
export default function ThemeToggle({ theme = 'light', onToggle }) {
  const isDark = theme === 'dark';
  const label = `Switch to ${isDark ? 'Light' : 'Dark'} Mode`;

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + (isDark ? 16 : rect.width - 16);
    const y = rect.top + rect.height / 2;
    onToggle?.(isDark ? 'light' : 'dark', { x, y });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      onClick={handleClick}
      className="group relative w-[74px] h-[36px] rounded-full p-[2px] cursor-pointer shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] active:scale-[0.96] will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 shadow-[0_4px_12px_rgba(6,18,46,0.32)]"
      style={{
        background: isDark
          ? 'radial-gradient(circle at 10% 50%, #ffffff 0%, #bae6fd 20%, #1e3a8a 42%, #081536 72%, #06122e 100%)'
          : 'radial-gradient(circle at 90% 50%, #fffbeb 0%, #fde047 20%, #38bdf8 46%, #0284c7 76%, #0369a1 100%)',
      }}
    >
      {/* Inner Sky Track */}
      <span
        className="relative block w-full h-full rounded-full overflow-hidden"
        style={{
          boxShadow: isDark
            ? 'inset 5px 0 8px -3px rgba(226, 232, 240, 0.55)'
            : 'inset -5px 0 8px -3px rgba(254, 240, 138, 0.75)',
        }}
      >
        {/* Night Sky Layer */}
        <span
          className={`absolute inset-0 transition-opacity duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity] ${
            isDark ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: 'linear-gradient(135deg, #091336 0%, #0d2160 52%, #0284c7 100%)',
          }}
        />

        {/* Day Sky Layer */}
        <span
          className={`absolute inset-0 transition-opacity duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity] ${
            isDark ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            background: 'linear-gradient(135deg, #0ea5e9 0%, #38bdf8 55%, #bae6fd 100%)',
          }}
        />

        {/* Twinkling Stars (Dark Mode) */}
        <svg
          viewBox="0 0 70 32"
          className={`absolute inset-0 w-full h-full pointer-events-none transition-[transform,opacity] duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
            isDark ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-75'
          }`}
          aria-hidden="true"
        >
          <polygon
            points="44,8 44.8,9.8 46.7,10 45.2,11.3 45.6,13.2 44,12.2 42.4,13.2 42.8,11.3 41.3,10 43.2,9.8"
            fill="#ffffff"
            className="animate-[theme-twinkle_2.6s_ease-in-out_infinite]"
          />
          <polygon
            points="51,5 51.6,6.4 53.1,6.6 52,7.6 52.3,9.1 51,8.3 49.7,9.1 50,7.6 48.9,6.6 50.4,6.4"
            fill="#ffffff"
            className="animate-[theme-twinkle_3.1s_ease-in-out_0.5s_infinite]"
          />
          <polygon
            points="57,9.5 57.6,10.8 59,11 58,12 58.2,13.4 57,12.7 55.8,13.4 56,12 55,11 56.4,10.8"
            fill="#ffffff"
            className="animate-[theme-twinkle_2.9s_ease-in-out_1.1s_infinite]"
          />
          <polygon
            points="62,6.2 62.5,7.3 63.7,7.5 62.8,8.3 63,9.5 62,8.9 61,9.5 61.2,8.3 60.3,7.5 61.5,7.3"
            fill="#ffffff"
            className="animate-[theme-twinkle_3.4s_ease-in-out_0.8s_infinite]"
          />
          <polygon
            points="48,13 48.5,14 49.6,14.2 48.8,15 49,16.1 48,15.5 47,16.1 47.2,15 46.4,14.2 47.5,14"
            fill="#e2e8f0"
            className="animate-[theme-twinkle_2.4s_ease-in-out_1.4s_infinite]"
          />
        </svg>

        {/* Soft Drifting Clouds */}
        <svg
          viewBox="0 0 70 32"
          className={`absolute inset-0 w-full h-full pointer-events-none transition-[transform,opacity] duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] animate-[theme-cloud-drift_9s_ease-in-out_infinite] ${
            isDark ? 'opacity-45 translate-x-0' : 'opacity-85 -translate-x-4'
          }`}
          aria-hidden="true"
        >
          <circle cx="38" cy="6" r="5" fill={isDark ? '#1e295e' : '#ffffff'} />
          <circle cx="43" cy="7.5" r="4" fill={isDark ? '#172252' : '#f8fafc'} />
          <circle cx="34" cy="8.5" r="3.5" fill={isDark ? '#172252' : '#f1f5f9'} />
        </svg>

        {/* Miniature Bridge & City Skyline */}
        <svg
          viewBox="0 0 70 32"
          className={`absolute inset-0 w-full h-full pointer-events-none transition-transform duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
            isDark ? 'translate-x-0' : '-translate-x-8'
          }`}
          aria-hidden="true"
        >
          {/* Distant Suspension Bridge Silhouette */}
          <path
            d="M33,24 L33,15 M40,24 L40,15 M30,17 Q36.5,21 43,17 M31,21 L42,21"
            stroke={isDark ? '#162966' : '#0284c7'}
            strokeWidth="1.1"
            fill="none"
            opacity="0.85"
          />

          {/* Left Mid-Rise Tower */}
          <rect x="44" y="14" width="6.5" height="18" rx="0.6" fill={isDark ? '#132559' : '#1e3a8a'} />
          {/* Right Tall Tower */}
          <rect x="52" y="11" width="7" height="21" rx="0.6" fill={isDark ? '#0f1f4d' : '#1d4ed8'} />
          {/* Front Foreground Tower */}
          <rect x="48" y="17" width="6.5" height="15" rx="0.6" fill={isDark ? '#1a2f6e' : '#2563eb'} />

          {/* Small Houses */}
          <polygon points="40,27 43,24.5 46,27" fill={isDark ? '#1e3a8a' : '#3b82f6'} />
          <rect x="40.6" y="27" width="4.8" height="5" fill={isDark ? '#0f172a' : '#1e40af'} />
          <polygon points="57,26.5 60,24 63,26.5" fill={isDark ? '#1e3a8a' : '#3b82f6'} />
          <rect x="57.6" y="26.5" width="4.8" height="5.5" fill={isDark ? '#0f172a' : '#1e40af'} />

          {/* Glowing City Windows (Warm Amber in Dark Mode, Sky Glint in Light Mode) */}
          <g fill={isDark ? '#fbbf24' : '#bae6fd'} opacity={isDark ? '0.95' : '0.85'}>
            <rect x="45.2" y="16" width="1.2" height="1.2" />
            <rect x="47.4" y="16" width="1.2" height="1.2" />
            <rect x="45.2" y="18.5" width="1.2" height="1.2" />
            <rect x="47.4" y="21" width="1.2" height="1.2" />

            <rect x="53.4" y="13" width="1.2" height="1.2" />
            <rect x="55.8" y="13" width="1.2" height="1.2" />
            <rect x="53.4" y="15.5" width="1.2" height="1.2" />
            <rect x="55.8" y="15.5" width="1.2" height="1.2" />
            <rect x="55.8" y="18" width="1.2" height="1.2" />

            <rect x="49.4" y="19" width="1.2" height="1.2" />
            <rect x="51.6" y="19" width="1.2" height="1.2" />
            <rect x="49.4" y="21.5" width="1.2" height="1.2" />
            <rect x="51.6" y="21.5" width="1.2" height="1.2" />
            <rect x="49.4" y="24" width="1.2" height="1.2" />
            <rect x="51.6" y="24" width="1.2" height="1.2" />

            <rect x="42.2" y="28.5" width="1.4" height="1.6" />
            <rect x="59.2" y="28.2" width="1.4" height="1.6" />
          </g>
        </svg>

        {/* Sliding Sun / Pure Crescent Moon Knob */}
        <span
          className="absolute top-[2px] left-[2px] w-[28px] h-[28px] flex items-center justify-center transition-transform duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
          style={{
            transform: isDark ? 'translate3d(0, 0, 0)' : 'translate3d(38px, 0, 0)',
          }}
        >
          {/* Pure Crescent Moon (Dark Mode — no outer circle) */}
          <svg
            viewBox="0 0 28 28"
            className={`absolute inset-0 w-full h-full transition-[transform,opacity] duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
              isDark
                ? 'opacity-100 scale-100 rotate-0'
                : 'opacity-0 scale-50 -rotate-45 pointer-events-none'
            }`}
            style={{ filter: 'drop-shadow(0 0 6px rgba(226, 232, 240, 0.45))' }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="fg-moon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#e5e9f2" />
                <stop offset="100%" stopColor="#9ca3c7" />
              </linearGradient>
            </defs>
            <path
              d="M15.8 3.2A10.8 10.8 0 1 0 24.8 18.6A8.8 8.8 0 0 1 15.8 3.2Z"
              fill="url(#fg-moon-grad)"
            />
          </svg>

          {/* Sun Disc (Light Mode) */}
          <span
            className={`block w-[26px] h-[26px] rounded-full transition-[transform,opacity] duration-[680ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] ${
              isDark
                ? 'opacity-0 scale-50 rotate-45 pointer-events-none'
                : 'opacity-100 scale-100 rotate-0'
            }`}
            style={{
              background: 'radial-gradient(circle at 38% 35%, #fffbeb 0%, #fde047 52%, #f59e0b 100%)',
              boxShadow: '0 0 10px rgba(251, 191, 36, 0.6)',
            }}
          />
        </span>
      </span>
    </button>
  );
}
