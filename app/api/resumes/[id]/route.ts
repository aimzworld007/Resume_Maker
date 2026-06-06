import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  assertResumePhotoOwnership,
  hydrateResumeDataAssets,
  prepareResumeDataForStorage,
  storeInlineResumePhoto
} from "@/lib/resume-assets";
import { buildResumeTitle } from "@/lib/resume-title";
import { resumeDataSchema, resumeUpdateSchema } from "@/schemas/resume";
import { ResumeData } from "@/types/resume";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id },
    include: { template: true, versions: { orderBy: { createdAt: "desc" }, take: 10 } }
  });

  if (!resume) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const parsedData = resumeDataSchema.safeParse(resume.data);
  return NextResponse.json({
    resume: {
      ...resume,
      data: parsedData.success ? hydrateResumeDataAssets(parsedData.data) : resume.data
    }
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const parsed = resumeUpdateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  if (parsed.data.data) {
    try {
      parsed.data.data = await storeInlineResumePhoto(parsed.data.data, session.user.id);
      await assertResumePhotoOwnership(parsed.data.data, session.user.id);
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid profile photo." }, { status: 400 });
    }
  }

  const { id } = await params;
  const existing = await prisma.resume.findFirst({ where: { id, userId: session.user.id } });
  if (!existing) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const template = parsed.data.templateId
    ? await prisma.template.findFirst({
        where: { OR: [{ id: parsed.data.templateId }, { slug: parsed.data.templateId }] }
      })
    : null;
  const templateId =
    parsed.data.templateId === undefined
      ? undefined
      : parsed.data.templateId === null
        ? null
        : template?.id ?? null;
  const storedData = parsed.data.data ? prepareResumeDataForStorage(parsed.data.data) : undefined;

  const resume = await prisma.resume.update({
    where: { id },
    data: {
      title: storedData ? buildResumeTitle(storedData as ResumeData) : existing.title,
      templateId,
      layout: parsed.data.layout,
      data: storedData,
      versions: storedData
        ? { create: { data: storedData, layout: parsed.data.layout ?? existing.layout, note: "API update" } }
        : undefined
    }
  });

  return NextResponse.json({ resume });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  await prisma.resume.updateMany({
    where: { id, userId: session.user.id },
    data: { isArchived: true }
  });

  return NextResponse.json({ ok: true });
}
