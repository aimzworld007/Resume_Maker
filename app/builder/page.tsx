import type { Metadata } from "next";
import { ResumeBuilder } from "@/components/resume-builder";
import { getAiRuntimeConfig } from "@/lib/ai-settings";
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
  // Accept a template slug too (SEO landing pages link with ?template=<slug>),
  // not just the database id the gallery uses.
  const initialTemplateId = templates.find(
    (item) => item.id === template || item.slug === template
  )?.id;
  const candidateProfile =
    profile === "1" && session?.user?.id
      ? await prisma.candidateProfile.findUnique({ where: { userId: session.user.id } })
      : null;

  const aiEnabled = Boolean(await getAiRuntimeConfig(session?.user?.id).catch(() => null));

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1800px] px-3 py-4 sm:px-6 sm:py-8 lg:px-8">
        <div className="sr-only md:not-sr-only md:mb-6 md:flex md:flex-row md:items-end md:justify-between md:gap-4">
          <div>
            <h1 className="text-3xl font-bold">Resume Builder</h1>
            <p className="mt-2 hidden text-muted-foreground md:block">
              Choose a resume template first, then import an existing CV or use a profession preset, review your details, customize, and download.
            </p>
          </div>
        </div>
        <ResumeBuilder
          aiEnabled={aiEnabled}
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
