import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { assertResumePhotoOwnership, prepareResumeDataForStorage, storeInlineResumePhoto } from "@/lib/resume-assets";
import { buildResumeTitle } from "@/lib/resume-title";
import { resumeCreateSchema } from "@/schemas/resume";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const resumes = await prisma.resume.findMany({
    where: { userId: session.user.id, isArchived: false },
    include: { template: true },
    orderBy: { updatedAt: "desc" }
  });

  return NextResponse.json({ resumes });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Guests cannot save resumes." }, { status: 401 });
  }

  const limit = rateLimit(`resume:create:${session.user.id}`, 30, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  const parsed = resumeCreateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  let resumeData = parsed.data.data;
  try {
    resumeData = await storeInlineResumePhoto(resumeData, session.user.id);
    await assertResumePhotoOwnership(resumeData, session.user.id);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid profile photo." }, { status: 400 });
  }

  const storedData = prepareResumeDataForStorage(resumeData);
  const template = parsed.data.templateId
    ? await prisma.template.findFirst({
        where: { OR: [{ id: parsed.data.templateId }, { slug: parsed.data.templateId }] }
      })
    : null;

  const resume = await prisma.resume.create({
    data: {
      userId: session.user.id,
      title: buildResumeTitle(storedData),
      templateId: template?.id ?? null,
      layout: parsed.data.layout,
      data: storedData,
      versions: {
        create: {
          data: storedData,
          layout: parsed.data.layout,
          note: "API create"
        }
      }
    }
  });

  return NextResponse.json({ resume }, { status: 201 });
}
