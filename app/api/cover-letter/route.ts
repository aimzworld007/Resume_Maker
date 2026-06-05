import { NextResponse } from "next/server";
import { generateCoverLetter } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getFeatureFlags } from "@/lib/edge-config";
import { getOptionalSession } from "@/lib/session";
import { coverLetterSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function POST(request: Request) {
  const session = await getOptionalSession();

  const features = await getFeatureFlags();

  if (!features.coverLetters) {
    return NextResponse.json({ error: "Cover letters are currently unavailable." }, { status: 403 });
  }

  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = rateLimit(`cover:${key}`, session ? 20 : 5, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Cover letter limit reached." }, { status: 429 });

  const parsed = coverLetterSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const resume = session?.user?.id && parsed.data.resumeId
    ? await prisma.resume.findFirst({ where: { id: parsed.data.resumeId, userId: session.user.id } })
    : null;
  const data = (parsed.data.data ?? resume?.data) as ResumeData | undefined;
  if (!data) return NextResponse.json({ error: "Resume data required." }, { status: 400 });

  const content = await generateCoverLetter({
    data,
    jobTitle: parsed.data.jobTitle,
    company: parsed.data.company,
    jobDescription: parsed.data.jobDescription
  }, session?.user?.id);

  const coverLetter = session?.user?.id
    ? await prisma.coverLetter.create({
        data: {
          userId: session.user.id,
          resumeId: resume?.id,
          jobTitle: parsed.data.jobTitle,
          company: parsed.data.company,
          jobDescription: parsed.data.jobDescription,
          content
        }
      })
    : { content };

  return NextResponse.json({ coverLetter });
}
