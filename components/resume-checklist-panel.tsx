"use client";

import { useMemo } from "react";
import { CheckCircle2, ListChecks, TriangleAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResumeData } from "@/types/resume";

type ChecklistItem = {
  label: string;
  ok: boolean;
  detail: string;
};

const weakWords = ["responsible for", "helped", "worked on", "various", "things", "stuff", "etc"];

export function ResumeChecklistPanel({ data }: { data: ResumeData }) {
  const items = useMemo(() => buildChecklist(data), [data]);
  const passed = items.filter((item) => item.ok).length;
  const score = Math.round((passed / items.length) * 100);
  const weakWarnings = findWeakWording(data);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="h-5 w-5" />
          Resume Checklist
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-md border p-4">
          <p className="text-sm text-muted-foreground">Completeness score</p>
          <p className="text-3xl font-bold">{score}</p>
        </div>

        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.label} className="flex items-start gap-3 rounded-md border p-3">
              {item.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              ) : (
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              )}
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {weakWarnings.length ? (
          <div className="rounded-md border p-3">
            <p className="text-sm font-medium">Weak wording warnings</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {weakWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function buildChecklist(data: ResumeData): ChecklistItem[] {
  return [
    {
      label: "Contact details",
      ok: Boolean(data.personalInfo.fullName && data.personalInfo.email),
      detail: "Name and email are required for a usable CV."
    },
    {
      label: "Role headline",
      ok: Boolean(data.personalInfo.headline),
      detail: "Add a target title or professional headline for faster recruiter scanning."
    },
    {
      label: "Professional summary",
      ok: data.summary.trim().length >= 80,
      detail: "Use 2-4 specific sentences about experience, strengths, and target value."
    },
    {
      label: "Experience bullets",
      ok: data.experience.some((item) => item.bullets.length >= 2),
      detail: "At least one role should include multiple achievement-focused bullets."
    },
    {
      label: "Measurable impact",
      ok: data.experience.some((item) => item.bullets.some((bullet) => /\d/.test(bullet))),
      detail: "Numbers, scale, time saved, or volume handled make claims stronger."
    },
    {
      label: "Education or credentials",
      ok: Boolean(data.education.length || data.certifications.length),
      detail: "Add education, certificates, licenses, or training when relevant."
    },
    {
      label: "Skills depth",
      ok: data.skills.length >= 6,
      detail: "Include role-specific tools, methods, languages, and soft skills."
    },
    {
      label: "Portfolio sections",
      ok: Boolean(data.projects.length || data.certifications.length || data.languages.length || data.references.length || data.customSections.length),
      detail: "Projects, certificates, publications, languages, references, or custom sections add proof."
    }
  ];
}

function findWeakWording(data: ResumeData) {
  const text = [
    data.summary,
    ...data.experience.flatMap((item) => item.bullets),
    ...data.projects.flatMap((item) => [item.description, ...item.highlights])
  ].join(" ");

  return weakWords
    .filter((word) => text.toLowerCase().includes(word))
    .map((word) => `Replace "${word}" with a stronger, more specific phrase.`);
}
