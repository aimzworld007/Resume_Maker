import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const targetRole = typeof body?.targetRole === "string" ? body.targetRole.trim() : "";
  const company = typeof body?.company === "string" ? body.company.trim() : "";
  const source = await prisma.resume.findFirst({
    where: { id, userId: session.user.id, isArchived: false }
  });

  if (!source) return NextResponse.json({ error: "Resume not found." }, { status: 404 });

  const suffix = [targetRole, company].filter(Boolean).join(" at ");
  const title = suffix ? `${source.title} - ${suffix}` : `${source.title} Copy`;
  const data = source.data as Prisma.InputJsonValue;
  const resume = await prisma.resume.create({
    data: {
      userId: session.user.id,
      templateId: source.templateId,
      title: title.slice(0, 120),
      layout: source.layout,
      data,
      versions: {
        create: {
          data,
          layout: source.layout,
          note: "Duplicated from existing resume"
        }
      }
    }
  });

  return NextResponse.json({ resume });
}
