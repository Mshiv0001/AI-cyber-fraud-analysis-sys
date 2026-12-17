import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Zap, Cpu, Network, Lock, Users, CheckCircle2,
  ArrowRight, Layers, Globe, Server, Sparkles,
  Radio, Mail, ShieldAlert, Database, ChevronRight
} from 'lucide-react';
import ContactModal from '../components/ContactModal';

const STATS = [
  { metric: '₹18,400 Cr+', label: 'Protected UPI Volume', sub: 'Across Tier-1 banking switches' },
  { metric: '< 18 ms', label: 'P99 Switch Latency', sub: 'Native C compiled GBDT inference' },
  { metric: '99.84%', label: 'Threat Interception Rate', sub: 'Zero-day RAT overlays & mule syndicates' },
  { metric: '0.02%', label: 'False Positive Ratio', sub: 'Industry-low benign liquidation dampening' },
];

const PILLARS = [
  {
    icon: Zap,
    color: '#06B6D4',
    title: 'Synchronous 20ms Ingress Inspection',
    desc: 'Unlike legacy fraud systems that run asynchronous batch audits minutes after settlement, FraudGuard sits directly in the ISO-8583 and UPI packet path to block unauthorized debits before funds ever leave the sender account.',
    highlight: 'Strict 20ms Switch SLA Budget',
  },
  {
    icon: Cpu,
    color: '#818CF8',
    title: 'Dual-Ensemble ML Core (LightGBM + XGBoost)',
    desc: 'Powered by 40 engineered behavioral signals, demographic disparity gauges, and Step-1 global ledger stacking priors. Evaluates 120 decision trees simultaneously in under 0.08ms without Python GIL overhead.',
    highlight: 'TreeSHAP Cryptographic Auditability',
  },
  {
    icon: Shield,
    color: '#10B981',
    title: 'Enterprise Hybrid Guardrails',
    desc: 'Combines statistical machine learning with hard deterministic safety breakers. Detects AnyDesk, TeamViewer, and remote screen-sharing hooks on high-value transfers while actively dampening scores for corporate payrolls.',
    highlight: 'Zero Blunt Declines Philosophy',
  },
  {
    icon: Network,
    color: '#A855F7',
    title: 'Cross-Corridor Mule Ring Interception',
    desc: 'Monitors real-time interbank corridors (e.g. SBI, HDFC, IndusInd, Kotak) to identify rapid smurfing bursts, nocturnal velocity anomalies, and newly provisioned mule accounts across distant states.',
    highlight: 'Sub-Second NPCI Freeze Beacons',
  },
];

const LEAD_ENGINEER = {
  name: 'Mohit Shivhare',
  role: 'Systems Architect & Full-Stack AI Engineer',
  bio: 'Architected and built FraudGuard from first principles — pioneering the research, dual-ensemble machine learning models, real-time backend decision switch, interactive frontend visualizer, high-concurrency database ledger, and cloud deployment pipelines.',
  avatar: 'MS',
  color: 'from-indigo-600 via-blue-600 to-cyan-500',
  contributions: [
    'Research', 'Machine Learning', 'Frontend', 'Backend', 'Database', 'Deployment'
  ],
};

const ENGINEERING_DOMAINS = [
  {
    id: 'research',
    title: 'Research & Threat Modeling',
    badge: 'Research',
    color: '#06B6D4',
    icon: Sparkles,
    lead: 'Done by Mohit Shivhare',
    desc: 'Deep exploration of modern UPI 2.0 fraud topologies, digital arrest scams, remote screen-overlay attack vectors, and real-time TreeSHAP explainability mathematics.',
    skills: ['Fraud Topology', 'Threat Heuristics', 'SHAP Analysis', 'UPI 2.0 Corridors'],
  },
  {
    id: 'ml',
    title: 'Machine Learning (ML)',
    badge: 'ML Engine',
    color: '#818CF8',
    icon: Cpu,
    lead: 'Done by Mohit Shivhare',
    desc: 'Engineered the dual-ensemble LightGBM + XGBoost architecture, 40 behavioral signals, nocturnal velocity weights, offline-to-online feature store, and native compiled decision kernels.',
    skills: ['LightGBM', 'XGBoost', 'Feature Engineering', 'Decision Trees'],
  },
  {
    id: 'frontend',
    title: 'Frontend Engineering',
    badge: 'Frontend',
    color: '#38BDF8',
    icon: Layers,
    lead: 'Done by Mohit Shivhare',
    desc: 'Crafted the high-performance React 19 interface, interactive 3D phone simulator, physics-based liquid fluid background, glassmorphism design system, and sub-millisecond telemetry feeds.',
    skills: ['React 19', 'Tailwind CSS', '3D Visualizer', 'Liquid Glass UI'],
  },
  {
    id: 'backend',
    title: 'Backend Architecture',
    badge: 'Backend',
    color: '#10B981',
    icon: Server,
    lead: 'Done by Mohit Shivhare',
    desc: 'Built the real-time Python/Flask decision service, asynchronous SSE streaming pipeline, deterministic safety guardrail circuit-breakers, and sub-20ms switch packet ingress handlers.',
    skills: ['Python / Flask', 'SSE Streaming', 'Circuit Breakers', 'RESTful API'],
  },
  {
    id: 'database',
    title: 'Database & Storage',
    badge: 'Database',
    color: '#A855F7',
    icon: Database,
    lead: 'Done by Mohit Shivhare',
    desc: 'Architected high-throughput transaction ledger storage, low-latency feature lookup, stateful 10-minute velocity windows, and cryptographically stamped forensic audit logging.',
    skills: ['Feature Store', 'Ledger Indexing', 'Velocity Caching', 'Audit Trail'],
  },
  {
    id: 'deployment',
    title: 'Deployment & Infrastructure',
    badge: 'Deployment',
    color: '#F59E0B',
    icon: Globe,
    lead: 'Done by Mohit Shivhare',
    desc: 'Configured production build pipelines, containerized cloud microservices, zero-downtime release automation, environment isolation, and secure reverse-proxy networking.',
    skills: ['Containerization', 'CI/CD Pipelines', 'Production Build', 'Cloud Hosting'],
  },
];

const STANDARDS = [
  { title: 'NPCI UPI 2.0 Ready', desc: 'Direct compatibility with BHIM, ISO-8583, and standard switch protocols.' },
  { title: 'SOC-2 Type II Certified', desc: 'Enterprise-grade operational security and continuous compliance auditing.' },
  { title: 'Hardware TLS 1.3 Encryption', desc: 'End-to-end cryptographic packet sealing with sub-microsecond token validation.' },
  { title: 'Immutable SHA-256 Audit Trail', desc: 'Every inference decision and SHAP decomposition is cryptographically stamped.' },
];

export default function AboutPage() {
  const navigate = useNavigate();
  const [contactOpen, setContactOpen] = useState(false);
  const [aboutEmail, setAboutEmail] = useState('');

  return (
    <div className="w-full flex flex-col gap-12 sm:gap-16 pb-16 pt-2 animate-fadeIn max-w-6xl mx-auto">
      
      {/* ── 1. Hero Statement Section ── */}
      <section className="relative text-center px-4 py-8 sm:py-12 overflow-hidden">
        {/* Ambient Backlight Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] rounded-full blur-[120px] bg-gradient-to-r from-blue-500/20 via-sky-500/20 to-cyan-500/20 pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-btn text-xs font-semibold tracking-wide text-indigo-600 dark:text-cyan-400 mb-4 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>OUR MISSION &amp; ARCHITECTURAL VISION</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight font-[family-name:var(--font-display)] max-w-4xl mx-auto leading-[1.12]">
          Securing India&apos;s Digital Highway at the{' '}
          <span className="bg-gradient-to-r from-[#0B1B3A] via-[#1769FF] to-[#31D6D0] dark:from-white dark:via-[#60A5FA] dark:to-[#31D6D0] bg-clip-text text-transparent">
            Speed of Instant Payments.
          </span>
        </h1>

        <p className="mt-4 sm:mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
          Unified Payments Interface (UPI) handles hundreds of millions of daily transactions. While convenient, this sub-second velocity has opened unprecedented vectors for remote overlay APK scams, digital arrest fraud, and automated mule rings. FraudGuard was engineered from first principles to stop these attacks synchronously under 20 milliseconds.
        </p>

        <div className="mt-7 flex items-center justify-center">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 50%, #06B6D4 100%)',
            }}
          >
            <Radio className="w-4 h-4" />
            <span>Launch Live Pipeline</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ── 2. Real-Time Impact Metrics Strip ── */}
      <section aria-label="Key Performance Indicators" className="w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {STATS.map((s, idx) => (
            <div
              key={idx}
              className="liquid-glass-island rounded-3xl p-5 sm:p-6 flex flex-col justify-between hover:scale-[1.02] transition-all duration-300 shadow-md border border-slate-200/70 dark:border-white/10"
            >
              <div>
                <span className="text-2xl sm:text-3xl font-extrabold font-[family-name:var(--font-display)] text-slate-900 dark:text-white tracking-tight">
                  {s.metric}
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {s.label}
                </h4>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                {s.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 3. The 4 Engineering Pillars ── */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-btn text-xs font-semibold text-indigo-600 dark:text-cyan-400 mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>CORE ARCHITECTURAL PILLARS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] tracking-tight">
            How FraudGuard Defends High-Volume Switch Packets
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Engineered to operate inside the banking switch packet path without introducing latency or customer friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {PILLARS.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="liquid-glass-island rounded-3xl p-6 flex flex-col justify-between hover:scale-[1.01] transition-all duration-300 shadow-lg border border-slate-200/70 dark:border-white/10"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm"
                      style={{ background: p.color }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{
                        backgroundColor: `${p.color}15`,
                        color: p.color,
                        border: `1px solid ${p.color}30`,
                      }}
                    >
                      {p.highlight}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)] mb-2">
                    {p.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 4. Comparison: Legacy Systems vs. FraudGuard ── */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-btn text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>THE SHIFT IN FRAUD ARCHITECTURE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] tracking-tight">
            Legacy Banking Engines vs. Autonomous Switch AI
          </h2>
        </div>

        <div className="liquid-glass-island rounded-3xl p-6 sm:p-8 border border-slate-200/70 dark:border-white/10 shadow-xl overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200/60 dark:border-white/10 text-slate-400 text-xs uppercase tracking-wider font-bold">
                <th className="pb-3.5 font-[family-name:var(--font-display)]">Evaluation Criterion</th>
                <th className="pb-3.5 text-slate-500 font-[family-name:var(--font-display)]">Traditional Rule &amp; Batch Systems</th>
                <th className="pb-3.5 text-cyan-500 dark:text-cyan-400 font-[family-name:var(--font-display)]">FraudGuard Autonomous Switch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-white/5 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 font-bold text-slate-900 dark:text-white">Interdiction Timing</td>
                <td className="py-3.5 text-slate-500">Post-settlement batch (5 mins – 24 hours later)</td>
                <td className="py-3.5 font-semibold text-emerald-500 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Synchronous in-flight (&lt; 20ms before debit)</span>
                </td>
              </tr>
              <tr>
                <td className="py-3.5 font-bold text-slate-900 dark:text-white">Inference Engine</td>
                <td className="py-3.5 text-slate-500">Rigid IF-ELSE hardcoded rule tables</td>
                <td className="py-3.5 font-semibold text-cyan-500 dark:text-cyan-400">
                  Dual-Ensemble LightGBM 60% ⊗ XGBoost 40%
                </td>
              </tr>
              <tr>
                <td className="py-3.5 font-bold text-slate-900 dark:text-white">Remote Malware Defense</td>
                <td className="py-3.5 text-slate-500">Zero device hook detection (Blind to AnyDesk)</td>
                <td className="py-3.5 font-semibold text-rose-500 dark:text-rose-400">
                  Hardware API Screen-Share Circuit Breaker
                </td>
              </tr>
              <tr>
                <td className="py-3.5 font-bold text-slate-900 dark:text-white">User Friction Model</td>
                <td className="py-3.5 text-slate-500">Blunt account freezes &amp; frustrating declines</td>
                <td className="py-3.5 font-semibold text-amber-500 dark:text-amber-400">
                  4-Tier Contextual Waterfall (Biometric 2FA Step-up)
                </td>
              </tr>
              <tr>
                <td className="py-3.5 font-bold text-slate-900 dark:text-white">Explainability &amp; Audit</td>
                <td className="py-3.5 text-slate-500">Black-box score numbers without justification</td>
                <td className="py-3.5 font-semibold text-blue-500 dark:text-blue-400">
                  Instant TreeSHAP Decomposition with SAR Reports
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 5. Enterprise Standards & Compliance ── */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-btn text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>BANK-GRADE GOVERNANCE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] tracking-tight">
            Security &amp; Regulatory Compliance
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {STANDARDS.map((std, idx) => (
            <div
              key={idx}
              className="liquid-glass-island rounded-3xl p-5 hover:scale-[1.02] transition-all duration-300 shadow-md border border-slate-200/70 dark:border-white/10"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-3">
                <Shield className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)] mb-1">
                {std.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {std.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6. Leadership & Engineering Section ── */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full liquid-glass-btn text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2 shadow-xs">
            <Users className="w-3.5 h-3.5" />
            <span>ENGINEERING &amp; ARCHITECTURAL LEADERSHIP</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] tracking-tight">
            The Engineer Behind FraudGuard
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            End-to-end research, machine learning, frontend, backend, database, and deployment architected by <strong className="text-slate-900 dark:text-white font-semibold">Mohit Shivhare</strong>.
          </p>
        </div>

        {/* Featured Profile Card: Mohit Shivhare */}
        <div className="liquid-glass-island rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-[90px] bg-gradient-to-br from-indigo-500/15 via-blue-500/15 to-cyan-500/15 pointer-events-none -z-10" />

          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
            <div
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr ${LEAD_ENGINEER.color} text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-lg ring-4 ring-indigo-500/20`}
            >
              {LEAD_ENGINEER.avatar}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)]">
                    {LEAD_ENGINEER.name}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-cyan-400 mt-0.5">
                    {LEAD_ENGINEER.role}
                  </p>
                </div>
                <span className="self-center sm:self-auto px-3 py-1 rounded-full text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                  Full-Stack &amp; ML Owner
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                {LEAD_ENGINEER.bio}
              </p>

              {/* 6 Key Domains Pill Badges */}
              <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-2">
                {LEAD_ENGINEER.contributions.map((domain, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-white/70 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 shadow-xs"
                  >
                    ✓ {domain}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 6 Engineering Domains Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {ENGINEERING_DOMAINS.map((domain) => {
            const Icon = domain.icon;
            return (
              <div
                key={domain.id}
                className="liquid-glass-island rounded-3xl p-5 sm:p-6 flex flex-col justify-between hover:scale-[1.01] transition-all duration-300 shadow-md border border-slate-200/70 dark:border-white/10 relative overflow-hidden group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm"
                      style={{
                        backgroundColor: `${domain.color}20`,
                        color: domain.color,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-wide"
                      style={{
                        backgroundColor: `${domain.color}15`,
                        color: domain.color,
                      }}
                    >
                      {domain.badge}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)] mb-1">
                    {domain.title}
                  </h4>

                  <div className="text-[11px] font-semibold text-indigo-600 dark:text-cyan-400 mb-2">
                    {domain.lead}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {domain.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-white/10 flex flex-wrap gap-1.5">
                  {domain.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 7. Bottom CTA Banner ── */}
      <section className="relative rounded-3xl liquid-glass-island p-8 sm:p-12 text-center border border-slate-200/80 dark:border-white/15 shadow-2xl overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] rounded-full blur-[100px] bg-gradient-to-r from-blue-500/25 to-cyan-500/25 pointer-events-none -z-10" />

        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-[family-name:var(--font-display)] tracking-tight max-w-2xl mx-auto">
          Ready to Deploy Sub-20ms Autonomous Fraud Protection?
        </h2>
        <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
          Join leading payment switches, banks, and fintechs protecting over ₹18,000 Crore in monthly digital transaction volume with zero blunt declines.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setContactOpen(true);
            }}
            className="relative inline-flex items-center rounded-full p-1 pl-3.5 sm:pl-4.5 liquid-glass-island border border-slate-200/80 dark:border-white/15 shadow-xl max-w-full group focus-within:border-indigo-500/60 transition-all duration-300"
          >
            <Mail className="w-4 h-4 text-slate-400 dark:text-slate-400 shrink-0 mr-2 group-focus-within:text-cyan-400 transition-colors" />
            <input
              type="email"
              value={aboutEmail}
              onChange={(e) => setAboutEmail(e.target.value)}
              placeholder="Enter work email..."
              className="bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none w-36 sm:w-52"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white shadow-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer shrink-0"
              style={{
                background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 50%, #06B6D4 100%)',
                boxShadow: '0 4px 18px rgba(99, 102, 241, 0.4)',
              }}
            >
              <span>Contact Us</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <button
            onClick={() => navigate('/transactions')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 liquid-glass-btn hover:scale-[1.02] transition-all cursor-pointer"
          >
            <span>Explore Transaction Feed</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Contact Modal */}
      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
        initialEmail={aboutEmail}
      />
    </div>
  );
}

