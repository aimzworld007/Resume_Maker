import { NextResponse } from "next/server";
import { getFeatureFlags } from "@/lib/edge-config";
import { generateInterviewPrep } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { getOptionalSession } from "@/lib/session";
import { atsSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function POST(request: Request) {
  const session = await getOptionalSession();
  const features = await getFeatureFlags();

  if (!features.ats) {
    return NextResponse.json({ error: "Interview prep is currently unavailable." }, { status: 403 });
  }

  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = rateLimit(`interview-prep:${key}`, session ? 20 : 5, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Interview prep limit reached." }, { status: 429 });

  const parsed = atsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const resume = session?.user?.id && parsed.data.resumeId
    ? await prisma.resume.findFirst({ where: { id: parsed.data.resumeId, userId: session.user.id } })
    : null;
  const data = (parsed.data.data ?? resume?.data) as ResumeData | undefined;
  if (!data) return NextResponse.json({ error: "Resume data required." }, { status: 400 });

  const prep = await generateInterviewPrep(
    { data, jobDescription: parsed.data.jobDescription },
    session?.user?.id
  );

  return NextResponse.json({ prep });
}
