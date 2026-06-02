import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
  token: z.string().min(32),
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

  const email = parsed.data.email.toLowerCase();
  const tokens = await prisma.passwordResetToken.findMany({
    where: {
      email,
      usedAt: null,
      expires: { gt: new Date() }
    },
    orderBy: { createdAt: "desc" }
  });

  let token: (typeof tokens)[number] | undefined;
  for (const candidate of tokens) {
    if (await compare(parsed.data.token, candidate.tokenHash)) {
      token = candidate;
      break;
    }
  }
  if (!token) {
    return NextResponse.json({ error: "Invalid or expired token." }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { email },
      data: { passwordHash: await hash(parsed.data.password, 12) }
    }),
    prisma.passwordResetToken.update({
      where: { id: token.id },
      data: { usedAt: new Date() }
    })
  ]);

  return NextResponse.json({ ok: true });
}
