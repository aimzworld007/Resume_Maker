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
      <div className="grid gap-2 sm:grid-cols-2">
        <Button asChild variant="outline">
          <Link href={`/builder/${resumeId}`}><Pencil className="h-4 w-4" /> Edit</Link>
        </Button>
        <ResumeVersionHistory resumeId={resumeId} />
        <Button type="button" variant="outline" disabled={isDownloading} onClick={downloadPdf}>
          <Download className="h-4 w-4" /> {isDownloading ? "Generating..." : "PDF"}
        </Button>
        <Button type="button" variant="outline" onClick={updateProfile}>
          <RefreshCw className="h-4 w-4" /> Update Profile
        </Button>
        <ResumeShareControls resumeId={resumeId} username={username} initialShare={share} />
        <Button type="button" variant="ghost" disabled={isPending} onClick={archiveResume}>
          <Trash2 className="h-4 w-4" />
          Archive
        </Button>
      </div>
      <div className="mt-3 grid gap-2 rounded-md border p-3">
        <p className="text-sm font-medium">Duplicate for a job target</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input placeholder="Target role" value={targetRole} onChange={(event) => setTargetRole(event.target.value)} />
          <Input placeholder="Company" value={targetCompany} onChange={(event) => setTargetCompany(event.target.value)} />
        </div>
        <Button type="button" variant="outline" disabled={isPending} onClick={duplicateResume}>
          <CopyPlus className="h-4 w-4" />
          Duplicate Resume
        </Button>
      </div>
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
