"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { johnDoeResumeData } from "@/lib/sample-resume";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { cn } from "@/lib/utils";
import type { TemplateSummary } from "@/types/resume";

const showcaseLimit = 6;

export function LandingTemplateShowcase({ templates }: { templates: TemplateSummary[] }) {
  const showcaseTemplates = useMemo(() => templates.slice(0, showcaseLimit), [templates]);
  const [selectedId, setSelectedId] = useState(showcaseTemplates[0]?.id ?? "");
  const selectedTemplate = useMemo(
    () => showcaseTemplates.find((template) => template.id === selectedId) ?? showcaseTemplates[0],
    [selectedId, showcaseTemplates]
  );

  if (!selectedTemplate) return null;

  const selectedLayout = getLayoutForTemplate(selectedTemplate.slug);

  return (
    <section id="templates" className="border-b bg-secondary/35 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-sm font-medium text-primary shadow-sm">
            <LayoutTemplate className="h-4 w-4" />
            Professional resume templates
          </p>
          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Pick a template and make it yours</h2>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Choose a style that fits your career. Your content stays editable while the template handles the presentation.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.78fr)] lg:items-start">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {showcaseTemplates.map((template) => {
              const layout = getLayoutForTemplate(template.slug);
              const active = template.id === selectedTemplate.id;

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedId(template.id)}
                  className={cn(
                    "group min-w-0 rounded-2xl border bg-background p-3 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg",
                    active && "border-primary ring-2 ring-primary/20 shadow-lg"
                  )}
                  aria-pressed={active}
                >
                  <div className="relative aspect-[0.707/1] overflow-hidden rounded-xl border bg-white">
                    <div className="pointer-events-none absolute left-0 top-0 w-[760px] origin-top-left scale-[0.4] sm:scale-[0.35] xl:scale-[0.28]">
                      <ResumePreview data={johnDoeResumeData} layout={layout} />
                    </div>
                    {active ? (
                      <span className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                        <Check className="h-4 w-4" />
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-3 block truncate font-semibold">{template.name}</span>
                  <span className="mt-1 block text-xs uppercase tracking-wide text-muted-foreground">{layout} layout</span>
                </button>
              );
            })}
          </div>

          <aside className="rounded-2xl border bg-background p-5 shadow-xl shadow-primary/10 lg:sticky lg:top-24 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Selected template</p>
            <h3 className="mt-3 text-2xl font-bold">{selectedTemplate.name}</h3>
            <p className="mt-3 leading-7 text-muted-foreground">{selectedTemplate.description}</p>
            <div className="mt-6 overflow-hidden rounded-xl border bg-secondary/30 p-3">
              <ResumePreview data={johnDoeResumeData} layout={selectedLayout} />
            </div>
            <Button asChild size="lg" className="mt-6 w-full">
              <Link href={`/builder?template=${encodeURIComponent(selectedTemplate.id)}&step=template`}>
                Use This Template <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </aside>
        </div>

        <div className="mt-10 text-center">
          <Button asChild variant="outline" size="lg" className="rounded-full">
            <Link href="/templates">View All Templates</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
