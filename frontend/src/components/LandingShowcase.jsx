import React, { useState } from 'react';
import {
  ShieldAlert, ShieldCheck, Zap, Activity, Cpu, Database, Network,
  ArrowRight, CheckCircle2, Radio
} from 'lucide-react';

const PIPELINE_STAGES = [
  {
    step: '01',
    name: 'Gateway Ingress',
    sub: 'ISO-8583 / UPI Packet',
    latency: '0.00 ms',
    icon: Network,
    iconColor: '#3B82F6',
    desc: 'TLS 1.3 token verification, payload deserialization, and hardware timestamping.',
    tag: 'T-0 Ingress',
  },
  {
    step: '02',
    name: 'In-Memory Feature Store',
    sub: 'Probabilistic Rolling Cache',
    latency: '< 0.20 ms',
    icon: Database,
    iconColor: '#8B5CF6',
    desc: 'Sub-millisecond user velocity counts, beneficiary age lookups, and device distance delta.',
    tag: 'Cache Hit 99.4%',
  },
  {
    step: '03',
    name: 'Compiled GBDT Engine',
    sub: 'Native C Bytecode Inference',
    latency: '0.068 ms',
    icon: Cpu,
    iconColor: '#06B6D4',
    desc: 'LightGBM model compiled to native C instructions. Evaluates 120 decision trees without GIL latency.',
    tag: 'P99 < 0.1ms',
  },
  {
    step: '04',
    name: 'Dynamic Circuit Breaker',
    sub: 'Contextual Friction Engine',
    latency: '0.31 ms total',
    icon: ShieldCheck,
    iconColor: '#10B981',
    desc: 'Three-state dispatch: Clear instantly, challenge with Biometric Step-Up, or Trip Open on mules.',
    tag: 'Zero Blunt Declines',
  },
];

const ATTACK_SCENARIOS = [
  {
    id: 'rat_session_takeover',
    title: 'RAT Remote Control Takeover',
    subtitle: 'Screen-scraper & session hijack interception',
    severity: 'CRITICAL',
    badgeColor: 'rose',
    icon: ShieldAlert,
    vector: 'AnyDesk / TeamViewer overlay injecting unauthorized high-value transfer.',
    forensics: [
      'Anomalous cursor trajectory (Jerk > 4,200 px/s²)',
      'Remote desktop accessibility hook detected',
      'SIM-card carrier switch within 30 minutes',
    ],
    action: 'Dynamic Biometric Step-Up + Hardware Key Challenge',
    buttonText: 'Simulate RAT Takeover',
  },
  {
    id: 'mule_ring_smurfing',
    title: 'Distributed Money Mule Ring',
    subtitle: 'Out-of-band Graph Neural Network clustering',
    severity: 'HIGH SEVERITY',
    badgeColor: 'purple',
    icon: Network,
    vector: '₹85,000 dispersed across 14 newly provisioned accounts within 180 seconds.',
    forensics: [
      'GNN Louvain community density spike (0.94)',
      'Rapid nocturnal account dispersion pattern',
      'Circular hops returning to crypto off-ramps',
    ],
    action: 'Synchronous Switch Trip + Automated CBS SAR Filing',
    buttonText: 'Simulate Mule Smurfing',
  },
  {
    id: 'nocturnal_surge',
    title: 'Nocturnal Automated Drains',
    subtitle: 'Credential-stuffed automated API sweeps',
    severity: 'HIGH RISK',
    badgeColor: 'amber',
    icon: Activity,
    vector: 'Scripted micro-transfers executed at 03:15 AM with zero human dwell time.',
    forensics: [
      'Sub-10ms form completion dwell anomaly',
      'IP autonomous system (ASN) VPN mismatch',
      'Historical velocity z-score deviation (+4.8σ)',
    ],
    action: 'Microsecond Rate Limit + Contextual OTP Challenge',
    buttonText: 'Simulate Nocturnal Drain',
  },
];

const TERMINAL_LOG = `{
  "packet_id": "SW-ISO-20261028-00941",
  "protocol": "ISO-8583_REV4",
  "ingress_timestamp_utc": "2026-10-28T22:31:04.182049Z",
  "switch_sla_window_ms": 20.0,
  "telemetry": {
    "feature_store_lookup_us": 142,
    "c_inference_latency_us": 68,
    "total_decision_latency_ms": 0.284
  },
  "risk_assessment": {
    "ml_fraud_score": 0.942,
    "risk_level": "CRITICAL",
    "top_contributing_factors": [
      { "feature": "device_jump_distance_km", "shap": "+0.384", "val": "1,420 km" },
      { "feature": "velocity_10min_count", "shap": "+0.291", "val": "14 txns" },
      { "feature": "remote_access_heuristic", "shap": "+0.188", "val": "TRUE" }
    ]
  },
  "circuit_breaker": {
    "state": "TRIP_OPEN_STEP_UP",
    "action": "CHALLENGE_BIOMETRIC_ATTESTATION",
    "blunt_decline_prevented": true,
    "protected_volume_inr": 348000.00
  }
}`;

export default function LandingShowcase({ onLaunchSimulation }) {
  const [activeStage, setActiveStage] = useState(0);

  return (
    <div className="w-full flex flex-col gap-10 sm:gap-14 pb-12 transition-all duration-300">
      {/* ── 1. Enterprise SLA & Latency Proof Metrics Strip ── */}
      <section aria-label="Enterprise SLA Telemetry" className="w-full">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
          {[
            {
              metric: '0.068 ms',
              label: 'P99 ML Inference Latency',
              detail: 'Compiled native C bytecode',
              accent: 'from-blue-500 to-cyan-500',
            },
            {
              metric: '20 ms',
              label: 'Switch SLA Budget',
              detail: 'ISO-8583 banking window',
              accent: 'from-blue-500 to-cyan-500',
            },
            {
              metric: '99.84%',
              label: 'Threat Vector Interception',
              detail: 'Zero-day RAT & mule rings',
              accent: 'from-emerald-500 to-teal-500',
            },
            {
              metric: 'SHA-256',
              label: 'Cryptographic Audit Trail',
              detail: 'Immutable tamper-proof logs',
              accent: 'from-amber-500 to-rose-500',
            },
          ].map((stat, i) => (
            <article
              key={i}
              className="liquid-glass-island rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all hover:scale-[1.02]"
            >
              <span className="text-[22px] sm:text-[28px] font-extrabold tracking-tight bg-gradient-to-r font-[family-name:var(--font-display)] text-slate-900 dark:text-white block">
                {stat.metric}
              </span>
              <div className="mt-1">
                <p className="text-[12px] sm:text-[12.5px] font-bold text-slate-800 dark:text-slate-200 leading-snug">
                  {stat.label}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {stat.detail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── 2. The 20ms Switch Packet Pipeline (Interactive Visual Flow) ── */}
      <section aria-label="Switch Packet Pipeline" className="w-full max-w-5xl mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full liquid-glass-btn text-xs font-semibold tracking-wide text-indigo-600 dark:text-cyan-400 mb-2.5">
            <Radio className="w-3.5 h-3.5" />
            <span>SYNCHRONOUS PAYMENT PACKET INSPECTION</span>
          </div>
          <h2 className="text-[22px] sm:text-[30px] font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] tracking-tight">
            How FraudGuard Protects Payments in Under 20 Milliseconds
          </h2>
          <p className="text-[13px] sm:text-[14px] text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mt-1.5">
            Traditional fraud systems require 100ms+ round trips or rely on blunt post-authorization alerts. FraudGuard sits directly inside the banking switch packet path.
          </p>
        </div>

        {/* 4-Stage Horizontal Pipeline Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 relative">
          {PIPELINE_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = activeStage === idx;
            return (
              <article
                key={stage.step}
                onClick={() => setActiveStage(idx)}
                className={`relative rounded-3xl p-5 cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'liquid-glass-island ring-2 ring-indigo-500/60 shadow-xl scale-[1.02]'
                    : 'liquid-glass-island hover:scale-[1.01] opacity-90 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm"
                    style={{ background: stage.iconColor }}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2.2} />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100/90 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                    {stage.latency}
                  </span>
                </div>

                <div className="mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    STAGE {stage.step}
                  </span>
                  <h3 className="text-[14.5px] font-bold text-slate-900 dark:text-white leading-snug">
                    {stage.name}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {stage.sub}
                  </p>
                </div>

                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed mt-2 pt-2 border-t border-slate-200/50 dark:border-white/10">
                  {stage.desc}
                </p>

                <div className="mt-3">
                  <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-indigo-500/10 dark:bg-cyan-500/10 text-indigo-600 dark:text-cyan-400">
                    {stage.tag}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 3. Interactive Attack Vector Sandbox Cards ── */}
      <section aria-label="Interactive Attack Scenarios" className="w-full max-w-5xl mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full liquid-glass-btn text-xs font-semibold tracking-wide text-rose-600 dark:text-rose-400 mb-2.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>INTERACTIVE ATTACK VECTOR SANDBOX</span>
          </div>
          <h2 className="text-[22px] sm:text-[30px] font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] tracking-tight">
            Launch Real-World Attack Scenarios in Simulation Mode
          </h2>
          <p className="text-[13px] sm:text-[14px] text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mt-1.5">
            Test FraudGuard&apos;s defense mechanisms against live vectors. Choose a threat scenario below to launch the operational simulator with targeted attack injection.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {ATTACK_SCENARIOS.map(sc => {
            const Icon = sc.icon;
            const badgeClasses =
              sc.badgeColor === 'rose'
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                : sc.badgeColor === 'purple'
                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';

            return (
              <article
                key={sc.id}
                className="liquid-glass-island rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
              >
                <div>
                  <header className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-indigo-900 dark:from-white/10 dark:to-white/5 border border-slate-200/60 dark:border-white/15 flex items-center justify-center text-indigo-400 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${badgeClasses}`}>
                      {sc.severity}
                    </span>
                  </header>

                  <h3 className="text-[16px] font-bold text-slate-900 dark:text-white leading-snug">
                    {sc.title}
                  </h3>
                  <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                    {sc.subtitle}
                  </p>

                  <div className="my-3.5 p-3 rounded-2xl bg-white/40 dark:bg-black/20 border border-slate-200/50 dark:border-white/5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Attack Vector
                    </p>
                    <p className="text-[12px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {sc.vector}
                    </p>
                  </div>

                  <div className="space-y-1.5 mb-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Interception Forensics
                    </p>
                    {sc.forensics.map((f, fi) => (
                      <div key={fi} className="flex items-center gap-2 text-[11.5px] text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="truncate">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <footer className="pt-3 border-t border-slate-200/60 dark:border-white/10">
                  <button
                    onClick={() => onLaunchSimulation?.(sc.id)}
                    className="relative z-10 w-full flex items-center justify-center gap-2 h-10 px-4 rounded-full text-[12.5px] font-bold text-white shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                    style={{
                      background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 50%, #06B6D4 100%)',
                      boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
                    }}
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>{sc.buttonText}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── 4. Technical Specs & Live Switch Terminal Preview ── */}
      <section aria-label="Switch Telemetry Terminal" className="w-full max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column: Deep-Tech Architecture Highlights */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <article className="liquid-glass-island rounded-3xl p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-indigo-500">
                <Cpu className="w-4 h-4" />
                <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  Zero Blunt Declines (Contextual Friction)
                </h3>
              </div>
              <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Rather than hard-rejecting ambiguous transactions, FraudGuard challenges users with frictionless in-app biometrics, saving up to ₹20 Crore in false-positive cart abandons.
              </p>
            </article>

            <article className="liquid-glass-island rounded-3xl p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-cyan-500">
                <Zap className="w-4 h-4" />
                <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  Compiled C Decision Trees
                </h3>
              </div>
              <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Python models are statically compiled to machine instructions via native C-booster kernels, achieving P99 inference in 0.068 milliseconds without garbage collection pauses.
              </p>
            </article>

            <article className="liquid-glass-island rounded-3xl p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-emerald-500">
                <Network className="w-4 h-4" />
                <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  Dual-Path Synchronous / Async Pipeline
                </h3>
              </div>
              <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Instant payment scoring runs synchronously on the wire; heavyweight Graph Neural Network community clustering runs asynchronously out-of-band to uncover money mule rings.
              </p>
            </article>
          </div>

          {/* Right Column: Obsidian Cyber Terminal */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="rounded-3xl p-4 sm:p-5 bg-[#080C14] border border-slate-700/60 dark:border-white/15 shadow-2xl flex flex-col justify-between h-full font-mono text-[11px] sm:text-[11.5px] text-slate-300 leading-relaxed overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-[10.5px] text-slate-400">switch-packet-inspect.sh · 240,000 TPS</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  ● IN-FLIGHT PACKET
                </span>
              </div>

              <pre className="text-emerald-400 dark:text-cyan-300 overflow-x-auto p-1 leading-normal selection:bg-indigo-500 selection:text-white">
                <code>{TERMINAL_LOG}</code>
              </pre>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                <span>Latency Budget: 20ms | Actual: 0.284ms</span>
                <span className="text-emerald-400 font-bold">P99 SLA SATISFIED</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

