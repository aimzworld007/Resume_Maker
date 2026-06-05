import { NextResponse } from "next/server";
import { extractCvText } from "@/lib/cv-extract";
import { analyzeResumeQuality, importResumeFromCvText } from "@/lib/openai";
import { rateLimit } from "@/lib/rate-limit";
import { getOptionalSession } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getOptionalSession();
  const key = session?.user?.id ?? request.headers.get("x-forwarded-for") ?? "guest";
  const limit = rateLimit(`cv-analyze:${key}`, session ? 20 : 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "CV analysis limit reached. Please try again later." }, { status: 429 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "CV file is required." }, { status: 400 });
    }

    const text = await extractCvText(file);
    const data = await importResumeFromCvText(text, session?.user?.id);
    const report = await analyzeResumeQuality(data, session?.user?.id);

    return NextResponse.json({ data, report, extractedCharacters: text.length });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to analyze this CV." },
      { status: 400 }
    );
  }
}
