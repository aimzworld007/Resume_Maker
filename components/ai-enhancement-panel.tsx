"use client";

import { useMemo, useState, useTransition } from "react";
import { Languages, LayoutTemplate, ListChecks, Plus, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ResumeData, ResumeLayout } from "@/types/resume";

type Tone = "professional" | "concise" | "executive" | "technical" | "fresher";
type Section = "summary" | "experience" | "skills" | "education" | "projects" | "certifications" | "other";

const tones: Array<{ value: Tone; label: string }> = [
  { value: "professional", label: "Professional" },
  { value: "concise", label: "Concise" },
  { value: "executive", label: "Executive" },
  { value: "technical", label: "Technical" },
  { value: "fresher", label: "Fresher" }
];

const sections: Array<{ value: Section; label: string }> = [
  { value: "summary", label: "Summary" },
  { value: "experience", label: "Experience bullets" },
  { value: "skills", label: "Skills" },
  { value: "education", label: "Education" },
  { value: "projects", label: "Projects" },
  { value: "certifications", label: "Certifications" },
  { value: "other", label: "Other" }
];

const locales = ["English", "Arabic", "Bangla", "Hindi", "Urdu", "French", "German", "Spanish"];

function textForSection(data: ResumeData, section: Section) {
  if (section === "summary") return data.summary;
  if (section === "skills") return data.skills.join(", ");
  if (section === "experience") return data.experience.flatMap((item) => item.bullets).join("\n");
  if (section === "education") return data.education.map((item) => `${item.degree}, ${item.school}`).join("\n");
  if (section === "projects") return data.projects.map((item) => `${item.name}: ${item.description}`).join("\n");
  if (section === "certifications") return data.certifications.map((item) => `${item.name}, ${item.issuer}`).join("\n");
  return "";
}

export function AiEnhancementPanel({
  data,
  targetRole,
  onApplySection,
  onApplySkills,
  onApplyBullets,
  onApplyResume,
  onApplyLayout
}: {
  data: ResumeData;
  targetRole?: string;
  onApplySection: (section: Section, text: string) => void;
  onApplySkills: (skills: string[]) => void;
  onApplyBullets: (bullets: string[]) => void;
  onApplyResume: (data: ResumeData) => void;
  onApplyLayout: (layout: ResumeLayout, rationale?: string) => void;
}) {
  const [tone, setTone] = useState<Tone>("professional");
  const [section, setSection] = useState<Section>("summary");
  const [jobDescription, setJobDescription] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [achievements, setAchievements] = useState("");
  const [metrics, setMetrics] = useState("");
  const [locale, setLocale] = useState("Arabic");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const selectedText = useMemo(() => textForSection(data, section), [data, section]);

  async function post<T>(url: string, payload: unknown): Promise<T | null> {
    setError("");
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      setError(body?.error ?? "AI request failed.");
      return null;
    }
    return body as T;
  }

  function rewrite() {
    startTransition(async () => {
      const body = await post<{ text: string; suggestions?: string[] }>("/api/rewrite", {
        text: selectedText,
        targetRole,
        tone,
        section
      });
      if (!body) return;
      setResult(body.text);
      onApplySection(section, body.text);
    });
  }

  function suggestKeywords() {
    startTransition(async () => {
      const body = await post<{ missingKeywords: string[]; suggestedSkills: string[] }>("/api/ai/keywords", {
        data,
        jobDescription
      });
      if (!body) return;
      const skills = body.suggestedSkills.length ? body.suggestedSkills : body.missingKeywords;
      setResult(skills.join(", "));
      onApplySkills(skills);
    });
  }

  function generateBullets() {
    startTransition(async () => {
      const body = await post<{ bullets: string[] }>("/api/ai/bullets", {
        role: role || data.personalInfo.headline || targetRole || "Candidate",
        company,
        achievements,
        metrics,
        targetRole,
        tone
      });
      if (!body) return;
      setResult(body.bullets.join("\n"));
      onApplyBullets(body.bullets);
    });
  }

  function translate() {
    startTransition(async () => {
      const body = await post<{ data: ResumeData }>("/api/ai/translate", { data, locale, tone });
      if (!body) return;
      setResult(`${locale} localization applied.`);
      onApplyResume(body.data);
    });
  }

  function recommendTemplate() {
    startTransition(async () => {
      const body = await post<{ layout: ResumeLayout; rationale?: string }>("/api/ai/template-recommendation", {
        data,
        profession: targetRole || data.personalInfo.headline
      });
      if (!body) return;
      setResult(body.rationale ?? `Recommended ${body.layout}.`);
      onApplyLayout(body.layout, body.rationale);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          AI Improvements
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="grid gap-2">
            <Label htmlFor="ai-tone">Tone</Label>
            <select id="ai-tone" className="h-10 rounded-md border bg-background px-3 text-sm" value={tone} onChange={(event) => setTone(event.target.value as Tone)}>
              {tones.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="ai-section">Rewrite section</Label>
            <div className="flex gap-2">
              <select id="ai-section" className="h-10 min-w-0 flex-1 rounded-md border bg-background px-3 text-sm" value={section} onChange={(event) => setSection(event.target.value as Section)}>
                {sections.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
              <Button type="button" onClick={rewrite} disabled={isPending || selectedText.trim().length < 10}>
                <Wand2 className="h-4 w-4" />
                Rewrite
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-3">
          <Label htmlFor="ai-job-description">Job description keywords</Label>
          <Textarea id="ai-job-description" value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} className="min-h-24" />
          <Button type="button" variant="outline" onClick={suggestKeywords} disabled={isPending || jobDescription.trim().length < 20}>
            <ListChecks className="h-4 w-4" />
            Suggest ATS Keywords
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <Input placeholder="Role" value={role} onChange={(event) => setRole(event.target.value)} />
          <Input placeholder="Company" value={company} onChange={(event) => setCompany(event.target.value)} />
          <Textarea placeholder="Achievements" value={achievements} onChange={(event) => setAchievements(event.target.value)} className="min-h-20 md:col-span-2" />
          <Input placeholder="Metrics, e.g. 20% faster processing" value={metrics} onChange={(event) => setMetrics(event.target.value)} className="md:col-span-2" />
          <Button type="button" variant="outline" onClick={generateBullets} disabled={isPending || !(role || data.personalInfo.headline || targetRole)}>
            <Plus className="h-4 w-4" />
            Generate Bullets
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <select className="h-10 rounded-md border bg-background px-3 text-sm" value={locale} onChange={(event) => setLocale(event.target.value)}>
            {locales.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <Button type="button" variant="outline" onClick={translate} disabled={isPending}>
            <Languages className="h-4 w-4" />
            Localize
          </Button>
          <Button type="button" variant="outline" onClick={recommendTemplate} disabled={isPending}>
            <LayoutTemplate className="h-4 w-4" />
            Recommend Template
          </Button>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {result ? <pre className="max-h-44 overflow-auto whitespace-pre-wrap rounded-md bg-secondary p-3 text-sm">{result}</pre> : null}
      </CardContent>
    </Card>
  );
}
