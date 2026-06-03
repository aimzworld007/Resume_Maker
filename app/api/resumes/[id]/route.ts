import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildResumeTitle } from "@/lib/resume-title";
import { resumeUpdateSchema } from "@/schemas/resume";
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
  return NextResponse.json({ resume });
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

  const resume = await prisma.resume.update({
    where: { id },
    data: {
      title: parsed.data.data ? buildResumeTitle(parsed.data.data as ResumeData) : existing.title,
      templateId,
      layout: parsed.data.layout,
      data: parsed.data.data,
      versions: parsed.data.data
        ? { create: { data: parsed.data.data, layout: parsed.data.layout ?? existing.layout, note: "API update" } }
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
