import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { rewriteStructuredSection } from "@/lib/openai";
import { checkAiUsageLimit } from "@/lib/ai-usage";

const schema = z.object({
  text: z.string().trim().min(10).max(3000),
  targetRole: z.string().trim().max(160).optional(),
  tone: z.enum(["professional", "concise", "executive", "technical", "fresher"]).default("professional"),
  section: z.enum(["summary", "experience", "skills", "education", "projects", "certifications", "other"]).default("other")
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Login required for AI rewrite." }, { status: 401 });
  }

  const limit = checkAiUsageLimit("rewrite", session.user.id, true);
  if (!limit.ok) return NextResponse.json({ error: limit.message }, { status: 429 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await rewriteStructuredSection(parsed.data, session.user.id);
  return NextResponse.json(result);
}
