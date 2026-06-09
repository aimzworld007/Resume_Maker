import { NextResponse } from "next/server";
import { z } from "zod";
import { checkAiUsageLimit } from "@/lib/ai-usage";
import { recommendResumeTemplate } from "@/lib/openai";
import { getOptionalSession } from "@/lib/session";
import { resumeDataSchema } from "@/schemas/resume";

const schema = z.object({
  data: resumeDataSchema,
  profession: z.string().trim().max(160).optional()
});

export async function POST(request: Request) {
  const session = await getOptionalSession();
  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = checkAiUsageLimit("template", key, Boolean(session));
  if (!limit.ok) return NextResponse.json({ error: limit.message }, { status: 429 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const recommendation = await recommendResumeTemplate(
    {
      data: parsed.data.data,
      profession: parsed.data.profession
    },
    session?.user?.id
  );
  return NextResponse.json(recommendation);
}
