import { NextResponse } from "next/server";
import { z } from "zod";
import { checkAiUsageLimit } from "@/lib/ai-usage";
import { suggestResumeField } from "@/lib/openai";
import { getOptionalSession } from "@/lib/session";
import { resumeDataSchema } from "@/schemas/resume";

const schema = z.object({
  fieldLabel: z.string().trim().min(2).max(120),
  currentValue: z.string().trim().max(3000).optional(),
  section: z.string().trim().max(80).optional(),
  targetRole: z.string().trim().max(160).optional(),
  resume: resumeDataSchema.optional()
});

export async function POST(request: Request) {
  try {
    const session = await getOptionalSession();
    const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
    const limit = checkAiUsageLimit("rewrite", key, Boolean(session));
    if (!limit.ok) return NextResponse.json({ error: limit.message, manualFallback: true }, { status: 429 });

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten(), manualFallback: true }, { status: 400 });
    }

    const result = await suggestResumeField(parsed.data, session?.user?.id);
    return NextResponse.json(result);
  } catch (error) {
    console.error("AI field suggestion failed", error);
    return NextResponse.json(
      {
        error: "AI suggestion is unavailable right now. Continue manually and try again later.",
        manualFallback: true
      },
      { status: 503 }
    );
  }
}
