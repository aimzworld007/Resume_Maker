"use client";

import type { ReactNode } from "react";
import { Briefcase, Check, ChevronRight, CloudUpload, FileText, FileUp, HelpCircle, Linkedin, ListChecks, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type MobileStartingPoint = "import" | "profession";

const uploadAccept =
  ".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown";

const formats = [
  { label: "PDF", icon: FileText },
  { label: "DOCX", icon: FileUp },
  { label: "TXT", icon: FileText },
  { label: "LinkedIn", icon: Linkedin }
];

function ChoiceCard({
  selected,
  onSelect,
  icon,
  title,
  description,
  children
}: {
  selected: boolean;
  onSelect: () => void;
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card className={cn("p-4 transition-colors", selected ? "border-2 border-primary bg-primary/5" : "border-2 border-transparent ring-1 ring-border")}>
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className="flex w-full items-start gap-4 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">{icon}</span>
        <span className="min-w-0 flex-1 border-l pl-4">
          <span className="flex items-start justify-between gap-2">
            <span className="text-base font-bold leading-snug">{title}</span>
            {selected ? (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">
                <Check className="h-4 w-4" />
              </span>
            ) : (
              <span className="h-6 w-6 shrink-0 rounded-full border-2" aria-hidden="true" />
            )}
          </span>
          <span className="mt-1 block text-sm leading-5 text-muted-foreground">{description}</span>
        </span>
      </button>
      <div className="mt-4 pl-16">{children}</div>
    </Card>
  );
}

/**
 * Phone layout of the "Get Started" step: import an existing CV or create a
 * new one. The import and profession logic stays in ResumeBuilder.
 */
export function StartStepMobile({
  startingPoint,
  onSelectStartingPoint,
  importing,
  importError,
  onImportFile,
  onOpenLinkedinHelp,
  professions,
  selectedProfessionId,
  onSelectProfession,
  titleCard
}: {
  startingPoint: MobileStartingPoint | null;
  onSelectStartingPoint: (value: MobileStartingPoint) => void;
  importing: boolean;
  importError: string;
  onImportFile: (file: File | undefined) => void;
  onOpenLinkedinHelp: () => void;
  professions: Array<{ id: string; title: string }>;
  selectedProfessionId: string;
  onSelectProfession: (id: string) => void;
  titleCard: ReactNode;
}) {
  const { t } = useLanguage();

  return (
    <div className="space-y-4 md:hidden">
      <div>
        <h2 className="text-2xl font-bold leading-tight" id="start-step-heading">
          {t("builder.start.heading")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("builder.start.subheading")}</p>
      </div>

      <div role="radiogroup" aria-labelledby="start-step-heading" className="space-y-3">
        <ChoiceCard
          selected={startingPoint === "import"}
          onSelect={() => onSelectStartingPoint("import")}
          icon={<FileUp className="h-6 w-6" />}
          title={t("builder.start.importTitle")}
          description={t("builder.start.importDesc")}
        >
          <Button asChild className="w-full" disabled={importing}>
            <label>
              {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudUpload className="h-5 w-5" />}
              {importing ? t("builder.importing") : t("builder.start.uploadCv")}
              <input
                type="file"
                accept={uploadAccept}
                className="sr-only"
                disabled={importing}
                onChange={(event) => {
                  onImportFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
          </Button>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {formats.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onOpenLinkedinHelp}
            className="mt-2 flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            <HelpCircle className="h-4 w-4" />
            {t("builder.howToExport")}
          </button>
          {importError ? (
            <p role="alert" className="mt-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {importError}
            </p>
          ) : null}
        </ChoiceCard>

        <ChoiceCard
          selected={startingPoint === "profession"}
          onSelect={() => onSelectStartingPoint("profession")}
          icon={<Briefcase className="h-6 w-6" />}
          title={t("builder.start.createTitle")}
          description={t("builder.start.createDesc")}
        >
          <label className="relative flex items-center">
            <span className="sr-only">{t("builder.profession")}</span>
            <ListChecks className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <select
              className="h-11 w-full cursor-pointer appearance-none rounded-full bg-secondary pl-10 pr-9 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={selectedProfessionId}
              onChange={(event) => onSelectProfession(event.target.value)}
            >
              <option value="">{t("builder.start.chooseProfession")}</option>
              {professions.map((profession) => (
                <option key={profession.id} value={profession.id}>
                  {profession.title}
                </option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </label>
        </ChoiceCard>
      </div>

      {titleCard}
    </div>
  );
}
