"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { TemplateCarousel } from "@/components/template-carousel";
import { johnDoeResumeData } from "@/lib/sample-resume";
import { getLayoutForTemplate } from "@/lib/template-layout";
import type { TemplateSummary } from "@/types/resume";

export function LandingTemplateShowcase({ templates }: { templates: TemplateSummary[] }) {
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? "");
  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === selectedId) ?? templates[0],
    [selectedId, templates]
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
            Browse styles built for different career paths. Your content stays editable while the template handles the presentation.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="rounded-2xl border bg-background p-5 shadow-sm sm:p-6">
            <TemplateCarousel
              templates={templates}
              selectedId={selectedTemplate.id}
              previewData={johnDoeResumeData}
              onSelect={(template) => setSelectedId(template.id)}
            />
            <div className="mt-6 rounded-xl border bg-secondary/40 p-4">
              <p className="text-lg font-semibold">{selectedTemplate.name}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{selectedTemplate.description}</p>
              <Button asChild className="mt-4 w-full sm:w-auto">
                <Link href={`/builder?template=${encodeURIComponent(selectedTemplate.id)}&step=template`}>
                  Use This Template <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative rounded-2xl border bg-background p-4 shadow-xl shadow-primary/10 sm:p-6">
            <div className="absolute -inset-3 -z-10 rounded-[1.5rem] bg-gradient-to-br from-primary/15 via-transparent to-accent/15 blur-xl" />
            <ResumePreview data={johnDoeResumeData} layout={selectedLayout} />
          </div>
        </div>

        <div className="mt-8 text-center">
          <Button asChild variant="outline" size="lg" className="rounded-full">
            <Link href="/templates">View All Templates</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
