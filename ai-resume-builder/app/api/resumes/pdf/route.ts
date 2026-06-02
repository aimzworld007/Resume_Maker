import { NextResponse } from "next/server";
import { renderResumePdf } from "@/lib/pdf";
import { resumeDataSchema } from "@/schemas/resume";

export async function POST(request: Request) {
  const parsed = resumeDataSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const stream = await renderResumePdf(parsed.data);
  return new Response(stream as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=resume.pdf"
    }
  });
}
