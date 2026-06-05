import { NextResponse } from "next/server";
import { z } from "zod";
import { checkAiUsageLimit } from "@/lib/ai-usage";
import { suggestAtsKeywords } from "@/lib/openai";
import { getOptionalSession } from "@/lib/session";
import { resumeDataSchema } from "@/schemas/resume";

const schema = z.object({
  data: resumeDataSchema.optional(),
  jobDescription: z.string().trim().min(20).max(10000)
});

export async function POST(request: Request) {
  const session = await getOptionalSession();
  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = checkAiUsageLimit("keywords", key, Boolean(session));
  if (!limit.ok) return NextResponse.json({ error: limit.message }, { status: 429 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await suggestAtsKeywords(parsed.data, session?.user?.id);
  return NextResponse.json(result);
}
