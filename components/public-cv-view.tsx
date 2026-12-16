import Link from "next/link";
import { Download, FileX2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { ScaledResumePage } from "@/components/scaled-resume-page";
import type { ResumeData, ResumeLayout } from "@/types/resume";

export function PublicCvView({
  share,
  data,
  layout,
  downloadHref
}: {
  share: {
    title: string;
    slug: string;
    allowDownload: boolean;
    updatedAt: Date;
  };
  data: ResumeData;
  layout: ResumeLayout;
  downloadHref: string;
}) {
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
              <a href={downloadHref}>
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

        <div className="rounded-xl border bg-background p-3 shadow-sm sm:p-6">
          <ScaledResumePage>
            <ResumePreview data={data} layout={layout} />
          </ScaledResumePage>
        </div>
      </main>
    </div>
  );
}

export function UnavailableCv() {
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
