"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ListOrdered } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { type BuilderStepId, builderSteps } from "@/components/builder/builder-shared";
import { StepList } from "@/components/builder/builder-step-sheet";

/**
 * Desktop "All steps" dropdown in the slim progress strip. Closes on
 * selection, Escape (focus back on the button) and a press outside.
 */
export function BuilderStepMenu({
  steps,
  currentStepIndex,
  onSelectStep
}: {
  steps: readonly (typeof builderSteps)[number][];
  currentStepIndex: number;
  onSelectStep: (id: BuilderStepId) => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex h-10 items-center gap-2 rounded-full border bg-background px-4 text-sm font-semibold transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open && "border-primary text-primary"
        )}
      >
        <ListOrdered className="h-4 w-4" aria-hidden="true" />
        {t("builder.allSteps")}
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open ? (
        <nav
          id={panelId}
          aria-label={t("builder.allSteps")}
          className="absolute right-0 top-full z-40 mt-2 w-80 overflow-hidden rounded-2xl border bg-card shadow-xl"
        >
          <StepList
            steps={steps}
            currentStepIndex={currentStepIndex}
            onSelectStep={(id) => {
              setOpen(false);
              onSelectStep(id);
            }}
            className="max-h-[min(70vh,560px)] overflow-y-auto overscroll-contain p-2"
          />
        </nav>
      ) : null}
    </div>
  );
}
