import React, { useState } from 'react';
import { ArrowRight, Zap, Mail, XCircle } from 'lucide-react';
import ContactModal from './ContactModal';

export default function HeroStatementBanner({ isSimActive = false, onStartSim }) {
  const [email, setEmail] = useState('');
  const [isContactOpen, setIsContactOpen] = useState(false);

  const handleContactSubmit = (e) => {
    if (e) e.preventDefault();
    setIsContactOpen(true);
  };

  return (
    <div className="relative px-4 py-6 sm:px-8 sm:py-10 text-center mb-1 transition-all duration-300 bg-transparent border-0 shadow-none">
      {/* Ambient Radial Glow behind the hero headline */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[260px] rounded-full blur-[90px] pointer-events-none opacity-45 dark:opacity-30"
        style={{
          background: 'radial-gradient(ellipse, rgba(23, 105, 255, 0.32) 0%, rgba(49, 214, 208, 0.24) 55%, transparent 80%)',
        }}
      />

      {/* Simulation status pill badge (Shown only when simulation is running) */}
      {isSimActive && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-btn text-xs font-semibold tracking-wide text-emerald-600 dark:text-emerald-400 mb-4 sm:mb-5 relative z-10 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Simulation Mode Active</span>
          <span className="w-1 h-1 rounded-full bg-emerald-400" />
          <span>Live 20ms Switch Telemetry</span>
        </div>
      )}

      {/* Main Typography (Immediate LCP render) */}
      <h1
        className="text-[34px] xs:text-[42px] sm:text-[54px] md:text-[66px] lg:text-[76px] font-extrabold text-slate-900 dark:text-white leading-[1.12] tracking-tight font-[family-name:var(--font-display)] max-w-4xl mx-auto relative z-10 text-center"
      >
        <span className="block">
          Instant Payments.
        </span>

        <span className="block mt-1 sm:mt-2.5">
          <span className="bg-gradient-to-r from-[#0B1B3A] via-[#1769FF] to-[#31D6D0] dark:from-white dark:via-[#60A5FA] dark:to-[#31D6D0] bg-clip-text text-transparent inline-block">
            Zero Fraud.
          </span>
        </span>

        <span className="block mt-1 sm:mt-2.5">
          <span className="bg-gradient-to-r from-[#1769FF] via-[#2F80FF] to-[#31D6D0] bg-clip-text text-transparent inline-block">
            Zero Friction.
          </span>
        </span>
      </h1>

      {/* Brand Signature */}
      <div className="flex items-center justify-center mt-3 sm:mt-4 relative z-10">
        <div className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2 font-[family-name:var(--font-display)]">
          <span className="text-slate-500 dark:text-slate-400 font-medium">That’s</span>
          <span className="bg-gradient-to-r from-[#1769FF] to-[#31D6D0] bg-clip-text text-transparent font-extrabold">
            FraudGuard
          </span>
        </div>
      </div>

      {/* Contextual Subtitle */}
      <p className="mt-4 sm:mt-5 text-[14.5px] sm:text-[16.5px] text-slate-600 dark:text-[#94A3B8] max-w-2xl mx-auto leading-relaxed relative z-10 text-center font-normal">
        Real-time UPI fraud scoring under 25ms. Approve genuine payments instantly and intercept high-risk transfers before settlement.
      </p>

      {/* CTA Action Buttons: Email Pill + Contact Us & Launch Demo */}
      <div className="mt-6 sm:mt-7 flex items-center justify-center gap-3 sm:gap-4 flex-wrap relative z-10">
        {/* Pill-shaped container asking email with Contact Us button beside it */}
        <form
          onSubmit={handleContactSubmit}
          className="relative inline-flex items-center rounded-full p-1 pl-3.5 sm:pl-4.5 liquid-glass-island border border-slate-200/90 dark:border-white/15 shadow-xl max-w-full group focus-within:border-indigo-500/60 transition-all duration-300"
        >
          <Mail className="w-4 h-4 text-slate-400 dark:text-slate-400 shrink-0 mr-2 group-focus-within:text-cyan-400 transition-colors" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter work email..."
            className="bg-transparent text-[13px] sm:text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none w-36 sm:w-52"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[12.5px] sm:text-[13.5px] font-bold text-white shadow-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer shrink-0"
            style={{
              background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 50%, #06B6D4 100%)',
              boxShadow: '0 4px 18px rgba(99, 102, 241, 0.4)',
            }}
          >
            <span>Contact Us</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Launch Demo / Exit Demo button */}
        <button
          onClick={() => {
            if (onStartSim) onStartSim();
          }}
          className={`group relative inline-flex items-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 rounded-full text-[13px] sm:text-[14px] font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer ${
            isSimActive ? 'ring-2 ring-rose-400/60' : ''
          }`}
          style={{
            background: isSimActive
              ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 50%, #B91C1C 100%)'
              : 'linear-gradient(135deg, #6366F1 0%, #3B82F6 45%, #06B6D4 100%)',
            boxShadow: isSimActive
              ? '0 8px 25px rgba(239, 68, 68, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.25)'
              : '0 8px 25px rgba(99, 102, 241, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
          }}
        >
          {isSimActive ? (
            <XCircle className="w-4 h-4 text-white" />
          ) : (
            <Zap className="w-4 h-4 fill-current text-white" />
          )}
          <span>{isSimActive ? 'Exit Demo' : 'Launch Demo'}</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>

      {/* Contact Modal */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        initialEmail={email}
      />
    </div>
  );
}

