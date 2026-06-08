import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { renderResumePdf } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";
import { resolveResumeDataAssetsForPdf } from "@/lib/resume-assets";
import { parseSavedResumeForPdf } from "@/lib/resume-pdf";
import { buildResumePdfFilename } from "@/lib/resume-title";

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

  const parsed = parseSavedResumeForPdf(resume.data, resume.layout);
  if (!parsed) {
    return NextResponse.json(
      { error: "This saved resume contains invalid data. Open it in the builder, correct the highlighted fields, and save it again." },
      { status: 422 }
    );
  }

  const data = await resolveResumeDataAssetsForPdf(parsed.data, session.user.id);
  const stream = await renderResumePdf(data, parsed.layout);
  await prisma.$executeRaw`
    UPDATE "resumes"
    SET "pdfDownloadCount" = "pdfDownloadCount" + 1
    WHERE "id" = ${resume.id}
  `;

  return new Response(stream as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${buildResumePdfFilename(data)}"`
    }
  });
}
