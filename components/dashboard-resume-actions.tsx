"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CopyPlus, Download, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PdfThankYouDialog } from "@/components/pdf-thank-you-dialog";
import { ResumeShareControls, type ResumeShareSummary } from "@/components/resume-share-controls";
import { ResumeVersionHistory } from "@/components/resume-version-history";
import { trackEvent } from "@/lib/track-event";

export function DashboardResumeActions({
  resumeId,
  username,
  share
}: {
  resumeId: string;
  username: string;
  share?: ResumeShareSummary | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPdfThankYouOpen, setIsPdfThankYouOpen] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [targetCompany, setTargetCompany] = useState("");

  function archiveResume() {
    startTransition(async () => {
      const response = await fetch(`/api/resumes/${resumeId}`, { method: "DELETE" });
      if (response.ok) {
        router.refresh();
      }
    });
  }

  async function downloadPdf() {
    setPdfError("");
    setIsDownloading(true);
    try {
      const response = await fetch(`/api/resumes/${resumeId}/pdf`);
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setPdfError(typeof body?.error === "string" ? body.error : "Unable to generate the PDF. Please try again.");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = getDownloadFilename(response.headers.get("content-disposition"));
      anchor.click();
      URL.revokeObjectURL(url);
      trackEvent("cv_downloaded", resumeId);
      setIsPdfThankYouOpen(true);
    } catch {
      setPdfError("Unable to generate the PDF. Please check your connection and try again.");
    } finally {
      setIsDownloading(false);
    }
  }

  async function updateProfile() {
    setProfileMessage("");
    const response = await fetch(`/api/profile/from-resume/${resumeId}`, { method: "POST" });
    const body = await response.json().catch(() => null);
    setProfileMessage(response.ok ? "Profile updated from this resume." : body?.error ?? "Unable to update profile.");
  }

  function duplicateResume() {
    startTransition(async () => {
      const response = await fetch(`/api/resumes/${resumeId}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole, company: targetCompany })
      });
      const body = await response.json().catch(() => null);
      if (response.ok) {
        setProfileMessage("Resume duplicated for the new target.");
        setTargetRole("");
        setTargetCompany("");
        router.push(`/builder/${body.resume.id}`);
        router.refresh();
        return;
      }

      setProfileMessage(body?.error ?? "Unable to duplicate resume.");
    });
  }

  return (
    <>
      <PdfThankYouDialog open={isPdfThankYouOpen} onOpenChange={setIsPdfThankYouOpen} />
      <div className="grid grid-cols-2 gap-2">
        <Button asChild size="lg" className="h-12 rounded-full">
          <Link href={`/builder/${resumeId}`}><Pencil className="h-4 w-4" /> Edit CV</Link>
        </Button>
        <Button type="button" size="lg" variant="outline" className="h-12 rounded-full" disabled={isDownloading} onClick={downloadPdf}>
          <Download className="h-4 w-4" /> {isDownloading ? "Making PDF..." : "Download"}
        </Button>
      </div>
      <details className="mt-2 rounded-md border">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center text-sm font-medium text-muted-foreground">
          More options
        </summary>
        <div className="grid gap-2 border-t p-3 sm:grid-cols-2">
          <ResumeVersionHistory resumeId={resumeId} />
          <Button type="button" variant="outline" onClick={updateProfile}>
            <RefreshCw className="h-4 w-4" /> Update Profile
          </Button>
          <ResumeShareControls resumeId={resumeId} username={username} initialShare={share} />
          <Button type="button" variant="ghost" disabled={isPending} onClick={archiveResume}>
            <Trash2 className="h-4 w-4" />
            Archive
          </Button>
        </div>
      </details>
      <details className="mt-2 rounded-md border">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center text-sm font-medium text-muted-foreground">
          Duplicate for a job
        </summary>
        <div className="grid gap-2 border-t p-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Input placeholder="Target role" value={targetRole} onChange={(event) => setTargetRole(event.target.value)} />
          <Input placeholder="Company" value={targetCompany} onChange={(event) => setTargetCompany(event.target.value)} />
        </div>
        <Button type="button" variant="outline" disabled={isPending} onClick={duplicateResume}>
          <CopyPlus className="h-4 w-4" />
          Duplicate CV
        </Button>
        </div>
      </details>
      {pdfError ? <p className="mt-2 text-sm text-destructive">{pdfError}</p> : null}
      {profileMessage ? <p className="mt-2 text-sm text-muted-foreground">{profileMessage}</p> : null}
    </>
  );
}

function getDownloadFilename(contentDisposition: string | null) {
  const utf8Match = contentDisposition?.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      return utf8Match[1];
    }
  }

  return contentDisposition?.match(/filename="?([^";]+)"?/i)?.[1] ?? "resume.pdf";
}
