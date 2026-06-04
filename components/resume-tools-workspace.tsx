"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, FileText, Import, Sparkles, Upload } from "lucide-react";
import { AtsPanel } from "@/components/ats-panel";
import { CoverLetterPanel } from "@/components/cover-letter-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { buildResumeTitle } from "@/lib/resume-title";
import { upsertLocalDraft } from "@/lib/resume-drafts";
import { johnDoeResumeData } from "@/lib/sample-resume";
import type { ResumeData } from "@/types/resume";

type ResumeToolItem = {
  id: string;
  title: string;
  data: ResumeData;
};

type CvReport = {
  score: number;
  findings: {
    strengths?: string[];
    gaps?: string[];
    suggestions?: string[];
  };
};

function ReportList({ title, items = [] }: { title: string; items?: string[] }) {
  if (!items.length) return null;

  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

export function ResumeToolsWorkspace({ resumes }: { resumes: ResumeToolItem[] }) {
  const router = useRouter();
  const allResumes = useMemo(
    () => [{ id: "sample", title: "John Doe Sample CV", data: johnDoeResumeData }, ...resumes],
    [resumes]
  );
  const [selectedResumeId, setSelectedResumeId] = useState(allResumes[0].id);
  const [uploadedData, setUploadedData] = useState<ResumeData | null>(null);
  const [report, setReport] = useState<CvReport | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const selectedResume = allResumes.find((resume) => resume.id === selectedResumeId) ?? allResumes[0];
  const activeData = uploadedData ?? selectedResume.data;
  const activeResumeId = uploadedData || selectedResume.id === "sample" ? undefined : selectedResume.id;

  function analyzeUpload(file?: File) {
    if (!file) return;
    setError("");
    setReport(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/cv-analyze", { method: "POST", body: formData });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? "Unable to analyze this CV.");
        return;
      }

      setUploadedData(body.data);
      setReport(body.report);
    });
  }

  function importToBuilder() {
    if (!uploadedData) return;
    upsertLocalDraft({
      title: buildResumeTitle(uploadedData),
      layout: "modern",
      data: uploadedData,
      templateId: null,
      serverId: null,
      lastSyncedAt: null
    });
    router.push("/builder?step=profile");
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[0.78fr_1.22fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload and Analyze CV
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">
              Upload an existing PDF, DOCX, TXT, or Markdown CV. We will extract its content, score its overall quality, and suggest improvements.
            </p>
            <Button asChild variant="outline" className="w-full">
              <label>
                <Upload className="h-4 w-4" />
                {isPending ? "Analyzing CV..." : "Choose CV File"}
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
                  className="sr-only"
                  disabled={isPending}
                  onChange={(event) => {
                    analyzeUpload(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            </Button>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            {uploadedData ? (
              <div className="rounded-md border bg-secondary/40 p-3">
                <p className="text-sm text-muted-foreground">Imported candidate</p>
                <p className="mt-1 font-semibold">{uploadedData.personalInfo.fullName || "Candidate"}</p>
                <p className="text-sm text-muted-foreground">{uploadedData.personalInfo.headline || "Resume content imported"}</p>
                <Button type="button" className="mt-4 w-full" onClick={importToBuilder}>
                  <Import className="h-4 w-4" />
                  Import Content to CV Builder
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              CV Improvement Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between rounded-md border bg-secondary/30 p-4">
                  <p className="text-sm text-muted-foreground">Overall CV score</p>
                  <p className="text-4xl font-bold">{report.score}</p>
                </div>
                <ReportList title="Strengths" items={report.findings.strengths} />
                <ReportList title="Gaps" items={report.findings.gaps} />
                <ReportList title="Suggestions to improve" items={report.findings.suggestions} />
              </div>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center rounded-md border border-dashed p-6 text-center">
                <Sparkles className="h-6 w-6 text-primary" />
                <p className="mt-3 font-medium">Your analysis will appear here</p>
                <p className="mt-1 text-sm text-muted-foreground">Upload a CV to get a score and actionable improvement suggestions.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              ATS Score and Cover Letter Tools
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="grid gap-2">
              <Label htmlFor="resume-tool-source">CV source</Label>
              <select
                id="resume-tool-source"
                className="h-10 rounded-md border bg-background px-3 text-sm"
                value={uploadedData ? "uploaded" : selectedResume.id}
                onChange={(event) => {
                  if (event.target.value === "uploaded") return;
                  setUploadedData(null);
                  setSelectedResumeId(event.target.value);
                }}
              >
                {uploadedData ? <option value="uploaded">Uploaded CV</option> : null}
                {allResumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.title}</option>)}
              </select>
            </div>
            <p className="text-sm text-muted-foreground">Use a saved, uploaded, or sample CV.</p>
          </CardContent>
        </Card>

        <div className="grid gap-4 xl:grid-cols-2">
          <div id="ats-score"><AtsPanel data={activeData} resumeId={activeResumeId} canUse /></div>
          <div id="cover-letter"><CoverLetterPanel data={activeData} resumeId={activeResumeId} canUse /></div>
        </div>
      </section>
    </div>
  );
}
