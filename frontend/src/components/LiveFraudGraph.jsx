import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { Activity } from 'lucide-react';

const PRIMARY_SERIES = [
  {
    key: 'reported',
    label: 'Simulation Generated Cases',
    color: '#6366F1',
    glow: 'rgba(99, 102, 241, 0.25)',
    dashLen: 0,
  },
  {
    key: 'ml_fraud',
    label: 'ML Detected Cases',
    color: '#10B981',
    glow: 'rgba(16, 185, 129, 0.25)',
    dashLen: 0,
  },
];

const EXTENDED_SERIES = [
  ...PRIMARY_SERIES,
  {
    key: 'actual_fraud',
    label: 'Ground Truth Fraud',
    color: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.20)',
    dashLen: [4, 4],
  },
  {
    key: 'happening',
    label: 'Total Simulated Events',
    color: '#0EA5E9',
    glow: 'rgba(14, 165, 233, 0.15)',
    dashLen: [2, 2],
  },
];

function drawChart(canvas, data, isDark, activeSeries, hoverX) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  if (w === 0 || h === 0) return null;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const PAD = { top: 16, right: 20, bottom: 36, left: 34 };
  const cw = w - PAD.left - PAD.right;
  const ch = h - PAD.top - PAD.bottom;

  // Background grid
  const textColor = isDark ? 'rgba(148,163,184,0.7)' : 'rgba(82,105,143,0.65)';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(11,27,58,0.06)';

  // Fallback demo data if empty
  let chartData = data;
  if (!chartData || chartData.length < 2) {
    if (chartData && chartData.length === 1) {
      const single = chartData[0];
      const [hPart, mPart] = (single.minute || '12:00').split(':').map(Number);
      const prevM = mPart === 0 ? 59 : (mPart || 1) - 1;
      const prevH = mPart === 0 ? (hPart === 0 ? 23 : (hPart || 1) - 1) : (hPart || 12);
      const prevStr = `${String(prevH).padStart(2, '0')}:${String(prevM).padStart(2, '0')}`;
      chartData = [
        {
          minute: prevStr,
          reported: Math.max(0, (single.reported || 2) - 1),
          ml_fraud: Math.max(0, (single.ml_fraud || 2) - 1),
          actual_fraud: Math.max(0, (single.actual_fraud || 1) - 1),
          happening: Math.max(0, (single.happening || 5) - 3),
        },
        single,
      ];
    } else {
      const now = new Date();
      chartData = Array.from({ length: 8 }, (_, idx) => {
        const d = new Date(now.getTime() - (7 - idx) * 60000);
        const minStr = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        const simCases = Math.max(1, Math.floor(idx * 0.7) + (idx % 2));
        const mlCases = Math.max(1, Math.floor(simCases * 0.9));
        return {
          minute: minStr,
          reported: simCases,
          ml_fraud: mlCases,
          actual_fraud: Math.max(1, Math.floor(simCases * 0.85)),
          happening: 14 + Math.floor(Math.sin(idx * 0.8) * 5 + idx * 1.5),
        };
      });
    }
  }

  const allVals = chartData.flatMap(d => activeSeries.map(s => d[s.key] || 0));
  const maxVal = Math.max(...allVals, 4);
  const ySteps = 4;

  // Grid lines
  for (let i = 0; i <= ySteps; i++) {
    const y = PAD.top + ch - (i / ySteps) * ch;
    ctx.beginPath();
    ctx.moveTo(PAD.left, y);
    ctx.lineTo(PAD.left + cw, y);
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Y label
    const label = Math.round((i / ySteps) * maxVal);
    ctx.fillStyle = textColor;
    ctx.font = `${9.5 * Math.min(dpr, 1)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(label, PAD.left - 6, y + 3.5);
  }

  const xStep = cw / (chartData.length - 1);

  // X axis labels (minute slots)
  const labelEvery = Math.max(1, Math.floor(chartData.length / 6));
  ctx.fillStyle = textColor;
  ctx.font = `9.5px Inter, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  chartData.forEach((d, i) => {
    if (i % labelEvery === 0 || i === chartData.length - 1) {
      const x = PAD.left + i * xStep;
      ctx.fillText(d.minute, x, h - PAD.bottom + 16);
    }
  });

  // Calculate points for each series
  const seriesPoints = activeSeries.map(series => {
    const pts = chartData.map((d, i) => ({
      x: PAD.left + i * xStep,
      y: PAD.top + ch - ((d[series.key] || 0) / maxVal) * ch,
      val: d[series.key] || 0,
      minute: d.minute,
    }));
    return { series, pts };
  });

  // Draw area gradients and lines
  seriesPoints.forEach(({ series, pts }) => {
    // Gradient fill
    const grad = ctx.createLinearGradient(0, PAD.top, 0, PAD.top + ch);
    grad.addColorStop(0, series.color + '33');
    grad.addColorStop(1, series.color + '00');

    ctx.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) {
        ctx.moveTo(p.x, p.y);
      } else {
        const prev = pts[i - 1];
        const cpx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
      }
    });
    ctx.lineTo(pts[pts.length - 1].x, PAD.top + ch);
    ctx.lineTo(pts[0].x, PAD.top + ch);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line stroke
    ctx.beginPath();
    if (Array.isArray(series.dashLen) && series.dashLen.length) {
      ctx.setLineDash(series.dashLen);
    } else {
      ctx.setLineDash([]);
    }
    pts.forEach((p, i) => {
      if (i === 0) {
        ctx.moveTo(p.x, p.y);
      } else {
        const prev = pts[i - 1];
        const cpx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
      }
    });
    ctx.strokeStyle = series.color;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing dot at last point
    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = series.color;
    ctx.fill();
    ctx.strokeStyle = isDark ? '#0B132B' : '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Hover crosshair & point highlights
  let hoveredDataPoint = null;
  if (hoverX !== null && hoverX >= PAD.left && hoverX <= PAD.left + cw) {
    const rawIdx = (hoverX - PAD.left) / xStep;
    const closestIdx = Math.max(0, Math.min(chartData.length - 1, Math.round(rawIdx)));
    const crossX = PAD.left + closestIdx * xStep;

    ctx.beginPath();
    ctx.moveTo(crossX, PAD.top);
    ctx.lineTo(crossX, PAD.top + ch);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Highlight circles on hover
    seriesPoints.forEach(({ series, pts }) => {
      const p = pts[closestIdx];
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = series.color;
      ctx.fill();
      ctx.strokeStyle = isDark ? '#0F172A' : '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    hoveredDataPoint = {
      index: closestIdx,
      x: crossX,
      containerWidth: w,
      minute: chartData[closestIdx].minute,
      values: activeSeries.map(s => ({
        label: s.label,
        color: s.color,
        val: chartData[closestIdx][s.key] || 0,
      })),
    };
  }

  return { chartData, seriesPoints, hoveredDataPoint };
}

export default function LiveFraudGraph({ data = [], isDark = false }) {
  const canvasRef = useRef(null);
  const [showAllMetrics, setShowAllMetrics] = useState(false);
  const [mousePos, setMousePos] = useState(null);
  const [hoverInfo, setHoverInfo] = useState(null);

  const activeSeries = showAllMetrics ? EXTENDED_SERIES : PRIMARY_SERIES;

  // Real-time totals & metrics computation
  const stats = useMemo(() => {
    const list = data && data.length > 0 ? data : [];
    const simCases = list.reduce((sum, d) => sum + (d.reported || 0), 0);
    const mlCases = list.reduce((sum, d) => sum + (d.ml_fraud || 0), 0);
    const alignment = simCases > 0 ? Math.min(100, Math.round((mlCases / simCases) * 100)) : 100;
    return { simCases, mlCases, alignment };
  }, [data]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const res = drawChart(canvas, data, isDark, activeSeries, mousePos ? mousePos.x : null);
    if (res && res.hoveredDataPoint) {
      setHoverInfo(res.hoveredDataPoint);
    } else {
      setHoverInfo(null);
    }
  }, [data, isDark, activeSeries, mousePos]);

  useEffect(() => {
    redraw();
    const ro = new ResizeObserver(redraw);
    if (canvasRef.current?.parentElement) ro.observe(canvasRef.current.parentElement);
    return () => ro.disconnect();
  }, [redraw]);

  const handleMouseMove = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos(null);
    setHoverInfo(null);
  };

  return (
    <div
      id="tour-fraud-graph"
      className="glass-card-strong flex flex-col justify-between"
      style={{ padding: '20px 22px' }}
    >
      <div>
        {/* Header with live status and toggles */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(16,185,129,0.15) 100%)',
                border: '1px solid rgba(99,102,241,0.3)',
              }}
            >
              <Activity className="w-[18px] h-[18px] text-indigo-500 dark:text-indigo-400" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[15.5px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] font-[family-name:var(--font-display)] leading-tight">
                  Simulation vs. ML Detections
                </h3>
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Sync
                </span>
              </div>
              <p className="text-[11.5px] text-[#58709A] dark:text-[#94A3B8] mt-0.5">
                Real-time tracking of simulation generated cases and ML detected cases
              </p>
            </div>
          </div>

          {/* Metric toggle pill */}
          <button
            onClick={() => setShowAllMetrics(p => !p)}
            className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-all cursor-pointer shrink-0 ${
              showAllMetrics
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-600 dark:text-indigo-300'
                : 'bg-slate-100 dark:bg-white/5 border-slate-200/60 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {showAllMetrics ? 'Focused View' : '+ Ground Truth'}
          </button>
        </div>

        {/* Live Metrics Quick Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {/* Sim Cases */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/25">
            <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Sim Cases:
            </span>
            <span className="text-[11.5px] font-bold font-mono text-[#6366F1] dark:text-indigo-300">
              {stats.simCases}
            </span>
          </div>

          {/* ML Detected Cases */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              ML Detected:
            </span>
            <span className="text-[11.5px] font-bold font-mono text-[#10B981] dark:text-emerald-300">
              {stats.mlCases}
            </span>
          </div>

          {/* Alignment */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[11px]">
            <span>Model Capture:</span>
            <span className="font-bold text-slate-900 dark:text-white font-mono">
              {stats.alignment}%
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-2.5">
          {activeSeries.map(s => (
            <div key={s.key} className="flex items-center gap-1.5">
              <div
                className="w-5 h-1.5 rounded-full"
                style={{
                  background: s.color,
                  opacity: Array.isArray(s.dashLen) && s.dashLen.length ? 0.7 : 1,
                }}
              />
              <span className="text-[11px] text-[#52698F] dark:text-[#94A3B8] font-semibold">
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Canvas Area with Hover Overlay */}
        <div className="relative w-full" style={{ height: 165 }}>
          <canvas
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
            aria-label="Simulation Generated Cases vs ML Detected Cases Chart"
          />

          {/* Interactive Hover Tooltip */}
          {hoverInfo && (
            <div
              className="absolute top-2 pointer-events-none p-2 rounded-xl liquid-glass-island shadow-xl border border-white/20 dark:border-white/10 text-[11px] z-20 backdrop-blur-md"
              style={{
                left: Math.min(
                  (hoverInfo.containerWidth || 300) - 150,
                  Math.max(10, hoverInfo.x - 70)
                ),
              }}
            >
              <p className="font-mono font-bold text-slate-800 dark:text-white mb-1 border-b border-white/10 pb-0.5">
                {hoverInfo.minute}
              </p>
              {hoverInfo.values.map(v => (
                <div key={v.label} className="flex items-center justify-between gap-3 text-[10.5px]">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: v.color }} />
                    {v.label}:
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {v.val}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer X-Axis & Metadata */}
      <div className="pt-2 mt-2 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>Timeline Interval (Minutes)</span>
        <span className="font-medium text-slate-700 dark:text-slate-300">
          Total Generated: <strong className="font-bold text-indigo-600 dark:text-indigo-400">{stats.simCases}</strong> | ML Captured: <strong className="font-bold text-emerald-600 dark:text-emerald-400">{stats.mlCases}</strong>
        </span>
      </div>
    </div>
  );
}
