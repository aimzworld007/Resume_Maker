"use client";

import { useEffect, useRef, useState } from "react";
import { ProfilePhotoCropDialog } from "@/components/profile-photo-crop-dialog";
import { PdfThankYouDialog } from "@/components/pdf-thank-you-dialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Download, LogIn, Maximize2, Printer, Save, ShieldCheck, UserPlus, ZoomIn, ZoomOut } from "lucide-react";
import Link from "next/link";
import { BuilderMobileProgress } from "@/components/builder/builder-mobile-progress";
import { BuilderStepSheet } from "@/components/builder/builder-step-sheet";
import { useVirtualKeyboardOpen } from "@/components/builder/use-virtual-keyboard";
import { type TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { politicalPositions, translatePoliticalPosition } from "@/lib/political-positions";
import { ScaledResumePage } from "@/components/scaled-resume-page";
import { ResumePreview } from "@/components/resume-preview";
import { BuilderContext } from "@/components/builder/builder-context";
import { useResumeBuilder } from "@/components/builder/use-resume-builder";
import { StartStep } from "@/components/builder/steps/start-step";
import { ProfileStep } from "@/components/builder/steps/profile-step";
import { DetailsStep } from "@/components/builder/steps/details-step";
import { PoliticalStep } from "@/components/builder/steps/political-step";
import { SummaryStep } from "@/components/builder/steps/summary-step";
import { ExperienceStep } from "@/components/builder/steps/experience-step";
import { CertificationsSection, EducationSection } from "@/components/builder/steps/education-step";
import { LanguagesSection, ProjectsSection } from "@/components/builder/steps/projects-step";
import { CustomSectionsSection, ReferencesSection } from "@/components/builder/steps/extras-step";
import { TemplateStep } from "@/components/builder/steps/template-step";
import { SignatureStep } from "@/components/builder/steps/signature-step";
import { CustomizeChoice, CustomizeOptions } from "@/components/builder/steps/customize-step";
import { ReviewTools, SendCvCard, ShareCvCard } from "@/components/builder/steps/review-step";

export function ResumeBuilder(props: Parameters<typeof useResumeBuilder>[0]) {
  const builder = useResumeBuilder(props);
  const [isStepSheetOpen, setIsStepSheetOpen] = useState(false);
  const keyboardOpen = useVirtualKeyboardOpen();
  const { activeStep, aiFieldError, applyProfile, autosaveStatus, canSave, currentStep, currentStepIndex, customizeChoice, dialogZoom, displayPreviewData, downloadPdf, form, goNext, goPrevious, goToStepGuarded, isAccountReminderOpen, isLinkedinHelpOpen, isPdfThankYouOpen, isPending, isPhotoCropOpen, isPreviewOpen, layout, message, missingFields, openAccountReminder, photoCropSource, previewZoom, progressPercentage, resumeId, saveCroppedPhoto, saveCurrentLocalDraft, saveMode, setDialogZoom, setIsAccountReminderOpen, setIsLinkedinHelpOpen, setIsPdfThankYouOpen, setIsPhotoCropOpen, setIsPreviewOpen, setMissingFields, setPreviewZoom, skipCurrentStep, stepBarRef, submitForm, t, updateProfileFromCurrentResume, visibleSteps } = builder;
  const stepRegionRef = useRef<HTMLDivElement>(null);
  const isFirstStepRender = useRef(true);

  // After a step change, move focus to the new step so screen readers announce
  // it and Tab continues from its first field. Skipped on first load, and when
  // a dialog (e.g. the required-fields warning) has taken focus.
  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false;
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      if (document.activeElement?.closest('[role="dialog"]')) return;
      stepRegionRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [currentStep]);

  return (
    <BuilderContext.Provider value={builder}>
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 pb-28 md:pb-20 xl:gap-8 xl:pb-0 xl:grid-cols-[minmax(480px,640px)_minmax(680px,1fr)] 2xl:grid-cols-[minmax(560px,720px)_minmax(760px,1fr)]">
      <ProfilePhotoCropDialog
        open={isPhotoCropOpen}
        source={photoCropSource}
        onOpenChange={setIsPhotoCropOpen}
        onCrop={saveCroppedPhoto}
      />
      <PdfThankYouDialog open={isPdfThankYouOpen} onOpenChange={setIsPdfThankYouOpen} />
      <Dialog open={missingFields.length > 0} onOpenChange={(open) => { if (!open) setMissingFields([]); }}>
        <DialogContent className="w-[min(92vw,420px)]">
          <DialogTitle className="text-center text-xl">Please fill required fields</DialogTitle>
          <DialogDescription className="text-center">
            These fields must be filled to go to the next step:
          </DialogDescription>
          <ul className="space-y-2">
            {missingFields.map((field) => (
              <li key={field} className="flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium">
                <span className="font-bold text-red-600">*</span> {field}
              </li>
            ))}
          </ul>
          <Button type="button" size="lg" className="h-12 w-full rounded-full" onClick={() => setMissingFields([])}>
            OK, I will fill them
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={isLinkedinHelpOpen} onOpenChange={setIsLinkedinHelpOpen}>
        <DialogContent>
          <DialogTitle>Export Your LinkedIn CV</DialogTitle>
          <DialogDescription>
            LinkedIn does not provide a reliable direct profile import, so upload the PDF generated from your account.
          </DialogDescription>
          <div className="grid gap-3 text-sm leading-6">
            <div className="rounded-md border bg-secondary/40 p-3">
              <p className="font-semibold">{t("builder.linkedinStepsTitle")}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                <li>{t("builder.linkedinStep1")}</li>
                <li>{t("builder.linkedinStep2")}</li>
                <li>{t("builder.linkedinStep3")}</li>
                <li>{t("builder.linkedinStep4")}</li>
              </ol>
            </div>
            <p className="text-muted-foreground">
              After import, review names, dates, bullets, skills, and contact details because LinkedIn PDFs can vary by language and profile layout.
            </p>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={isAccountReminderOpen} onOpenChange={setIsAccountReminderOpen}>
        <DialogContent className="w-[min(92vw,560px)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Save className="h-6 w-6" />
          </div>
          <DialogTitle className="text-center text-2xl">Keep this CV safe?</DialogTitle>
          <DialogDescription className="text-center text-base leading-7">
            Your CV is saved in this browser for now. Creating an account lets you edit it later, duplicate it, save cover letters,
            and share your CV with anyone.
          </DialogDescription>
          <div className="rounded-md bg-secondary/50 p-3 text-sm text-muted-foreground">
            You can skip this reminder and continue without an account. If you login or create an account, we will import this draft into your dashboard automatically.
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Button asChild onClick={() => saveCurrentLocalDraft()}>
              <Link href="/register">
                <UserPlus className="h-4 w-4" />
                {t("builder.createAccount")}
              </Link>
            </Button>
            <Button asChild variant="outline" onClick={() => saveCurrentLocalDraft()}>
              <Link href="/login?callbackUrl=/dashboard">
                <LogIn className="h-4 w-4" />
                {t("nav.login")}
              </Link>
            </Button>
            <Button type="button" variant="ghost" onClick={() => setIsAccountReminderOpen(false)}>
              {t("builder.skipForNow")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
        <BuilderMobileProgress
          stepNumber={Math.max(1, currentStepIndex + 1)}
          stepCount={visibleSteps.length}
          stepTitle={t(`step.${activeStep.id}` as TranslationKey)}
          progressPercentage={progressPercentage}
          onOpenPreview={() => setIsPreviewOpen(true)}
          onOpenSteps={() => setIsStepSheetOpen(true)}
          sticky={saveMode !== "profile"}
        />
        <BuilderStepSheet
          open={isStepSheetOpen}
          onOpenChange={setIsStepSheetOpen}
          steps={visibleSteps}
          currentStepIndex={Math.max(0, currentStepIndex)}
          onSelectStep={(id) => {
            setIsStepSheetOpen(false);
            goToStepGuarded(id);
          }}
        />
        <div
          className={cn(
            "z-30 hidden rounded-xl border bg-card/95 p-3 shadow-sm backdrop-blur sm:p-4 md:block xl:col-span-2",
            saveMode === "profile" ? "lg:sticky lg:top-4" : "sticky top-16 xl:top-[72px]"
          )}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">
                {t("builder.step")} {Math.max(1, currentStepIndex + 1)} {t("builder.of")} {visibleSteps.length}: {t(`step.${activeStep.id}` as TranslationKey)}
              </p>
              <p className="hidden text-xs text-muted-foreground sm:block">{t("builder.stepHint")}</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {progressPercentage}%
            </span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-secondary sm:mb-3 sm:h-2"
            role="progressbar"
            aria-label={t("builder.progressAria")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercentage}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={goPrevious}
              disabled={currentStepIndex <= 0}
              aria-label="Previous step"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-background shadow-sm transition hover:border-primary disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div
              ref={stepBarRef}
              className="relative flex flex-1 snap-x items-center gap-2 overflow-x-auto scroll-smooth px-[38%] py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {visibleSteps.map((step, index) => {
                const Icon = step.icon;
                const active = step.id === currentStep;
                const complete = index < currentStepIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    data-active-step={active ? "true" : undefined}
                    onClick={() => goToStepGuarded(step.id)}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "flex shrink-0 snap-center items-center gap-2 whitespace-nowrap rounded-full border font-semibold transition-all duration-500",
                      active
                        ? "min-h-12 scale-105 border-primary bg-primary px-5 text-sm text-primary-foreground shadow-md"
                        : "min-h-10 bg-background px-3.5 text-xs text-muted-foreground hover:border-primary/50",
                      complete && !active && "border-primary/40 text-primary"
                    )}
                  >
                    <span
                      className={cn(
                        "flex shrink-0 items-center justify-center rounded-full",
                        active ? "h-7 w-7 bg-primary-foreground/20" : "h-6 w-6 bg-secondary"
                      )}
                    >
                      {complete ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                    </span>
                    {t(`step.${step.id}` as TranslationKey)}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={goNext}
              disabled={currentStepIndex >= visibleSteps.length - 1}
              aria-label="Next step"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-background shadow-sm transition hover:border-primary disabled:opacity-30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-2 hidden items-center justify-center gap-1.5 sm:flex" aria-hidden="true">
            {visibleSteps.map((step, index) => (
              <span
                key={step.id}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === currentStepIndex ? "w-6 bg-primary" : index < currentStepIndex ? "w-1.5 bg-primary/60" : "w-1.5 bg-secondary"
                )}
              />
            ))}
          </div>
        </div>

      <form
        onSubmit={submitForm}
        className="space-y-4"
      >
        <div
          key={currentStep}
          ref={stepRegionRef}
          tabIndex={-1}
          role="region"
          aria-label={`${t("builder.step")} ${Math.max(1, currentStepIndex + 1)} ${t("builder.of")} ${visibleSteps.length}: ${t(`step.${activeStep.id}` as TranslationKey)}`}
          className="space-y-4 outline-none animate-in fade-in slide-in-from-right-2 duration-300"
        >
        {currentStep === "start" ? (<StartStep />) : null}

        {(currentStep === "profile" || currentStep === "political" || currentStep === "details" || currentStep === "summary") ? (
          <>
        {currentStep === "profile" ? (<ProfileStep />) : null}

        {currentStep === "details" ? (<DetailsStep />) : null}

        {currentStep === "political" ? (<PoliticalStep />) : null}

        {currentStep === "summary" ? (<SummaryStep />) : null}
          </>
        ) : null}

        {currentStep === "experience" ? (<ExperienceStep />) : null}

        {(currentStep === "education" || currentStep === "projects" || currentStep === "extras") ? (
          <>
        {currentStep === "education" ? (<EducationSection />) : null}

        {currentStep === "education" ? (<CertificationsSection />) : null}

        {currentStep === "projects" ? (<ProjectsSection />) : null}

        {currentStep === "projects" ? (<LanguagesSection />) : null}

        {currentStep === "extras" ? (<ReferencesSection />) : null}

        {currentStep === "extras" ? (<CustomSectionsSection />) : null}
          </>
        ) : null}

        {currentStep === "template" ? (<TemplateStep />) : null}

        {currentStep === "signature" ? (<SignatureStep />) : null}

        {currentStep === "customize" && customizeChoice !== "yes" ? (<CustomizeChoice />) : null}

        {currentStep === "customize" && customizeChoice === "yes" ? (<CustomizeOptions />) : null}

        {currentStep === "review" && saveMode === "resume" ? (<ShareCvCard />) : null}

        {currentStep === "review" && (layout === "political" || layout === "ncp-political" || politicalPositions.some((position) => position.en === translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition")))) ? (<SendCvCard />) : null}

        {currentStep === "review" ? (<ReviewTools />) : null}
        </div>

                {saveMode === "resume" ? (
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm md:hidden" role="status">
          <span className={cn("flex items-center gap-1.5 font-medium", autosaveStatus === "error" ? "text-destructive" : "text-primary")}>
            {autosaveStatus === "saved" && !isPending ? <Check className="h-4 w-4" /> : null}
            {isPending || autosaveStatus === "saving" ? t("builder.autosave.saving") : autosaveStatus === "error" ? t("builder.autosave.error") : t("builder.autosave.saved")}
          </span>
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <ShieldCheck className="h-4 w-4" />
            {t("builder.autosaveEnabled")}
          </span>
        </div>
                ) : null}
                {saveMode === "resume" ? (
                <div className="hidden items-center justify-between gap-2 rounded-full border bg-card px-4 py-2 text-xs text-muted-foreground shadow-sm md:flex">
          <span className="flex items-center gap-1.5 font-medium">
            {autosaveStatus === "saved" && !isPending ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
            {isPending || autosaveStatus === "saving" ? t("builder.autosave.saving") : autosaveStatus === "error" ? t("builder.autosave.error") : t("builder.autosave.saved")}
          </span>
          <span className="hidden sm:block">{t(`step.${activeStep.id}` as TranslationKey)} · {progressPercentage}%</span>
        </div>
                ) : null}

        <div className={cn("fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t bg-card/95 px-3 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-2px_16px_rgba(0,0,0,0.08)] backdrop-blur md:sticky md:inset-x-auto md:bottom-3 md:z-20 md:gap-3 md:rounded-2xl md:border md:p-3 md:shadow-lg", keyboardOpen && "max-md:hidden")}>
          <div className="hidden min-w-0 md:block">
            <p className="text-sm font-semibold">{t(`step.${activeStep.id}` as TranslationKey)}</p>
            <p className="text-xs text-muted-foreground">{progressPercentage}{t("builder.progressCompleteSuffix")}</p>
          </div>
          <div className="flex w-full gap-2 md:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={goPrevious}
              disabled={currentStepIndex <= 0}
              className="h-12 flex-1 md:h-11 md:min-w-[104px] md:flex-none"
            >
              <ChevronLeft className="h-4 w-4" />
              {t("builder.back")}
            </Button>
            {activeStep.optional ? (
              <Button type="button" variant="outline" onClick={skipCurrentStep} className="h-12 flex-1 md:h-11 md:min-w-[104px] md:flex-none">
                {t("builder.skip")}
              </Button>
            ) : null}
            {currentStep !== "review" ? (
              <Button type="button" onClick={goNext} className="h-12 flex-1 md:h-11 md:min-w-[132px] md:flex-none">
                <span className="md:hidden">{t("builder.continue")}</span>
                <span className="hidden md:inline">{t("builder.next")}</span>
                <ArrowRight className="h-4 w-4 md:hidden" />
                <ChevronRight className="hidden h-4 w-4 md:block" />
              </Button>
            ) : (
              <Button type="button" onClick={downloadPdf} className="h-12 flex-1 md:h-11 md:min-w-[132px] md:flex-none xl:hidden">
                <Download className="h-4 w-4" />
                {t("builder.download")}
              </Button>
            )}
          </div>
        </div>

        {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}
        {aiFieldError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {aiFieldError} {t("builder.aiOfflineNote")}
          </p>
        ) : null}

        <div className={cn("flex flex-wrap gap-2", currentStep !== "review" && "hidden xl:flex")}>
          {canSave && saveMode === "resume" ? (
            <Button type="button" variant="outline" onClick={applyProfile}>
              {t("builder.applyProfile")}
            </Button>
          ) : null}
          {canSave && saveMode === "resume" ? (
            <Button type="button" variant="outline" onClick={updateProfileFromCurrentResume}>
              {t("builder.updateProfile")}
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={downloadPdf}>
            <Download className="h-4 w-4" />
            {t("builder.download")}
          </Button>
          {canSave ? (
            <Button type="submit" disabled={isPending}>
              <Save className="h-4 w-4" />
              {saveMode === "profile" ? t("builder.saveProfile") : resumeId ? t("builder.update") : t("builder.save")}
            </Button>
          ) : currentStep === "review" && saveMode === "resume" ? (
            <Button type="button" onClick={openAccountReminder}>
              <Save className="h-4 w-4" />
              {t("builder.saveOnline")}
            </Button>
          ) : null}
        </div>
      </form>

      <div id="resume-preview" className={cn("scroll-mt-32 xl:sticky xl:top-20 xl:block xl:self-start", currentStep !== "review" && "hidden", currentStep === "review" && "md:order-first xl:order-none")}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">{t("builder.preview")}</p>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 rounded-full border bg-background px-2 shadow-sm focus-within:ring-2 focus-within:ring-ring">
              <ZoomIn className="h-4 w-4 text-muted-foreground" />
              <select
                aria-label={t("builder.previewZoom")}
                className="h-9 bg-transparent text-sm font-medium outline-none max-md:h-11"
                value={previewZoom}
                onChange={(event) => setPreviewZoom(Number(event.target.value))}
              >
                {[50, 75, 100, 125, 150].map((zoom) => (
                  <option key={zoom} value={zoom}>{zoom}%</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              aria-label="Open large preview"
              className="flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm max-md:h-11 max-md:w-11"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={downloadPdf}
              aria-label={t("builder.printDownload")}
              className="flex h-10 w-10 items-center justify-center rounded-full border bg-background shadow-sm max-md:h-11 max-md:w-11"
            >
              <Printer className="h-4 w-4" />
            </button>
          </div>
        </div>
        <ScaledResumePage zoom={previewZoom / 100} className="rounded-xl border bg-white shadow-sm">
          <ResumePreview data={displayPreviewData} layout={layout} />
        </ScaledResumePage>
      </div>

      <button
        type="button"
        onClick={() => setIsPreviewOpen(true)}
        aria-label="Open large CV preview"
        className={cn("fixed bottom-24 right-3 z-40 hidden min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-xl md:flex xl:hidden", currentStep === "review" && "md:hidden")}
      >
        <Maximize2 className="h-4 w-4" />
        {t("builder.preview")}
      </button>

      <Dialog
        open={isPreviewOpen}
        onOpenChange={(open) => {
          setIsPreviewOpen(open);
          if (!open) setDialogZoom(1);
        }}
      >
        <DialogContent className="h-[94dvh] max-h-none w-[min(96vw,860px)] grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden p-3 sm:p-5 max-md:inset-0 max-md:h-[100dvh] max-md:max-h-none max-md:w-full max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-none max-md:border-0 max-md:pb-[calc(12px+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3 pr-10">
            <DialogTitle className="text-lg">{t("builder.preview")}</DialogTitle>
            <Button type="button" size="sm" onClick={downloadPdf}>
              <Download className="h-4 w-4" />
              {t("builder.download")}
            </Button>
          </div>
          <DialogDescription className="sr-only">Large CV preview</DialogDescription>
          <div className="flex items-center justify-center gap-2" role="group" aria-label={t("builder.previewZoom")}>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setDialogZoom((zoom) => Math.max(1, zoom - 0.5))}
              disabled={dialogZoom <= 1}
              aria-label={t("builder.zoomOut")}
              title={t("builder.zoomOut")}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button type="button" variant="outline" size="sm" className="min-w-24" onClick={() => setDialogZoom(1)} title={t("builder.zoomFit")}>
              {dialogZoom === 1 ? t("builder.zoomFit") : `${Math.round(dialogZoom * 100)}%`}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setDialogZoom((zoom) => Math.min(3, zoom + 0.5))}
              disabled={dialogZoom >= 3}
              aria-label={t("builder.zoomIn")}
              title={t("builder.zoomIn")}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
          <ScaledResumePage zoom={dialogZoom} className="h-full rounded-lg border bg-white">
            <ResumePreview data={displayPreviewData} layout={layout} />
          </ScaledResumePage>
        </DialogContent>
      </Dialog>


    </div>
    </BuilderContext.Provider>
  );
}
