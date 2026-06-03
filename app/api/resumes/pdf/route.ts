import { NextResponse } from "next/server";
import { z } from "zod";
import { renderResumePdf } from "@/lib/pdf";
import { buildResumePdfFilename } from "@/lib/resume-title";
import { resumeDataSchema } from "@/schemas/resume";

const pdfRequestSchema = z.union([
  resumeDataSchema.transform((data) => ({ data, layout: "modern" as const })),
  z.object({
    data: resumeDataSchema,
    layout: z.enum(["modern", "classic", "compact", "corporate", "executive"]).default("modern")
  })
]);

export async function POST(request: Request) {
  const parsed = pdfRequestSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const stream = await renderResumePdf(parsed.data.data, parsed.data.layout);
  return new Response(stream as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${buildResumePdfFilename(parsed.data.data)}"`
    }
  });
}
