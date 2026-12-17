import React, { useState, useEffect } from 'react';
import { ShieldAlert, Clock, CheckCircle2, XCircle, ArrowRight, UserCheck } from 'lucide-react';
import NativeDialog from './NativeDialog';

export default function ContextualFrictionModal({
  isOpen,
  frictionData,
  onProceed,
  onCancel,
}) {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [canProceed, setCanProceed] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(5);
      setCanProceed(false);
      return;
    }

    setSecondsLeft(5);
    setCanProceed(false);

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanProceed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen || !frictionData) return null;

  const enteredVpa = frictionData.entered_vpa || 'utility.billpay@axis';
  const cbsName = frictionData.cbs_registered_name || 'RAMESH KUMAR (SAVINGS A/C)';

  return (
    <NativeDialog
      isOpen={isOpen}
      onClose={onCancel}
      labelledBy="friction-modal-title"
      lightDismiss={false}
      className="w-full max-w-[500px]"
    >
      <div
        className="w-full max-w-[500px] rounded-3xl bg-gradient-to-b from-[#FFF5F5] to-[#FFFFFF] dark:from-[#1E121E] dark:to-[#0F172A] border-2 border-rose-500/30 dark:border-rose-500/40 shadow-2xl p-6 sm:p-7 flex flex-col gap-5 relative"
        style={{
          boxShadow: '0 25px 60px -15px rgba(240, 68, 68, 0.35)',
        }}
      >
        {/* Header Pill */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-[11px] font-extrabold uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>Targeted Security Friction</span>
          </div>
          <div className="flex items-center gap-1.5 text-[12px] font-mono text-[#7C8DA8] dark:text-[#94A3B8]">
            <Clock className="w-3.5 h-3.5" />
            <span>5s Rule</span>
          </div>
        </div>

        {/* Title */}
        <div>
          <h1 id="friction-modal-title" className="text-[20px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] font-[family-name:var(--font-display)] leading-tight">
            Verify Beneficiary Identity
          </h1>
          <p className="text-[12.5px] text-[#52698F] dark:text-[#94A3B8] mt-1 leading-relaxed">
            Potential Authorised Push Payment (APP) Scam. The beneficiary name registered with the Core Banking System differs from the entered VPA.
          </p>
        </div>

        {/* Mismatch Comparison Card */}
        <div className="rounded-2xl p-4 bg-white/80 dark:bg-white/5 border border-rose-200 dark:border-rose-500/20 flex flex-col gap-3">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10.5px] uppercase font-bold text-[#7C8DA8] dark:text-[#64748B]">Entered UPI VPA</span>
              <span className="text-[13px] font-mono font-semibold text-[#0B1B3A] dark:text-[#F8FAFC]">{enteredVpa}</span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              Claimed
            </span>
          </div>

          <div className="h-px bg-rose-200/60 dark:bg-white/10" />

          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-[10.5px] uppercase font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                Actual CBS Registered Name
              </span>
              <span className="text-[14px] font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                {cbsName}
              </span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
              Actual Payee
            </span>
          </div>

          <div className="mt-1 text-[11.5px] font-medium text-[#52698F] dark:text-[#CBD5E1] bg-rose-500/8 dark:bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/15">
            ⚠️ <strong>Fraud Pattern:</strong> Fraudsters frequently impersonate utility companies, courier services, or government departments using misleading VPAs while funds settle into an individual mule account.
          </div>
        </div>

        {/* Dynamic Countdown Gauge */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-[12.5px]">
          <span className="text-[#52698F] dark:text-[#94A3B8] font-medium">Mandatory Cooling Window:</span>
          <div className="flex items-center gap-2">
            {!canProceed ? (
              <span className="font-mono font-bold text-rose-600 dark:text-rose-400 text-[14px] animate-pulse">
                Hold {secondsLeft}s
              </span>
            ) : (
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-[12px]">
                <CheckCircle2 className="w-4 h-4" />
                Review Completed
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 h-[46px] rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[13px] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-rose-600/30"
          >
            <XCircle className="w-4.5 h-4.5" />
            <span>Decline & Freeze</span>
          </button>

          <button
            type="button"
            disabled={!canProceed}
            onClick={onProceed}
            className={`flex-1 h-[46px] rounded-2xl font-semibold text-[13px] transition-all flex items-center justify-center gap-2 border ${
              canProceed
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-transparent cursor-pointer shadow-md shadow-emerald-600/30'
                : 'bg-white/40 dark:bg-white/5 text-[#7C8DA8] dark:text-[#64748B] border-white/60 dark:border-white/10 cursor-not-allowed opacity-60'
            }`}
          >
            <span>Confirm Anyway</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </NativeDialog>
  );
}

