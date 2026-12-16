import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ResumeBuilder } from "@/components/resume-builder";
import { getAiRuntimeConfig } from "@/lib/ai-settings";
import { SiteHeader } from "@/components/site-header";
import { auth } from "@/lib/auth";
import { getRuntimeConfig } from "@/lib/edge-config";
import { prisma } from "@/lib/prisma";
import { hydrateResumeDataAssets } from "@/lib/resume-assets";
import { getActiveTemplates } from "@/lib/template-service";
import { ResumeData, ResumeLayout } from "@/types/resume";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false
  }
};

export default async function EditResumePage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;
  const { step } = await searchParams;
  const [templates, runtimeConfig, resume] = await Promise.all([
    getActiveTemplates(),
    getRuntimeConfig(),
    prisma.resume.findFirst({
      where: { id, userId: session.user.id, isArchived: false }
    })
  ]);

  if (!resume) {
    notFound();
  }

  const aiEnabled = Boolean(await getAiRuntimeConfig(session.user.id).catch(() => null));

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1800px] px-3 py-4 sm:px-6 sm:py-8 lg:px-8">
        <div className="sr-only md:not-sr-only md:mb-6">
          <h1 className="text-3xl font-bold">Edit Resume</h1>
          <p className="mt-2 hidden text-muted-foreground md:block">Update saved details, regenerate sections, and download the latest PDF.</p>
        </div>
        <ResumeBuilder
        aiEnabled={aiEnabled}
          templates={templates}
          canSave
          resumeId={resume.id}
          initialStep={step}
          initialValues={{
            title: resume.title,
            templateId: resume.templateId,
            layout: resume.layout as ResumeLayout,
            data: hydrateResumeDataAssets(resume.data as unknown as ResumeData)
          }}
          runtimeConfig={runtimeConfig}
        />
      </main>
    </div>
  );
}
