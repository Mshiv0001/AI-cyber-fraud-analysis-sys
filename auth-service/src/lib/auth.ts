import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { captcha, emailOTP, oneTap } from "better-auth/plugins";
import { Resend } from "resend";
import { db } from "../db/index.js";
import * as schema from "../db/schema.js";
import { assertValidNonDisposableEmail } from "./email-guard.js";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const turnstileSecret =
  process.env.TURNSTILE_SECRET_KEY ||
  (process.env.NODE_ENV !== "production"
    ? "1x0000000000000000000000000000000AA"
    : "");

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  secret:
    process.env.BETTER_AUTH_SECRET ||
    "dev-only-change-this-to-a-32-byte-random-secret-key",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:5173",
  trustedOrigins: [
    "http://localhost:5173",
    "http://localhost:3000",
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 30,
  },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          await assertValidNonDisposableEmail(user.email);
        },
      },
    },
  },
  plugins: [
    oneTap(),
    captcha({
      provider: "cloudflare-turnstile",
      secretKey: turnstileSecret,
      endpoints: [
        "/sign-in/email",
        "/sign-up/email",
        "/sign-in/email-otp",
        "/email-otp/send-verification-otp",
      ],
    }),
    emailOTP({
      otpLength: 4,
      expiresIn: 300,
      async sendVerificationOTP({ email, otp, type }) {
        await assertValidNonDisposableEmail(email);

        const subject =
          type === "sign-in"
            ? "Your FraudGuard sign-in code"
            : "Verify your FraudGuard email";

        if (resend) {
          await resend.emails.send({
            from: process.env.EMAIL_FROM || "FraudGuard <onboarding@resend.dev>",
            to: email,
            subject,
            html: `<div style="font-family:Inter,sans-serif;padding:24px;background:#060A13;color:#F8FAFC;border-radius:16px">
              <h2 style="margin:0 0 8px">FraudGuard Verification Code</h2>
              <p style="color:#94A3B8;margin:0 0 20px">Enter this 4-digit code to continue. It expires in 5 minutes.</p>
              <div style="font-size:32px;font-weight:800;letter-spacing:10px;color:#38BDF8;font-family:monospace">${otp}</div>
            </div>`,
          });
          return;
        }

        if (process.env.NODE_ENV !== "production") {
          console.info(`[FraudGuard Auth][DEV OTP] ${email} (${type}): ${otp}`);
        } else {
          throw new Error("Email provider is not configured (missing RESEND_API_KEY).");
        }
      },
    }),
  ],
});
