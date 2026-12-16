"use client";

import { Check, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { type TranslationKey, useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { type BuilderStepId, builderSteps } from "@/components/builder/builder-shared";

type Step = (typeof builderSteps)[number];

/**
 * Phone-only bottom sheet listing every builder step with its status, so a
 * step can be reached without paging through Back / Continue.
 */
export function BuilderStepSheet({
  open,
  onOpenChange,
  steps,
  currentStepIndex,
  onSelectStep
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  steps: readonly Step[];
  currentStepIndex: number;
  onSelectStep: (id: BuilderStepId) => void;
}) {
  const { t } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "bottom-0 left-0 top-auto w-full max-w-none translate-x-0 translate-y-0 gap-0 rounded-b-none rounded-t-3xl p-0",
          "flex max-h-[85dvh] flex-col overflow-hidden pb-[env(safe-area-inset-bottom)] md:hidden"
        )}
      >
        <div className="border-b px-5 pb-3 pt-3">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/30" aria-hidden="true" />
          <DialogTitle className="text-lg font-bold">{t("builder.allSteps")}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {t("builder.step")} {currentStepIndex + 1} {t("builder.of")} {steps.length}
          </DialogDescription>
        </div>
        <StepList steps={steps} currentStepIndex={currentStepIndex} onSelectStep={onSelectStep} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2" />
      </DialogContent>
    </Dialog>
  );
}

/** The 13 steps with done / current / optional status; shared by the phone sheet and the desktop menu. */
export function StepList({
  steps,
  currentStepIndex,
  onSelectStep,
  className
}: {
  steps: readonly Step[];
  currentStepIndex: number;
  onSelectStep: (id: BuilderStepId) => void;
  className?: string;
}) {
  const { t } = useLanguage();

  return (
    <ol className={className}>
      {steps.map((step, index) => {
        const Icon = step.icon;
        const active = index === currentStepIndex;
        const complete = index < currentStepIndex;
        return (
          <li key={step.id}>
            <button
              type="button"
              aria-current={active ? "step" : undefined}
              onClick={() => onSelectStep(step.id)}
              className={cn(
                "flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors",
                active ? "bg-primary/10" : "hover:bg-secondary"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                  active && "bg-primary text-primary-foreground",
                  complete && "bg-primary/15 text-primary",
                  !active && !complete && "bg-secondary text-muted-foreground"
                )}
              >
                {complete ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate font-semibold", active && "text-primary")}>
                  {index + 1}. {t(`step.${step.id}` as TranslationKey)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {active ? t("builder.currentStep") : complete ? t("builder.stepDone") : step.optional ? t("builder.optional") : null}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
