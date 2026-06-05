"use client";

import { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import { AtsPanel } from "@/components/ats-panel";
import { CoverLetterPanel } from "@/components/cover-letter-panel";
import { InterviewPrepPanel } from "@/components/interview-prep-panel";
import { ResumeChecklistPanel } from "@/components/resume-checklist-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ResumeData } from "@/types/resume";

type DashboardResumeToolItem = {
  id: string;
  title: string;
  data: ResumeData;
};

export function DashboardResumeTools({ resumes }: { resumes: DashboardResumeToolItem[] }) {
  const [selectedResumeId, setSelectedResumeId] = useState(resumes[0]?.id ?? "");
  const selectedResume = useMemo(
    () => resumes.find((resume) => resume.id === selectedResumeId) ?? resumes[0],
    [resumes, selectedResumeId]
  );

  if (!selectedResume) return null;

  return (
    <section className="mt-8 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <BarChart3 className="h-5 w-5" />
            Saved CV Tools
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          <Label htmlFor="dashboard-resume-tool">Resume</Label>
          <select
            id="dashboard-resume-tool"
            className="h-10 rounded-md border bg-background px-3 text-sm"
            value={selectedResume.id}
            onChange={(event) => setSelectedResumeId(event.target.value)}
          >
            {resumes.map((resume) => (
              <option key={resume.id} value={resume.id}>
                {resume.title}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <AtsPanel data={selectedResume.data} resumeId={selectedResume.id} canUse />
        <ResumeChecklistPanel data={selectedResume.data} />
        <InterviewPrepPanel data={selectedResume.data} resumeId={selectedResume.id} canUse />
        <CoverLetterPanel data={selectedResume.data} resumeId={selectedResume.id} canUse />
      </div>
    </section>
  );
}
