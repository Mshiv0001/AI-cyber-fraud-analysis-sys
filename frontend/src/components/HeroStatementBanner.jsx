import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Mail } from 'lucide-react';
import ContactModal from './ContactModal';

const PLACEHOLDER_EXAMPLES = [
  'risk@bank.com',
  'fraud@fintech.in',
  'secops@payments.io',
  'compliance@upi.org',
];

export default function HeroStatementBanner({ isSimActive = false }) {
  const [email, setEmail] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const heroRef = useRef(null);
  const placeholderRef = useRef(null);
  const shimmerRef = useRef(null);
  const arrowRef = useRef(null);
  const wasValidRef = useRef(false);

  const trimmedEmail = email.trim();
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail);
  const showInvalid = hasInteracted && trimmedEmail.length > 0 && !isValidEmail;

  // Sequential GSAP hero reveal
  useLayoutEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !heroRef.current) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.fromTo(
        '.fg-hero-line',
        {
          yPercent: 110,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.38,
          clearProps: 'transform',
        }
      ).fromTo(
        '.fg-hero-rest',
        {
          y: 20,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform',
        },
        '-=0.18'
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Rotate example work emails softly while empty & unfocused
  useEffect(() => {
    if (isFocused || email.length > 0) return undefined;

    const interval = window.setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % PLACEHOLDER_EXAMPLES.length);
    }, 3200);

    return () => window.clearInterval(interval);
  }, [isFocused, email.length]);

  // Animate rotating placeholder text upward out of an overflow-hidden mask
  useEffect(() => {
    if (isFocused || email.length > 0 || !placeholderRef.current) return undefined;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        placeholderRef.current,
        { yPercent: 85, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    });

    return () => ctx.revert();
  }, [placeholderIdx, isFocused, email.length]);

  // Single-pass Signal Blue shimmer along the baseline when email becomes valid
  useEffect(() => {
    if (isValidEmail && !wasValidRef.current && shimmerRef.current) {
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReducedMotion) {
        gsap.fromTo(
          shimmerRef.current,
          { xPercent: -100, opacity: 0.9 },
          {
            xPercent: 180,
            opacity: 0,
            duration: 0.95,
            ease: 'power2.out',
          }
        );
      }
    }
    wasValidRef.current = isValidEmail;
  }, [isValidEmail]);

  const handleContactSubmit = (e) => {
    if (e) e.preventDefault();
    setHasInteracted(true);
    if (trimmedEmail.length > 0 && !isValidEmail) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && arrowRef.current) {
      const tl = gsap.timeline({
        onComplete: () => {
          setIsContactOpen(true);
          gsap.fromTo(
            arrowRef.current,
            { x: -12, y: 0, scale: 0.9, opacity: 0 },
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.35,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        },
      });
      tl.to(arrowRef.current, {
        x: -4,
        duration: 0.08,
        ease: 'power2.out',
      }).to(arrowRef.current, {
        x: 34,
        y: -2,
        scale: 0.85,
        opacity: 0,
        duration: 0.26,
        ease: 'power3.in',
      });
      return;
    }

    setIsContactOpen(true);
  };

  return (
    <div
      ref={heroRef}
      className="relative min-h-[calc(100dvh-6.25rem)] flex flex-col items-center justify-center px-4 pt-4 pb-16 sm:px-8 sm:pt-6 sm:pb-24 text-center mb-1 transition-all duration-300 bg-transparent border-0 shadow-none"
    >
      {/* Simulation status pill badge (Shown only when simulation is running) */}
      {isSimActive && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-btn text-xs font-semibold tracking-wide text-emerald-600 dark:text-emerald-400 mb-4 sm:mb-5 relative z-10">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Simulation Mode Active</span>
          <span className="w-1 h-1 rounded-full bg-emerald-400" />
          <span>Live 20ms Switch Telemetry</span>
        </div>
      )}

      {/* Main Typography — 90% Monochrome ink with sequential GSAP mask reveal */}
      <h1
        className="text-[clamp(2.4rem,min(6.2vw,10.5dvh),6.25rem)] font-extrabold leading-[1.04] tracking-[-0.015em] font-['Oxanium',var(--font-display)] max-w-[min(92vw,72rem)] mx-auto relative z-10 text-center text-[#09090B] dark:text-[#FAFAFA]"
      >
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="fg-hero-line inline-block">
            Instant Payments
          </span>
        </span>

        <span className="block overflow-hidden pb-[0.06em] mt-0.5 sm:mt-1.5">
          <span className="fg-hero-line inline-block">
            Zero Fraud
          </span>
        </span>

        <span className="block overflow-hidden pb-[0.06em] mt-0.5 sm:mt-1.5">
          <span className="fg-hero-line inline-block">
            Zero Friction
          </span>
        </span>
      </h1>

      {/* Brand Signature */}
      <div className="fg-hero-rest flex items-center justify-center mt-0 relative z-10 leading-tight">
        <div className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2 font-[family-name:var(--font-display)]">
          <span className="text-zinc-900 dark:text-white font-medium">That’s</span>
          <span className="text-[#1769FF] dark:text-[#3B82F6] font-extrabold">
            FraudGuard
          </span>
        </div>
      </div>

      {/* Contextual Subtitle */}
      <p className="fg-hero-rest mt-3.5 sm:mt-4 text-[12.5px] sm:text-[13.5px] text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed relative z-10 text-center font-light">
        Real-time UPI fraud scoring under 25ms. Approve genuine payments instantly and intercept high-risk transfers before settlement.
      </p>

      {/* CTA Action: Borderless Email + Animated Baseline Draw + Contact Us */}
      <div className="fg-hero-rest mt-6 sm:mt-7 flex flex-col items-center justify-center relative z-10 w-full px-2">
        <form
          onSubmit={handleContactSubmit}
          noValidate
          className="relative inline-flex items-stretch max-w-full bg-transparent group pb-1"
        >
          <div className="relative inline-flex items-center h-10 px-2 sm:px-3 min-w-0">
            <Mail
              className={`w-4 h-4 shrink-0 mr-2.5 transition-colors duration-200 ${
                showInvalid
                  ? 'text-rose-500'
                  : isFocused || isValidEmail
                    ? 'text-[#1769FF] dark:text-[#3B82F6]'
                    : 'text-zinc-400'
              }`}
            />

            <div className="relative flex items-center w-44 sm:w-56">
              {/* Rotating work-email hint (hidden on focus or input so native UX stays clean) */}
              {!isFocused && email.length === 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-[13px] sm:text-[14px] text-zinc-400 dark:text-zinc-500 select-none"
                >
                  <span
                    ref={placeholderRef}
                    key={placeholderIdx}
                    className="inline-block truncate"
                  >
                    {PLACEHOLDER_EXAMPLES[placeholderIdx]}
                  </span>
                </span>
              )}

              <input
                type="email"
                name="workEmail"
                autoComplete="email"
                aria-label="Work email address"
                aria-invalid={showInvalid ? 'true' : 'false'}
                aria-describedby={showInvalid ? 'fg-hero-email-error' : undefined}
                value={email}
                onFocus={() => setIsFocused(true)}
                onBlur={() => {
                  setIsFocused(false);
                  if (trimmedEmail.length > 0) setHasInteracted(true);
                }}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (hasInteracted && trimmedEmail.length === 0) setHasInteracted(false);
                }}
                placeholder={isFocused ? 'Enter work email...' : ''}
                className="fg-hero-email-input relative z-10 w-full bg-transparent text-[13px] sm:text-[14px] text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Subtle Vertical Divider matching TopBar Login */}
          <div className="self-center w-[1px] h-5 bg-zinc-300 dark:bg-zinc-700 shrink-0 transition-colors duration-200 group-focus-within:bg-[#1769FF]/50 dark:group-focus-within:bg-[#3B82F6]/50" />

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-4 text-[13px] sm:text-[13.5px] font-semibold text-zinc-900 dark:text-zinc-100 bg-transparent hover:text-[#1769FF] dark:hover:text-blue-400 transition-colors duration-200 active:opacity-80 cursor-pointer shrink-0 group/btn"
          >
            <span>Contact Us</span>
            <span ref={arrowRef} className="inline-flex will-change-[transform,opacity]">
              <ArrowRight
                className={`w-4 h-4 text-[#1769FF] dark:text-[#3B82F6] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-1 ${
                  isValidEmail ? 'translate-x-1' : ''
                }`}
              />
            </span>
          </button>

          {/* Ultra-faint resting 1px hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1px] bg-zinc-300/70 dark:bg-zinc-800 transition-colors duration-200 group-hover:bg-zinc-400/80 dark:group-hover:bg-zinc-600 overflow-hidden"
          >
            {/* Active focus / valid underline draw (L → R via GPU scaleX) */}
            <span
              className={`absolute inset-0 origin-left transition-transform duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                showInvalid
                  ? 'scale-x-100 bg-rose-500'
                  : isFocused || isValidEmail
                    ? 'scale-x-100 bg-[#1769FF] dark:bg-[#3B82F6]'
                    : 'scale-x-0 bg-[#1769FF] dark:bg-[#3B82F6]'
              }`}
            />

            {/* Single-pass Signal Blue light sweep on valid email entry */}
            <span
              ref={shimmerRef}
              className="absolute inset-y-0 left-0 w-24 opacity-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.95) 50%, transparent 100%)',
              }}
            />
          </span>
        </form>

        {/* Accessible post-interaction validation message (never shown prematurely) */}
        <p
          id="fg-hero-email-error"
          role="alert"
          className={`mt-2 h-4 text-[11.5px] font-medium text-rose-500 transition-opacity duration-200 ${
            showInvalid ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {showInvalid ? 'Please enter a valid work email address.' : ''}
        </p>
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
