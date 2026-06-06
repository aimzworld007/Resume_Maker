import { NextResponse } from "next/server";
import { generateResumeFromPrompt } from "@/lib/openai";
import { checkAiUsageLimit } from "@/lib/ai-usage";
import { aiPromptSchema } from "@/schemas/resume";
import { getOptionalSession } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const session = await getOptionalSession();
    const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
    const limit = checkAiUsageLimit("resume", key, Boolean(session));
    if (!limit.ok) {
      return NextResponse.json({ error: limit.message, manualFallback: true }, { status: 429 });
    }

    const parsed = aiPromptSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten(), manualFallback: true }, { status: 400 });
    }

    const data = await generateResumeFromPrompt(parsed.data.prompt, parsed.data.targetRole, session?.user?.id);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("AI resume generation failed", error);
    return NextResponse.json(
      {
        error: "AI resume generation is unavailable right now. You can continue with manual input and try AI suggestions again later.",
        manualFallback: true
      },
      { status: 503 }
    );
  }
}
