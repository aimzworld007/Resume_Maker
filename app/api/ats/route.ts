import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { analyzeAts } from "@/lib/openai";
import { isPremium } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getFeatureFlags, getUsageLimits } from "@/lib/edge-config";
import { atsSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Login required for ATS analysis." }, { status: 401 });
  }

  const [features, limits, subscriptions] = await Promise.all([
    getFeatureFlags(),
    getUsageLimits(),
    prisma.subscription.findMany({ where: { userId: session.user.id } })
  ]);

  if (!features.ats) {
    return NextResponse.json({ error: "ATS analysis is currently unavailable." }, { status: 403 });
  }

  const premium = isPremium(subscriptions);
  if (!premium) {
    const used = await prisma.atsReport.count({ where: { userId: session.user.id } });
    if (used >= limits.freeAtsReports) {
      return NextResponse.json({ error: "Upgrade required for more ATS reports." }, { status: 403 });
    }
  }

  const limit = rateLimit(`ats:${session.user.id}`, premium ? 20 : Math.max(limits.freeAtsReports, 1), 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "ATS limit reached." }, { status: 429 });

  const parsed = atsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const resume = parsed.data.resumeId
    ? await prisma.resume.findFirst({ where: { id: parsed.data.resumeId, userId: session.user.id } })
    : null;
  const data = (parsed.data.data ?? resume?.data) as ResumeData | undefined;
  if (!data) return NextResponse.json({ error: "Resume data required." }, { status: 400 });

  const report = await analyzeAts(data, parsed.data.jobDescription);
  const saved = await prisma.atsReport.create({
    data: {
      userId: session.user.id,
      resumeId: resume?.id,
      jobDescription: parsed.data.jobDescription,
      score: report.score,
      findings: report.findings
    }
  });

  return NextResponse.json({ report: saved });
}
