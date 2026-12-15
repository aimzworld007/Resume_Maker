"use client";

import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Phone-only progress card: "STEP 2 OF 13", the step name, the percentage and
 * a preview button. Larger screens keep the step rail in ResumeBuilder.
 */
export function BuilderMobileProgress({
  stepNumber,
  stepCount,
  stepTitle,
  progressPercentage,
  onOpenPreview,
  sticky
}: {
  stepNumber: number;
  stepCount: number;
  stepTitle: string;
  progressPercentage: number;
  onOpenPreview: () => void;
  sticky: boolean;
}) {
  const { t } = useLanguage();

  return (
    <div
      className={cn(
        "z-30 rounded-2xl border bg-card/95 p-4 shadow-sm backdrop-blur md:hidden",
        sticky && "sticky top-14 sm:top-16"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {t("builder.step")} {stepNumber} {t("builder.of")} {stepCount}
          </p>
          <p className="mt-0.5 truncate text-lg font-bold leading-tight">{stepTitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary">
            {progressPercentage}% <span className="font-medium">{t("builder.percentComplete")}</span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onOpenPreview}
            aria-label={t("builder.openPreview")}
            title={t("builder.openPreview")}
          >
            <Eye className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-label={t("builder.progressAria")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercentage}
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out" style={{ width: `${progressPercentage}%` }} />
      </div>
    </div>
  );
}
