"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Send, Share2 } from "lucide-react";
import { displayPoliticalPosition } from "@/lib/political-positions";
import { AiEnhancementPanel } from "@/components/ai-enhancement-panel";
import { useBuilder } from "@/components/builder/builder-context";
import { AtsPanel, CoverLetterPanel, SectionIcon } from "@/components/builder/builder-shared";

export function ShareCvCard() {
  const { canSave, isPublishingShare, resumeId, serverAutosaveIdRef, setIsPublishingShare, setMessage, setShareUrl, shareUrl, t } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3"><SectionIcon icon={Share2} />{t("builder.shareCv")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {shareUrl ? (
          <p className="break-all rounded-lg border bg-secondary/40 p-3 text-sm font-medium">{shareUrl}</p>
        ) : null}
        <p className="text-sm leading-6 text-muted-foreground">
          {shareUrl ? t("builder.shareCvReady") : resumeId || serverAutosaveIdRef.current ? t("builder.shareCvPrivacy") : t("builder.shareCvSaveFirst")}
        </p>
        {canSave && (resumeId || serverAutosaveIdRef.current) ? (
          <Button
            type="button"
            size="lg"
            className="h-12 w-full rounded-full"
            disabled={isPublishingShare}
            onClick={async () => {
              const targetId = resumeId ?? serverAutosaveIdRef.current;
              if (!targetId) return;
              setIsPublishingShare(true);
              try {
                const response = await fetch(`/api/resumes/${targetId}/publish`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({})
                });
                const body = await response.json().catch(() => null);
                if (!response.ok || !body?.share?.slug) {
                  setMessage(typeof body?.error === "string" ? body.error : t("builder.shareCvFailed"));
                  return;
                }
                const path = body.share.useUsernamePath && body.share.username ? `/${body.share.username}` : `/cv/${body.share.slug}`;
                setShareUrl(`${window.location.origin}${path}`);
              } catch {
                setMessage(t("builder.shareCvFailed"));
              } finally {
                setIsPublishingShare(false);
              }
            }}
          >
            {isPublishingShare ? t("builder.shareCvPublishing") : shareUrl ? t("builder.shareCvUpdate") : t("builder.shareCvPublish")}
          </Button>
        ) : null}
        {!shareUrl ? (
          <p className="text-sm text-muted-foreground">{t("builder.shareSite")}</p>
        ) : null}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(() => {
            const url = shareUrl || "https://buildcv.online";
            const text = shareUrl ? `Assalamu Alaikum, here is my CV: ${url}` : "I made my CV with BuildCV.online";
            return [
              ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(text)}`, "bg-[#25D366] text-slate-950"],
              ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "bg-[#166FE5] text-white"],
              ["Telegram", `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "bg-[#1A7DB0] text-white"],
              ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "bg-[#0A66C2] text-white"],
              ["X (Twitter)", `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "bg-black text-white"]
            ].map(([label, href, cls]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className={`flex h-11 items-center justify-center rounded-full text-sm font-bold ${cls}`}>
                {label}
              </a>
            ));
          })()}
          <button
            type="button"
            className="flex h-11 items-center justify-center rounded-full border text-sm font-bold"
            onClick={async () => {
              const url = shareUrl || "https://buildcv.online";
              const shareData = { title: "My CV — BuildCV.online", text: shareUrl ? "Here is my CV" : "I made my CV with BuildCV.online", url };
              if (navigator.share) { await navigator.share(shareData).catch(() => undefined); }
              else { await navigator.clipboard.writeText(url).catch(() => undefined); setMessage(t("builder.shareCvCopied")); }
            }}
          >
            {t("builder.shareCvMore")}
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

export function SendCvCard() {
  const { downloadPdf, form, sendCvChoice, setSendCvChoice } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3"><SectionIcon icon={Send} />CV Complete — Send CV?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="leading-7 text-muted-foreground">
          Do you want to send your CV to <strong className="text-foreground">contact@tareqreza.com</strong>?
        </p>
        {sendCvChoice === null ? (
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" size="lg" className="h-12 rounded-full" onClick={() => setSendCvChoice("yes")}>
              Yes, send CV
            </Button>
            <Button type="button" size="lg" variant="outline" className="h-12 rounded-full" onClick={() => setSendCvChoice("no")}>
              No
            </Button>
          </div>
        ) : sendCvChoice === "yes" ? (
          <div className="space-y-3">
            <ol className="list-decimal space-y-2 pl-5 leading-7 text-muted-foreground">
              <li>Tap <strong className="text-foreground">Download PDF</strong> first.</li>
              <li>Tap <strong className="text-foreground">Open Email App</strong> — your device email will open with address, subject and message ready.</li>
              <li>Attach the downloaded PDF file manually, then press Send.</li>
            </ol>
            <p className="text-xs text-muted-foreground">
              Email apps do not allow websites to attach files automatically, so please attach the downloaded CV yourself.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button type="button" size="lg" variant="outline" className="h-12 rounded-full" onClick={downloadPdf}>
                <Download className="h-4 w-4" />
                1. Download PDF
              </Button>
              <a
                href={`mailto:contact@tareqreza.com?subject=${encodeURIComponent(`CV Submission — ${form.watch("data.personalInfo.fullName") || "Candidate"}${form.watch("data.politicalProfile.applyingPosition") ? ` — ${displayPoliticalPosition(form.watch("data.politicalProfile"))}` : ""}`)}&body=${encodeURIComponent(`Assalamu Alaikum,\n\nI am submitting my CV for the position${form.watch("data.politicalProfile.applyingPosition") ? ` of ${displayPoliticalPosition(form.watch("data.politicalProfile"))}` : ""} in the NCP UAE Convening Committee.\n\nName: ${form.watch("data.personalInfo.fullName") || ""}\nMobile: ${form.watch("data.personalInfo.phone") || ""}\n\nMy CV PDF is attached.\n\nThank you.`)}`}
                className="flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground"
              >
                2. Open Email App
              </a>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            OK. You can download your CV below and send it later to contact@tareqreza.com before 19 December 2026, 11:59 PM (UAE time).
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function ReviewTools() {
  const { aiEnabled, applyAiBullets, applyAiData, applyAiLayout, applyAiSection, applyAiSkills, form, previewData, resumeId, runtimeConfig } = useBuilder();

  return (
      <>
    {aiEnabled ? (
    <AiEnhancementPanel
      data={previewData}
      targetRole={form.watch("data.personalInfo.headline")}
      onApplySection={applyAiSection}
      onApplySkills={applyAiSkills}
      onApplyBullets={applyAiBullets}
      onApplyResume={applyAiData}
      onApplyLayout={applyAiLayout}
    />
    ) : null}

    {runtimeConfig.features.ats ? (
      <AtsPanel data={previewData} resumeId={resumeId} canUse />
    ) : null}

    {runtimeConfig.features.coverLetters ? (
      <CoverLetterPanel data={previewData} resumeId={resumeId} canUse />
    ) : null}
      </>
  );
}
