import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import TurnstileGuard, { withTurnstileHeader } from "./TurnstileGuard";
import { authClient, hasGoogleOneTap, normalizeAuthUser } from "../lib/authClient";

const OTP_LENGTH = 4;

/**
 * Shared Liquid Glass Authentication Card with GSAP choreography,
 * Google OAuth, 4-digit Email OTP (with fancy segmented boxes), Password auth,
 * and Cloudflare Turnstile bot protection.
 */
export default function AuthCard({
  initialMode = "login",
  theme = "light",
  onSuccess,
}) {
  const [mode, setMode] = useState(initialMode); // "login" | "signup"
  const [method, setMethod] = useState("otp"); // "otp" | "password"
  const [otpStep, setOtpStep] = useState("email"); // "email" | "verify"

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);
  const [activeOtpIdx, setActiveOtpIdx] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [turnstileToken, setTurnstileToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const cardRef = useRef(null);
  const formBodyRef = useRef(null);
  const otpRowRef = useRef(null);
  const otpInputRefs = useRef([]);
  const turnstileRef = useRef(null);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Initial card entrance choreography
  useEffect(() => {
    if (prefersReducedMotion || !cardRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 28, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform",
        }
      );

      gsap.fromTo(
        ".fg-auth-stagger",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          stagger: 0.055,
          delay: 0.12,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Smooth morph when switching Login/Signup, OTP/Password, or OTP Step
  useEffect(() => {
    if (prefersReducedMotion || !formBodyRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        formBodyRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.34, ease: "power2.out", clearProps: "transform" }
      );
    }, formBodyRef);

    return () => ctx.revert();
  }, [mode, method, otpStep, prefersReducedMotion]);

  // Fancy GSAP pop-in for the 4-digit OTP boxes
  useEffect(() => {
    if (otpStep !== "verify") return undefined;

    const focusTimer = window.setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 120);

    if (prefersReducedMotion || !otpRowRef.current) {
      return () => window.clearTimeout(focusTimer);
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".fg-otp-box",
        { opacity: 0, y: 18, scale: 0.72, rotateX: -28 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: "back.out(1.8)",
          clearProps: "transform",
        }
      );
    }, otpRowRef);

    return () => {
      window.clearTimeout(focusTimer);
      ctx.revert();
    };
  }, [otpStep, prefersReducedMotion]);

  // Trigger Google One Tap (1-tap passwordless sign-in) when VITE_GOOGLE_CLIENT_ID is configured
  useEffect(() => {
    if (!hasGoogleOneTap || typeof authClient.oneTap !== "function") return undefined;
    let cancelled = false;

    authClient
      .oneTap({
        fetchOptions: {
          onSuccess: async () => {
            if (cancelled) return;
            const session = await authClient.getSession();
            if (session?.data?.user) {
              onSuccess?.(normalizeAuthUser(session.data.user));
            }
          },
        },
      })
      .catch(() => {
        // One Tap prompt dismissed or unavailable; standard Google OAuth button remains active
      });

    return () => {
      cancelled = true;
    };
  }, [onSuccess]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  const triggerErrorShake = (msg) => {
    setError(msg);
    if (!prefersReducedMotion && cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { x: -7 },
        { x: 0, duration: 0.42, ease: "elastic.out(1.2, 0.35)", clearProps: "transform" }
      );
    }
  };

  const resetMessages = () => {
    setError("");
    setStatusMessage("");
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setOtpStep("email");
    setOtpDigits(["", "", "", ""]);
    resetMessages();
  };

  const handleGoogleSignIn = async () => {
    resetMessages();
    setGoogleLoading(true);
    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });
      if (res?.error) {
        const msg = res.error.message || "Google sign-in failed.";
        triggerErrorShake(
          msg.toLowerCase().includes("not found") || msg.toLowerCase().includes("configured")
            ? "Set GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in .env and run auth-service to enable Google OAuth."
            : msg
        );
      }
    } catch (err) {
      triggerErrorShake(
        err?.message ||
          "Auth service unavailable. Start auth-service on :3001 with GOOGLE_CLIENT_ID configured."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      triggerErrorShake("Please enter a valid work email address.");
      return;
    }
    if (!turnstileToken) {
      triggerErrorShake("Please complete the verification check below.");
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.emailOTP.sendVerificationOtp(
        { email: trimmedEmail, type: "sign-in" },
        { headers: withTurnstileHeader(turnstileToken) }
      );
      if (res?.error) {
        triggerErrorShake(res.error.message || "Could not send verification code.");
        return;
      }
      setOtpDigits(["", "", "", ""]);
      setActiveOtpIdx(0);
      setOtpStep("verify");
      setResendCooldown(30);
      setStatusMessage(`4-digit code sent to ${trimmedEmail}`);
    } catch (err) {
      triggerErrorShake(err?.message || "Failed to send verification code.");
    } finally {
      setLoading(false);
      turnstileRef.current?.reset();
      setTurnstileToken("");
    }
  };

  const handleVerifyOtp = async (e, overrideCode) => {
    e?.preventDefault();
    resetMessages();

    const code = overrideCode || otpDigits.join("");
    if (code.length !== OTP_LENGTH) {
      triggerErrorShake("Enter all 4 digits of your verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.signIn.emailOtp({
        email: email.trim().toLowerCase(),
        otp: code,
      });
      if (res?.error) {
        triggerErrorShake(res.error.message || "Invalid or expired 4-digit code.");
        return;
      }
      const normalized = normalizeAuthUser(res?.data?.user || { email });
      onSuccess?.(normalized);
    } catch (err) {
      triggerErrorShake(err?.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      triggerErrorShake("Email and password are required.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      triggerErrorShake("Please enter your full name.");
      return;
    }
    if (!turnstileToken) {
      triggerErrorShake("Please complete the verification check below.");
      return;
    }

    setLoading(true);
    try {
      const headers = withTurnstileHeader(turnstileToken);
      const res =
        mode === "signup"
          ? await authClient.signUp.email(
              { name: name.trim(), email: trimmedEmail, password },
              { headers }
            )
          : await authClient.signIn.email(
              { email: trimmedEmail, password },
              { headers }
            );

      if (res?.error) {
        triggerErrorShake(res.error.message || "Authentication failed.");
        return;
      }
      const normalized = normalizeAuthUser(
        res?.data?.user || { name: name.trim(), email: trimmedEmail }
      );
      onSuccess?.(normalized);
    } catch (err) {
      triggerErrorShake(err?.message || "Authentication service unreachable.");
    } finally {
      setLoading(false);
      turnstileRef.current?.reset();
      setTurnstileToken("");
    }
  };

  const handleOtpDigitChange = (idx, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...otpDigits];
      next[idx] = "";
      setOtpDigits(next);
      return;
    }

    // Handle paste or multi-char entry
    if (cleaned.length > 1) {
      const sliced = cleaned.slice(0, OTP_LENGTH).split("");
      const next = ["", "", "", ""];
      sliced.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(sliced.length, OTP_LENGTH - 1);
      setActiveOtpIdx(focusIdx);
      otpInputRefs.current[focusIdx]?.focus();

      if (!prefersReducedMotion) {
        gsap.fromTo(
          ".fg-otp-box",
          { scale: 1.08 },
          { scale: 1, duration: 0.25, stagger: 0.03, ease: "back.out(2)" }
        );
      }

      if (sliced.length === OTP_LENGTH) {
        handleVerifyOtp(null, next.join(""));
      }
      return;
    }

    const next = [...otpDigits];
    next[idx] = cleaned;
    setOtpDigits(next);
    resetMessages();

    // Fancy per-digit spring bounce
    const boxEl = otpInputRefs.current[idx];
    if (!prefersReducedMotion && boxEl) {
      gsap.fromTo(
        boxEl,
        { scale: 1.16, y: -3 },
        { scale: 1, y: 0, duration: 0.28, ease: "back.out(2.2)", clearProps: "transform" }
      );
    }

    if (idx < OTP_LENGTH - 1) {
      setActiveOtpIdx(idx + 1);
      otpInputRefs.current[idx + 1]?.focus();
    } else if (next.every(Boolean)) {
      handleVerifyOtp(null, next.join(""));
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      setActiveOtpIdx(idx - 1);
      otpInputRefs.current[idx - 1]?.focus();
    }
  };

  return (
    <div
      ref={cardRef}
      className="relative w-full max-w-[440px] rounded-3xl liquid-glass-island border border-zinc-200 dark:border-zinc-800 shadow-[0_24px_64px_rgba(9,9,11,0.14)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)] p-6 sm:p-8 overflow-hidden"
    >
      <div className="relative z-10 flex flex-col gap-5">
        {/* Header */}
        <div className="fg-auth-stagger flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-zinc-900 dark:bg-white flex items-center justify-center text-white dark:text-zinc-950 shadow-xs shrink-0">
            <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-zinc-950 dark:text-white tracking-tight font-[family-name:var(--font-display)] leading-none">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {mode === "login"
                ? "Sign in to FraudGuard Command"
                : "Register with verified work email"}
            </p>
          </div>
        </div>

        {/* Sign In / Create Account Mode Switcher */}
        <div className="fg-auth-stagger grid grid-cols-2 p-1 rounded-full bg-slate-200/70 dark:bg-white/[0.06] border border-slate-300/60 dark:border-white/10">
          {[
            { id: "login", label: "Sign In" },
            { id: "signup", label: "Sign Up" },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleModeSwitch(tab.id)}
                className={`py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                  active
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading || loading}
          className="fg-auth-stagger w-full h-11 rounded-2xl liquid-glass-btn border border-slate-200/90 dark:border-white/15 flex items-center justify-center gap-2.5 text-[13.5px] font-semibold text-slate-800 dark:text-white hover:border-blue-500/50 transition-all cursor-pointer disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
          )}
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="fg-auth-stagger flex items-center gap-3">
          <div className="h-[1px] flex-1 bg-slate-200/80 dark:bg-white/10" />
          <span className="text-[10.5px] font-bold uppercase tracking-widest text-slate-400">
            or continue with
          </span>
          <div className="h-[1px] flex-1 bg-slate-200/80 dark:bg-white/10" />
        </div>

        {/* Auth Method Toggle (4-Digit OTP vs Password) */}
        <div className="fg-auth-stagger flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMethod("otp");
              resetMessages();
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              method === "otp"
                ? "bg-blue-500/15 text-blue-600 dark:text-cyan-300 border border-blue-500/35"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>4-Digit Email OTP</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMethod("password");
              setOtpStep("email");
              resetMessages();
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              method === "password"
                ? "bg-blue-500/15 text-blue-600 dark:text-cyan-300 border border-blue-500/35"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Password</span>
          </button>
        </div>

        {/* Error / Status Banner */}
        {error && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-2xl bg-rose-500/12 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-medium text-center"
          >
            {error}
          </div>
        )}
        {statusMessage && !error && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium text-center">
            {statusMessage}
          </div>
        )}

        {/* Animated Form Body */}
        <div ref={formBodyRef} className="fg-auth-stagger">
          {method === "otp" && otpStep === "email" && (
            <form onSubmit={handleSendOtp} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Work Email
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyst@company.com"
                    className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-white/70 dark:bg-slate-950/60 border border-slate-200/90 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <TurnstileGuard
                ref={turnstileRef}
                theme={theme === "dark" ? "dark" : "light"}
                action="send-otp"
                onVerify={(tok) => setTurnstileToken(tok)}
                onExpire={() => setTurnstileToken("")}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-2xl font-bold text-sm text-white bg-[#1769FF] hover:bg-[#0E54D6] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Send 4-Digit Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {method === "otp" && otpStep === "verify" && (
            <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep("email");
                    resetMessages();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change email</span>
                </button>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[190px]">
                  {email}
                </span>
              </div>

              {/* Fancy 4-Digit Segmented OTP Input */}
              <div
                ref={otpRowRef}
                className="grid grid-cols-4 gap-3 py-1"
                style={{ perspective: "600px" }}
              >
                {otpDigits.map((digit, idx) => {
                  const isFocused = activeOtpIdx === idx;
                  const isFilled = Boolean(digit);
                  return (
                    <div
                      key={idx}
                      className={`fg-otp-box relative rounded-2xl p-[1.5px] transition-colors duration-200 ${
                        isFocused
                          ? "bg-[#1769FF] dark:bg-[#3B82F6] shadow-[0_0_0_3px_rgba(23,105,255,0.18)]"
                          : isFilled
                            ? "bg-zinc-900 dark:bg-zinc-100"
                            : "bg-zinc-200 dark:bg-zinc-800"
                      }`}
                    >
                      <input
                        ref={(el) => {
                          otpInputRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={4}
                        value={digit}
                        aria-label={`Verification digit ${idx + 1}`}
                        onFocus={() => setActiveOtpIdx(idx)}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-full h-14 rounded-[14px] bg-white/95 dark:bg-slate-950/90 text-center font-mono tabular-nums text-2xl font-extrabold text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={loading || otpDigits.some((d) => !d)}
                className="w-full h-11 rounded-2xl font-bold text-sm text-white bg-[#1769FF] hover:bg-[#0E54D6] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={() => {
                    setOtpStep("email");
                    resetMessages();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-400 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>
                    {resendCooldown > 0
                      ? `Resend available in ${resendCooldown}s`
                      : "Resend 4-digit code"}
                  </span>
                </button>
              </div>
            </form>
          )}

          {method === "password" && (
            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3.5">
              {mode === "signup" && (
                <div>
                  <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Mohit Sharma"
                      className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-white/70 dark:bg-slate-950/60 border border-slate-200/90 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Work Email
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="analyst@company.com"
                    className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-white/70 dark:bg-slate-950/60 border border-slate-200/90 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full h-11 pl-10 pr-10 rounded-2xl bg-white/70 dark:bg-slate-950/60 border border-slate-200/90 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <TurnstileGuard
                ref={turnstileRef}
                theme={theme === "dark" ? "dark" : "light"}
                action={mode === "signup" ? "signup" : "login"}
                onVerify={(tok) => setTurnstileToken(tok)}
                onExpire={() => setTurnstileToken("")}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-2xl font-bold text-sm text-white bg-[#1769FF] hover:bg-[#0E54D6] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] shadow-sm flex items-center justify-center gap-2 transition-colors duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{mode === "signup" ? "Create Account" : "Sign In"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
