import crypto from "node:crypto";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { sendEmailChangeVerification } from "@/lib/email";
import { hashEmailChangeToken } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().trim().email()
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const limit = rateLimit(`account:email:${session.user.id}`, 3, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many email change requests." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const newEmail = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: newEmail }, select: { id: true } });
  if (existing) {
    return NextResponse.json({ error: "That email address is already in use." }, { status: 409 });
  }

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.$transaction([
    prisma.emailChangeToken.updateMany({
      where: { userId: session.user.id, usedAt: null },
      data: { usedAt: new Date() }
    }),
    prisma.emailChangeToken.create({
      data: {
        userId: session.user.id,
        newEmail,
        tokenHash: hashEmailChangeToken(token),
        expires: new Date(Date.now() + 1000 * 60 * 30)
      }
    })
  ]);

  after(() =>
    sendEmailChangeVerification({ email: newEmail, token }).catch((error) => {
      console.error("Failed to send email change verification", error);
    })
  );

  return NextResponse.json({
    ok: true,
    devVerificationToken: process.env.NODE_ENV === "development" ? token : undefined
  });
}
