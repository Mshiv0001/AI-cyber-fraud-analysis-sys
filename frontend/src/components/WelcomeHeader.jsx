import React, { useState, useEffect } from 'react';
import { Activity, Clock } from 'lucide-react';

export default function WelcomeHeader() {
  const [timeStr, setTimeStr] = useState('');
  const [utcStr, setUtcStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setUtcStr(now.toISOString().slice(11, 19) + ' UTC');
      setDateStr(now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="welcome-header relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-2">
      {/* Left: SOC Command Identity */}
      <div>
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            SWITCH ONLINE
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            HYBRID GUARDRAILS ACTIVE
          </span>
        </div>

        <h2 className="text-[26px] xs:text-[28px] sm:text-[32px] font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] leading-tight tracking-tight">
          Payment Fraud Defense Switch
        </h2>
        <p className="text-[12.5px] sm:text-[13.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-normal">
          Sub-millisecond dual-head inference, in-memory feature caching, and asynchronous GNN mule detection.
        </p>
      </div>

      {/* Right: Chrono & SLA HUD */}
      <div className="shrink-0 flex sm:flex-col items-start sm:items-end justify-between gap-1.5 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200/60 dark:border-white/10">
        <div className="flex items-center gap-2">
          <div className="text-left sm:text-right">
            <div className="flex items-center gap-1.5 justify-start sm:justify-end">
              <Clock className="w-3.5 h-3.5 text-blue-500" />
              <span className="text-[14px] font-bold font-mono text-slate-900 dark:text-white tracking-tight">
                {timeStr || '00:00:00'}
              </span>
              <span className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 font-semibold">
                ({utcStr || 'UTC'})
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium block">
              {dateStr}
            </span>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <Activity className="w-3 h-3 text-emerald-500" />
          <span>SLA: 20ms P99 Cap</span>
        </div>
      </div>
    </div>
  );
}
