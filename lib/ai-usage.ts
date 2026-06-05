import { rateLimit } from "@/lib/rate-limit";

export type AiUsageFeature =
  | "resume"
  | "rewrite"
  | "ats"
  | "cover"
  | "job-match"
  | "bullets"
  | "keywords"
  | "translate"
  | "template";

const defaultAuthenticatedLimit = 40;
const defaultGuestLimit = 8;
const windowMs = 24 * 60 * 60 * 1000;

function getLimit(name: string, fallback: number) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function checkAiUsageLimit(feature: AiUsageFeature, key: string, authenticated: boolean) {
  const totalLimit = getLimit(
    authenticated ? "AI_DAILY_USER_LIMIT" : "AI_DAILY_GUEST_LIMIT",
    authenticated ? defaultAuthenticatedLimit : defaultGuestLimit
  );
  const featureLimit = getLimit(
    `AI_DAILY_${feature.toUpperCase().replace(/-/g, "_")}_LIMIT`,
    Math.max(1, Math.ceil(totalLimit / 2))
  );
  const total = rateLimit(`ai:daily:${key}`, totalLimit, windowMs);
  if (!total.ok) {
    return { ok: false, remaining: 0, resetAt: total.resetAt, message: "Daily AI usage limit reached." };
  }

  const scoped = rateLimit(`ai:daily:${feature}:${key}`, featureLimit, windowMs);
  if (!scoped.ok) {
    return { ok: false, remaining: 0, resetAt: scoped.resetAt, message: `${feature} AI limit reached.` };
  }

  return { ok: true, remaining: Math.min(total.remaining, scoped.remaining), resetAt: scoped.resetAt };
}
