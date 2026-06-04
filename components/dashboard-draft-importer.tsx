"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { importLocalDrafts } from "@/lib/resume-drafts";

export function DashboardDraftImporter() {
  const router = useRouter();

  useEffect(() => {
    importLocalDrafts()
      .then((result) => {
        if (result.imported?.length) {
          router.refresh();
        }
      })
      .catch(() => null);
  }, [router]);

  return null;
}
