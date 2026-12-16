"use client";

import { useEffect, useMemo, useRef } from "react";
import { Check, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { DecorativePreview } from "@/components/lazy-preview";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { cn, scrollBehavior } from "@/lib/utils";
import type { ResumeData, TemplateSummary } from "@/types/resume";

export function TemplateCarousel({
  templates,
  selectedId,
  previewData,
  onSelect
}: {
  templates: TemplateSummary[];
  selectedId?: string | null;
  previewData: ResumeData;
  onSelect: (template: TemplateSummary) => void;
}) {
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(
    0,
    templates.findIndex((template) => template.id === selectedId)
  );
  const selectedTemplate = templates[selectedIndex];

  const renderableIndexes = useMemo(
    () => new Set([selectedIndex - 1, selectedIndex, selectedIndex + 1]),
    [selectedIndex]
  );

  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({
      behavior: scrollBehavior(),
      block: "nearest",
      inline: "center"
    });
  }, [selectedIndex]);

  function move(direction: -1 | 1) {
    if (!templates.length) return;
    const nextIndex = (selectedIndex + direction + templates.length) % templates.length;
    onSelect(templates[nextIndex]);
  }

  if (!selectedTemplate) {
    return <p className="rounded-lg border bg-secondary/40 p-6 text-center text-sm text-muted-foreground">No templates are available yet.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{selectedTemplate.name}</p>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground sm:line-clamp-2">{selectedTemplate.description}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button type="button" variant="outline" size="icon" onClick={() => move(-1)} aria-label="Previous template">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button type="button" variant="outline" size="icon" onClick={() => move(1)} aria-label="Next template">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="relative -mx-4 overflow-hidden border-y bg-gradient-to-br from-secondary/70 via-background to-primary/5 px-0 py-4 shadow-inner sm:mx-0 sm:rounded-xl sm:border sm:px-4 sm:py-5">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background/90 to-transparent" />
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-[calc(50%_-_34vw)] pb-2 pt-1 sm:gap-4 sm:px-[calc(50%_-_88px)] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {templates.map((template, index) => {
            const active = template.id === selectedTemplate.id;
            const layout = getLayoutForTemplate(template.slug);
            const renderPreview = renderableIndexes.has(index);

            return (
              <button
                key={template.id}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                onClick={() => onSelect(template)}
                className={cn(
                  "group w-[68vw] max-w-60 shrink-0 snap-center rounded-xl border bg-background p-2 sm:w-44 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg",
                  active && "-translate-y-1 border-primary ring-2 ring-primary/20 shadow-xl"
                )}
                aria-pressed={active}
              >
                <div className="relative aspect-[0.707/1] overflow-hidden rounded-lg border bg-white">
                  {renderPreview ? (
                    <div className="pointer-events-none absolute left-0 top-0 w-[760px] origin-top-left scale-[0.29] min-[420px]:scale-[0.33] sm:scale-[0.218]">
                      <DecorativePreview><ResumePreview data={previewData} layout={layout} /></DecorativePreview>
                    </div>
                  ) : (
                    <div className="absolute inset-3 flex flex-col gap-2 rounded border border-slate-100 bg-slate-50 p-3">
                      <span className="h-3 w-2/3 rounded bg-slate-300" />
                      <span className="h-1.5 w-1/2 rounded bg-slate-200" />
                      <span className="mt-2 h-1.5 w-full rounded bg-slate-200" />
                      <span className="h-1.5 w-5/6 rounded bg-slate-200" />
                      <span className="h-1.5 w-full rounded bg-slate-200" />
                    </div>
                  )}
                  {active ? (
                    <span className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                      <Check className="h-4 w-4" />
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 flex items-start justify-between gap-2 px-1 pb-1">
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{template.name}</span>
                    <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-muted-foreground">{layout} layout</span>
                  </div>
                  <Sparkles className={cn("mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground", active && "text-primary")} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {selectedIndex + 1} / {templates.length} · Swipe to browse
      </p>
    </div>
  );
}
