import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { renderResumePdf } from "@/lib/pdf";
import { getPhotoAssetId, resolveResumeDataAssetsForPdf } from "@/lib/resume-assets";
import { buildResumePdfFilename } from "@/lib/resume-title";
import { resumeDataSchema, resumeLayoutSchema } from "@/schemas/resume";

const pdfRequestSchema = z.union([
  resumeDataSchema.transform((data) => ({ data, layout: "modern" as const })),
  z.object({
    data: resumeDataSchema,
    layout: resumeLayoutSchema.default("modern")
  })
]);

export async function POST(request: Request) {
  const parsed = pdfRequestSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const session = getPhotoAssetId(parsed.data.data.personalInfo.photo) ? await auth() : null;
  const data = await resolveResumeDataAssetsForPdf(parsed.data.data, session?.user?.id);
  const stream = await renderResumePdf(data, parsed.data.layout);
  return new Response(stream as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${buildResumePdfFilename(data)}"`
    }
  });
}
