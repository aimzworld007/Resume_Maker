import { ResumeBuilder } from "@/components/resume-builder";
import { SiteHeader } from "@/components/site-header";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BuilderPage() {
  const session = await auth();
  const templates = await prisma.template.findMany({
    where: { isActive: true },
    orderBy: [{ tier: "asc" }, { name: "asc" }]
  });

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
        <ResumeBuilder templates={templates} canSave={Boolean(session?.user.id)} />
      </main>
    </div>
  );
}
