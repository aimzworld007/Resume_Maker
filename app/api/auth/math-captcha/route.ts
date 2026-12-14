import { NextResponse } from "next/server";
import { createMathCaptcha } from "@/lib/math-captcha";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(createMathCaptcha(), {
    headers: { "Cache-Control": "no-store" }
  });
}
