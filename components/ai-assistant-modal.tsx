"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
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
  const [status, setStatus] = useState<{
    connected: boolean;
    source: "user" | "system" | "env" | null;
    provider: string | null;
    model: string | null;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  async function refreshStatus() {
    const response = await fetch("/api/ai/status", { cache: "no-store" }).catch(() => null);
    const body = response ? await response.json().catch(() => null) : null;
    setStatus(body?.connected !== undefined ? body : { connected: false, source: null, provider: null, model: null });
  }

  function generate() {
    setError("");
    startTransition(async () => {
      try {
        const response = await fetch("/api/ai/resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, targetRole })
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          setError(body?.error ?? "AI generation failed. Continue with manual input and try again later.");
          await refreshStatus();
          return;
        }
        onGenerated(body.data);
        setOpen(false);
      } catch {
        setError("AI generation failed. Continue with manual input and try again later.");
        await refreshStatus();
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) void refreshStatus();
      }}
    >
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
        {status ? (
          <div className={`flex items-start gap-2 rounded-md border p-3 text-sm ${status.connected ? "bg-secondary/40" : "border-destructive/30 bg-destructive/10 text-destructive"}`}>
            {status.connected ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
            <p>
              {status.connected
                ? `AI API configured via ${status.source === "user" ? "your account key" : status.source === "system" ? "system key" : "environment key"} (${status.provider}, ${status.model}).`
                : "AI API is not configured. Continue manually, or add an API key in settings."}
            </p>
          </div>
        ) : null}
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
        {error ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <Button type="button" onClick={generate} disabled={isPending || prompt.length < 20}>
          <Sparkles className="h-4 w-4" />
          {isPending ? "Generating..." : "Generate"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
