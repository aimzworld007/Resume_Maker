"use client";

import { useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ResumeData } from "@/types/resume";

export function AiAssistantModal({
  onGenerated,
  triggerLabel = "AI Assistant"
}: {
  onGenerated: (data: ResumeData) => void;
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function generate() {
    setError("");
    startTransition(async () => {
      const response = await fetch("/api/ai/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, targetRole })
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? "AI generation failed.");
        return;
      }
      onGenerated(body.data);
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary">
          <Sparkles className="h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Generate Resume</DialogTitle>
        <DialogDescription>
          Paste career notes, LinkedIn-style experience, or a rough bio.
        </DialogDescription>
        <Input
          placeholder="Target role"
          value={targetRole}
          onChange={(event) => setTargetRole(event.target.value)}
        />
        <Textarea
          placeholder="Example: I am a frontend engineer with 5 years of React experience..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          className="min-h-44"
        />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="button" onClick={generate} disabled={isPending || prompt.length < 20}>
          <Sparkles className="h-4 w-4" />
          {isPending ? "Generating..." : "Generate"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
