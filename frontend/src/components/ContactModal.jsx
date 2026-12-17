import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, X, Clock } from 'lucide-react';
import NativeDialog from './NativeDialog';

export default function ContactModal({ isOpen, onClose, initialEmail = '' }) {
  const [formData, setFormData] = useState({
    name: '',
    email: initialEmail || '',
    organization: '',
    category: 'Enterprise Switch Integration',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialEmail) {
      setFormData(prev => ({ ...prev, email: initialEmail }));
    }
  }, [initialEmail]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormData({
      name: '',
      email: '',
      organization: '',
      category: 'Enterprise Switch Integration',
      message: '',
    });
    onClose();
  };

  return (
    <NativeDialog isOpen={isOpen} onClose={onClose} labelledBy="contact-modal-title" className="w-full max-w-xl">
      <div
        className="relative w-full max-w-xl rounded-3xl bg-white/95 dark:bg-[#0c1322]/95 backdrop-blur-2xl p-5 sm:p-7 border border-slate-200/90 dark:border-white/20 shadow-[0_25px_70px_rgba(0,0,0,0.65)] overflow-hidden"
      >
        {/* Ambient Radial Glow */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px] bg-cyan-500/20 pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-[80px] bg-indigo-500/20 pointer-events-none" />

        {/* Modal Header */}
        <div className="relative z-10 flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-cyan-500/15 text-cyan-500 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h1 id="contact-modal-title" className="text-lg font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)]">
                Contact FraudGuard Team
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enterprise UPI Fraud Detection &amp; Switch Integration Support
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="relative z-10 py-4">
          {submitted ? (
            <div className="py-8 text-center space-y-3 animate-fadeIn">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white font-[family-name:var(--font-display)]">
                Message Received!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                Thank you, <strong>{formData.name || 'there'}</strong>. Our switch security engineering team has received your inquiry and will respond to <strong>{formData.email}</strong> within 2 hours.
              </p>
              <div className="pt-3">
                <button
                  onClick={handleReset}
                  className="px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer shadow-md transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikramaditya Sen"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-300/80 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@bank-or-fintech.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-300/80 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Organization / Bank
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HDFC Bank, Axis, NPCI PSP"
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-300/80 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Inquiry Type
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-900 border border-slate-300/80 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
                  >
                    <option value="Enterprise Switch Integration">Enterprise Switch Integration (20ms)</option>
                    <option value="Pilot / Sandbox Access">Pilot / Sandbox API Access</option>
                    <option value="Incident & SOC Advisory">Emergency SOC Incident &amp; Forensic Advisory</option>
                    <option value="General Inquiry">General Partnership Inquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Message *
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="How can we help your fraud & payment operations?"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-300/80 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>SLA: Typical response under 2 hours</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl liquid-glass-btn text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white shadow-md transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                    style={{
                      background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 50%, #06B6D4 100%)',
                    }}
                  >
                    {loading ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer / Direct Channels */}
        <div className="relative z-10 pt-3 border-t border-slate-200/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Mail className="w-3 h-3 text-cyan-400" />
            <a href="mailto:support@fraudguard.io" className="hover:text-cyan-400 transition-colors">
              support@fraudguard.io
            </a>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="w-3 h-3 text-emerald-400" />
            <span>+91 (080) 4129-8800 (24/7 SOC)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-blue-400" />
            <span>Bengaluru • Mumbai, India</span>
          </div>
        </div>
      </div>
    </NativeDialog>
  );
}

