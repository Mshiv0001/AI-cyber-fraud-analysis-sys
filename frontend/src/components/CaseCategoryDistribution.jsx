import React, { useRef, useEffect, useState, useMemo } from 'react';
import { PieChart } from 'lucide-react';

/* ─── Classification Helper ─── */
function classifyCase(c) {
  const sum = (c.summary || '').toLowerCase();
  const signal = (c.signal || '').toLowerCase();
  const text = `${sum} ${signal} ${(c.action || '')} ${(c.risk_tier || '')}`.toLowerCase();

  // Threat Pattern / Attack Vector
  let pattern = 'Standard / Benign';
  let patternColor = '#10B981';

  if (text.includes('anydesk') || text.includes('malware') || text.includes('screen') || text.includes('rat') || text.includes('remote')) {
    pattern = 'RAT & Screen Malware';
    patternColor = '#EF4444'; // Red
  } else if (text.includes('arrest') || text.includes('drain') || text.includes('nocturnal') || text.includes('senior') || text.includes('takeover')) {
    pattern = 'Digital Arrest & Account Drain';
    patternColor = '#F97316'; // Orange
  } else if (text.includes('mule') || text.includes('smurf') || text.includes('burst') || text.includes('velocity') || text.includes('ring')) {
    pattern = 'Mule Ring & Velocity Burst';
    patternColor = '#8B5CF6'; // Purple
  } else if (text.includes('collect') || text.includes('trap') || text.includes('phish') || text.includes('qr') || text.includes('vpa')) {
    pattern = 'Collect Request & Phishing';
    patternColor = '#EC4899'; // Pink
  } else if (c.prediction === 'FRAUD' || (c.fraud_probability !== undefined && c.fraud_probability >= 0.7)) {
    pattern = 'ML Flagged Fraud Spike';
    patternColor = '#F43F5E'; // Rose
  }

  return { pattern, patternColor };
}

/* ─── Interactive Canvas Donut Chart ─── */
function DonutChart({ segments, total, activeIdx, isDark, size = 140 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.44;
    const innerRadius = size * 0.28;

    let currentAngle = -Math.PI / 2;

    if (total === 0 || segments.length === 0) {
      // Empty placeholder ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.arc(cx, cy, innerRadius, Math.PI * 2, 0, true);
      ctx.closePath();
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
      ctx.fill();
      return;
    }

    segments.forEach((seg, idx) => {
      const sliceAngle = (seg.count / total) * (Math.PI * 2);
      const isSelected = activeIdx === idx;
      const currentR = isSelected ? radius + 4 : radius;

      ctx.beginPath();
      ctx.arc(cx, cy, currentR, currentAngle, currentAngle + sliceAngle);
      ctx.arc(cx, cy, innerRadius, currentAngle + sliceAngle, currentAngle, true);
      ctx.closePath();

      ctx.fillStyle = seg.color;
      ctx.fill();

      // Subtle slice separator stroke
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isDark ? '#0F172A' : '#FFFFFF';
      ctx.stroke();

      currentAngle += sliceAngle;
    });

    // Center circle cutout (adaptive)
    ctx.beginPath();
    ctx.arc(cx, cy, innerRadius - 0.5, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? '#0B132B' : '#FFFFFF';
    ctx.fill();
  }, [segments, total, activeIdx, isDark, size]);

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        className="block cursor-pointer"
        aria-label="Case Category Distribution Donut Chart"
      />
      {/* Center Statistic Overlay - Strictly Centered with Equal Padding */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none text-center">
        <span className="text-[22px] font-extrabold font-[family-name:var(--font-display)] text-slate-900 dark:text-white leading-none">
          {total}
        </span>
        <span className="text-[9.5px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider leading-none mt-1.5">
          Total Cases
        </span>
      </div>
    </div>
  );
}

export default function CaseCategoryDistribution({ cases = [], isDark = false }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Categorize and aggregate all cases
  const categoryData = useMemo(() => {
    const list = cases && cases.length > 0 ? cases : [];
    const total = list.length;

    const patternMap = new Map();

    list.forEach(c => {
      const { pattern, patternColor } = classifyCase(c);
      const p = patternMap.get(pattern) || { label: pattern, color: patternColor, count: 0 };
      p.count += 1;
      patternMap.set(pattern, p);
    });

    const segments = Array.from(patternMap.values())
      .sort((a, b) => b.count - a.count)
      .map(item => ({
        ...item,
        pct: total > 0 ? Math.round((item.count / total) * 100) : 0,
      }));

    return {
      total,
      segments,
    };
  }, [cases]);

  return (
    <div
      id="case-category-distribution-card"
      className="glass-card-strong flex flex-col justify-between"
      style={{ padding: '22px' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(6,182,212,0.15) 100%)',
              border: '1px solid rgba(99,102,241,0.28)',
            }}
          >
            <PieChart className="w-[18px] h-[18px] text-indigo-500 dark:text-cyan-400" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15.5px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] font-[family-name:var(--font-display)] leading-tight truncate">
              Case Category Breakdown
            </h3>
            <p className="text-[11.5px] text-[#58709A] dark:text-[#94A3B8] mt-0.5 truncate">
              Out of total cases, how many fall under different categories
            </p>
          </div>
        </div>

        {/* Total Cases Counter Pill - Symmetrical Vertical Padding */}
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/25 shrink-0 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 leading-none">
            Total Cases:
          </span>
          <span className="text-[13.5px] font-bold font-mono text-indigo-600 dark:text-cyan-300 leading-none">
            {categoryData.total}
          </span>
        </div>
      </div>

      {/* Main Content Area - Vertically Balanced with Equal Top and Bottom Gap */}
      <div className="flex-1 flex flex-col justify-center my-3 sm:my-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          {/* Donut Chart */}
          <DonutChart
            segments={categoryData.segments}
            total={categoryData.total}
            activeIdx={hoveredIdx}
            isDark={isDark}
            size={140}
          />

          {/* Progress Rows */}
          <div className="flex-1 w-full space-y-2">
            {categoryData.segments.map((seg, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={seg.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`p-1.5 px-2.5 rounded-xl transition-all cursor-pointer ${
                    isHovered
                      ? 'bg-slate-100/80 dark:bg-white/10 scale-[1.01]'
                      : 'hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[12px] mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs"
                        style={{ background: seg.color }}
                      />
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {seg.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11.5px] font-bold font-mono text-slate-900 dark:text-white leading-none">
                        {seg.count} <span className="font-normal text-slate-400 dark:text-slate-500 text-[10px]">cases</span>
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-200/50 dark:bg-white/10 text-slate-700 dark:text-slate-300 min-w-[34px] text-center leading-none">
                        {seg.pct}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-1.5 rounded-full bg-slate-200/60 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.max(4, seg.pct)}%`,
                        background: seg.color,
                        boxShadow: isHovered ? `0 0 8px ${seg.color}` : 'none',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Meta */}
      <div className="pt-2.5 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>Dynamic real-time categorization</span>
        <span className="font-medium">
          Top Category: <strong className="text-slate-800 dark:text-slate-200 font-bold">{categoryData.segments[0]?.label || 'None'}</strong> ({categoryData.segments[0]?.pct || 0}%)
        </span>
      </div>
    </div>
  );
}
