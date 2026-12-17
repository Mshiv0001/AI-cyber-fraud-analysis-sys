import React, { useState, useEffect } from 'react';
import { Settings, User, Server, Palette, Shield, Check, Sun, Moon, Sliders } from 'lucide-react';
import { getThreshold, updateThreshold } from '../services/api';

const Section = ({ title, icon: Icon, iconColor, children }) => (
  <div className="glass-card flex flex-col gap-4" style={{ padding: '20px 22px' }}>
    <div className="flex items-center gap-2.5 pb-3 border-b border-white/50 dark:border-white/10">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: iconColor + '18', border: `1px solid ${iconColor}33` }}>
        <Icon className="w-4 h-4" style={{ color: iconColor }} strokeWidth={2.2} />
      </div>
      <h3 className="text-[15px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] font-[family-name:var(--font-display)]">{title}</h3>
    </div>
    {children}
  </div>
);

const Field = ({ label, hint, children }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
    <div className="sm:w-[160px] shrink-0">
      <p className="text-[13px] font-semibold text-[#29466F] dark:text-[#94A3B8]">{label}</p>
      {hint && <p className="text-[11px] text-[#7C8DA8] mt-0.5">{hint}</p>}
    </div>
    {children}
  </div>
);

export default function SettingsPage({ theme, onThemeChange, onToast, user, onUserChange }) {
  const stored = JSON.parse(sessionStorage.getItem('fg_user') || '{}');
  const [name, setName] = useState(user?.name || stored.name || 'Mohit');
  const [initials, setInitials] = useState(user?.initials || stored.initials || 'MS');
  const [department, setDepartment] = useState(stored.department || 'Financial Crime & Risk Intelligence');
  const [threshold, setThresholdVal] = useState(0.50);
  const [thresholdSaving, setThresholdSaving] = useState(false);
  const [backendUrl, setBackendUrl] = useState(
    import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://ai-cyber-fraud-analysis-sys.onrender.com')
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user?.name) setName(user.name);
    if (user?.initials) setInitials(user.initials);
  }, [user]);

  // Load active decision threshold from backend
  useEffect(() => {
    let mounted = true;
    getThreshold().then(res => {
      if (mounted && res && res.threshold) {
        setThresholdVal(res.threshold);
      }
    });
    return () => { mounted = false; };
  }, []);

  const handleSave = () => {
    const updated = {
      name: name.trim() || 'Mohit',
      initials: initials.trim() || (name.trim() ? name.trim().slice(0, 2).toUpperCase() : 'MS'),
      email: user?.email || stored.email || 'admin@fraudguard.io',
      role: stored.role || 'Lead Forensic Investigator',
      department: department,
    };
    sessionStorage.setItem('fg_user', JSON.stringify(updated));
    onUserChange?.(updated);
    setSaved(true);
    onToast?.('Settings saved successfully');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleApplyThreshold = async (val) => {
    setThresholdVal(val);
    setThresholdSaving(true);
    const res = await updateThreshold(val);
    setThresholdSaving(false);
    if (res.success) {
      onToast?.(`Model decision threshold calibrated to ${val}`);
    } else {
      onToast?.(res.error || 'Failed to update threshold');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(82,105,143,0.12)', border: '1px solid rgba(82,105,143,0.25)' }}>
            <Settings className="w-5 h-5 text-[#52698F]" strokeWidth={2.2} />
          </div>
          <div>
            <h2 className="text-[24px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC] font-[family-name:var(--font-display)] leading-tight">Settings & Policy</h2>
            <p className="text-[13px] text-[#58709A] dark:text-[#94A3B8]">Risk thresholds, system preferences, and model parameters</p>
          </div>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 btn-primary h-[44px] px-5 text-[13px] shrink-0"
        >
          {saved ? <Check className="w-4 h-4" strokeWidth={2.5} /> : null}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* ML Decision Threshold Policy */}
        <Section title="Decision Policy & Threshold" icon={Sliders} iconColor="#1769FF">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-semibold text-[#0B1B3A] dark:text-[#F8FAFC]">
                Fraud Threshold: <strong className="text-[#1769FF] font-mono text-[15px]">{threshold.toFixed(2)}</strong>
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#1769FF]/10 text-[#1769FF] border border-[#1769FF]/20">
                {threshold >= 0.70 ? 'Conservative (Low Friction)' : threshold <= 0.35 ? 'Aggressive (High Catch)' : 'Balanced Production'}
              </span>
            </div>

            <input
              type="range"
              min="0.10"
              max="0.90"
              step="0.05"
              value={threshold}
              onChange={(e) => setThresholdVal(parseFloat(e.target.value))}
              onMouseUp={(e) => handleApplyThreshold(parseFloat(e.target.value))}
              onTouchEnd={(e) => handleApplyThreshold(parseFloat(e.target.value))}
              className="w-full accent-[#1769FF] cursor-pointer"
            />

            <div className="flex justify-between text-[10.5px] text-[#7C8DA8] dark:text-[#64748B]">
              <span>0.10 (Max Friction)</span>
              <span>0.50 (Standard)</span>
              <span>0.90 (Max Precision)</span>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {[
                { label: 'Festive Spike', val: 0.35 },
                { label: 'Standard Balanced', val: 0.50 },
                { label: 'VIP / Low Friction', val: 0.75 },
              ].map(p => (
                <button
                  key={p.label}
                  onClick={() => handleApplyThreshold(p.val)}
                  disabled={thresholdSaving}
                  className={`text-[11.5px] font-semibold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    Math.abs(threshold - p.val) < 0.02
                      ? 'bg-[#1769FF] text-white shadow-sm'
                      : 'bg-white/50 dark:bg-white/10 text-[#29466F] dark:text-[#CBD5E1] hover:bg-white/80 dark:hover:bg-white/20'
                  }`}
                >
                  {p.label} ({p.val})
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Profile */}
        <Section title="Analyst Identity" icon={User} iconColor="#8067FF">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#D9E8FF] to-[#BFD6FF] dark:from-[#1769FF]/30 dark:to-[#8067FF]/30 flex items-center justify-center text-[22px] font-bold text-[#12315D] dark:text-[#F8FAFC] border-2 border-white/80 dark:border-white/20 shadow-sm">
              {initials || (name.trim() ? name.trim().slice(0, 2).toUpperCase() : 'MS')}
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC]">{name || 'Mohit'}</p>
              <p className="text-[12px] text-[#58709A] dark:text-[#94A3B8]">{user?.email || stored.email || 'admin@fraudguard.io'}</p>
              <span className="inline-block mt-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-[#18A96B]/15 text-[#18A96B] border border-[#18A96B]/30">
                {stored.role || 'Lead Forensic Investigator'}
              </span>
            </div>
          </div>
          <Field label="Display name" hint="Shown on audit logs">
            <input value={name} onChange={e => setName(e.target.value)}
              className="glass-input flex-1 h-[42px] px-3.5 text-[13px] text-[#0B1B3A] dark:text-[#F8FAFC] outline-none rounded-[12px]" />
          </Field>
          <Field label="Department" hint="Organization unit">
            <input value={department} onChange={e => setDepartment(e.target.value)}
              className="glass-input flex-1 h-[42px] px-3.5 text-[13px] text-[#0B1B3A] dark:text-[#F8FAFC] outline-none rounded-[12px]" />
          </Field>
        </Section>

        {/* Appearance */}
        <Section title="Appearance" icon={Palette} iconColor="#8067FF">
          <Field label="Theme" hint="App-wide color mode">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '42px',
                borderRadius: '999px',
                padding: '4px',
                gap: '4px',
                background: 'rgba(185,215,255,0.25)',
                border: '1px solid rgba(255,255,255,0.55)',
                boxShadow: 'inset 0 2px 6px rgba(11,27,58,0.08)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                minWidth: '160px',
              }}
            >
              {[
                { id: 'light', Icon: Sun, label: 'Light' },
                { id: 'dark', Icon: Moon, label: 'Dark' },
              ].map(({ id, Icon, label }) => {
                const isActive = theme === id;
                return (
                  <button
                    key={id}
                    onClick={() => onThemeChange?.(id)}
                    style={{
                      flex: 1,
                      height: '34px',
                      borderRadius: '999px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontSize: '12.5px',
                      fontWeight: isActive ? 600 : 500,
                      cursor: 'pointer',
                      transition: 'all 0.22s ease',
                      background: isActive ? '#ffffff' : 'transparent',
                      color: isActive ? '#08152e' : '#7C8DA8',
                      boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.14)' : 'none',
                    }}
                  >
                    <Icon style={{ width: '14px', height: '14px', color: isActive ? '#08152e' : '#7C8DA8', flexShrink: 0 }} strokeWidth={2} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </Field>
        </Section>

        {/* Backend */}
        <Section title="Backend & Model Topology" icon={Server} iconColor="#18A96B">
          <Field label="Flask API URL" hint="ML prediction endpoint">
            <input value={backendUrl} onChange={e => setBackendUrl(e.target.value)}
              className="glass-input flex-1 h-[42px] px-3.5 text-[13px] text-[#0B1B3A] dark:text-[#F8FAFC] outline-none rounded-[12px] font-mono" />
          </Field>
          <div className="flex items-center gap-2 text-[12px] text-[#18A96B]">
            <div className="w-2 h-2 rounded-full bg-[#18A96B] animate-pulse" />
            Backend connected · LightGBM 60% + XGBoost 40% Dual-Ensemble
          </div>
        </Section>
      </div>

      {/* Persistence and compliance banner */}
      <div className="glass-inset rounded-2xl p-4 flex items-start gap-3">
        <Shield className="w-5 h-5 text-[#1769FF] shrink-0 mt-0.5" strokeWidth={2.2} />
        <div>
          <p className="text-[13px] font-bold text-[#0B1B3A] dark:text-[#F8FAFC]">Enterprise Forensic Audit Engine</p>
          <p className="text-[12px] text-[#52698F] dark:text-[#94A3B8] mt-0.5">
            Running Dual-Ensemble ML with real-time SQLite WAL persistent storage, sub-50ms SSE live telemetry, TreeSHAP local explainability, and multi-analyst case status auditability.
          </p>
        </div>
      </div>
    </div>
  );
}
