"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Download, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PdfThankYouDialog } from "@/components/pdf-thank-you-dialog";

export function DashboardResumeActions({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPdfThankYouOpen, setIsPdfThankYouOpen] = useState(false);

  function archiveResume() {
    startTransition(async () => {
      const response = await fetch(`/api/resumes/${resumeId}`, { method: "DELETE" });
      if (response.ok) {
        router.refresh();
      }
    });
  }

  async function downloadPdf() {
    setIsDownloading(true);
    try {
      const response = await fetch(`/api/resumes/${resumeId}/pdf`);
      if (!response.ok) return;
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "resume.pdf";
      anchor.click();
      URL.revokeObjectURL(url);
      setIsPdfThankYouOpen(true);
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <>
      <PdfThankYouDialog open={isPdfThankYouOpen} onOpenChange={setIsPdfThankYouOpen} />
      <div className="grid gap-2 sm:grid-cols-3">
        <Button asChild variant="outline">
          <Link href={`/builder/${resumeId}`}><Pencil className="h-4 w-4" /> Edit</Link>
        </Button>
        <Button type="button" variant="outline" disabled={isDownloading} onClick={downloadPdf}>
          <Download className="h-4 w-4" /> {isDownloading ? "Generating..." : "PDF"}
        </Button>
        <Button type="button" variant="ghost" disabled={isPending} onClick={archiveResume}>
          <Trash2 className="h-4 w-4" />
          Archive
        </Button>
      </div>
    </>
  );
}
