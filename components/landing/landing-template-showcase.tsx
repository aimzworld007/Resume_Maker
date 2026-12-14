"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { DecorativePreview, LazyPreview } from "@/components/lazy-preview";
import { johnDoeResumeData } from "@/lib/sample-resume";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { cn } from "@/lib/utils";
import type { TemplateSummary } from "@/types/resume";
import { useLanguage } from "@/lib/i18n";

const showcaseLimit = 6;

export function LandingTemplateShowcase({ templates }: { templates: TemplateSummary[] }) {
  const { t } = useLanguage();
  const showcaseTemplates = useMemo(() => templates.slice(0, showcaseLimit), [templates]);
  const [selectedId, setSelectedId] = useState(showcaseTemplates[0]?.id ?? "");
  const selectedTemplate = useMemo(
    () => showcaseTemplates.find((template) => template.id === selectedId) ?? showcaseTemplates[0],
    [selectedId, showcaseTemplates]
  );

  if (!selectedTemplate) return null;

  const selectedLayout = getLayoutForTemplate(selectedTemplate.slug);

  return (
    <section id="templates" className="border-b bg-secondary/35 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight">{t("home.templates")}</h2>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.78fr)] lg:items-start">
          <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {showcaseTemplates.map((template) => {
              const layout = getLayoutForTemplate(template.slug);
              const active = template.id === selectedTemplate.id;

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedId(template.id)}
                  className={cn(
                    "group min-w-0 rounded-2xl border bg-background p-2 text-left sm:p-3 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg",
                    active && "border-primary ring-2 ring-primary/20 shadow-lg"
                  )}
                  aria-pressed={active}
                >
                  <div className="relative aspect-[0.707/1] overflow-hidden rounded-xl border bg-white">
                    <LazyPreview className="pointer-events-none absolute left-0 top-0 h-full w-[760px] origin-top-left scale-[0.2] min-[420px]:scale-[0.24] sm:scale-[0.35] xl:scale-[0.28]">
                      <ResumePreview data={johnDoeResumeData} layout={layout} />
                    </LazyPreview>
                    {active ? (
                      <span className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                        <Check className="h-4 w-4" />
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-2 block truncate text-sm font-semibold sm:mt-3 sm:text-base">{template.name}</span>
                </button>
              );
            })}
          </div>

          <aside className="rounded-2xl border bg-background p-4 shadow-xl shadow-primary/10 lg:sticky lg:top-24 sm:p-6">
            <h3 className="text-2xl font-bold">{selectedTemplate.name}</h3>
            <div className="mt-5 overflow-hidden rounded-xl border bg-secondary/30 p-3">
              <DecorativePreview><ResumePreview data={johnDoeResumeData} layout={selectedLayout} /></DecorativePreview>
            </div>
            <Button asChild size="lg" className="mt-6 w-full">
              <Link href={`/builder?template=${encodeURIComponent(selectedTemplate.id)}&step=template`}>
                {t("home.useTemplate")} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </aside>
        </div>

        <div className="mt-10 text-center">
          <Button asChild variant="outline" size="lg" className="rounded-full">
            <Link href="/templates">{t("home.allTemplates")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
