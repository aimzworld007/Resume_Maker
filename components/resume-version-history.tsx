"use client";

import { useState, useTransition } from "react";
import { History, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type ResumeVersion = {
  id: string;
  note: string | null;
  layout: string;
  createdAt: string;
};

export function ResumeVersionHistory({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function loadVersions() {
    setOpen(true);
    setMessage("");
    startTransition(async () => {
      const response = await fetch(`/api/resumes/${resumeId}`);
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(body?.error ?? "Unable to load version history.");
        return;
      }

      setVersions(body.resume?.versions ?? []);
    });
  }

  function restoreVersion(versionId: string) {
    startTransition(async () => {
      const response = await fetch(`/api/resumes/${resumeId}/versions/${versionId}/restore`, {
        method: "POST"
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(body?.error ?? "Unable to restore this version.");
        return;
      }

      setMessage("Version restored.");
      router.refresh();
    });
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={loadVersions}>
        <History className="h-4 w-4" />
        History
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <div>
            <DialogTitle className="text-xl">Version History</DialogTitle>
            <DialogDescription className="mt-1">
              Restore a saved snapshot when you want to roll back recent resume edits.
            </DialogDescription>
          </div>

          {message ? <p className="rounded-md bg-secondary p-3 text-sm">{message}</p> : null}

          <div className="space-y-3">
            {versions.map((version) => (
              <div key={version.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium">{version.note ?? "Saved version"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(version.createdAt).toLocaleString()} · {version.layout}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => restoreVersion(version.id)}
                >
                  <RotateCcw className="h-4 w-4" />
                  Restore
                </Button>
              </div>
            ))}
          </div>

          {!versions.length && !isPending ? (
            <p className="rounded-md border p-4 text-sm text-muted-foreground">No saved versions yet.</p>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
