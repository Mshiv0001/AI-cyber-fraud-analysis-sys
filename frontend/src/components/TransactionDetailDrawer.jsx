import React, { useEffect } from 'react';
import { X, AlertTriangle, CheckCircle2, AlertCircle, Shield, ShieldAlert } from 'lucide-react';
import { formatTransactionTime } from '../utils/formatTime';

const RISK_CONFIG = {
  high: { label: 'High Risk', color: '#F04444', bg: 'rgba(240,68,68,0.1)', border: 'rgba(240,68,68,0.25)', Icon: AlertTriangle },
  medium: { label: 'Medium Risk', color: '#D48B0A', bg: 'rgba(245,166,35,0.1)', border: 'rgba(245,166,35,0.25)', Icon: AlertCircle },
  low: { label: 'Low Risk', color: '#18A96B', bg: 'rgba(24,169,107,0.1)', border: 'rgba(24,169,107,0.25)', Icon: CheckCircle2 },
};

const STATUS_STYLES = {
  Flagged: 'bg-rose-500/10 text-rose-600 border border-rose-500/20',
  Reviewing: 'bg-amber-500/10 text-amber-600 border border-amber-500/20',
  Cleared: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20',
};

export default function TransactionDetailDrawer({ tx, onClose, onStatusChange }) {
  useEffect(() => {
    if (!tx) return;
    const handler = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [tx, onClose]);

  if (!tx) return null;

  const rawRisk = String(tx.risk || (tx.score >= 0.7 ? 'high' : tx.score >= 0.2 ? 'medium' : 'low')).toLowerCase();
  const risk = RISK_CONFIG[rawRisk] || RISK_CONFIG.low;
  const RiskIcon = risk.Icon;
  const scorePct = Math.round((tx.score ?? tx.fraud_probability ?? 0) * 100);

  const rawData = tx.raw_data && typeof tx.raw_data === 'object' ? tx.raw_data : {};
  const senderBank = tx.sender_bank || rawData.sender_bank;
  const receiverBank = tx.receiver_bank || rawData.receiver_bank;
  const corridor = senderBank && receiverBank ? `${senderBank} → ${receiverBank}` : null;
  const category = tx.merchant_category || rawData.merchant_category;
  const tier = tx.risk_tier || (scorePct >= 70 ? 'CRITICAL RISK' : scorePct >= 20 ? 'HIGH RISK' : scorePct >= 2 ? 'MEDIUM RISK' : 'LOW RISK');
  const action = tx.action || (scorePct >= 70 ? 'DECLINE & FREEZE' : scorePct >= 20 ? 'MANUAL REVIEW' : scorePct >= 2 ? '2FA CHALLENGE' : 'AUTO-APPROVE');

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-[#0B1B3A]/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className="fixed right-0 top-0 h-full z-50 w-full max-w-[440px] flex flex-col"
        style={{
          background: 'linear-gradient(160deg, rgba(230,242,255,0.97) 0%, rgba(215,234,255,0.97) 100%)',
          backdropFilter: 'blur(40px) saturate(200%)',
          WebkitBackdropFilter: 'blur(40px) saturate(200%)',
          borderLeft: '1px solid rgba(255,255,255,0.7)',
          boxShadow: '-24px 0 80px rgba(11,27,58,0.14)',
          animation: 'drawerSlideIn 0.32s cubic-bezier(0.16,1,0.3,1) both',
        }}
        role="dialog"
        aria-label="Transaction detail"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/60 dark:border-white/10">
          <div>
            <h2 className="text-[18px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] font-[family-name:var(--font-display)]">
              {tx.id}
            </h2>
            <p className="text-[12px] text-[#58709A] dark:text-[#94A3B8] mt-0.5">{formatTransactionTime(tx)}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/60 border border-white/70 flex items-center justify-center hover:bg-white/90 transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-[#475569] dark:text-[#CBD5E1]" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">

          {/* Risk Level + Score */}
          <div
            className="rounded-2xl p-4 flex items-center gap-4"
            style={{ background: risk.bg, border: `1px solid ${risk.border}` }}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: risk.color + '20', border: `1px solid ${risk.color}40` }}
            >
              <RiskIcon className="w-5 h-5" style={{ color: risk.color }} strokeWidth={2.2} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10.5px] uppercase tracking-wider font-extrabold" style={{ color: risk.color }}>
                {tier}
              </span>
              <p className="text-[13px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] truncate">
                {action}
              </p>
            </div>
            <div
              className="text-[22px] font-bold tabular-nums font-[family-name:var(--font-display)]"
              style={{ color: risk.color }}
            >
              {(tx.score ?? 0).toFixed(2)}
            </div>
          </div>

          {/* Score bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-semibold text-[#52698F] dark:text-[#94A3B8]">Dual-Ensemble Risk Score</span>
              <span className="text-[12px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC]">{scorePct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/60 dark:bg-white/10 border border-white/70 dark:border-white/15 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${scorePct}%`,
                  background: `linear-gradient(90deg, #18A96B, ${scorePct > 70 ? '#F04444' : scorePct > 35 ? '#F5A623' : '#18A96B'})`,
                }}
              />
            </div>
            <div className="flex justify-between mt-1 text-[10px] text-[#7C8DA8] dark:text-[#94A3B8]">
              <span>Auto-Approve (&lt;2%)</span>
              <span>2FA (&lt;20%)</span>
              <span>Hold (&lt;70%)</span>
              <span>Freeze (&ge;70%)</span>
            </div>
          </div>

          {/* Details grid */}
          <div className="glass-card" style={{ padding: '16px 18px' }}>
            <h3 className="text-[12px] font-bold text-[#52698F] dark:text-[#94A3B8] uppercase tracking-wider mb-3">
              UPI Transaction Details
            </h3>
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'Amount', value: tx.amount, bold: true },
                { label: 'Payment Rail', value: tx.type || tx.payment_method || 'UPI (P2M)' },
                ...(corridor ? [{ label: 'Bank Corridor', value: corridor }] : []),
                ...(category ? [{ label: 'Category', value: category }] : []),
                ...(tx.location ? [{ label: 'Location', value: tx.location }] : []),
                ...(tx.device_type ? [{ label: 'Device', value: tx.device_type }] : []),
                { label: 'Timestamp', value: formatTransactionTime(tx) },
                { label: 'Status', value: tx.status, isStatus: true },
              ].map(({ label, value, bold, isStatus }) => (
                <div key={label} className="flex items-center justify-between text-[13px]">
                  <span className="text-[#58709A] dark:text-[#94A3B8]">{label}</span>
                  {isStatus ? (
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${STATUS_STYLES[value] || ''}`}>
                      {value}
                    </span>
                  ) : (
                    <span className={`text-[#0B1B3A] dark:text-[#F8FAFC] ${bold ? 'font-bold' : 'font-medium'}`}>
                      {value}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Telemetry Vectors (if present) */}
          {(rawData.remote_access_flag !== undefined || rawData.ip_risk_score !== undefined || tx.applied_guardrails?.length > 0) && (
            <div className="glass-inset rounded-xl p-3.5 space-y-1.5 text-[12px]">
              <div className="flex items-center gap-1.5 text-[#1769FF] font-bold">
                <ShieldAlert className="w-4 h-4" />
                <span>Security & Guardrail Interceptions</span>
              </div>
              {tx.applied_guardrails?.length > 0 ? (
                <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 font-medium">
                  {tx.applied_guardrails.join(', ')}
                </div>
              ) : rawData.remote_access_flag ? (
                <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 font-medium">
                  Remote screen-sharing software (AnyDesk/TeamViewer) detected
                </div>
              ) : (
                <p className="text-[#52698F] dark:text-[#94A3B8]">Clean telemetry vector · No malware circuit breakers tripped</p>
              )}
            </div>
          )}

          {/* Detection signal */}
          <div className="glass-inset rounded-xl p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <Shield className="w-4 h-4 text-[#1769FF]" strokeWidth={2.2} />
              <span className="text-[12.5px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC]">Detection Signal & Notes</span>
            </div>
            <p className="text-[13px] text-[#52698F] dark:text-[#CBD5E1] leading-relaxed">
              {tx.signal || 'Standard legitimate transaction pattern evaluated by model ensemble.'}
            </p>
          </div>

          {/* SHAP top attributions */}
          {tx.top_shap?.length > 0 && (
            <div className="glass-card p-3 space-y-1.5">
              <span className="text-[11px] font-bold text-[#8067FF] uppercase tracking-wider">
                Top Attribution Factors (TreeSHAP)
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {tx.top_shap.map((s, i) => (
                  <span key={i} className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#8067FF]/10 text-[#8067FF] border border-[#8067FF]/20">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-white/60 dark:border-white/10 flex gap-3">
          {tx.status !== 'Flagged' && (
            <button
              onClick={() => { onStatusChange?.(tx.id, 'Flagged'); onClose?.(); }}
              className="flex-1 h-[42px] rounded-[14px] text-[13px] font-semibold text-[#F04444] border border-[#F04444]/30 bg-[#F04444]/8 hover:bg-[#F04444]/15 transition-all cursor-pointer"
            >
              Flag for Review
            </button>
          )}
          {tx.status !== 'Cleared' && (
            <button
              onClick={() => { onStatusChange?.(tx.id, 'Cleared'); onClose?.(); }}
              className="flex-1 h-[42px] rounded-[14px] text-[13px] font-semibold text-[#18A96B] border border-[#18A96B]/30 bg-[#18A96B]/8 hover:bg-[#18A96B]/15 transition-all cursor-pointer"
            >
              Mark Cleared
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 h-[42px] rounded-[14px] text-[13px] font-semibold text-[#52698F] dark:text-[#CBD5E1] border border-white/70 dark:border-white/15 bg-white/50 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </aside>

      <style>{`
        @keyframes drawerSlideIn {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0); opacity: 1; }
        }
        html[data-theme='dark'] aside[role='dialog'] {
          background: linear-gradient(160deg, rgba(12,28,62,0.97) 0%, rgba(10,24,55,0.97) 100%) !important;
          border-left-color: rgba(185,215,255,0.18) !important;
        }
      `}</style>
    </>
  );
}
