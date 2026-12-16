"use client";

import { useEffect, useState } from "react";
import { Calendar, Copy, Download, Eye, EyeOff, Link2, RefreshCw, RotateCw, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  defaultResumeShareVisibility,
  type ResumeShareVisibility
} from "@/lib/resume-share";

export type ResumeShareSummary = {
  slug: string;
  username: string;
  useUsernamePath: boolean;
  isActive: boolean;
  allowDownload: boolean;
  expiresAt: string | null;
  publishedAt: string;
  updatedAt: string;
  viewCount: number;
  downloadCount: number;
  lastViewedAt: string | null;
  visibility: ResumeShareVisibility;
};

const privacyFields: Array<{
  key: keyof ResumeShareVisibility;
  label: string;
  description: string;
}> = [
  { key: "email", label: "Email address", description: "Hide email when you want recruiters to use another contact path." },
  { key: "phone", label: "Personal phone number", description: "Share only when you want visitors to call or message you." },
  { key: "location", label: "Full address or location", description: "Your saved location may include a street address." },
  { key: "dateOfBirth", label: "Date of birth", description: "Usually not needed for a public CV." },
  { key: "passportNo", label: "Passport number", description: "Keep identity document numbers private." },
  { key: "emiratesId", label: "Emirates ID (EID)", description: "Keep identity document numbers private." },
  { key: "references", label: "References and contact details", description: "Ask references before sharing their information." },
  { key: "signatureImage", label: "Signature image", description: "A signature image can be copied from a public page." }
];

export function ResumeShareControls({
  resumeId,
  username,
  initialShare
}: {
  resumeId: string;
  username: string;
  initialShare?: ResumeShareSummary | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [share, setShare] = useState<ResumeShareSummary | null>(initialShare ?? null);
  const [visibility, setVisibility] = useState<ResumeShareVisibility>(
    initialShare?.visibility ?? defaultResumeShareVisibility
  );
  const [allowDownload, setAllowDownload] = useState(initialShare?.allowDownload ?? true);
  const [useUsernamePath, setUseUsernamePath] = useState(initialShare?.useUsernamePath ?? false);
  const [customSlug, setCustomSlug] = useState(initialShare?.slug ?? "");
  const [expiryDate, setExpiryDate] = useState(toDateInput(initialShare?.expiresAt));
  const [origin, setOrigin] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setShare(initialShare ?? null);
    setVisibility(initialShare?.visibility ?? defaultResumeShareVisibility);
    setAllowDownload(initialShare?.allowDownload ?? true);
    setUseUsernamePath(initialShare?.useUsernamePath ?? false);
    setCustomSlug(initialShare?.slug ?? "");
    setExpiryDate(toDateInput(initialShare?.expiresAt));
  }, [initialShare]);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const isPublished = Boolean(share?.isActive);
  const isExpired = Boolean(share?.expiresAt && new Date(share.expiresAt).getTime() <= Date.now());
  const publicPath = share ? (share.useUsernamePath ? `/${share.username}` : `/cv/${share.slug}`) : "";
  const publicUrl = share ? `${origin}${publicPath}` : "";

  async function publish() {
    await runRequest("POST", {
      visibility,
      allowDownload,
      useUsernamePath,
      customSlug: useUsernamePath ? "" : customSlug,
      expiresAt: toExpiryIso(expiryDate)
    }, "CV published. Your public link is ready.");
  }

  async function updatePublishedVersion() {
    await runRequest("PATCH", {
      visibility,
      allowDownload,
      useUsernamePath,
      customSlug: useUsernamePath ? "" : customSlug,
      expiresAt: toExpiryIso(expiryDate),
      updateSnapshot: true
    }, "Published version updated from your latest saved CV.");
  }

  async function saveSettings() {
    await runRequest("PATCH", {
      allowDownload,
      useUsernamePath,
      customSlug: useUsernamePath ? "" : customSlug,
      expiresAt: toExpiryIso(expiryDate)
    }, "Public link settings saved.");
  }

  async function rotateLink() {
    if (!window.confirm("Rotate this public link? The current link will stop working immediately.")) return;
    await runRequest("PATCH", { rotate: true }, "Public link rotated. Copy the new link before sharing.");
  }

  async function unpublish() {
    if (!window.confirm("Unpublish this CV? Visitors using the current link will see an unavailable page.")) return;
    setIsBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/resumes/${resumeId}/publish`, { method: "DELETE" });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(body?.error ?? "Unable to unpublish this CV.");
        return;
      }
      setShare((current) => current ? { ...current, isActive: false } : current);
      setMessage("CV unpublished. The public page is now unavailable.");
      router.refresh();
    } catch {
      setMessage("Unable to unpublish this CV. Please check your connection and try again.");
    } finally {
      setIsBusy(false);
    }
  }

  async function copyLink() {
    if (!share) return;
    const path = share.useUsernamePath ? `/${share.username}` : `/cv/${share.slug}`;
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Public link copied.");
    } catch {
      setMessage("Unable to copy automatically. Select the link and copy it manually.");
    }
  }

  async function runRequest(method: "POST" | "PATCH", body: unknown, successMessage: string) {
    setIsBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/resumes/${resumeId}/publish`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(typeof result?.error === "string" ? result.error : "Unable to update public sharing.");
        return;
      }

      setShare(normalizeShare(result.share));
      setMessage(successMessage);
      router.refresh();
    } catch {
      setMessage("Unable to update public sharing. Please check your connection and try again.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <Share2 className="h-4 w-4" />
        {isPublished ? "Manage Link" : "Publish CV"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <div>
            <DialogTitle className="text-xl">Public CV Sharing</DialogTitle>
            <DialogDescription className="mt-1">
              Publish a separate snapshot. Later edits to your saved CV stay private until you update the published version.
            </DialogDescription>
          </div>

          {share ? (
            <div className="space-y-3 rounded-lg border bg-secondary/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{isPublished && !isExpired ? "Public link active" : isExpired ? "Public link expired" : "Public link unpublished"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Last published update {new Date(share.updatedAt).toLocaleDateString()}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {share.viewCount.toLocaleString()} public {share.viewCount === 1 ? "view" : "views"}
                    {share.lastViewedAt ? ` · Last viewed ${new Date(share.lastViewedAt).toLocaleDateString()}` : ""}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Download className="h-3.5 w-3.5" />
                    {share.downloadCount.toLocaleString()} public PDF {share.downloadCount === 1 ? "download" : "downloads"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-primary">
                    {share.useUsernamePath ? "Permanent username link" : "Random share link"}
                  </p>
                </div>
                {isPublished && !isExpired ? <Eye className="h-5 w-5 text-primary" /> : <EyeOff className="h-5 w-5 text-muted-foreground" />}
              </div>
              <div className="flex gap-2">
              <Input value={publicUrl || publicPath} readOnly aria-label="Public CV link" />
                <Button type="button" variant="outline" onClick={copyLink} disabled={!isPublished}>
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
              </div>
              {isPublished ? (
                <a href={publicPath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  <Link2 className="h-4 w-4" />
                  Open public page
                </a>
              ) : null}
              {isPublished && publicUrl ? (
                <div className="space-y-3 pt-1">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Assalamu Alaikum, here is my CV: ${publicUrl}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-bold text-slate-950"
                  >
                    Share on WhatsApp
                  </a>
                  <div className="flex flex-col items-center gap-2 rounded-lg border bg-white p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(publicUrl)}`}
                      alt="QR code for your public CV link"
                      width={200}
                      height={200}
                    />
                    <p className="text-center text-xs text-slate-600">Scan to open my CV</p>
                    <a
                      href={`https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=16&data=${encodeURIComponent(publicUrl)}`}
                      download="my-cv-qr.png"
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      Download QR code
                    </a>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <section className="space-y-3">
            <div>
              <h3 className="font-semibold">Visible fields checklist</h3>
              <p className="text-sm text-muted-foreground">
                Name, headline, email, summary, work history, education, skills, and other CV sections remain visible.
              </p>
            </div>
            <div className="space-y-2">
              {privacyFields.map((field) => (
                <label key={field.key} className="flex cursor-pointer items-start gap-3 rounded-md border p-3">
                  <input
                    type="checkbox"
                    checked={visibility[field.key]}
                    onChange={(event) => setVisibility((current) => ({ ...current, [field.key]: event.target.checked }))}
                    className="mt-1 h-4 w-4 rounded border-input accent-primary"
                  />
                  <span>
                    <span className="block text-sm font-medium">{field.label}</span>
                    <span className="block text-xs text-muted-foreground">{field.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={useUsernamePath}
                onChange={(event) => setUseUsernamePath(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-input accent-primary"
              />
              <span>
                <span className="block text-sm font-medium">Use permanent username link</span>
                <span className="block text-xs text-muted-foreground">
                  Publishes this CV at /{share?.username ?? username}. Only one CV can use your permanent link.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(event) => setAllowDownload(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-input accent-primary"
              />
              <span>
                <span className="block text-sm font-medium">Allow PDF download</span>
                <span className="block text-xs text-muted-foreground">Uses the same published snapshot as the public page.</span>
              </span>
            </label>
            <div className="grid gap-2">
              <Label htmlFor={`share-slug-${resumeId}`}>Custom slug</Label>
              <Input
                id={`share-slug-${resumeId}`}
                placeholder="my-target-cv"
                value={customSlug}
                onChange={(event) => setCustomSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                disabled={useUsernamePath}
              />
              <p className="text-xs text-muted-foreground">Used for /cv/{customSlug || "your-slug"} when username link is off.</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`share-expiry-${resumeId}`} className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Optional expiry date
              </Label>
              <Input
                id={`share-expiry-${resumeId}`}
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={expiryDate}
                onChange={(event) => setExpiryDate(event.target.value)}
              />
            </div>
          </section>

          {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}

          <div className="flex flex-wrap gap-2">
            {!isPublished ? (
              <Button type="button" onClick={publish} disabled={isBusy}>
                <Share2 className="h-4 w-4" />
                {share ? "Publish Again" : "Publish CV"}
              </Button>
            ) : (
              <>
                <Button type="button" onClick={updatePublishedVersion} disabled={isBusy}>
                  <RefreshCw className="h-4 w-4" />
                  Update Published Version
                </Button>
                <Button type="button" variant="outline" onClick={saveSettings} disabled={isBusy}>
                  Save Settings
                </Button>
                {!share?.useUsernamePath ? (
                  <Button type="button" variant="outline" onClick={rotateLink} disabled={isBusy}>
                    <RotateCw className="h-4 w-4" />
                    Rotate Link
                  </Button>
                ) : null}
                <Button type="button" variant="ghost" onClick={unpublish} disabled={isBusy}>
                  <EyeOff className="h-4 w-4" />
                  Unpublish
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function toExpiryIso(value?: string | null) {
  return value ? `${value}T23:59:59.000Z` : null;
}

function toDateInput(value?: string | null) {
  return value ? value.slice(0, 10) : "";
}

function normalizeShare(value: ResumeShareSummary): ResumeShareSummary {
  return {
    ...value,
    downloadCount: value.downloadCount ?? 0,
    visibility: value.visibility ?? defaultResumeShareVisibility
  };
}
