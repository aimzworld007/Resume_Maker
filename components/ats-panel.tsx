"use client";

import { useState, useTransition } from "react";
import { BarChart3, Sparkles } from "lucide-react";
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
            <FindingList title="Strengths" items={report.findings.strengths} />
            <FindingList title="Gaps" items={report.findings.gaps} />
            <FindingList title="Suggestions" items={report.findings.suggestions} />
            <FindingList title="Keywords" items={report.findings.keywords} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
