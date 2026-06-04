"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResumePreview } from "@/components/resume-preview";
import { TemplateCarousel } from "@/components/template-carousel";
import { johnDoeResumeData } from "@/lib/sample-resume";
import { getLayoutForTemplate } from "@/lib/template-layout";
import type { TemplateSummary } from "@/types/resume";

export function TemplateGallery({ templates }: { templates: TemplateSummary[] }) {
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? "");
  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === selectedId) ?? templates[0],
    [selectedId, templates]
  );
  const selectedLayout = getLayoutForTemplate(selectedTemplate?.slug);

  if (!selectedTemplate) {
    return (
      <div className="rounded-lg border bg-background p-8 text-center">
        <p className="text-sm text-muted-foreground">No templates are available yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TemplateCarousel
        templates={templates}
        selectedId={selectedTemplate.id}
        previewData={johnDoeResumeData}
        onSelect={(template) => setSelectedId(template.id)}
      />

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-4 border-b bg-secondary/20 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle>{selectedTemplate.name}</CardTitle>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{selectedTemplate.description}</p>
            <p className="mt-2 text-xs uppercase tracking-normal text-muted-foreground">
              {selectedTemplate.tier === "PREMIUM" ? "Premium" : "Open source"} · {selectedLayout} PDF layout
            </p>
          </div>
          <Button asChild>
            <Link href={`/builder?template=${encodeURIComponent(selectedTemplate.id)}&step=template`}>
              Use Template <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="bg-secondary/30 p-4 sm:p-6">
          <ResumePreview data={johnDoeResumeData} layout={selectedLayout} />
        </CardContent>
      </Card>
    </div>
  );
}
