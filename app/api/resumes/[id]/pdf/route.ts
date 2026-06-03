import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { renderResumePdf } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";
import { buildResumePdfFilename } from "@/lib/resume-title";
import { ResumeData, ResumeLayout } from "@/types/resume";

const layouts: ResumeLayout[] = ["modern", "classic", "compact", "corporate", "executive"];

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await params;
  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id }
  });

  if (!resume) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const layout = layouts.includes(resume.layout as ResumeLayout) ? (resume.layout as ResumeLayout) : "modern";
  const data = resume.data as ResumeData;
  const stream = await renderResumePdf(data, layout);
  return new Response(stream as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${buildResumePdfFilename(data)}"`
    }
  });
}
