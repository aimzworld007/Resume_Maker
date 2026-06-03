"use client";

import { useState, useTransition } from "react";
import { Copy, Download, FileText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ResumeData } from "@/types/resume";

export function CoverLetterPanel({
  data,
  resumeId,
  canUse
}: {
  data: ResumeData;
  resumeId?: string;
  canUse: boolean;
}) {
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function generate() {
    setError("");
    startTransition(async () => {
      const response = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId, data, jobTitle, company, jobDescription })
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? "Cover letter generation failed.");
        return;
      }

      setContent(body.coverLetter.content);
    });
  }

  function download() {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${company || "company"}-${jobTitle || "cover-letter"}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Cover Letter
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input placeholder="Job title" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} />
          <Input placeholder="Company" value={company} onChange={(event) => setCompany(event.target.value)} />
        </div>
        <Textarea
          placeholder="Optional job description"
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          className="min-h-28"
        />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="button" onClick={generate} disabled={!canUse || isPending || jobTitle.trim().length < 2 || company.trim().length < 1}>
          <Sparkles className="h-4 w-4" />
          {canUse ? (isPending ? "Generating..." : "Generate Letter") : "Login to Generate"}
        </Button>

        {content ? (
          <div className="space-y-3">
            <Textarea value={content} onChange={(event) => setContent(event.target.value)} className="min-h-64" />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(content)}>
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button type="button" variant="outline" onClick={download}>
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
