import { NextResponse } from "next/server";
import { getAiConnectionStatus } from "@/lib/openai";
import { getOptionalSession } from "@/lib/session";

export async function GET() {
  const session = await getOptionalSession();
  const status = await getAiConnectionStatus(session?.user?.id);

  return NextResponse.json(status);
}
