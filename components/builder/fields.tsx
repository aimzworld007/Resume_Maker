"use client";

import type { FieldPath } from "react-hook-form";
import { Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBuilder } from "@/components/builder/builder-context";
import { hasText, type AiRewriteSection } from "@/components/builder/builder-shared";
import type { ResumeFormInput } from "@/schemas/resume";

// Moved out of ResumeBuilder's render so they keep their identity between renders.

export function FieldError({ path }: { path: FieldPath<ResumeFormInput> }) {
  const { getFieldMessage } = useBuilder();
  const message = getFieldMessage(path);
  if (!message) return null;

  return <p className="text-xs font-medium text-destructive">{message}</p>;
}

export function AiSuggestButton({
  id,
  label,
  value,
  section,
  onApply
}: {
  id: string;
  label: string;
  value?: string;
  section?: AiRewriteSection;
  onApply: (text: string) => void;
}) {
  const { aiEnabled, aiFieldPending, suggestFieldValue, t } = useBuilder();
  if (!aiEnabled) return null;
  const pending = aiFieldPending === id;

  return (
    <Button
      type="button"
      variant={hasText(value) ? "ghost" : "outline"}
      size="sm"
      className="min-h-10 shrink-0 gap-1 px-2"
      title={hasText(value) ? `Improve ${label} with AI` : `Auto-fill ${label} with AI`}
      aria-label={hasText(value) ? `Improve ${label} with AI` : `Auto-fill ${label} with AI`}
      disabled={Boolean(aiFieldPending)}
      onClick={() => suggestFieldValue({ id, label, value, section, onApply })}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
      <span className="hidden sm:inline">{hasText(value) ? t("builder.improve") : t("builder.autoFill")}</span>
    </Button>
  );
}
