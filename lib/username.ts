import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

export const usernamePattern = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/;

const reservedUsernames = new Set([
  "admin",
  "api",
  "builder",
  "cv",
  "dashboard",
  "donate",
  "forgot-password",
  "login",
  "pricing",
  "profile",
  "register",
  "reset-password",
  "resume-tools",
  "settings",
  "templates"
]);

export function normalizeUsername(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/g, "");
}

export function validateUsername(value: string) {
  const username = normalizeUsername(value);
  if (username.length < 3 || !usernamePattern.test(username)) {
    return { username, error: "Use 3 to 30 lowercase letters, numbers, or hyphens." };
  }
  if (reservedUsernames.has(username)) {
    return { username, error: "This username is reserved. Choose another one." };
  }
  return { username, error: null };
}

export async function createUniqueUsername(name?: string | null) {
  const normalizedName = normalizeUsername(name ?? "");
  const base = normalizedName.length >= 3 && !reservedUsernames.has(normalizedName)
    ? normalizedName
    : "user";

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const suffix = attempt === 0 ? "" : `-${randomBytes(3).toString("hex")}`;
    const username = `${base.slice(0, 30 - suffix.length)}${suffix}`;
    const existing = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!existing) return username;
  }

  throw new Error("Unable to create a unique username.");
}

export async function ensureUserUsername(userId: string, name?: string | null) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { username: true, name: true }
  });
  if (!user) throw new Error("User not found.");
  if (user.username) return user.username;

  const username = await createUniqueUsername(name ?? user.name);
  await prisma.user.update({
    where: { id: userId },
    data: { username }
  });
  return username;
}
