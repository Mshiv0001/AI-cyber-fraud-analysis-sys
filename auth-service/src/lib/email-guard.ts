import { resolveMx } from "node:dns/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const disposableDomains = require("disposable-email-domains") as string[];

const BLOCKED_DOMAINS = new Set<string>(disposableDomains);

/**
 * Rejects malformed, disposable/temporary, or non-routable (zero MX) email addresses
 * before issuing OTPs or creating user accounts.
 */
export async function assertValidNonDisposableEmail(rawEmail: string): Promise<void> {
  const email = (rawEmail || "").trim().toLowerCase();
  const atIndex = email.lastIndexOf("@");
  if (atIndex <= 0 || atIndex === email.length - 1) {
    throw new Error("Please enter a valid email address.");
  }

  const domain = email.slice(atIndex + 1);
  if (BLOCKED_DOMAINS.has(domain)) {
    throw new Error("Disposable or temporary email addresses are not allowed.");
  }

  const mxRecords = await resolveMx(domain).catch(() => []);
  if (!mxRecords || mxRecords.length === 0) {
    throw new Error("This email domain cannot receive mail.");
  }
}
