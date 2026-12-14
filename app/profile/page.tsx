import Link from "next/link";
import { redirect } from "next/navigation";
import { ResumeBuilder } from "@/components/resume-builder";
import { getAiRuntimeConfig } from "@/lib/ai-settings";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import { auth } from "@/lib/auth";
import { getRuntimeConfig } from "@/lib/edge-config";
import { prisma } from "@/lib/prisma";
import { hydrateResumeDataAssets } from "@/lib/resume-assets";
import { getActiveTemplates } from "@/lib/template-service";
import { emptyResumeData, type ResumeData } from "@/types/resume";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/profile");
  }

  const [templates, runtimeConfig, profile] = await Promise.all([
    getActiveTemplates(),
    getRuntimeConfig(),
    prisma.candidateProfile.findUnique({ where: { userId: session.user.id } })
  ]);

  const data = profile?.data
    ? hydrateResumeDataAssets(profile.data as unknown as ResumeData)
    : {
        ...emptyResumeData,
        personalInfo: {
          fullName: session.user.name ?? "",
          email: session.user.email ?? "",
          photo: ""
        }
      };

  const aiEnabled = Boolean(await getAiRuntimeConfig(session.user.id).catch(() => null));

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">Private profile</p>
          <h1 className="text-3xl font-bold">Your CV Profile</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Keep reusable CV details here, then apply them to any resume. Your login email and password are managed separately.
          </p>
        </div>
        {profile ? (
          <Button asChild variant="outline">
            <Link href="/builder?profile=1">Create Resume from Profile</Link>
          </Button>
        ) : null}
      </div>

      <ResumeBuilder
        aiEnabled={aiEnabled}
        templates={templates}
        canSave
        saveMode="profile"
        initialStep="profile"
        initialValues={{
          title: "Candidate Profile",
          templateId: undefined,
          layout: "modern",
          data
        }}
        runtimeConfig={runtimeConfig}
      />
    </DashboardShell>
  );
}
