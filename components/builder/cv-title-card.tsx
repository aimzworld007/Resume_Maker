"use client";

import { useId, useState } from "react";
import { Check, PencilLine, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n";

/**
 * Shows the CV title and lets the user replace the automatic title with their
 * own. An empty custom title means "use the automatic title".
 */
export function CvTitleCard({
  title,
  customTitle,
  onChange
}: {
  title: string;
  customTitle?: string;
  onChange: (customTitle: string) => void;
}) {
  const { t } = useLanguage();
  const labelId = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  function startEditing() {
    setDraft(title);
    setEditing(true);
  }

  function save() {
    onChange(draft.trim().slice(0, 120));
    setEditing(false);
  }

  return (
    <div className="rounded-2xl border bg-secondary/50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground" id={labelId}>
        {t("builder.cvTitle")}
      </p>
      {editing ? (
        <div className="mt-2 flex items-center gap-2">
          <Input
            autoFocus
            aria-labelledby={labelId}
            value={draft}
            maxLength={120}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              // Enter must not submit the surrounding builder form.
              if (event.key === "Enter") {
                event.preventDefault();
                save();
              }
              if (event.key === "Escape") setEditing(false);
            }}
          />
          <Button type="button" size="icon" onClick={save} aria-label={t("builder.cvTitleSave")} title={t("builder.cvTitleSave")}>
            <Check className="h-5 w-5" />
          </Button>
          <Button type="button" variant="ghost" size="icon" aria-label={t("builder.cvTitleCancel")} title={t("builder.cvTitleCancel")} onClick={() => setEditing(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>
      ) : (
        <div className="mt-1 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words text-base font-semibold">{title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{t("builder.cvTitleHint")}</p>
            {customTitle ? (
              <button type="button" className="mt-1 text-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => onChange("")}>
                {t("builder.cvTitleAuto")}
              </button>
            ) : null}
          </div>
          <Button type="button" variant="secondary" size="icon" className="shrink-0" onClick={startEditing} aria-label={t("builder.cvTitleEdit")} title={t("builder.cvTitleEdit")}>
            <PencilLine className="h-5 w-5" />
          </Button>
        </div>
      )}
    </div>
  );
}
