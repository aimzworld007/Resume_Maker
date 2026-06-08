import { NextResponse } from "next/server";
import { renderResumePdf } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { resolveResumeDataAssetsForPdf } from "@/lib/resume-assets";
import { isResumeShareAvailable, parseResumeShareSnapshot } from "@/lib/resume-share";
import { buildResumePdfFilename } from "@/lib/resume-title";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ip = getRequestIp(request);
  const limit = rateLimit(`public-cv-pdf:${slug}:${ip}`, 10, 60_000);
  if (!limit.ok) {
    const retryAfter = Math.max(1, Math.ceil(((limit.resetAt ?? Date.now()) - Date.now()) / 1000));
    return NextResponse.json(
      { error: "Too many PDF requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const share = await prisma.resumeShare.findUnique({
    where: { slug },
    include: {
      resume: {
        select: { userId: true }
      }
    }
  });

  if (!share || share.permanentUserId || !isResumeShareAvailable(share)) {
    return NextResponse.json({ error: "This CV is unavailable." }, { status: 404 });
  }
  if (!share.allowDownload) {
    return NextResponse.json({ error: "PDF download is disabled for this CV." }, { status: 403 });
  }

  const snapshot = parseResumeShareSnapshot(share.snapshot, share.layout);
  if (!snapshot) {
    return NextResponse.json({ error: "This CV is unavailable." }, { status: 404 });
  }

  const data = await resolveResumeDataAssetsForPdf(snapshot.data, share.resume.userId);
  const stream = await renderResumePdf(data, snapshot.layout);
  await prisma.$executeRaw`
    UPDATE "resume_shares"
    SET "downloadCount" = "downloadCount" + 1
    WHERE "id" = ${share.id}
  `;

  return new Response(stream as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${buildResumePdfFilename(data)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}

function getRequestIp(request: Request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}
