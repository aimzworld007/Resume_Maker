import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const type = body?.type;
  const visitorId = typeof body?.visitorId === "string" ? body.visitorId.slice(0, 80) : "";
  if ((type !== "cv_created" && type !== "cv_downloaded") || !visitorId) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const session = await auth().catch(() => null);
  await prisma.analyticsEvent.create({
    data: {
      type,
      visitorId,
      userId: session?.user?.id ?? null,
      resumeId: typeof body?.resumeId === "string" ? body.resumeId.slice(0, 80) : null
    }
  }).catch(() => null);
  return NextResponse.json({ ok: true });
}
