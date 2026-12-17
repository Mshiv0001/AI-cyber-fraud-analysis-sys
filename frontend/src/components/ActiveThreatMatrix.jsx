import React from 'react';
import { ShieldAlert } from 'lucide-react';

const THREAT_VECTORS = [
  {
    name: 'Remote Access Trojans (RAT)',
    desc: 'AnyDesk / RustDesk screen sharing & clipboard paste',
    latency: '< 1ms',
    status: 'ACTIVE DEFENSE',
    color: 'emerald',
  },
  {
    name: 'Money Mule Ring Detection',
    desc: 'Star fan-in & cyclic wash loops via 8-dim GNN embeddings',
    latency: '250ms',
    status: 'MONITORING',
    color: 'purple',
  },
  {
    name: 'Nocturnal Liquidation',
    desc: 'Midnight account drainage & extreme liquidation ratios',
    latency: '< 1ms',
    status: 'CIRCUIT BREAKER',
    color: 'amber',
  },
  {
    name: 'CBS Beneficiary Verification',
    desc: '5-second contextual friction countdown on name mismatch',
    latency: 'STEP-UP',
    status: 'FRICTION FLOW',
    color: 'blue',
  },
];

export default function ActiveThreatMatrix() {
  return (
    <div className="glass-card relative overflow-hidden p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-sm mt-auto">
      {/* Background glow */}
      <div className="absolute -left-6 -bottom-6 w-24 h-24 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3.5 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
              Threat Vector Interception
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Multi-Layer Defense Matrix
            </span>
          </div>
        </div>

        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25">
          4 VECTORS
        </span>
      </div>

      {/* Vector Rows */}
      <div className="space-y-2 relative z-10">
        {THREAT_VECTORS.map((vec, i) => (
          <div
            key={i}
            className="p-2 rounded-xl bg-slate-50/70 dark:bg-white/[0.025] border border-slate-200/50 dark:border-white/5 flex items-center justify-between gap-2 transition-all duration-200 hover:bg-slate-100/70 dark:hover:bg-white/[0.05]"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {vec.name}
                </span>
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {vec.desc}
              </p>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10.5px] font-semibold text-slate-700 dark:text-slate-300 block">
                {vec.latency}
              </span>
              <span className="text-[9.5px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-tight">
                {vec.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Pill */}
      <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-[10.5px] text-slate-500 dark:text-slate-400">
        <span>Decision Matrix</span>
        <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">
          4-Tier Cost-Utility Matrix
        </span>
      </div>
    </div>
  );
}

