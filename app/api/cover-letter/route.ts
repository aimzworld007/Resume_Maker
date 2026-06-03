import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateCoverLetter } from "@/lib/openai";
import { isPremium } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getFeatureFlags, getUsageLimits } from "@/lib/edge-config";
import { coverLetterSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Login required for cover letters." }, { status: 401 });
  }

  const [features, limits, subscriptions] = await Promise.all([
    getFeatureFlags(),
    getUsageLimits(),
    prisma.subscription.findMany({ where: { userId: session.user.id } })
  ]);

  if (!features.coverLetters) {
    return NextResponse.json({ error: "Cover letters are currently unavailable." }, { status: 403 });
  }

  const premium = isPremium(subscriptions);
  if (!premium) {
    const used = await prisma.coverLetter.count({ where: { userId: session.user.id } });
    if (used >= limits.freeCoverLetters) {
      return NextResponse.json({ error: "Upgrade required for more cover letters." }, { status: 403 });
    }
  }

  const limit = rateLimit(`cover:${session.user.id}`, premium ? 20 : Math.max(limits.freeCoverLetters, 1), 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Cover letter limit reached." }, { status: 429 });

  const parsed = coverLetterSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const resume = parsed.data.resumeId
    ? await prisma.resume.findFirst({ where: { id: parsed.data.resumeId, userId: session.user.id } })
    : null;
  const data = (parsed.data.data ?? resume?.data) as ResumeData | undefined;
  if (!data) return NextResponse.json({ error: "Resume data required." }, { status: 400 });

  const content = await generateCoverLetter({
    data,
    jobTitle: parsed.data.jobTitle,
    company: parsed.data.company,
    jobDescription: parsed.data.jobDescription
  });

  const coverLetter = await prisma.coverLetter.create({
    data: {
      userId: session.user.id,
      resumeId: resume?.id,
      jobTitle: parsed.data.jobTitle,
      company: parsed.data.company,
      jobDescription: parsed.data.jobDescription,
      content
    }
  });

  return NextResponse.json({ coverLetter });
}
