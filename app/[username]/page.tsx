import type { Metadata } from "next";
import { PublicCvView, UnavailableCv } from "@/components/public-cv-view";
import { prisma } from "@/lib/prisma";
import { resolveResumeDataAssetsForPdf } from "@/lib/resume-assets";
import { isResumeShareAvailable, parseResumeShareSnapshot } from "@/lib/resume-share";
import { normalizeUsername } from "@/lib/username";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shared CV | BuildCV.online",
  description: "A CV shared through BuildCV.online.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function UsernameCvPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const normalized = normalizeUsername(username);
  if (normalized !== username) {
    return <UnavailableCv />;
  }

  const share = await prisma.resumeShare.findFirst({
    where: {
      permanentUser: { username }
    },
    include: {
      resume: {
        select: { userId: true }
      }
    }
  });

  if (!share || !isResumeShareAvailable(share)) {
    return <UnavailableCv />;
  }

  const snapshot = parseResumeShareSnapshot(share.snapshot, share.layout);
  if (!snapshot) {
    return <UnavailableCv />;
  }

  await prisma.resumeShare.update({
    where: { id: share.id },
    data: {
      viewCount: { increment: 1 },
      lastViewedAt: new Date()
    }
  });

  const data = await resolveResumeDataAssetsForPdf(snapshot.data, share.resume.userId);
  return (
    <PublicCvView
      share={share}
      data={data}
      layout={snapshot.layout}
      downloadHref={`/api/public/user/${encodeURIComponent(username)}/pdf`}
    />
  );
}
