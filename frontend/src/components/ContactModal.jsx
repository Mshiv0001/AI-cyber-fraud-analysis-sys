import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, CheckCircle2, X, Mail, Loader2 } from 'lucide-react';
import NativeDialog from './NativeDialog';

function UnderlineField({ label, required, children }) {
  return (
    <div className="fg-contact-stagger group/field relative">
      <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400 mb-1.5 transition-colors duration-200 group-focus-within/field:text-[#1769FF] dark:group-focus-within/field:text-[#3B82F6]">
        {label}
        {required && <span className="ml-0.5 text-[#1769FF] dark:text-[#3B82F6]">*</span>}
      </label>
      <div className="relative pb-1">
        {children}
        {/* Resting 1px hairline + GPU left-to-right Signal Blue focus draw */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1px] bg-zinc-200 dark:bg-zinc-800 transition-colors duration-200 group-hover/field:bg-zinc-400/70 dark:group-hover/field:bg-zinc-600"
        >
          <span className="absolute inset-0 origin-left scale-x-0 bg-[#1769FF] dark:bg-[#3B82F6] transition-transform duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-focus-within/field:scale-x-100 will-change-transform" />
        </span>
      </div>
    </div>
  );
}

export default function ContactModal({ isOpen, onClose, initialEmail = '' }) {
  const [formData, setFormData] = useState({
    name: '',
    email: initialEmail || '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const cardRef = useRef(null);
  const successRef = useRef(null);
  const sendArrowRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (initialEmail) {
      setFormData((prev) => ({ ...prev, email: initialEmail }));
    }
  }, [initialEmail]);

  useLayoutEffect(() => {
    if (!isOpen || !cardRef.current) return undefined;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      gsap.fromTo(
        '.fg-contact-stagger',
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          stagger: 0.04,
          delay: 0.08,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!submitted || !successRef.current) return undefined;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        successRef.current,
        { opacity: 0, y: 12, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, successRef);

    return () => ctx.revert();
  }, [submitted]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const triggerSend = () => {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setSubmitted(true);
      }, 500);
    };

    if (!prefersReducedMotion && sendArrowRef.current) {
      const tl = gsap.timeline({ onComplete: triggerSend });
      tl.to(sendArrowRef.current, {
        x: -4,
        duration: 0.08,
        ease: 'power2.out',
      }).to(sendArrowRef.current, {
        x: 34,
        y: -2,
        scale: 0.85,
        opacity: 0,
        duration: 0.26,
        ease: 'power3.in',
      });
      return;
    }

    triggerSend();
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormData({
      name: '',
      email: '',
      message: '',
    });
    onClose();
  };

  const handleCloseClick = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && closeBtnRef.current) {
      gsap.killTweensOf(closeBtnRef.current);
      const tl = gsap.timeline({ onComplete: () => onClose?.() });
      tl.to(closeBtnRef.current, {
        scale: 0.58,
        duration: 0.1,
        ease: 'power2.in',
      }).to(closeBtnRef.current, {
        scale: 1,
        duration: 0.3,
        ease: 'back.out(2.8)',
      });
      return;
    }

    onClose?.();
  };

  return (
    <NativeDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="contact-modal-title"
      className="w-full max-w-sm"
    >
      <div
        ref={cardRef}
        className="relative mx-auto w-full max-w-sm text-left rounded-2xl bg-white/95 dark:bg-[#111113]/95 backdrop-blur-xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-[0_24px_64px_rgba(9,9,11,0.16)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden"
      >
        {/* Close button pinned tight to the card's top-right corner */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={handleCloseClick}
          onPointerDown={() => {
            if (closeBtnRef.current) {
              gsap.to(closeBtnRef.current, { scale: 0.65, duration: 0.09, ease: 'power2.out' });
            }
          }}
          aria-label="Close contact dialog"
          className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer will-change-transform"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header — centered shield + title */}
        <div className="fg-contact-stagger relative flex flex-col items-center text-center pb-4 border-b border-zinc-200 dark:border-zinc-800">

          <h2
            id="contact-modal-title"
            className="relative inline-block text-[17px] font-extrabold text-zinc-950 dark:text-white tracking-tight font-[family-name:var(--font-display)] leading-tight"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-[19px] h-[19px] shrink-0 stroke-zinc-900 dark:stroke-zinc-100 absolute right-full mr-2 top-1/2 -translate-y-1/2"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Contact FraudGuard
          </h2>
          <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-1 font-light">
            UPI fraud detection &amp; switch integration inquiries
          </p>
        </div>

        {/* Body */}
        <div className="pt-5">
          {submitted ? (
            <div ref={successRef} className="py-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[#1769FF] dark:text-[#3B82F6] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" strokeWidth={2} />
              </div>
              <h3 className="text-base font-extrabold text-zinc-950 dark:text-white font-[family-name:var(--font-display)]">
                Message received
              </h3>
              <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto leading-relaxed font-light">
                Thanks, <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{formData.name || 'there'}</strong>. We’ve logged your inquiry
                {formData.email ? (
                  <>
                    {' '}and will follow up at{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">{formData.email}</strong>
                  </>
                ) : null}
                .
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-[12.5px] font-semibold text-white bg-[#1769FF] hover:bg-[#0E54D6] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] transition-colors cursor-pointer"
                >
                  <span>Done</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <UnderlineField label="Your Name" required>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="fg-hero-email-input w-full h-9 bg-transparent text-[13.5px] text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
                />
              </UnderlineField>

              <UnderlineField label="Message" required>
                <textarea
                  rows="3"
                  required
                  placeholder="How can we help?"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full pt-1.5 pb-8 bg-transparent text-[13.5px] text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none resize-none leading-relaxed"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="group/send absolute bottom-2.5 right-0 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-zinc-900 dark:text-zinc-100 hover:text-[#1769FF] dark:hover:text-[#3B82F6] transition-colors duration-200 disabled:opacity-60 cursor-pointer py-0.5 pl-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1769FF] dark:text-[#3B82F6]" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <span ref={sendArrowRef} className="inline-flex will-change-[transform,opacity]">
                        <ArrowRight className="w-4 h-4 text-[#1769FF] dark:text-[#3B82F6] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/send:translate-x-1" />
                      </span>
                    </>
                  )}
                </button>
              </UnderlineField>
            </form>
          )}
        </div>

        {/* Minimal Centered Footer (no duplicate divider line) */}
        <div className="fg-contact-stagger mt-3 flex justify-center">
          <a
            href="mailto:support@fraudguard.io"
            className="inline-flex items-center gap-1.5 text-[11.5px] text-zinc-500 dark:text-zinc-400 hover:text-[#1769FF] dark:hover:text-[#3B82F6] transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>support@fraudguard.io</span>
          </a>
        </div>
      </div>
    </NativeDialog>
  );
}
