import type { Metadata } from "next";
import { PublicCvView, UnavailableCv } from "@/components/public-cv-view";
import { prisma } from "@/lib/prisma";
import { resolveResumeDataAssetsForPdf } from "@/lib/resume-assets";
import { isResumeShareAvailable, parseResumeShareSnapshot } from "@/lib/resume-share";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shared CV | BuildCV.online",
  description: "A CV shared through BuildCV.online.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false
    }
  }
};

export default async function PublicCvPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const share = await prisma.resumeShare.findUnique({
    where: { slug },
    include: {
      resume: {
        select: { userId: true }
      }
    }
  });

  if (!share || share.permanentUserId || !isResumeShareAvailable(share)) {
    return <UnavailableCv />;
  }

  const snapshot = parseResumeShareSnapshot(share.snapshot, share.layout);
  if (!snapshot) {
    return <UnavailableCv />;
  }

  await prisma.$executeRaw`
    UPDATE "resume_shares"
    SET "viewCount" = "viewCount" + 1,
        "lastViewedAt" = CURRENT_TIMESTAMP
    WHERE "id" = ${share.id}
  `;

  const data = await resolveResumeDataAssetsForPdf(snapshot.data, share.resume.userId);

  return (
    <PublicCvView
      share={share}
      data={data}
      layout={snapshot.layout}
      downloadHref={`/api/public/cv/${encodeURIComponent(share.slug)}/pdf`}
    />
  );
}
