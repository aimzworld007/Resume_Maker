import { ResumeBuilder } from "@/components/resume-builder";
import { SiteHeader } from "@/components/site-header";
import { getRuntimeConfig } from "@/lib/edge-config";
import { getOptionalSession } from "@/lib/session";
import { getActiveTemplates } from "@/lib/template-service";

export const dynamic = "force-dynamic";

export default async function BuilderPage({
  searchParams
}: {
  searchParams: Promise<{ template?: string; step?: string }>;
}) {
  const [session, templates, runtimeConfig] = await Promise.all([getOptionalSession(), getActiveTemplates(), getRuntimeConfig()]);
  const { template, step } = await searchParams;
  const initialTemplateId = templates.some((item) => item.id === template) ? template : undefined;

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold">Resume Builder</h1>
            <p className="mt-2 text-muted-foreground">
              Guests can generate, preview, and download. Login unlocks saving and later edits.
            </p>
          </div>
        </div>
        <ResumeBuilder
          templates={templates}
          canSave={Boolean(session?.user?.id)}
          initialTemplateId={initialTemplateId}
          initialStep={step}
          runtimeConfig={runtimeConfig}
        />
      </main>
    </div>
  );
}
