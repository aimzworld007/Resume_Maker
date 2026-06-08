"use client";

import { useState, useTransition } from "react";
import { BarChart3, CheckCircle2, Sparkles, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ResumeData } from "@/types/resume";

type AtsReport = {
  score: number;
  findings: {
    strengths?: string[];
    gaps?: string[];
    suggestions?: string[];
    keywords?: string[];
    missingKeywords?: string[];
    repeatedWeakVerbs?: Array<{
      verb: string;
      count: number;
    }>;
    sectionCompleteness?: Array<{
      section: string;
      status: "complete" | "partial" | "missing";
      detail: string;
    }>;
    measurableImpact?: {
      count: number;
      totalBullets: number;
      examples?: string[];
    };
    formattingRisks?: string[];
    jobMatchPercentage?: number;
  };
};

function FindingList({ title, items = [] }: { title: string; items?: string[] }) {
  if (!items.length) return null;

  return (
    <div>
      <p className="text-sm font-medium">{title}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function MetricTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-md border bg-secondary/30 p-3">
      <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{hint}</p>
    </div>
  );
}

export function AtsPanel({
  data,
  resumeId,
  canUse
}: {
  data: ResumeData;
  resumeId?: string;
  canUse: boolean;
}) {
  const [jobDescription, setJobDescription] = useState("");
  const [report, setReport] = useState<AtsReport | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function analyze() {
    setError("");
    startTransition(async () => {
      const response = await fetch("/api/ats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId, data, jobDescription })
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? "ATS analysis failed.");
        return;
      }

      setReport({
        score: body.report.score,
        findings: body.report.findings
      });
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          ATS Score
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste the job description to compare this resume against the role."
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          className="min-h-36"
        />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="button" onClick={analyze} disabled={!canUse || isPending || jobDescription.trim().length < 20}>
          <Sparkles className="h-4 w-4" />
          {canUse ? (isPending ? "Analyzing..." : "Analyze ATS") : "Login to Analyze"}
        </Button>

        {report ? (
          <div className="space-y-4 rounded-md border p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Match score</p>
              <p className="text-3xl font-bold">{report.score}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <MetricTile
                label="Job match"
                value={`${report.findings.jobMatchPercentage ?? report.score}%`}
                hint="Keyword overlap with the pasted job description."
              />
              <MetricTile
                label="Impact"
                value={`${report.findings.measurableImpact?.count ?? 0}/${report.findings.measurableImpact?.totalBullets ?? 0}`}
                hint="Experience bullets with numbers or measurable results."
              />
              <MetricTile
                label="Keyword gaps"
                value={`${report.findings.missingKeywords?.length ?? 0}`}
                hint="Important job terms not found in this resume."
              />
            </div>
            <FindingList title="Strengths" items={report.findings.strengths} />
            <FindingList title="Gaps" items={report.findings.gaps} />
            <FindingList title="Suggestions" items={report.findings.suggestions} />
            <FindingList title="Keywords" items={report.findings.keywords} />
            <FindingList title="Missing Keywords" items={report.findings.missingKeywords} />
            {report.findings.repeatedWeakVerbs?.length ? (
              <div>
                <p className="text-sm font-medium">Repeated Weak Verbs</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {report.findings.repeatedWeakVerbs.map((item) => (
                    <span key={item.verb} className="rounded-md border bg-secondary px-2 py-1 text-xs text-muted-foreground">
                      {item.verb} x{item.count}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {report.findings.sectionCompleteness?.length ? (
              <div>
                <p className="text-sm font-medium">Section Completeness</p>
                <div className="mt-2 space-y-2">
                  {report.findings.sectionCompleteness.map((item) => (
                    <div key={item.section} className="flex gap-2 rounded-md border bg-background p-2 text-sm">
                      {item.status === "complete" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      )}
                      <div>
                        <p className="font-medium">
                          {item.section} <span className="text-xs font-normal text-muted-foreground">({item.status})</span>
                        </p>
                        <p className="text-xs leading-5 text-muted-foreground">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            <FindingList title="Formatting Risks" items={report.findings.formattingRisks} />
            <FindingList title="Measurable Impact Examples" items={report.findings.measurableImpact?.examples} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
