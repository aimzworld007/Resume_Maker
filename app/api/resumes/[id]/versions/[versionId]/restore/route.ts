import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildResumeTitle } from "@/lib/resume-title";
import { ResumeData } from "@/types/resume";

export async function POST(_: Request, { params }: { params: Promise<{ id: string; versionId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id, versionId } = await params;
  const version = await prisma.resumeVersion.findFirst({
    where: {
      id: versionId,
      resume: {
        id,
        userId: session.user.id,
        isArchived: false
      }
    }
  });

  if (!version) return NextResponse.json({ error: "Version not found." }, { status: 404 });

  const data = version.data as Prisma.InputJsonValue;
  const resume = await prisma.resume.update({
    where: { id },
    data: {
      title: buildResumeTitle(version.data as unknown as ResumeData),
      layout: version.layout,
      data,
      versions: {
        create: {
          data,
          layout: version.layout,
          note: `Restored version from ${version.createdAt.toISOString().slice(0, 10)}`
        }
      }
    }
  });

  return NextResponse.json({ resume });
}
