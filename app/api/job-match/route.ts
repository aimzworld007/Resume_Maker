import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { analyzeAts } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { checkAiUsageLimit } from "@/lib/ai-usage";
import { atsSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Login required for job matching." }, { status: 401 });
  }

  const limit = checkAiUsageLimit("job-match", session.user.id, true);
  if (!limit.ok) return NextResponse.json({ error: limit.message }, { status: 429 });

  const parsed = atsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const resume = parsed.data.resumeId
    ? await prisma.resume.findFirst({ where: { id: parsed.data.resumeId, userId: session.user.id } })
    : null;
  const data = (parsed.data.data ?? resume?.data) as ResumeData | undefined;
  if (!data) return NextResponse.json({ error: "Resume data required." }, { status: 400 });

  const report = await analyzeAts(data, parsed.data.jobDescription, session.user.id);
  return NextResponse.json({
    matchScore: report.score,
    recommendations: report.findings
  });
}
