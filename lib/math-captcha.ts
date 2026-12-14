import crypto from "node:crypto";
import { authSecret } from "@/lib/env";

const secret = authSecret ?? "buildcv-math-captcha-dev-secret";
const ttlMs = 10 * 60 * 1000;

function sign(payload: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createMathCaptcha() {
  // Two 2-digit numbers, sum stays friendly for general users.
  const a = crypto.randomInt(10, 60);
  const b = crypto.randomInt(10, 40);
  const expires = Date.now() + ttlMs;
  const payload = `${a + b}.${expires}`;
  return {
    question: `${a} + ${b} = ?`,
    token: `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`
  };
}

export function verifyMathCaptcha(token?: string | null, answer?: string | null) {
  if (!token || !answer) return false;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return false;

  let payload: string;
  try {
    payload = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return false;
  }

  const expected = sign(payload);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) return false;

  const [expectedAnswer, expires] = payload.split(".");
  if (!expectedAnswer || !expires || Number(expires) < Date.now()) return false;

  return Number(answer.trim()) === Number(expectedAnswer);
}
