import { NextResponse } from "next/server";
import { generateResumeFromPrompt } from "@/lib/openai";
import { rateLimit } from "@/lib/rate-limit";
import { aiPromptSchema } from "@/schemas/resume";
import { getOptionalSession } from "@/lib/session";

export async function POST(request: Request) {
  const session = await getOptionalSession();
  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = rateLimit(`ai:resume:${key}`, session ? 20 : 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "AI limit reached. Please try again later." }, { status: 429 });
  }

  const parsed = aiPromptSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = await generateResumeFromPrompt(parsed.data.prompt, parsed.data.targetRole, session?.user?.id);
  return NextResponse.json({ data });
}
