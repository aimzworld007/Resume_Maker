import { NextResponse } from "next/server";
import { z } from "zod";
import { checkAiUsageLimit } from "@/lib/ai-usage";
import { getOptionalSession } from "@/lib/session";
import { generateExperienceBullets } from "@/lib/openai";

const schema = z.object({
  role: z.string().trim().min(2).max(160),
  company: z.string().trim().max(160).optional(),
  achievements: z.string().trim().max(1200).optional(),
  metrics: z.string().trim().max(500).optional(),
  targetRole: z.string().trim().max(160).optional(),
  tone: z.enum(["professional", "concise", "executive", "technical", "fresher"]).default("professional")
});

export async function POST(request: Request) {
  const session = await getOptionalSession();
  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = checkAiUsageLimit("bullets", key, Boolean(session));
  if (!limit.ok) return NextResponse.json({ error: limit.message }, { status: 429 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await generateExperienceBullets(parsed.data, session?.user?.id);
  return NextResponse.json(result);
}
