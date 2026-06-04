import crypto from "node:crypto";
import { hash } from "bcryptjs";

export const PASSWORD_HASH_ROUNDS = 10;

export function hashPassword(password: string) {
  return hash(password, PASSWORD_HASH_ROUNDS);
}

export function hashPasswordResetToken(token: string) {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "development-password-reset-secret";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export function hashEmailChangeToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
