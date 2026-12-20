import { createAuthClient } from "better-auth/react";
import { emailOTPClient, oneTapClient } from "better-auth/client/plugins";

const GOOGLE_CLIENT_ID =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_GOOGLE_CLIENT_ID) || "";

export const hasGoogleOneTap = Boolean(GOOGLE_CLIENT_ID);

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? `${window.location.origin}/api/auth`
      : "http://localhost:5173/api/auth",
  plugins: [
    emailOTPClient(),
    ...(GOOGLE_CLIENT_ID
      ? [
          oneTapClient({
            clientId: GOOGLE_CLIENT_ID,
            autoSelect: false,
            cancelOnTapOutside: true,
            context: "signin",
          }),
        ]
      : []),
  ],
});

/**
 * Normalizes a Better Auth user into FraudGuard's dashboard user shape.
 */
export function normalizeAuthUser(user) {
  if (!user) return null;
  const name = user.name || user.email?.split("@")[0] || "Analyst";
  const parts = name.trim().split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();

  return {
    id: user.id,
    email: user.email,
    name,
    role: "Fraud Analyst",
    initials,
    department: "Real-Time UPI Defense",
    image: user.image || null,
  };
}
