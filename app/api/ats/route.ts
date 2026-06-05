import { NextResponse } from "next/server";
import { analyzeAts } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getFeatureFlags } from "@/lib/edge-config";
import { getOptionalSession } from "@/lib/session";
import { atsSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function POST(request: Request) {
  const session = await getOptionalSession();

  const features = await getFeatureFlags();

  if (!features.ats) {
    return NextResponse.json({ error: "ATS analysis is currently unavailable." }, { status: 403 });
  }

  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = rateLimit(`ats:${key}`, session ? 20 : 5, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "ATS limit reached." }, { status: 429 });

  const parsed = atsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const resume = session?.user?.id && parsed.data.resumeId
    ? await prisma.resume.findFirst({ where: { id: parsed.data.resumeId, userId: session.user.id } })
    : null;
  const data = (parsed.data.data ?? resume?.data) as ResumeData | undefined;
  if (!data) return NextResponse.json({ error: "Resume data required." }, { status: 400 });

  const report = await analyzeAts(data, parsed.data.jobDescription, session?.user?.id);
  const saved = session?.user?.id
    ? await prisma.atsReport.create({
        data: {
          userId: session.user.id,
          resumeId: resume?.id,
          jobDescription: parsed.data.jobDescription,
          score: report.score,
          findings: report.findings
        }
      })
    : report;

  return NextResponse.json({ report: saved });
}
