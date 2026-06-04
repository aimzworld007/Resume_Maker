import crypto from "node:crypto";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { sendPasswordResetEmail } from "@/lib/email";
import { hashPasswordResetToken } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email()
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const limit = rateLimit(`forgot:${ip}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const emailLimit = rateLimit(`forgot:${email}`, 3, 10 * 60_000);
  if (!emailLimit.ok) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  const otp = crypto.randomInt(100_000, 1_000_000).toString();

  if (user) {
    await prisma.$transaction([
      prisma.passwordResetToken.updateMany({
        where: { email, usedAt: null },
        data: { usedAt: new Date() }
      }),
      prisma.passwordResetToken.create({
        data: {
          email,
          tokenHash: hashPasswordResetToken(otp),
          expires: new Date(Date.now() + 10 * 60_000)
        }
      })
    ]);

    after(() =>
      sendPasswordResetEmail({ email, otp }).catch((error) => {
        console.error("Failed to send password reset email", error);
      })
    );
  }

  return NextResponse.json({
    ok: true,
    devResetOtp: process.env.NODE_ENV === "development" && user ? otp : undefined
  });
}
