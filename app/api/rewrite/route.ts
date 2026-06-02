import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { rewriteResumeSection } from "@/lib/openai";
import { isPremium } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  text: z.string().trim().min(10).max(3000),
  targetRole: z.string().trim().max(160).optional(),
  tone: z.enum(["concise", "executive", "technical"]).default("concise")
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Login required for AI rewrite." }, { status: 401 });
  }

  const subscriptions = await prisma.subscription.findMany({ where: { userId: session.user.id } });
  if (!isPremium(subscriptions)) {
    return NextResponse.json({ error: "Premium subscription required." }, { status: 403 });
  }

  const limit = rateLimit(`rewrite:${session.user.id}`, 30, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Rewrite limit reached." }, { status: 429 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const text = await rewriteResumeSection(parsed.data);
  return NextResponse.json({ text });
}
