"use client";

import { StartStepMobile } from "@/components/builder/start-step-mobile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Briefcase, FileUp, HelpCircle, Loader2 } from "lucide-react";
import { type TranslationKey } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useBuilder } from "@/components/builder/builder-context";
import { FieldHelp, importOptions, professionOptions, SectionIcon } from "@/components/builder/builder-shared";

export function StartStep() {
  const { applyProfessionPreset, cvTitleCard, importCvFile, importError, importSource, selectedProfessionId, selectedTemplate, setIsLinkedinHelpOpen, setMessage, setStartingPoint, startingPoint, t } = useBuilder();

  return (
      <>
    <StartStepMobile
      startingPoint={startingPoint}
      onSelectStartingPoint={(value) => {
        setStartingPoint(value);
        setMessage("");
      }}
      importing={Boolean(importSource)}
      importError={importError}
      onImportFile={(file) => importCvFile(file, file?.name.toLowerCase().endsWith(".docx") ? "word" : "file")}
      onOpenLinkedinHelp={() => setIsLinkedinHelpOpen(true)}
      professions={professionOptions}
      selectedProfessionId={selectedProfessionId}
      onSelectProfession={applyProfessionPreset}
      titleCard={cvTitleCard}
    />
    <div className="hidden space-y-4 md:block">
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3"><SectionIcon icon={FileUp} />{t("builder.haveExistingCv")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border bg-secondary/50 p-3">
          <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">{t("builder.selectedTemplate")}</p>
          <p className="mt-1 text-sm font-semibold">{selectedTemplate?.name ?? t("builder.resumeTemplateFallback")}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setStartingPoint("import");
              setMessage("");
            }}
            className={cn(
              "relative flex flex-col items-start gap-3 rounded-2xl border bg-background p-4 text-left transition-colors hover:border-primary sm:min-h-[150px] sm:justify-between",
              startingPoint === "import" && "border-primary bg-primary/5"
            )}
            aria-pressed={startingPoint === "import"}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary text-primary">
              <FileUp className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-base font-semibold">{t("builder.yesImport")}</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                {t("builder.yesImportDesc")}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStartingPoint("profession");
              setMessage("");
            }}
            className={cn(
              "relative flex flex-col items-start gap-3 rounded-2xl border bg-background p-4 text-left transition-colors hover:border-primary sm:min-h-[150px] sm:justify-between",
              startingPoint === "profession" && "border-primary bg-primary/5"
            )}
            aria-pressed={startingPoint === "profession"}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary text-primary">
              <Briefcase className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-base font-semibold">{t("builder.noCreateNew")}</span>
              <span className="mt-1 block text-sm leading-5 text-muted-foreground">
                {t("builder.noCreateNewDesc")}
              </span>
            </span>
          </button>
        </div>
        {cvTitleCard}
      </CardContent>
    </Card>

    {startingPoint === "import" ? (
      <Card className="overflow-hidden border-primary/20">
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <SectionIcon icon={FileUp} />
              {t("builder.importExistingTitle")}
            </span>
            <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {t("builder.quickStart")}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">
            Bring in an existing CV and convert it into editable builder fields. You will review each section before downloading.
          </p>
          <div className="grid gap-3 lg:grid-cols-3">
            {importOptions.map((option) => {
              const Icon = option.icon;
              const loading = importSource === option.id;

              return (
                <div key={option.id} className="flex min-h-[190px] flex-col justify-between rounded-lg border bg-background p-4 shadow-sm">
                  <div className="space-y-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-md border bg-secondary">
                      <Icon className="h-5 w-5 text-primary" />
                    </span>
                    <div>
                      <p className="font-semibold">{t(`builder.import.${option.id}.title` as TranslationKey)}</p>
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">{t(`builder.import.${option.id}.desc` as TranslationKey)}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button asChild type="button" variant={option.id === "linkedin" ? "default" : "outline"} size="sm" className="max-md:h-11" disabled={Boolean(importSource)}>
                      <label>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
                        {loading ? t("builder.importing") : t("builder.chooseFile")}
                        <input
                          type="file"
                          accept={option.accept}
                          className="sr-only"
                          disabled={Boolean(importSource)}
                          onChange={(event) => {
                            importCvFile(event.target.files?.[0], option.id);
                            event.target.value = "";
                          }}
                        />
                      </label>
                    </Button>
                    {option.id === "linkedin" ? (
                      <Button type="button" variant="ghost" size="sm" className="max-md:h-11" onClick={() => setIsLinkedinHelpOpen(true)}>
                        <HelpCircle className="h-4 w-4" />
                        {t("builder.howToExport")}
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
          {importError ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{importError}</p> : null}
        </CardContent>
      </Card>
    ) : null}

    {startingPoint === "profession" ? (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SectionIcon icon={Briefcase} />
            {t("builder.selectProfessionCustom")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <div className="flex items-center gap-2">
              <Label htmlFor="profession">{t("builder.profession")}</Label>
              <FieldHelp text={t("builder.professionHelp")} />
            </div>
            <div className="relative">
              <Briefcase className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <select
                id="profession"
                className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm max-md:h-11"
                value={selectedProfessionId}
                onChange={(event) => applyProfessionPreset(event.target.value)}
              >
                <option value="">{t("builder.customProfile")}</option>
                {professionOptions.map((profession) => (
                  <option key={profession.id} value={profession.id}>
                    {profession.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            After choosing a profession, continue to details to edit the summary, skills, and contact information.
          </p>
        </CardContent>
      </Card>
    ) : null}
    </div>
      </>
  );
}
