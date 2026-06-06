import type { Metadata } from "next";
import { ResumeBuilder } from "@/components/resume-builder";
import { SiteHeader } from "@/components/site-header";
import { getRuntimeConfig } from "@/lib/edge-config";
import { getOptionalSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { hydrateResumeDataAssets } from "@/lib/resume-assets";
import { getActiveTemplates } from "@/lib/template-service";
import { type ResumeData } from "@/types/resume";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online Resume Builder",
  description:
    "Create your professional resume online with guided steps, AI assistance, live CV preview, customizable templates, and PDF download.",
  alternates: {
    canonical: "/builder"
  },
  openGraph: {
    title: "Online Resume Builder",
    description: "Create a polished, ATS-friendly CV online with guided steps and live preview.",
    url: "/builder"
  }
};

export default async function BuilderPage({
  searchParams
}: {
  searchParams: Promise<{ template?: string; step?: string; profile?: string }>;
}) {
  const [session, templates, runtimeConfig] = await Promise.all([getOptionalSession(), getActiveTemplates(), getRuntimeConfig()]);
  const { template, step, profile } = await searchParams;
  const initialTemplateId = templates.some((item) => item.id === template) ? template : undefined;
  const candidateProfile =
    profile === "1" && session?.user?.id
      ? await prisma.candidateProfile.findUnique({ where: { userId: session.user.id } })
      : null;

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-[1800px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold">Resume Builder</h1>
            <p className="mt-2 text-muted-foreground">
              Choose a profession or import a CV, add details, pick a template, customize, then review and download. Guests can build friction-free.
            </p>
          </div>
        </div>
        <ResumeBuilder
          templates={templates}
          canSave={Boolean(session?.user?.id)}
          initialTemplateId={initialTemplateId}
          initialStep={step}
          initialValues={
            candidateProfile
              ? {
                  title: "Profile Resume",
                  templateId: initialTemplateId,
                  layout: "modern",
                  data: hydrateResumeDataAssets(candidateProfile.data as unknown as ResumeData)
                }
              : undefined
          }
          runtimeConfig={runtimeConfig}
        />
      </main>
    </div>
  );
}
