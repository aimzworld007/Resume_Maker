"use client";

import { useState, useTransition } from "react";
import { MessagesSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ResumeData } from "@/types/resume";

type InterviewQuestion = {
  question: string;
  focus: string;
  answerHint: string;
};

export function InterviewPrepPanel({
  data,
  resumeId,
  canUse
}: {
  data: ResumeData;
  resumeId?: string;
  canUse: boolean;
}) {
  const [jobDescription, setJobDescription] = useState("");
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function generate() {
    setError("");
    startTransition(async () => {
      const response = await fetch("/api/interview-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId, data, jobDescription })
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setError(body?.error ?? "Interview prep failed.");
        return;
      }

      setQuestions(body.prep?.questions ?? []);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessagesSquare className="h-5 w-5" />
          Interview Prep
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste the job description to generate likely interview questions."
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          className="min-h-36"
        />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="button" onClick={generate} disabled={!canUse || isPending || jobDescription.trim().length < 20}>
          <Sparkles className="h-4 w-4" />
          {canUse ? (isPending ? "Preparing..." : "Generate Questions") : "Login to Prepare"}
        </Button>

        {questions.length ? (
          <div className="space-y-3">
            {questions.map((item) => (
              <div key={`${item.focus}-${item.question}`} className="rounded-md border p-3">
                <p className="text-sm font-semibold">{item.question}</p>
                <p className="mt-2 text-xs font-medium text-primary">{item.focus}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.answerHint}</p>
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
