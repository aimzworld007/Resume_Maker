import crypto from "node:crypto";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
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

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  const token = crypto.randomBytes(32).toString("hex");

  if (user) {
    await prisma.passwordResetToken.create({
      data: {
        email,
        tokenHash: await hash(token, 12),
        expires: new Date(Date.now() + 1000 * 60 * 30)
      }
    });
  }

  return NextResponse.json({
    ok: true,
    devResetToken: process.env.NODE_ENV === "development" ? token : undefined
  });
}
