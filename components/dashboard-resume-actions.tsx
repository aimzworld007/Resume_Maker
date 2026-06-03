"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Download, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function DashboardResumeActions({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function archiveResume() {
    startTransition(async () => {
      const response = await fetch(`/api/resumes/${resumeId}`, { method: "DELETE" });
      if (response.ok) {
        router.refresh();
      }
    });
  }

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <Button asChild variant="outline">
        <Link href={`/builder/${resumeId}`}><Pencil className="h-4 w-4" /> Edit</Link>
      </Button>
      <Button asChild variant="outline">
        <a href={`/api/resumes/${resumeId}/pdf`}><Download className="h-4 w-4" /> PDF</a>
      </Button>
      <Button type="button" variant="ghost" disabled={isPending} onClick={archiveResume}>
        <Trash2 className="h-4 w-4" />
        Archive
      </Button>
    </div>
  );
}
