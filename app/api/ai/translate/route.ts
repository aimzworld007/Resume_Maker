import { NextResponse } from "next/server";
import { z } from "zod";
import { checkAiUsageLimit } from "@/lib/ai-usage";
import { translateResume } from "@/lib/openai";
import { getOptionalSession } from "@/lib/session";
import { resumeDataSchema } from "@/schemas/resume";

const schema = z.object({
  data: resumeDataSchema,
  locale: z.string().trim().min(2).max(80),
  tone: z.enum(["professional", "concise", "executive", "technical", "fresher"]).default("professional")
});

export async function POST(request: Request) {
  const session = await getOptionalSession();
  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = checkAiUsageLimit("translate", key, Boolean(session));
  if (!limit.ok) return NextResponse.json({ error: limit.message }, { status: 429 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = await translateResume(parsed.data, session?.user?.id);
  return NextResponse.json({ data });
}
