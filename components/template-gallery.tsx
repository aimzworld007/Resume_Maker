"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResumePreview } from "@/components/resume-preview";
import { TemplateSummary, emptyResumeData } from "@/types/resume";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { cn } from "@/lib/utils";

const sampleData = {
  ...emptyResumeData,
  personalInfo: {
    fullName: "Ainul Islam",
    headline: "Document Controller",
    email: "aimctgbd@gmail.com",
    phone: "+971 52 284 9291",
    location: "Sharjah, U.A.E",
    website: "https://ainulislam.info",
    linkedin: "https://linkedin.com/in/aimzworld007"
  },
  personalDetails: {
    nationality: "Bangladeshi",
    visaStatus: "UAE Employment Visa"
  },
  summary:
    "Document Controller and administrative professional with 4 years of experience in the UAE, specializing in ICP, MOHRE, and DED government applications. Skilled in document control, compliance, visa processing, and customer service.",
  experience: [
    {
      id: "exp-1",
      role: "PRO & Document Controller",
      company: "Habat Al Rimal Typing",
      location: "Sharjah",
      startDate: "May 2025",
      endDate: "Present",
      current: true,
      bullets: [
        "Managed UAE government applications including ICP, MOHRE, DED, Tas-heel, and Emirates ID.",
        "Handled documentation workflows, visa processing, and direct customer service.",
        "Provided support in IATA-approved flight ticket booking systems."
      ]
    },
    {
      id: "exp-2",
      role: "Administration Manager",
      company: "Al Rashidya Gas Trading",
      location: "Dubai",
      startDate: "Jun 2023",
      endDate: "May 2025",
      bullets: [
        "Managed government relations and documentation for company licensing and permits.",
        "Handled company compliance matters and ensured regulatory adherence."
      ]
    }
  ],
  education: [
    {
      id: "edu-1",
      degree: "M.Sc. Geography & Environment",
      school: "National University of Bangladesh",
      endDate: "CGPA: 2.97/4.00"
    }
  ],
  skills: ["Document Control", "Public Relations", "UAE Government Portals", "Compliance", "Visa Processing", "MS Office"],
  certifications: [
    {
      id: "cert-1",
      name: "MS Office & Excel Training",
      issuer: "Muktopaath"
    }
  ],
  projects: [],
  languages: [
    { id: "lang-1", name: "English", proficiency: "Professional" },
    { id: "lang-2", name: "Bangla", proficiency: "Native" }
  ],
  references: []
};

export function TemplateGallery({ templates }: { templates: TemplateSummary[] }) {
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? "");
  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === selectedId) ?? templates[0],
    [selectedId, templates]
  );
  const selectedLayout = getLayoutForTemplate(selectedTemplate?.slug);
  const freeCount = templates.filter((template) => template.tier === "FREE").length;
  const premiumCount = templates.length - freeCount;

  if (!selectedTemplate) {
    return (
      <div className="rounded-lg border bg-background p-8 text-center">
        <p className="text-sm text-muted-foreground">No templates are available yet.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <aside className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <div className="rounded-lg border bg-background p-4">
            <p className="text-sm text-muted-foreground">Free templates</p>
            <p className="mt-1 text-2xl font-bold">{freeCount}</p>
          </div>
          <div className="rounded-lg border bg-background p-4">
            <p className="text-sm text-muted-foreground">Premium templates</p>
            <p className="mt-1 text-2xl font-bold">{premiumCount}</p>
          </div>
        </div>

        <div className="grid gap-3">
          {templates.map((template) => {
            const active = template.id === selectedTemplate.id;
            const layout = getLayoutForTemplate(template.slug);
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => setSelectedId(template.id)}
                className={cn(
                  "rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary",
                  active && "border-primary ring-2 ring-primary/20"
                )}
                aria-pressed={active}
              >
                <span className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block font-semibold">{template.name}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{template.description}</span>
                    <span className="mt-2 block text-xs uppercase tracking-normal text-muted-foreground">
                      {layout} PDF layout
                    </span>
                  </span>
                  {template.tier === "PREMIUM" ? (
                    <Lock className="h-4 w-4 shrink-0 text-accent" />
                  ) : (
                    <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="min-w-0">
        <Card>
          <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <CardTitle>{selectedTemplate.name}</CardTitle>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{selectedTemplate.description}</p>
              <p className="mt-2 text-xs uppercase tracking-normal text-muted-foreground">
                {selectedTemplate.tier} · {selectedLayout} PDF layout
              </p>
            </div>
            <Button asChild>
              <Link href={`/builder?template=${encodeURIComponent(selectedTemplate.id)}`}>
                Use Template <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto rounded-lg border bg-secondary/30 p-4">
              <ResumePreview data={sampleData} layout={selectedLayout} />
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
