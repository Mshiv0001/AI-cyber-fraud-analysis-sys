import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { predictTransaction } from '../services/api';
import ContextualFrictionModal from './ContextualFrictionModal';
import NativeDialog from './NativeDialog';

const TRANSACTION_TYPES = [
  { value: 'P2M', label: 'UPI P2M (QR Code / Merchant POS)', method: 'UPI (QR Scan)' },
  { value: 'P2P', label: 'UPI P2P (Person to Person Transfer)', method: 'UPI (P2P)' },
  { value: 'Bill Payment', label: 'UPI Bill Payment (Utilities / Postpaid)', method: 'UPI (Bill Pay)' },
  { value: 'Collect Request', label: 'UPI Collect Request (Incoming Pull)', method: 'UPI (Collect)' },
  { value: 'Recharge', label: 'UPI Mobile / DTH Recharge', method: 'UPI (Recharge)' },
];

const BANKS = [
  'SBI',
  'HDFC',
  'ICICI',
  'Axis',
  'Kotak',
  'PNB',
  'Bank of Baroda',
  'Canara Bank',
  'IndusInd',
  'Yes Bank',
  'Other / Regional Bank',
];
const CATEGORIES = ['Grocery', 'Food', 'Fuel', 'Shopping', 'Healthcare', 'Utilities', 'Entertainment', 'Education', 'Transport', 'Other'];
const STATES = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Gujarat', 'Uttar Pradesh', 'Bihar', 'West Bengal', 'Punjab', 'Rajasthan', 'Kerala'];

const PRESETS = [
  {
    name: '🚨 Nocturnal Account Drain',
    desc: 'Midnight senior drainage to youth mule account',
    data: {
      amount: '98500',
      type: 'P2P',
      transaction_type: 'P2P',
      sender_bank: 'Axis',
      receiver_bank: 'IndusInd',
      merchant_category: 'Other',
      hour: '2',
      state: 'Bihar',
      sender_age_group: '56+',
      receiver_age_group: '18-25',
      oldbalanceOrg: '98500',
      newbalanceOrig: '0',
      oldbalanceDest: '1200',
      newbalanceDest: '99700',
      remote_access_flag: 1,
      mule_account_link: 1,
      failed_attempts: '2',
      ip_risk_score: '92',
      velocity_10min: '4',
    },
  },
  {
    name: '⚠️ AnyDesk Malware Probe',
    desc: 'Screen-sharing software probe (₹10 test transfer)',
    data: {
      amount: '10',
      type: 'P2P',
      transaction_type: 'P2P',
      sender_bank: 'Axis',
      receiver_bank: 'Kotak',
      merchant_category: 'Other',
      hour: '16',
      state: 'Delhi',
      sender_age_group: '46-55',
      receiver_age_group: '18-25',
      oldbalanceOrg: '50000',
      newbalanceOrig: '49990',
      oldbalanceDest: '200',
      newbalanceDest: '210',
      remote_access_flag: 1,
      mule_account_link: 0,
      failed_attempts: '1',
      ip_risk_score: '88',
      velocity_10min: '5',
    },
  },
  {
    name: '🛡️ Daytime Rent (Clean Dampener)',
    desc: 'Daytime rent payment draining account to ₹0',
    data: {
      amount: '32000',
      type: 'P2P',
      transaction_type: 'P2P',
      sender_bank: 'HDFC',
      receiver_bank: 'ICICI',
      merchant_category: 'Other',
      hour: '11',
      state: 'Maharashtra',
      sender_age_group: '26-35',
      receiver_age_group: '36-45',
      oldbalanceOrg: '32000',
      newbalanceOrig: '0',
      oldbalanceDest: '15000',
      newbalanceDest: '47000',
      remote_access_flag: 0,
      mule_account_link: 0,
      failed_attempts: '0',
      ip_risk_score: '8.5',
      velocity_10min: '1',
    },
  },
  {
    name: '✅ Grocery QR (Auto-Approved)',
    desc: 'Routine daytime grocery scan via SBI',
    data: {
      amount: '450',
      type: 'P2M',
      transaction_type: 'P2M',
      sender_bank: 'SBI',
      receiver_bank: 'SBI',
      merchant_category: 'Grocery',
      hour: '14',
      state: 'Maharashtra',
      sender_age_group: '26-35',
      receiver_age_group: '26-35',
      oldbalanceOrg: '25000',
      newbalanceOrig: '24550',
      oldbalanceDest: '5000',
      newbalanceDest: '5450',
      remote_access_flag: 0,
      mule_account_link: 0,
      failed_attempts: '0',
      ip_risk_score: '12',
      velocity_10min: '1',
    },
  },
];

export default function NewCaseModal({ isOpen, onClose, onCaseCreated, onToast }) {
  const [formData, setFormData] = useState({
    amount: '14850',
    type: 'P2M',
    transaction_type: 'P2M',
    sender_bank: 'HDFC',
    receiver_bank: 'SBI',
    merchant_category: 'Shopping',
    hour: '14',
    state: 'Maharashtra',
    sender_age_group: '26-35',
    receiver_age_group: '26-35',
    oldbalanceOrg: '25000',
    newbalanceOrig: '10150',
    oldbalanceDest: '5000',
    newbalanceDest: '19850',
    remote_access_flag: 0,
    mule_account_link: 0,
    failed_attempts: '0',
    ip_risk_score: '15',
    velocity_10min: '1',
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [frictionOpen, setFrictionOpen] = useState(false);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const loadPreset = (presetData) => {
    setFormData(presetData);
    setResult(null);
    setError('');
  };

  const autoFillDrainFraud = () => {
    const amt = parseFloat(formData.amount) || 10000;
    setFormData((prev) => ({
      ...prev,
      oldbalanceOrg: String(amt),
      newbalanceOrig: '0',
      newbalanceDest: String((parseFloat(prev.oldbalanceDest) || 5000) + amt),
    }));
  };

  const autoCalculateBalances = () => {
    const amt = parseFloat(formData.amount) || 0;
    const oldOrg = parseFloat(formData.oldbalanceOrg) || 25000;
    const oldDest = parseFloat(formData.oldbalanceDest) || 5000;
    setFormData((prev) => ({
      ...prev,
      newbalanceOrig: String(Math.max(0, oldOrg - amt)),
      newbalanceDest: String(oldDest + amt),
    }));
  };

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    const res = await predictTransaction(formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || 'Failed to connect to Flask backend.');
      return;
    }

    setResult(res.data);
  };

  const handleSaveToTable = () => {
    if (!result) return;

    const numAmount = parseFloat(formData.amount) || 0;
    const matchedType = TRANSACTION_TYPES.find((t) => t.value === (formData.transaction_type || formData.type));
    const typeLabel = matchedType ? matchedType.method : 'UPI (P2M)';

    const now = new Date();
    const newTx = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: 'Just now',
      created_at: now.toISOString(),
      amount: `₹${numAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      type: typeLabel,
      payment_method: typeLabel,
      score: result.fraud_probability,
      risk: result.risk_level || (result.is_fraud ? 'high' : 'low'),
      risk_tier: result.risk_tier || (result.is_fraud ? 'CRITICAL RISK' : 'LOW RISK'),
      action: result.action || 'AUTO-APPROVE',
      signal: result.primary_risk_factors?.[0]
        ? `[${result.risk_tier || 'TIER'}] ${result.primary_risk_factors[0]}`
        : result.is_fraud
        ? `ML Flagged (p=${result.fraud_probability.toFixed(3)} ≥ ${result.threshold})`
        : `ML Verified (p=${result.fraud_probability.toFixed(3)} < ${result.threshold})`,
      status: result.is_fraud ? 'Flagged' : result.risk_level === 'medium' ? 'Reviewing' : 'Cleared',
      sender_bank: formData.sender_bank,
      receiver_bank: formData.receiver_bank,
      merchant_category: formData.merchant_category,
      raw_data: formData,
    };

    onCaseCreated?.(newTx);
    onToast?.(`New Case ${newTx.id} added (${newTx.risk_tier} • ${newTx.action})`);
    onClose();
  };

  return (
    <NativeDialog isOpen={isOpen} onClose={onClose} label="New Transaction Risk Evaluation" className="w-full max-w-2xl">
      <div
        className="w-full max-w-2xl rounded-2xl bg-white/95 dark:bg-[#0C1C3E]/95 backdrop-blur-2xl border border-white/80 dark:border-white/15 p-5 sm:p-6 shadow-2xl text-[#0B1B3A] dark:text-[#F8FAFC] max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#1769FF]/15 border border-[#1769FF]/30 flex items-center justify-center text-[#1769FF]">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[17px] sm:text-[18px] font-bold font-[family-name:var(--font-display)]">
                New Case — UPI Fraud Detection Dual-Ensemble
              </h2>
              <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                LightGBM (60%) + XGBoost (40%) + Transfer Feature Stacking & Guardrails
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Presets */}
        <div className="my-3 pt-1">
          <span className="text-[11.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1 mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F5A623]" /> Scenario Presets:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => loadPreset(p.data)}
                className="text-[11px] font-medium p-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-[#29466F] dark:text-[#E2E8F0] transition-colors cursor-pointer text-left border border-transparent hover:border-[#1769FF]/30"
              >
                <div className="font-semibold">{p.name}</div>
                <div className="text-[9.5px] opacity-75 truncate">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleAnalyze} className="space-y-3.5">
          {/* Amount & Transaction Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                Transaction Amount (₹ INR)
              </label>
              <input
                type="number"
                step="any"
                required
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                className="w-full px-3 py-2 text-[13px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 focus:border-[#1875FF] outline-none font-medium"
                placeholder="10000.00"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                UPI Transaction Type
              </label>
              <select
                value={formData.transaction_type || formData.type}
                onChange={(e) => {
                  handleChange('transaction_type', e.target.value);
                  handleChange('type', e.target.value);
                }}
                className="w-full px-3 py-2 text-[13px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 focus:border-[#1875FF] outline-none font-medium"
              >
                {TRANSACTION_TYPES.map((t) => (
                  <option key={t.value} value={t.value} className="dark:bg-[#0B1B3A] text-slate-800 dark:text-slate-100">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Banking Corridor */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                Sender Bank
              </label>
              <select
                value={formData.sender_bank}
                onChange={(e) => handleChange('sender_bank', e.target.value)}
                className="w-full px-2.5 py-1.5 text-[12.5px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 focus:border-[#1875FF] outline-none font-medium"
              >
                {BANKS.map((b) => (
                  <option key={b} value={b} className="dark:bg-[#0B1B3A]">{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                Receiver Bank
              </label>
              <select
                value={formData.receiver_bank}
                onChange={(e) => handleChange('receiver_bank', e.target.value)}
                className="w-full px-2.5 py-1.5 text-[12.5px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 focus:border-[#1875FF] outline-none font-medium"
              >
                {BANKS.map((b) => (
                  <option key={b} value={b} className="dark:bg-[#0B1B3A]">{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                Merchant Category
              </label>
              <select
                value={formData.merchant_category}
                onChange={(e) => handleChange('merchant_category', e.target.value)}
                className="w-full px-2.5 py-1.5 text-[12.5px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 focus:border-[#1875FF] outline-none font-medium"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="dark:bg-[#0B1B3A]">{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Temporal & Geography */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                Hour (0-23 IST)
              </label>
              <input
                type="number"
                min="0"
                max="23"
                value={formData.hour}
                onChange={(e) => handleChange('hour', e.target.value)}
                className="w-full px-2.5 py-1.5 text-[12.5px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 outline-none font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                State
              </label>
              <select
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full px-2 py-1.5 text-[12px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 outline-none font-medium"
              >
                {STATES.map((s) => (
                  <option key={s} value={s} className="dark:bg-[#0B1B3A]">{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                Sender Age
              </label>
              <select
                value={formData.sender_age_group}
                onChange={(e) => handleChange('sender_age_group', e.target.value)}
                className="w-full px-2 py-1.5 text-[12px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 outline-none font-medium"
              >
                {['18-25', '26-35', '36-45', '46-55', '56+'].map((a) => (
                  <option key={a} value={a} className="dark:bg-[#0B1B3A]">{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#52698F] dark:text-[#94A3B8] mb-1">
                Receiver Age
              </label>
              <select
                value={formData.receiver_age_group}
                onChange={(e) => handleChange('receiver_age_group', e.target.value)}
                className="w-full px-2 py-1.5 text-[12px] rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/15 outline-none font-medium"
              >
                {['18-25', '26-35', '36-45', '46-55', '56+'].map((a) => (
                  <option key={a} value={a} className="dark:bg-[#0B1B3A]">{a}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Telemetry and Security Toggles */}
          <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-bold text-[#1769FF] uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> Cyber Telemetry & Security Signals
              </span>
              <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Enterprise Hybrid Guardrails
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <label className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.remote_access_flag)}
                  onChange={(e) => handleChange('remote_access_flag', e.target.checked ? 1 : 0)}
                  className="rounded text-[#F04444] focus:ring-0"
                />
                <div className="text-[11.5px]">
                  <span className="font-bold text-[#F04444]">Remote Screen-Sharing Detected</span>
                  <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">AnyDesk / TeamViewer malware trigger</p>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formData.mule_account_link)}
                  onChange={(e) => handleChange('mule_account_link', e.target.checked ? 1 : 0)}
                  className="rounded text-[#F5A623] focus:ring-0"
                />
                <div className="text-[11.5px]">
                  <span className="font-bold text-[#F5A623]">Beneficiary Mule Account Link</span>
                  <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">Linked to suspected mule network</p>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <label className="block text-[10.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-0.5">
                  IP Risk (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.ip_risk_score}
                  onChange={(e) => handleChange('ip_risk_score', e.target.value)}
                  className="w-full px-2 py-1 text-[12px] rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 outline-none font-medium"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-0.5">
                  Velocity (10m)
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={formData.velocity_10min}
                  onChange={(e) => handleChange('velocity_10min', e.target.value)}
                  className="w-full px-2 py-1 text-[12px] rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 outline-none font-medium"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-0.5">
                  Failed PIN Retries
                </label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={formData.failed_attempts}
                  onChange={(e) => handleChange('failed_attempts', e.target.value)}
                  className="w-full px-2 py-1 text-[12px] rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 outline-none font-medium"
                />
              </div>
            </div>
          </div>

          {/* Origin Account Balances & Quick Actions */}
          <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-bold text-[#1769FF] uppercase tracking-wider">
                Step 1 Global Ledger Balance Prior
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={autoCalculateBalances}
                  className="px-2 py-1 text-[10.5px] font-semibold rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 cursor-pointer"
                >
                  Auto-Balance
                </button>
                <button
                  type="button"
                  onClick={autoFillDrainFraud}
                  className="px-2 py-1 text-[10.5px] font-semibold rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                >
                  Drain to ₹0
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10.5px] font-medium text-[#64748B] dark:text-[#94A3B8] mb-0.5">
                  Old Balance (₹)
                </label>
                <input
                  type="number"
                  step="any"
                  value={formData.oldbalanceOrg}
                  onChange={(e) => handleChange('oldbalanceOrg', e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12px] rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 outline-none font-medium"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-medium text-[#64748B] dark:text-[#94A3B8] mb-0.5">
                  New Balance (₹)
                </label>
                <input
                  type="number"
                  step="any"
                  value={formData.newbalanceOrig}
                  onChange={(e) => handleChange('newbalanceOrig', e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12px] rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 outline-none font-medium"
                />
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-[12px] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Prediction Result Banner */}
          {result && (
            <div
              className={`p-4 rounded-xl border transition-all ${
                result.risk_tier === 'CRITICAL RISK'
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-950 dark:text-rose-100'
                  : result.risk_tier === 'HIGH RISK'
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-950 dark:text-amber-100'
                  : result.risk_tier === 'MEDIUM RISK'
                  ? 'bg-orange-500/10 border-orange-500/30 text-orange-950 dark:text-orange-100'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-950 dark:text-emerald-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {result.is_fraud ? (
                    <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-extrabold opacity-85">
                      {result.risk_tier || 'DECISION TIER'}
                    </span>
                    <h3 className="text-[16px] font-extrabold leading-tight">
                      {result.action || (result.is_fraud ? 'DECLINE & FREEZE' : 'AUTO-APPROVE')}
                    </h3>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] opacity-80 font-medium">Risk Score</span>
                  <p className="text-[22px] font-extrabold tabular-nums leading-none">
                    {result.risk_score}%
                  </p>
                </div>
              </div>

              {/* Explanations & Signals */}
              {result.primary_risk_factors?.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-current/20">
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-80 mb-1">
                    Primary Detection Signals:
                  </p>
                  <ul className="text-[12px] space-y-0.5 opacity-90 pl-3.5 list-disc">
                    {result.primary_risk_factors.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.applied_guardrails?.length > 0 && (
                <div className="mt-2 text-[11.5px] font-medium opacity-90 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Applied Guardrail: <strong>{result.applied_guardrails.join(', ')}</strong></span>
                </div>
              )}

              {/* Contextual Friction Intercept Trigger */}
              {result.contextual_friction?.triggered && (
                <div className="mt-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-between gap-3 text-rose-950 dark:text-rose-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="text-[12px] font-bold truncate">
                      CBS Mismatch Intercept: {result.contextual_friction.cbs_registered_name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFrictionOpen(true)}
                    className="px-3 py-1 rounded-lg bg-rose-600 text-white text-[11.5px] font-bold hover:bg-rose-700 transition-all cursor-pointer shrink-0"
                  >
                    5s Review Intercept
                  </button>
                </div>
              )}

              {/* Metrics footer */}
              <div className="mt-2.5 pt-2 border-t border-current/20 flex items-center justify-between text-[11px] opacity-80 flex-wrap gap-2">
                <span>LightGBM: <strong>{result.metrics?.lgb_probability ?? result.fraud_probability}</strong></span>
                <span>XGBoost: <strong>{result.metrics?.xgb_probability ?? 'Ensembled'}</strong></span>
                <span>Global Prior: <strong>{result.metrics?.global_ledger_prior ?? '0.00'}</strong></span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] font-semibold rounded-xl text-[#52698F] hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            {!result ? (
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-5 py-2 text-[13px] font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    Evaluating UPI Ensemble...
                  </>
                ) : (
                  <>
                    Run Model Prediction
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveToTable}
                className="btn-primary px-5 py-2 text-[13px] font-semibold flex items-center gap-2 cursor-pointer"
              >
                Add to Live Table & Complete
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Target Security Friction Modal */}
      <ContextualFrictionModal
        isOpen={frictionOpen}
        onClose={() => setFrictionOpen(false)}
        frictionData={{
          ...result?.contextual_friction,
          amount: formData.amount ? `₹${parseFloat(formData.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '₹14,850.00',
        }}
        onProceed={() => {
          setFrictionOpen(false);
          handleSaveToTable();
        }}
        onCancel={() => {
          setFrictionOpen(false);
          onToast?.('Transaction declined by user: Payee mismatch reported.');
          onClose();
        }}
      />
    </NativeDialog>
  );
}
