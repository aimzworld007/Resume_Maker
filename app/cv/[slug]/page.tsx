import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileX2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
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

  if (!share || !isResumeShareAvailable(share)) {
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
    <div className="min-h-screen bg-secondary/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="rounded-md bg-white px-1 py-0.5" aria-label="BuildCV.online home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/buildcv-online-logo.svg" alt="BuildCV.online" className="h-10 w-auto max-w-[220px]" />
          </Link>
          {share.allowDownload ? (
            <Button asChild>
              <a href={`/api/public/cv/${encodeURIComponent(share.slug)}/pdf`}>
                <Download className="h-4 w-4" />
                Download PDF
              </a>
            </Button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-primary">Shared CV</p>
            <h1 className="mt-1 text-2xl font-bold">{share.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Last updated {share.updatedAt.toLocaleDateString()}
            </p>
          </div>
          <Link href="/builder" className="text-sm font-medium text-primary hover:underline">
            Create your CV with BuildCV
          </Link>
        </div>

        <div className="overflow-x-auto rounded-xl border bg-background p-3 shadow-sm sm:p-6">
          <div className="min-w-[680px]">
            <ResumePreview data={data} layout={snapshot.layout} />
          </div>
        </div>
      </main>
    </div>
  );
}

function UnavailableCv() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary/30 px-4">
      <div className="w-full max-w-lg rounded-xl border bg-background p-8 text-center shadow-sm">
        <FileX2 className="mx-auto h-10 w-10 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">This CV is unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The owner may have unpublished the link, rotated it, or set an expiry date.
        </p>
        <Button asChild className="mt-6">
          <Link href="/builder">Create your CV with BuildCV</Link>
        </Button>
      </div>
    </main>
  );
}
