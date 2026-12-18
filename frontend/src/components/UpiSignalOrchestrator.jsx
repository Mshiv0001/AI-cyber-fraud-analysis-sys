import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Zap, Cpu,
  Clock, Users, Smartphone, Network, Terminal,
  Fingerprint, Eye, Landmark, CheckCircle2,
  XCircle, Lock, Shield, Wifi,
  Send, ArrowDown
} from 'lucide-react';

// ── 4 Attack & Normal UPI Scenarios ──────────────────────────────────────────
export const ORCHESTRATION_SCENARIOS = [
  {
    id: 'anydesk_scam',
    name: 'Screen-Sharing Fraud Attempt',
    category: 'Screen-Share Scam',
    badgeColor: 'rose',
    accentColor: '#EF4444',
    tagline: 'Scammer uses a remote screen-sharing app to trick senior citizen into emptying savings',
    transaction: {
      amount: '₹89,500',
      type: 'Immediate UPI Transfer',
      senderName: 'Sunita Sharma',
      senderAge: '64y (Senior Citizen)',
      senderBank: 'SBI',
      senderState: 'Maharashtra',
      recvName: 'Mule Ring Alpha',
      recvVpa: 'mule.alpha92@axisbank',
      recvAge: '20y (New Account)',
      recvBank: 'IndusInd Bank',
      recvState: 'West Bengal',
      time: '02:45 AM',
    },
    signals: {
      corridor: {
        label: 'Bank Route & Transfer Path',
        value: 'SBI ➔ IndusInd Bank',
        sub: 'High-risk transfer route across distant states',
        risk: 'Risky Route',
        statusColor: '#EF4444',
        metric: 'Risky Path',
      },
      demographics: {
        label: 'Account Profiles & Age Match',
        value: 'Senior Citizen (64) ➔ New Account (20)',
        sub: 'Unusual 44-year age gap across distant states',
        risk: 'Suspicious Gap',
        statusColor: '#F59E0B',
        metric: '44-Yr Gap',
      },
      cyber: {
        label: 'Phone & Security Check',
        value: 'Screen-Sharing App Detected!',
        sub: 'Remote access tool (AnyDesk) is watching the screen',
        risk: 'Spyware Alert',
        statusColor: '#EF4444',
        metric: 'Spyware Active',
      },
      ledger: {
        label: 'Spending History & Timing',
        value: 'Sudden Midnight Spurt',
        sub: '3 rapid transfers in 10 minutes at 2:45 AM',
        risk: 'Unusual Timing',
        statusColor: '#EF4444',
        metric: '3 txns / 10m',
      },
    },
    engine: {
      lgbScore: 0.884,
      xgbScore: 0.852,
      rawFused: 0.871,
      guardrailTriggered: 'MALWARE_CIRCUIT_BREAKER',
      guardrailTitle: 'Instant Safety Lock Triggered',
      guardrailText: 'Screen-sharing app detected during large transfer. Payment blocked to protect victim savings.',
      finalScore: 0.942,
      latency: '13.2 ms',
      riskTier: '94% HIGH FRAUD THREAT',
      decision: 'DECLINE_FREEZE',
      decisionLabel: 'BLOCK PAYMENT & FREEZE SCAMMER',
      decisionDesc: 'Payment stopped in 13 milliseconds. Scammer UPI ID frozen and user money kept safe.',
      phoneActionHeader: 'PAYMENT BLOCKED FOR SAFETY',
      phoneActionSub: 'Hidden screen-sharing app detected on phone',
      phoneButtonText: 'Scammer Blocked • Money Safe',
      phoneActionBg: 'bg-rose-500/20 border-rose-500/50 text-rose-300',
    },
    shapDrivers: [
      { feature: 'remote_screen_share_active', val: 'Active (AnyDesk)', impact: '+41% Risk', positive: true },
      { feature: 'age_difference', val: '44-Yr Gap', impact: '+28% Risk', positive: true },
      { feature: 'corridor_risk_multiplier', val: 'High-Risk Route', impact: '+19% Risk', positive: true },
      { feature: 'nocturnal_sin_cos', val: '02:45 AM (Midnight)', impact: '+12% Risk', positive: true },
      { feature: 'sender_tenure_months', val: '6-Yr Good History', impact: '-6% Risk', positive: false },
    ],
  },
  {
    id: 'salary_liquidation',
    name: 'Regular Monthly Salary Transfer',
    category: 'Normal Salary',
    badgeColor: 'emerald',
    accentColor: '#10B981',
    tagline: 'Standard daytime payroll disbursement with trusted phone and zero remote access',
    transaction: {
      amount: '₹65,000',
      type: 'Monthly Salary Transfer',
      senderName: 'TechCorp Payroll Systems',
      senderAge: 'Verified Employer',
      senderBank: 'HDFC Bank',
      senderState: 'Karnataka',
      recvName: 'Priya Patel',
      recvVpa: 'priya.patel@icici',
      recvAge: '31y (Salaried Professional)',
      recvBank: 'ICICI Bank',
      recvState: 'Karnataka',
      time: '11:30 AM',
    },
    signals: {
      corridor: {
        label: 'Bank Route & Transfer Path',
        value: 'HDFC Bank ➔ ICICI Bank',
        sub: 'Verified corporate payroll clearing route',
        risk: 'Verified Safe',
        statusColor: '#10B981',
        metric: 'Trusted Route',
      },
      demographics: {
        label: 'Account Profiles & Age Match',
        value: 'Verified Company ➔ Employee (Age 31)',
        sub: 'Standard monthly employee payroll pattern',
        risk: 'Verified Safe',
        statusColor: '#10B981',
        metric: 'Matched',
      },
      cyber: {
        label: 'Phone & Security Check',
        value: 'Clean & Secure Phone',
        sub: 'No remote tools, biometric fingerprint confirmed',
        risk: 'Safe Device',
        statusColor: '#10B981',
        metric: 'Clean Device',
      },
      ledger: {
        label: 'Spending History & Timing',
        value: 'Regular Monthly Schedule',
        sub: 'Consistent 1st-of-month recurrence history',
        risk: 'Normal History',
        statusColor: '#10B981',
        metric: 'Expected',
      },
    },
    engine: {
      lgbScore: 0.028,
      xgbScore: 0.034,
      rawFused: 0.030,
      guardrailTriggered: 'BENIGN_LIQUIDATION_DAMPENER',
      guardrailTitle: 'Trusted Pattern Match',
      guardrailText: 'Normal daytime business hours, clean device, and regular payroll history. Approved with zero delay.',
      finalScore: 0.018,
      latency: '7.8 ms',
      riskTier: '2% SAFE (VERIFIED PATTERN)',
      decision: 'AUTO_APPROVE',
      decisionLabel: 'INSTANT APPROVAL (0 DELAY)',
      decisionDesc: 'Approved in 8 milliseconds. Zero delay for legitimate salary payments.',
      phoneActionHeader: 'PAYMENT APPROVED',
      phoneActionSub: 'Verified regular monthly payroll pattern',
      phoneButtonText: 'Instant Bank Clearance',
      phoneActionBg: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300',
    },
    shapDrivers: [
      { feature: 'remote_screen_share_active', val: 'None (Clean Phone)', impact: '-38% Safe', positive: false },
      { feature: 'business_hour_schedule', val: '11:30 AM (Work Hours)', impact: '-24% Safe', positive: false },
      { feature: 'corridor_trust_tier', val: 'Corporate Partner Bank', impact: '-18% Safe', positive: false },
      { feature: 'recurring_beneficiary_flag', val: 'Regular Recipient', impact: '-14% Safe', positive: false },
      { feature: 'amount_bracket', val: '₹65,000 (Expected)', impact: '+4% Tier', positive: true },
    ],
  },
  {
    id: 'nocturnal_velocity',
    name: 'Rapid Late-Night Transfers',
    category: 'Rapid Transfers',
    badgeColor: 'amber',
    accentColor: '#F59E0B',
    tagline: 'Multiple quick transfers sent late at night to a newly created account through a VPN',
    transaction: {
      amount: '₹19,800',
      type: 'Quick P2P Transfer',
      senderName: 'Amit Verma',
      senderAge: '28y',
      senderBank: 'Axis Bank',
      senderState: 'Delhi',
      recvName: 'QuickPay Gaming',
      recvVpa: 'pay.rapid99@kotak',
      recvAge: '22y (New Account)',
      recvBank: 'Kotak Bank',
      recvState: 'Tamil Nadu',
      time: '03:15 AM',
    },
    signals: {
      corridor: {
        label: 'Bank Route & Transfer Path',
        value: 'Axis Bank ➔ Kotak Bank',
        sub: 'Rapid transfers to a recently opened account',
        risk: 'Unusual Route',
        statusColor: '#F59E0B',
        metric: 'New Account',
      },
      demographics: {
        label: 'Account Profiles & Age Match',
        value: 'Age 28 (Delhi) ➔ Age 22 (Tamil Nadu)',
        sub: 'Payment sent to a distant unfamiliar recipient',
        risk: 'New Recipient',
        statusColor: '#F59E0B',
        metric: '6-Yr Gap',
      },
      cyber: {
        label: 'Phone & Security Check',
        value: 'VPN Active (Hidden Location)',
        sub: 'No screen-sharing found, but network location is disguised',
        risk: 'Masked IP',
        statusColor: '#F59E0B',
        metric: 'VPN Active',
      },
      ledger: {
        label: 'Spending History & Timing',
        value: '4th Transfer in 8 Minutes',
        sub: 'Unusual burst of payments sent at 3:15 AM',
        risk: 'Rapid Burst',
        statusColor: '#F59E0B',
        metric: '4 txns / 8m',
      },
    },
    engine: {
      lgbScore: 0.324,
      xgbScore: 0.358,
      rawFused: 0.338,
      guardrailTriggered: 'NONE',
      guardrailTitle: 'Extra Security Check',
      guardrailText: 'No malware found, but late-night speed triggers a quick fingerprint check before sending money.',
      finalScore: 0.338,
      latency: '15.6 ms',
      riskTier: '34% SUSPICIOUS (NEEDS CONFIRMATION)',
      decision: 'STEP_UP_2FA',
      decisionLabel: 'EXTRA SECURITY CHECK (FINGERPRINT/PIN)',
      decisionDesc: 'User is asked for quick biometric or PIN confirmation to make sure it is really them.',
      phoneActionHeader: 'EXTRA CHECK REQUIRED',
      phoneActionSub: 'Unusual late-night rapid transfers detected',
      phoneButtonText: 'Confirm with Fingerprint',
      phoneActionBg: 'bg-amber-500/20 border-amber-500/50 text-amber-300',
    },
    shapDrivers: [
      { feature: 'velocity_10min_count', val: '4 Quick Transfers', impact: '+32% Risk', positive: true },
      { feature: 'hour_nocturnal_weight', val: '03:15 AM (Late Night)', impact: '+21% Risk', positive: true },
      { feature: 'ip_risk_vpn', val: 'VPN Masking Location', impact: '+15% Risk', positive: true },
      { feature: 'remote_screen_share_active', val: 'No Malware Found', impact: '-25% Safe', positive: false },
      { feature: 'sender_balance_ratio', val: '42% of Balance', impact: '+8% Risk', positive: true },
    ],
  },
  {
    id: 'dormant_drain',
    name: 'Large Transfer from Inactive Account',
    category: 'Inactive Account',
    badgeColor: 'purple',
    accentColor: '#A855F7',
    tagline: 'Sudden large transfer from an account unused for 9 months sent from an unverified phone',
    transaction: {
      amount: '₹1,75,000',
      type: 'High-Value Transfer',
      senderName: 'Vikramaditya Rao',
      senderAge: '52y',
      senderBank: 'Punjab National Bank',
      senderState: 'Rajasthan',
      recvName: 'FastRemit Offshore',
      recvVpa: 'fastremit.in@yesbank',
      recvAge: '24y',
      recvBank: 'Yes Bank',
      recvState: 'Kerala',
      time: '11:42 PM',
    },
    signals: {
      corridor: {
        label: 'Bank Route & Transfer Path',
        value: 'PNB ➔ Yes Bank',
        sub: 'Large sum sent to a new, unfamiliar bank account',
        risk: 'High Amount',
        statusColor: '#A855F7',
        metric: 'High Sum',
      },
      demographics: {
        label: 'Account Profiles & Age Match',
        value: 'Age 52 (Rajasthan) ➔ Age 24 (Kerala)',
        sub: '28-year age gap across distant states',
        risk: 'Unusual Match',
        statusColor: '#A855F7',
        metric: '28-Yr Gap',
      },
      cyber: {
        label: 'Phone & Security Check',
        value: 'Unrecognized New Phone',
        sub: 'First time this account logged in from this phone',
        risk: 'New Device',
        statusColor: '#A855F7',
        metric: 'New Phone',
      },
      ledger: {
        label: 'Spending History & Timing',
        value: 'Sudden Spend (Unused 9 Months)',
        sub: '5x higher spending than usual after 9 months of zero use',
        risk: 'Inactive Account',
        statusColor: '#A855F7',
        metric: '9 Mos Inactive',
      },
    },
    engine: {
      lgbScore: 0.582,
      xgbScore: 0.614,
      rawFused: 0.595,
      guardrailTriggered: 'NONE',
      guardrailTitle: 'Security Specialist Review',
      guardrailText: 'High amount from inactive account on a new phone. Held briefly for specialist review.',
      finalScore: 0.595,
      latency: '18.4 ms',
      riskTier: '60% UNUSUAL (UNDER REVIEW)',
      decision: 'MANUAL_HOLD',
      decisionLabel: 'HELD FOR 2-MINUTE SECURITY REVIEW',
      decisionDesc: 'Briefly held for up to 2 minutes while fraud specialists verify account authenticity.',
      phoneActionHeader: 'HELD FOR QUICK REVIEW',
      phoneActionSub: 'Large payment from newly active account',
      phoneButtonText: 'Security Team Checking (120s)',
      phoneActionBg: 'bg-blue-500/20 border-blue-500/50 text-blue-200',
    },
    shapDrivers: [
      { feature: 'amount_historical_ratio', val: '5.4x Normal Spend', impact: '+36% Risk', positive: true },
      { feature: 'dormancy_days_delta', val: '9 Months Inactive', impact: '+27% Risk', positive: true },
      { feature: 'device_hardware_fingerprint', val: 'Unrecognized Phone', impact: '+22% Risk', positive: true },
      { feature: 'age_difference', val: '28-Yr Gap', impact: '+16% Risk', positive: true },
      { feature: 'remote_screen_share_active', val: 'No Malware Found', impact: '-20% Safe', positive: false },
    ],
  },
];

export default function UpiSignalOrchestrator() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showShapModal, setShowShapModal] = useState(false);

  const scenario = ORCHESTRATION_SCENARIOS[activeIdx];

  // Auto-cycle scenarios smoothly every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((curr) => (curr + 1) % ORCHESTRATION_SCENARIOS.length);
    }, 7000);

    return () => clearInterval(timer);
  }, []);

  const getVerdictBubbleConfig = () => {
    switch (scenario.engine.decision) {
      case 'AUTO_APPROVE':
        return {
          border: 'border-emerald-500/50',
          bg: 'bg-emerald-500/10 dark:bg-emerald-950/20',
          text: 'text-emerald-500 dark:text-emerald-400',
          badgeBg: 'bg-emerald-500 text-slate-950',
          glow: 'shadow-[0_0_30px_rgba(16,185,129,0.22)]',
          Icon: CheckCircle2,
          tag: 'AUTO-APPROVED'
        };
      case 'STEP_UP_2FA':
        return {
          border: 'border-amber-500/50',
          bg: 'bg-amber-500/10 dark:bg-amber-950/20',
          text: 'text-amber-500 dark:text-amber-400',
          badgeBg: 'bg-amber-500 text-slate-950',
          glow: 'shadow-[0_0_30px_rgba(245,158,11,0.22)]',
          Icon: Fingerprint,
          tag: 'STEP-UP 2FA'
        };
      case 'MANUAL_HOLD':
        return {
          border: 'border-blue-500/50',
          bg: 'bg-blue-500/10 dark:bg-blue-950/20',
          text: 'text-blue-500 dark:text-blue-300',
          badgeBg: 'bg-blue-500 text-white',
          glow: 'shadow-[0_0_30px_rgba(168,85,247,0.22)]',
          Icon: Clock,
          tag: 'SPECIALIST REVIEW'
        };
      case 'DECLINE_FREEZE':
      default:
        return {
          border: 'border-rose-500/60',
          bg: 'bg-rose-500/15 dark:bg-rose-950/25',
          text: 'text-rose-500 dark:text-rose-400',
          badgeBg: 'bg-rose-500 text-white animate-pulse',
          glow: 'shadow-[0_0_35px_rgba(239,68,68,0.3)]',
          Icon: XCircle,
          tag: 'BLOCK & FREEZE'
        };
    }
  };

  const verdict = getVerdictBubbleConfig();
  const VerdictIcon = verdict.Icon;

  return (
    <div className="w-full relative transition-all duration-300 mt-6 sm:mt-10 mb-8">
      {/* Hero Background Blended Wrapper (No Outer Box) */}
      <div className="relative bg-transparent border-0 shadow-none px-1 sm:px-2 py-2">
        {/* Subtle Ambient Radial Backlight blended with website fluid background */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[850px] h-[450px] sm:h-[550px] rounded-full blur-[140px] pointer-events-none opacity-30 dark:opacity-25 transition-colors duration-1000 -z-10"
          style={{ background: scenario.accentColor }}
        />

        {/* ── 3-Column Interactive Orchestration Stage ── */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center mt-2">
          
          {/* ════ LEFT COLUMN: Sender & Receiver Money Transfer Bubbles (4 Cols) ════ */}
          <div className="lg:col-span-4 flex flex-col gap-3 justify-center">
            
            <div className="flex items-center justify-between px-1 mb-0.5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-[family-name:var(--font-display)]">
                <Send className="w-3.5 h-3.5 text-cyan-400" />
                <span>Payment Transfer Ingress</span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-500 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live Flow
              </span>
            </div>

            {/* ── BUBBLE 1: SENDER (PAYER) ── */}
            <div className="p-4 rounded-3xl liquid-glass-island border border-slate-200/80 dark:border-white/10 shadow-lg relative overflow-hidden group hover:border-cyan-500/40 transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

              <div className="flex items-start justify-between gap-3 relative z-10">
                <div className="flex items-center gap-3">
                  {/* Sender Avatar */}
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-extrabold text-sm flex items-center justify-center shadow-md ring-2 ring-cyan-400/30">
                    {scenario.transaction.senderName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-500 dark:text-cyan-400 border border-cyan-500/25">
                        Sender
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        {scenario.transaction.senderState}
                      </span>
                    </div>
                    <div className="text-[15px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)] mt-0.5">
                      {scenario.transaction.senderName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5 mt-0.5">
                      <Landmark className="w-3 h-3 text-cyan-400" />
                      <span>{scenario.transaction.senderBank}</span>
                      <span>•</span>
                      <span>{scenario.transaction.senderAge}</span>
                    </div>
                  </div>
                </div>

                {/* Amount debited pill */}
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
                    Debiting
                  </div>
                  <div className="text-sm font-black text-rose-500 dark:text-rose-400 font-[family-name:var(--font-display)]">
                    -{scenario.transaction.amount}
                  </div>
                </div>
              </div>
            </div>

            {/* ── TRANSFER BRIDGE / MONEY IN FLIGHT FLOW ── */}
            <div className="relative py-0.5 flex items-center justify-center">
              <div className="w-full flex items-center justify-center gap-2">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-cyan-500/40 to-cyan-500/80" />
                <div className="px-3.5 py-1 rounded-full liquid-glass-btn border border-cyan-500/40 text-[11px] font-bold text-slate-800 dark:text-cyan-300 flex items-center gap-1.5 shadow-sm">
                  <Zap className="w-3 h-3 text-cyan-400 animate-pulse" />
                  <span>Transferring {scenario.transaction.amount}</span>
                  <ArrowDown className="w-3 h-3 text-indigo-400 animate-bounce" />
                </div>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-cyan-500/80 via-indigo-500/40 to-transparent" />
              </div>
            </div>

            {/* ── BUBBLE 2: RECEIVER (BENEFICIARY) ── */}
            <div className="p-4 rounded-3xl liquid-glass-island border border-slate-200/80 dark:border-white/10 shadow-lg relative overflow-hidden group hover:border-indigo-500/40 transition-all duration-300">
              <div
                className="absolute bottom-0 right-0 w-32 h-32 rounded-full blur-2xl pointer-events-none opacity-20"
                style={{ backgroundColor: scenario.accentColor }}
              />

              <div className="flex items-start justify-between gap-3 relative z-10">
                <div className="flex items-center gap-3">
                  {/* Receiver Avatar */}
                  <div
                    className="w-11 h-11 rounded-2xl text-white font-extrabold text-sm flex items-center justify-center shadow-md ring-2 ring-white/20"
                    style={{
                      backgroundImage: `linear-gradient(135deg, #6366F1, ${scenario.accentColor})`
                    }}
                  >
                    {scenario.transaction.recvName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: `${scenario.accentColor}18`,
                          color: scenario.accentColor,
                          borderColor: `${scenario.accentColor}35`
                        }}
                      >
                        Receiver
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        {scenario.transaction.recvState}
                      </span>
                    </div>
                    <div className="text-[15px] font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)] mt-0.5 truncate max-w-[170px]">
                      {scenario.transaction.recvName}
                    </div>
                    <div className="text-xs text-indigo-500 dark:text-indigo-400 font-medium mt-0.5 truncate max-w-[170px]">
                      {scenario.transaction.recvVpa}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5 mt-0.5">
                      <Landmark className="w-3 h-3 text-slate-400" />
                      <span>{scenario.transaction.recvBank}</span>
                      <span>•</span>
                      <span>{scenario.transaction.recvAge}</span>
                    </div>
                  </div>
                </div>

                {/* Amount credited pill */}
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                    Crediting
                  </div>
                  <div className="text-sm font-black text-emerald-500 dark:text-emerald-400 font-[family-name:var(--font-display)]">
                    +{scenario.transaction.amount}
                  </div>
                </div>
              </div>
            </div>

          </div>


          {/* ════ CENTER COLUMN: REALISTIC SMARTPHONE APP DECISION PROCESS (4 Cols) ════ */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center relative px-2 py-2">
            
            {/* SVG Connecting Flow Lines (Desktop Background Lines) */}
            <div className="absolute inset-0 pointer-events-none hidden lg:block overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 400 480" fill="none">
                {/* Incoming curves from Left (Sender & Receiver Bubbles) into Phone */}
                <path
                  d="M 0 110 C 90 110, 110 240, 190 240"
                  stroke={scenario.accentColor}
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                  className="opacity-70 animate-[laserDashOffset_1.2s_linear_infinite]"
                />
                <path
                  d="M 0 350 C 90 350, 110 240, 190 240"
                  stroke={scenario.accentColor}
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                  className="opacity-70 animate-[laserDashOffset_1.4s_linear_infinite]"
                />

                {/* Outgoing curves to Right from the Phone to Inspection Signals & ML Verdict */}
                <path
                  d="M 210 240 C 290 240, 310 90, 400 90"
                  stroke={scenario.accentColor}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  className="opacity-60 animate-[laserDashOffset_1.2s_linear_infinite]"
                />
                <path
                  d="M 210 240 C 290 240, 310 200, 400 200"
                  stroke={scenario.accentColor}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  className="opacity-60 animate-[laserDashOffset_1.4s_linear_infinite]"
                />
                <path
                  d="M 210 240 C 290 240, 310 350, 400 350"
                  stroke={scenario.accentColor}
                  strokeWidth="3"
                  strokeDasharray="6 2"
                  className="opacity-90 animate-[laserDashOffset_0.8s_linear_infinite]"
                />
              </svg>
            </div>

            {/* ── PHOTOREALISTIC FLAGSHIP SMARTPHONE CHASSIS (Natural Aspect Ratio) ── */}
            <div className="relative z-10 w-full max-w-[320px] transition-all duration-500 group select-none">
              
              {/* Ambient Shadow and Underglow Beneath the Phone */}
              <div
                className="absolute -inset-4 rounded-[60px] blur-[30px] opacity-40 -z-10 pointer-events-none transition-colors duration-700"
                style={{ background: `radial-gradient(ellipse at 50% 50%, ${scenario.accentColor}50, transparent 70%)` }}
              />

              {/* Outer Titanium Body with Metallic Sheen and Precision Chamfer */}
              <div className="relative rounded-[54px] p-[3.5px] bg-gradient-to-b from-[#64748b] via-[#334155] to-[#0f172a] shadow-[0_25px_65px_-12px_rgba(0,0,0,0.85),0_12px_35px_-8px_rgba(0,0,0,0.6),inset_0_1.5px_1px_rgba(255,255,255,0.6),inset_0_-1px_1px_rgba(0,0,0,0.8)] ring-1 ring-white/20">

                {/* ── PHYSICAL HARDWARE DETAILS (Buttons & Antenna Bands) ── */}
                {/* Left Antenna Top & Bottom */}
                <div className="absolute -left-[3px] top-14 w-[3px] h-[3px] bg-[#1e293b] rounded-sm pointer-events-none" />
                <div className="absolute -left-[3px] bottom-16 w-[3px] h-[3px] bg-[#1e293b] rounded-sm pointer-events-none" />
                {/* Right Antenna Top & Bottom */}
                <div className="absolute -right-[3px] top-14 w-[3px] h-[3px] bg-[#1e293b] rounded-sm pointer-events-none" />
                <div className="absolute -right-[3px] bottom-16 w-[3px] h-[3px] bg-[#1e293b] rounded-sm pointer-events-none" />

                {/* Left: Action Button */}
                <div className="absolute -left-[5.5px] top-24 w-[3.5px] h-6 rounded-l-[3px] bg-gradient-to-r from-[#94a3b8] to-[#475569] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),-1px_0_2px_rgba(0,0,0,0.6)]" />
                {/* Left: Volume Up */}
                <div className="absolute -left-[5.5px] top-34 w-[3.5px] h-11 rounded-l-[3px] bg-gradient-to-r from-[#94a3b8] to-[#475569] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),-1px_0_2px_rgba(0,0,0,0.6)]" />
                {/* Left: Volume Down */}
                <div className="absolute -left-[5.5px] top-48 w-[3.5px] h-11 rounded-l-[3px] bg-gradient-to-r from-[#94a3b8] to-[#475569] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),-1px_0_2px_rgba(0,0,0,0.6)]" />

                {/* Right: Side Power Key */}
                <div className="absolute -right-[5.5px] top-28 w-[3.5px] h-16 rounded-r-[3px] bg-gradient-to-l from-[#94a3b8] to-[#475569] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),1px_0_2px_rgba(0,0,0,0.6)]" />
                {/* Right: Camera Control Touch Surface */}
                <div className="absolute -right-[4.5px] bottom-24 w-[2.5px] h-12 rounded-r-[2px] bg-gradient-to-l from-[#64748b] to-[#334155] opacity-70" />

                {/* Inner Matte Bezel Frame with Earpiece Speaker */}
                <div className="relative rounded-[50px] bg-black p-[7px] overflow-hidden ring-1 ring-slate-800/80">

                  {/* Top Earpiece Speaker Mesh */}
                  <div className="absolute top-[3px] left-1/2 -translate-x-1/2 w-11 h-[2.5px] bg-[#1e293b] rounded-full z-40 opacity-80 border-t border-black" />

                  {/* Ceramic Glass Gloss Specular Diagonal Sheen across Front Screen */}
                  <div
                    className="absolute inset-0 rounded-[44px] pointer-events-none z-30 opacity-40 mix-blend-screen"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 32%, transparent 60%)',
                    }}
                  />

                  {/* ── OLED DISPLAY SURFACE ── */}
                  <div className="relative rounded-[43px] bg-[#070b14] overflow-hidden flex flex-col border border-white/[0.06]">
                    
                    {/* ── REALISTIC STATUS BAR WITH EMBEDDED DYNAMIC ISLAND (Same Row!) ── */}
                    <div className="relative z-20 pt-2.5 pb-1 px-4 flex items-center justify-between">
                      
                      {/* Left: Time of Payment Happening + Location Arrow */}
                      <div className="flex items-center gap-1 min-w-0 max-w-[80px]">
                        <span className="text-[11px] font-bold text-white tracking-tight font-sans whitespace-nowrap">
                          {scenario.transaction.time}
                        </span>
                        <svg className="w-2.5 h-2.5 text-white/80 fill-current shrink-0" viewBox="0 0 24 24">
                          <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" />
                        </svg>
                      </div>

                      {/* Center: Real Dynamic Island Pill */}
                      <div className="h-6 px-2.5 bg-black rounded-full flex items-center justify-between gap-2 border border-white/10 shadow-[0_0_12px_rgba(0,0,0,0.9)] transition-all duration-300">
                        {/* Front TrueDepth Optical Lens with Blue Antireflection Coating */}
                        <div className="w-2.5 h-2.5 rounded-full bg-[#070c18] ring-1 ring-blue-900/60 flex items-center justify-center">
                          <div className="w-1 h-1 rounded-full bg-[#1e3a8a] flex items-center justify-center">
                            <div className="w-0.5 h-0.5 rounded-full bg-cyan-300" />
                          </div>
                        </div>

                        {/* Dynamic Island Live Activity Status */}
                        <div className="flex items-center gap-1.5 pl-1">
                          <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: scenario.accentColor }} />
                          <span className="text-[9px] font-bold text-slate-300 font-mono tracking-tighter">
                            {scenario.engine.latency}
                          </span>
                        </div>
                      </div>

                      {/* Right: Cellular Signal + 5G + WiFi + Battery */}
                      <div className="flex items-center justify-end gap-1.5 w-16 text-white">
                        {/* 4-bar cellular indicator */}
                        <div className="flex items-end gap-[1px] h-2.5">
                          <div className="w-[2px] h-1 bg-white rounded-2xs" />
                          <div className="w-[2px] h-1.5 bg-white rounded-2xs" />
                          <div className="w-[2px] h-2 bg-white rounded-2xs" />
                          <div className="w-[2px] h-2.5 bg-white rounded-2xs" />
                        </div>

                        {/* WiFi */}
                        <Wifi className="w-2.5 h-2.5 text-white stroke-[2.5]" />

                        {/* Battery Glyph with Level */}
                        <div className="w-5 h-2.5 rounded-[3px] border border-white/70 p-[1px] flex items-center relative">
                          <div className="h-full w-[82%] bg-emerald-400 rounded-2xs" />
                          <div className="absolute -right-[3px] w-[1.5px] h-[3px] bg-white/70 rounded-r-2xs" />
                        </div>
                      </div>
                    </div>

                    {/* ── AUTHENTIC UPI BANKING APP VIEWPORT (FraudGuard Pay) ── */}
                    <div className="relative z-10 px-3.5 pb-2 pt-1 flex flex-col items-center">
                      
                      {/* Subtle Ambient Background Mesh in phone */}
                      <div
                        className="absolute top-0 right-0 w-44 h-44 rounded-full blur-[45px] pointer-events-none opacity-25 transition-colors duration-700 -z-10"
                        style={{ background: scenario.accentColor }}
                      />

                      {/* App Brand Header with UPI / NPCI Trust Badges */}
                      <div className="w-full flex items-center justify-between pb-1.5 mb-2 border-b border-white/[0.08]">
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-500 text-white flex items-center justify-center shadow-sm">
                            <Shield className="w-3 h-3 fill-current" />
                          </div>
                          <span className="text-[11px] font-bold text-white tracking-tight font-[family-name:var(--font-display)]">
                            FraudGuard Pay
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Bank-Grade Safe</span>
                        </div>
                      </div>

                      {/* Active Payment Transaction Card */}
                      <div className="w-full p-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.09] shadow-inner mb-2 text-center relative overflow-hidden">
                        {/* Beneficiary Avatar + Info */}
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#1769FF] to-[#31D6D0] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                            {scenario.transaction.recvName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                          <div className="text-left leading-tight min-w-0 max-w-[170px]">
                            <div className="text-[11.5px] font-bold text-white truncate">
                              {scenario.transaction.recvName}
                            </div>
                            <div className="text-[9.5px] text-slate-400 truncate">
                              {scenario.transaction.recvVpa}
                            </div>
                          </div>
                        </div>

                        {/* Amount */}
                        <div className="text-[21px] font-extrabold text-white font-[family-name:var(--font-display)] tracking-tight my-0.5">
                          {scenario.transaction.amount}
                        </div>

                        {/* Debit Source & Payment Time */}
                        <div className="text-[9.5px] text-slate-400 flex items-center justify-center gap-1.5 flex-wrap">
                          <div className="flex items-center gap-1">
                            <Landmark className="w-2.5 h-2.5 text-cyan-400" />
                            <span>Debiting {scenario.transaction.senderBank} •••• 4912</span>
                          </div>
                          <span className="text-slate-600">•</span>
                          <div className="flex items-center gap-1 text-slate-300 font-medium">
                            <Clock className="w-2.5 h-2.5 text-amber-400" />
                            <span>{scenario.transaction.time}</span>
                          </div>
                        </div>
                      </div>

                      {/* ── REAL-TIME AI DECISIONING RADAR (Cyber Telemetry Dial) ── */}
                      <div className="relative my-1 w-[118px] h-[118px] rounded-full flex flex-col items-center justify-center p-1.5">
                        {/* Outer Concentric Animated Radar Rings */}
                        <div
                          className="absolute inset-0 rounded-full border border-dashed animate-spin transition-colors duration-500"
                          style={{
                            borderColor: `${scenario.accentColor}70`,
                            animationDuration: '14s',
                          }}
                        />
                        <div
                          className="absolute inset-1.5 rounded-full border border-white/10 animate-spin"
                          style={{
                            animationDirection: 'reverse',
                            animationDuration: '9s',
                          }}
                        />
                        {/* Center Pulsing Glow */}
                        <div
                          className="absolute inset-3 rounded-full opacity-20 blur-[10px] transition-colors duration-500 pointer-events-none"
                          style={{ backgroundColor: scenario.accentColor }}
                        />

                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 font-[family-name:var(--font-display)]">
                          Fraud Risk
                        </span>
                        <span
                          className="text-[28px] font-black font-[family-name:var(--font-display)] leading-none tracking-tight transition-colors duration-500 drop-shadow-md"
                          style={{ color: scenario.accentColor }}
                        >
                          {Math.round(scenario.engine.finalScore * 100)}%
                        </span>
                        <div className="w-full flex items-center justify-center gap-1 text-[9px] font-medium text-emerald-400 mt-1 font-mono whitespace-nowrap">
                          <Clock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                          <span>Checked in {scenario.engine.latency}</span>
                        </div>
                      </div>

                      {/* Risk Tier Badge */}
                      <div
                        className="mt-0.5 mb-2 px-3 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide uppercase transition-colors duration-300 shadow-sm"
                        style={{
                          backgroundColor: `${scenario.accentColor}25`,
                          color: scenario.accentColor,
                          border: `1px solid ${scenario.accentColor}50`,
                        }}
                      >
                        {scenario.engine.riskTier}
                      </div>

                      {/* Dual-Ensemble Clean Model Weights -> Plain English Checks with Percentages */}
                      <div className="w-full space-y-1.5 mb-2.5 px-0.5 text-left">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300">
                          <span className="flex items-center gap-1">
                            <Smartphone className="w-2.5 h-2.5 text-cyan-400" />
                            <span>Phone &amp; App Security</span>
                          </span>
                          <span className="font-bold text-white font-mono">{Math.round(scenario.engine.lgbScore * 100)}%</span>
                        </div>
                        <div className="w-full bg-white/[0.08] rounded-full h-1.5 overflow-hidden p-[0.5px]">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-500"
                            style={{ width: `${scenario.engine.lgbScore * 100}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300 pt-0.5">
                          <span className="flex items-center gap-1">
                            <Network className="w-2.5 h-2.5 text-blue-400" />
                            <span>Payment Route &amp; History</span>
                          </span>
                          <span className="font-bold text-white font-mono">{Math.round(scenario.engine.xgbScore * 100)}%</span>
                        </div>
                        <div className="w-full bg-white/[0.08] rounded-full h-1.5 overflow-hidden p-[0.5px]">
                          <div
                            className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-all duration-500"
                            style={{ width: `${scenario.engine.xgbScore * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Real-Time Decision Process Result Box Inside Phone */}
                      <div className={`w-full p-2.5 rounded-2xl border text-center transition-all duration-300 shadow-sm ${scenario.engine.phoneActionBg}`}>
                        <div className="text-[11px] font-bold leading-tight flex items-center justify-center gap-1.5">
                          {scenario.engine.decision === 'DECLINE_FREEZE' && <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />}
                          {scenario.engine.decision === 'AUTO_APPROVE' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />}
                          {scenario.engine.decision === 'STEP_UP_2FA' && <Fingerprint className="w-3.5 h-3.5 shrink-0 text-amber-400" />}
                          {scenario.engine.decision === 'MANUAL_HOLD' && <Clock className="w-3.5 h-3.5 shrink-0 text-blue-300" />}
                          <span>{scenario.engine.phoneActionHeader}</span>
                        </div>
                        <div className="text-[9.5px] mt-0.5 opacity-90 leading-tight">
                          {scenario.engine.phoneActionSub}
                        </div>
                        <div className="mt-2 py-1 px-3 rounded-xl bg-black/40 text-[10px] font-bold text-white tracking-wide border border-white/15 shadow-sm">
                          {scenario.engine.phoneButtonText}
                        </div>
                      </div>

                      {/* Why was this decided button */}
                      <button
                        onClick={() => setShowShapModal(true)}
                        className="mt-2 w-full py-1.5 px-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/10 text-white text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      >
                        <Eye className="w-3 h-3 text-cyan-400" />
                        <span>See Why AI Made This Choice</span>
                      </button>
                    </div>

                    {/* ── APPLE STYLE HOME INDICATOR BAR ── */}
                    <div className="w-28 h-1 bg-white/50 rounded-full mx-auto mt-1 mb-2 shadow-sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>


          {/* ════ RIGHT COLUMN: Circular Detection & ML Verdict Bubbles (4 Cols) ════ */}
          <div
            key={activeIdx}
            className="lg:col-span-4 flex flex-col gap-2.5 justify-center items-center relative"
          >
            <div className="w-full flex items-center justify-between px-1 mb-0.5 relative z-10">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-[family-name:var(--font-display)]">
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>Detection &amp; ML Verdict</span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-500 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Zero False Declines
              </span>
            </div>

            {/* ── TOP ROW: 3 CIRCULAR DECIDING FACTOR BUBBLES (No arrows) ── */}
            <div className="w-full flex items-center justify-center gap-1.5 sm:gap-2.5 relative z-10">
              
              {/* Circular Bubble 1: Screen Overlay & Security */}
              <div
                className="shrink-0"
                style={{ animation: 'bubblePopIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both' }}
              >
                <div
                  className="w-[104px] h-[104px] sm:w-[114px] sm:h-[114px] rounded-full aspect-square p-2 liquid-glass-island border border-slate-200/80 dark:border-white/10 shadow-lg relative group overflow-hidden flex flex-col items-center justify-center text-center hover:scale-105 hover:border-cyan-500/50 transition-all duration-300"
                  style={{ animation: 'floatBob1 4.5s ease-in-out infinite alternate' }}
                >
                  <div
                    className="absolute inset-0 rounded-full blur-xl pointer-events-none opacity-20"
                    style={{ backgroundColor: scenario.signals.cyber.statusColor }}
                  />
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mb-0.5 shadow-sm ring-1 ring-white/10"
                    style={{
                      backgroundColor: `${scenario.signals.cyber.statusColor}25`,
                      color: scenario.signals.cyber.statusColor,
                    }}
                  >
                    <Smartphone className="w-3 h-3" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-900 dark:text-white leading-tight font-[family-name:var(--font-display)]">
                    Screen Overlay
                  </span>
                  <span
                    className="mt-0.5 px-1.5 py-0.5 rounded-full text-[8.5px] font-extrabold uppercase tracking-wide truncate max-w-[95px]"
                    style={{
                      backgroundColor: `${scenario.signals.cyber.statusColor}20`,
                      color: scenario.signals.cyber.statusColor,
                    }}
                  >
                    {scenario.signals.cyber.metric}
                  </span>
                  <span className="text-[7.5px] sm:text-[8px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 leading-tight px-1 font-medium max-w-[95px]">
                    {scenario.signals.cyber.value}
                  </span>
                </div>
              </div>

              {/* Circular Bubble 2: Sender Age & Demographic Match */}
              <div
                className="shrink-0"
                style={{ animation: 'bubblePopIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.45s both' }}
              >
                <div
                  className="w-[104px] h-[104px] sm:w-[114px] sm:h-[114px] rounded-full aspect-square p-2 liquid-glass-island border border-slate-200/80 dark:border-white/10 shadow-lg relative group overflow-hidden flex flex-col items-center justify-center text-center hover:scale-105 hover:border-amber-500/50 transition-all duration-300"
                  style={{ animation: 'floatBob2 5.2s ease-in-out infinite alternate' }}
                >
                  <div
                    className="absolute inset-0 rounded-full blur-xl pointer-events-none opacity-20"
                    style={{ backgroundColor: scenario.signals.demographics.statusColor }}
                  />
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mb-0.5 shadow-sm ring-1 ring-white/10"
                    style={{
                      backgroundColor: `${scenario.signals.demographics.statusColor}25`,
                      color: scenario.signals.demographics.statusColor,
                    }}
                  >
                    <Users className="w-3 h-3" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-900 dark:text-white leading-tight font-[family-name:var(--font-display)]">
                    Sender Age
                  </span>
                  <span
                    className="mt-0.5 px-1.5 py-0.5 rounded-full text-[8.5px] font-extrabold uppercase tracking-wide truncate max-w-[95px]"
                    style={{
                      backgroundColor: `${scenario.signals.demographics.statusColor}20`,
                      color: scenario.signals.demographics.statusColor,
                    }}
                  >
                    {scenario.signals.demographics.metric}
                  </span>
                  <span className="text-[7.5px] sm:text-[8px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 leading-tight px-1 font-medium max-w-[95px]">
                    {scenario.transaction.senderAge}
                  </span>
                </div>
              </div>

              {/* Circular Bubble 3: Spending Velocity & Timing */}
              <div
                className="shrink-0"
                style={{ animation: 'bubblePopIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.8s both' }}
              >
                <div
                  className="w-[104px] h-[104px] sm:w-[114px] sm:h-[114px] rounded-full aspect-square p-2 liquid-glass-island border border-slate-200/80 dark:border-white/10 shadow-lg relative group overflow-hidden flex flex-col items-center justify-center text-center hover:scale-105 hover:border-blue-500/50 transition-all duration-300"
                  style={{ animation: 'floatBob4 4.8s ease-in-out infinite alternate' }}
                >
                  <div
                    className="absolute inset-0 rounded-full blur-xl pointer-events-none opacity-20"
                    style={{ backgroundColor: scenario.signals.ledger.statusColor }}
                  />
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mb-0.5 shadow-sm ring-1 ring-white/10"
                    style={{
                      backgroundColor: `${scenario.signals.ledger.statusColor}25`,
                      color: scenario.signals.ledger.statusColor,
                    }}
                  >
                    <Clock className="w-3 h-3" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-900 dark:text-white leading-tight font-[family-name:var(--font-display)]">
                    Velocity &amp; Timing
                  </span>
                  <span
                    className="mt-0.5 px-1.5 py-0.5 rounded-full text-[8.5px] font-extrabold uppercase tracking-wide truncate max-w-[95px]"
                    style={{
                      backgroundColor: `${scenario.signals.ledger.statusColor}20`,
                      color: scenario.signals.ledger.statusColor,
                    }}
                  >
                    {scenario.signals.ledger.metric}
                  </span>
                  <span className="text-[7.5px] sm:text-[8px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 leading-tight px-1 font-medium max-w-[95px]">
                    {scenario.signals.ledger.value}
                  </span>
                </div>
              </div>

            </div>

            {/* ── BOTTOM: LARGE CIRCULAR ML MODEL VERDICT BUBBLE ── */}
            <div
              className="relative z-10 mt-1"
              style={{ animation: 'bubblePopIn 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 1.15s both' }}
            >
              <div
                className={`w-[228px] h-[228px] sm:w-[245px] sm:h-[245px] rounded-full aspect-square p-3.5 liquid-glass-island border transition-all duration-500 relative overflow-hidden mx-auto shadow-2xl flex flex-col items-center justify-center text-center hover:scale-105 ${verdict.border} ${verdict.bg} ${verdict.glow}`}
                style={{ animation: 'floatBob3 4.8s ease-in-out infinite alternate' }}
              >
                <div
                  className="absolute inset-0 rounded-full blur-2xl pointer-events-none opacity-30"
                  style={{ backgroundColor: scenario.accentColor }}
                />

                {/* Badge row inside circular bubble */}
                <div className="flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400 font-[family-name:var(--font-display)] relative z-10 mb-0.5">
                  <Cpu className="w-3 h-3 text-cyan-400" />
                  <span>ML Model Verdict</span>
                </div>

                {/* Verdict icon in circular halo */}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center my-1 shadow-md ring-2 ring-white/10 shrink-0 relative z-10"
                  style={{
                    backgroundColor: `${scenario.accentColor}25`,
                    color: scenario.accentColor,
                  }}
                >
                  <VerdictIcon className="w-4 h-4" />
                </div>

                {/* Verdict headline */}
                <div
                  className={`text-[12px] sm:text-[13px] font-black tracking-tight leading-tight font-[family-name:var(--font-display)] max-w-[180px] relative z-10 ${verdict.text}`}
                >
                  {scenario.engine.decisionLabel}
                </div>

                {/* Telemetry line */}
                <div className="flex items-center justify-center gap-2 text-[10px] font-mono mt-1 text-slate-600 dark:text-slate-300 relative z-10">
                  <span>Risk: <strong style={{ color: scenario.accentColor }}>{Math.round(scenario.engine.finalScore * 100)}%</strong></span>
                  <span>•</span>
                  <span className="text-emerald-400 font-semibold">{scenario.engine.latency}</span>
                </div>

                {/* Decision description */}
                <p className="text-[8.5px] sm:text-[9px] leading-tight text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 px-3 relative z-10">
                  {scenario.engine.decisionDesc}
                </p>

                {/* Explain AI Button */}
                <button
                  onClick={() => setShowShapModal(true)}
                  className="mt-1.5 px-3 py-1 rounded-full liquid-glass-btn hover:scale-105 text-[9.5px] font-bold text-cyan-500 hover:text-cyan-400 dark:text-cyan-400 border border-cyan-500/30 flex items-center gap-1 cursor-pointer transition-all shadow-xs relative z-10"
                >
                  <Terminal className="w-2.5 h-2.5" />
                  <span>Explain AI Choice</span>
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* ── Bottom Operational Telemetry Strip (Floating Glass Elements) ── */}
        <div className="relative z-10 mt-6 pt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl liquid-glass-btn shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">LIVE PAYMENT DEFENSE: 24/7 ACTIVE</span>
            <span className="text-slate-400">•</span>
            <span>
              Route: <strong className="text-slate-900 dark:text-white font-semibold">{scenario.transaction.senderName} ({scenario.transaction.senderBank}) ➔ {scenario.transaction.recvName}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl liquid-glass-btn text-indigo-600 dark:text-cyan-400 font-semibold shadow-xs">
              AI Explainer: Active
            </span>
            <span className="px-3 py-1.5 rounded-xl liquid-glass-btn text-emerald-600 dark:text-emerald-400 font-semibold shadow-xs">
              Speed Target: &lt; 20ms
            </span>
          </div>
        </div>
        {/* CSS Keyframes for One-by-One Reveal and Floating Bob Physics */}
        <style>{`
          @keyframes bubblePopIn {
            0% {
              opacity: 0;
              transform: scale(0.65) translateY(18px);
              filter: blur(6px);
            }
            75% {
              opacity: 1;
              transform: scale(1.04) translateY(-2px);
              filter: blur(0);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0);
              filter: blur(0);
            }
          }
          @keyframes arrowFlowIn {
            0% {
              opacity: 0;
              transform: scale(0.3) translateY(8px);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }
          @keyframes floatBob1 {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
            }
            50% {
              transform: translateY(-7px) rotate(1deg);
            }
          }
          @keyframes floatBob2 {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
            }
            50% {
              transform: translateY(7px) rotate(-1deg);
            }
          }
          @keyframes floatBob3 {
            0%, 100% {
              transform: translateY(0px) scale(1);
            }
            50% {
              transform: translateY(-5px) scale(1.015);
            }
          }
          @keyframes floatBob4 {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
            }
            50% {
              transform: translateY(-6px) rotate(-1deg);
            }
          }
        `}</style>
      </div>

      {/* ── AI Decision Explanation Modal Drawer ── */}
      {showShapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-xl rounded-3xl liquid-glass-island p-6 border border-slate-200/80 dark:border-white/20 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <Terminal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)]">
                    How AI Made This Safety Decision
                  </h3>
                  <p className="text-xs text-slate-400">
                    Scenario: {scenario.name} • Checked in {scenario.engine.latency}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowShapModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* AI Decision Factor Breakdown */}
            <div className="py-4 space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Key signals examined in real-time to determine this payment's safety level:
              </p>

              <div className="space-y-2.5 mt-3">
                {scenario.shapDrivers.map((driver, idx) => {
                  const featureNameMap = {
                    remote_screen_share_active: 'Screen-Sharing App (AnyDesk/TeamViewer)',
                    age_difference: 'Age Gap Between Accounts',
                    corridor_risk_multiplier: 'High-Risk Bank Route',
                    nocturnal_sin_cos: 'Unusual Midnight Transfer Hour',
                    sender_tenure_months: 'Account History & Trust',
                    business_hour_schedule: 'Normal Daytime Business Hours',
                    corridor_trust_tier: 'Corporate Trusted Route',
                    recurring_beneficiary_flag: 'Known Regular Recipient',
                    amount_bracket: 'Payment Amount Tier',
                    velocity_10min_count: 'Multiple Transfers in 10 Minutes',
                    hour_nocturnal_weight: 'Late-Night Transfer Hours',
                    ip_risk_vpn: 'VPN / Masked Location Detected',
                    sender_balance_ratio: 'Portion of Account Balance Sent',
                    amount_historical_ratio: 'Spending Much Higher Than Usual',
                    dormancy_days_delta: 'Months Account Was Inactive',
                    device_hardware_fingerprint: 'Unrecognized New Phone Hardware',
                  };
                  return (
                    <div key={idx} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-slate-900 dark:text-white text-[12px]">
                          {featureNameMap[driver.feature] || driver.feature}
                        </div>
                        <div className="text-[11px] text-slate-400 font-sans">
                          Signal observed: <strong className="text-cyan-300">{driver.val}</strong>
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md font-bold text-xs ${
                            driver.positive
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          }`}
                        >
                          {driver.impact}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Guardrail explanation box */}
              <div className="mt-4 p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs">
                <div className="font-bold text-indigo-400 flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{scenario.engine.guardrailTitle}:</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-xs">
                  {scenario.engine.guardrailText}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setShowShapModal(false)}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer"
              >
                Close Explanation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
