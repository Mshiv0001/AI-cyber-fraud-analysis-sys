import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SCRIPT_LOAD_TIMEOUT_MS = 8000;
const DEV_DUMMY_SITE_KEY = "1x00000000000000000000AA";

let scriptLoadPromise = null;

function resolveDefaultSiteKey() {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_TURNSTILE_SITE_KEY) {
    return import.meta.env.VITE_TURNSTILE_SITE_KEY;
  }
  if (typeof import.meta !== "undefined" && import.meta.env?.DEV) {
    return DEV_DUMMY_SITE_KEY;
  }
  return undefined;
}

function loadTurnstileScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Turnstile requires a browser environment."));
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      scriptLoadPromise = null;
      reject(new Error("Turnstile script timed out (possibly blocked by an ad-blocker or firewall)."));
    }, SCRIPT_LOAD_TIMEOUT_MS);

    const finishResolve = () => {
      clearTimeout(timer);
      resolve(window.turnstile);
    };
    const finishReject = (msg) => {
      clearTimeout(timer);
      scriptLoadPromise = null;
      reject(new Error(msg));
    };

    const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", finishResolve, { once: true });
      existing.addEventListener("error", () => finishReject("Failed to load Cloudflare Turnstile script."), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = finishResolve;
    script.onerror = () => finishReject("Failed to load Cloudflare Turnstile script.");
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

/**
 * Self-contained Cloudflare Turnstile widget for React/Vite.
 * Exposes `ref.current.reset()` for post-submit single-use token resets.
 */
export const TurnstileGuard = forwardRef(function TurnstileGuard(
  {
    siteKey = resolveDefaultSiteKey(),
    onVerify,
    onExpire,
    onError,
    theme = "auto",
    action,
    className,
  },
  ref
) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [retryCount, setRetryCount] = useState(0);

  const callbacksRef = useRef({ onVerify, onExpire, onError });
  callbacksRef.current = { onVerify, onExpire, onError };

  useImperativeHandle(ref, () => ({
    reset() {
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
      callbacksRef.current.onExpire?.();
    },
  }));

  useEffect(() => {
    if (!siteKey) {
      setStatus("error");
      callbacksRef.current.onError?.(
        new Error("Missing Turnstile siteKey (VITE_TURNSTILE_SITE_KEY).")
      );
      return;
    }

    let cancelled = false;
    setStatus("loading");

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current || !turnstile) return;

        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          ...(action ? { action } : {}),
          callback: (token) => {
            setStatus("ready");
            callbacksRef.current.onVerify?.(token);
          },
          "expired-callback": () => {
            callbacksRef.current.onExpire?.();
            if (widgetIdRef.current !== null) {
              turnstile.reset(widgetIdRef.current);
            }
          },
          "error-callback": (errorCode) => {
            setStatus("error");
            callbacksRef.current.onError?.(errorCode);
          },
        });
        setStatus("ready");
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus("error");
          callbacksRef.current.onError?.(err);
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, theme, action, retryCount]);

  return (
    <div className={className}>
      <div ref={containerRef} className="flex justify-center min-h-[65px]" />
      {status === "error" && (
        <div role="alert" className="mt-2 text-xs text-amber-600 dark:text-amber-400 text-center">
          <span>Verification widget failed to load. </span>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="underline font-semibold cursor-pointer"
          >
            Retry verification
          </button>
        </div>
      )}
    </div>
  );
});

export function withTurnstileHeader(token, headers = {}) {
  return {
    ...headers,
    ...(token ? { "x-captcha-response": token, "X-Turnstile-Token": token } : {}),
  };
}

export default TurnstileGuard;
