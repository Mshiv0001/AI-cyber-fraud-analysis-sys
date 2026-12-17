import React, { useState, useEffect } from 'react';
import { Cpu, Zap, Network, ShieldCheck, Activity } from 'lucide-react';

export default function SwitchTelemetryHUD() {
  const [pulse, setPulse] = useState(true);

  // Subtle 120 FPS heartbeat indicator
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(p => !p);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-card relative overflow-hidden p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm transition-all duration-300 hover:border-blue-500/30">
      {/* Ambient background micro-glow */}
      <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3.5 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
              Switch Telemetry HUD
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Tier-1 Industrial Engine
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25">
          <span className={`w-1.5 h-1.5 rounded-full bg-emerald-500 transition-opacity duration-700 ${pulse ? 'opacity-100 scale-125' : 'opacity-40 scale-100'}`} />
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
            OPTIMAL
          </span>
        </div>
      </div>

      {/* 2x2 Telemetry Grid */}
      <div className="grid grid-cols-2 gap-2.5 relative z-10">
        {/* Metric 1: Latency */}
        <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/5 transition-all duration-200 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-1">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[11px] font-medium">P99 Inference</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-[16px] font-bold text-slate-900 dark:text-white tracking-tight">
              0.068
            </span>
            <span className="text-[10.5px] text-slate-500 dark:text-slate-400 font-semibold">
              ms
            </span>
          </div>
          <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 font-medium block mt-0.5">
            Native C-Booster
          </span>
        </div>

        {/* Metric 2: Feature Store */}
        <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/5 transition-all duration-200 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-1">
            <Cpu className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-[11px] font-medium">Feature Store</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-[16px] font-bold text-slate-900 dark:text-white tracking-tight">
              &lt; 0.20
            </span>
            <span className="text-[10.5px] text-slate-500 dark:text-slate-400 font-semibold">
              ms
            </span>
          </div>
          <span className="text-[9.5px] text-blue-600 dark:text-blue-400 font-medium block mt-0.5">
            HLL + Ring Buffers
          </span>
        </div>

        {/* Metric 3: GNN Mule Hunter */}
        <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/5 transition-all duration-200 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-1">
            <Network className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-[11px] font-medium">GNN Mule Hunter</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-[16px] font-bold text-slate-900 dark:text-white tracking-tight">
              250
            </span>
            <span className="text-[10.5px] text-slate-500 dark:text-slate-400 font-semibold">
              ms
            </span>
          </div>
          <span className="text-[9.5px] text-blue-600 dark:text-blue-400 font-medium block mt-0.5">
            8-Dim Graph Vector
          </span>
        </div>

        {/* Metric 4: Forensics */}
        <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/5 transition-all duration-200 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-500" />
            <span className="text-[11px] font-medium">Audit Trail</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-[16px] font-bold text-slate-900 dark:text-white tracking-tight">
              SHA-256
            </span>
          </div>
          <span className="text-[9.5px] text-teal-600 dark:text-teal-400 font-medium block mt-0.5">
            Zero Data Leakage
          </span>
        </div>
      </div>

      {/* Footer System Status Bar */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>SLA WINDOW: 20ms CAP</span>
        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">ZERO DROP RATE</span>
      </div>
    </div>
  );
}

