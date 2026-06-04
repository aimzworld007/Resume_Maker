import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, hashPasswordResetToken } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
  otp: z.string().regex(/^\d{6}$/, "Enter the six-digit code."),
  password: z.string().min(8).max(128)
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const limit = rateLimit(`reset:${ip}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const emailLimit = rateLimit(`reset:${email}`, 5, 10 * 60_000);
  if (!emailLimit.ok) {
    return NextResponse.json({ error: "Too many attempts. Request a new code." }, { status: 429 });
  }

  const token = await prisma.passwordResetToken.findFirst({
    where: {
      email,
      tokenHash: hashPasswordResetToken(parsed.data.otp),
      usedAt: null,
      expires: { gt: new Date() }
    },
    select: { id: true }
  });

  if (!token) {
    return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
  }

  const usedAt = new Date();
  await prisma.$transaction([
    prisma.user.update({
      where: { email },
      data: { passwordHash: await hashPassword(parsed.data.password) }
    }),
    prisma.passwordResetToken.updateMany({
      where: { email, usedAt: null },
      data: { usedAt }
    })
  ]);

  return NextResponse.json({ ok: true });
}
