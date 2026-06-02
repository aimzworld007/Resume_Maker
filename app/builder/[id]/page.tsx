import { notFound, redirect } from "next/navigation";
import { ResumeBuilder } from "@/components/resume-builder";
import { SiteHeader } from "@/components/site-header";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveTemplates } from "@/lib/template-service";
import { ResumeData } from "@/types/resume";

export const dynamic = "force-dynamic";

export default async function EditResumePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;
  const [templates, resume] = await Promise.all([
    getActiveTemplates(),
    prisma.resume.findFirst({
      where: { id, userId: session.user.id, isArchived: false }
    })
  ]);

  if (!resume) {
    notFound();
  }

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Edit Resume</h1>
          <p className="mt-2 text-muted-foreground">Update saved details, regenerate sections, and download the latest PDF.</p>
        </div>
        <ResumeBuilder
          templates={templates}
          canSave
          resumeId={resume.id}
          initialValues={{
            title: resume.title,
            templateId: resume.templateId,
            data: resume.data as unknown as ResumeData
          }}
        />
      </main>
    </div>
  );
}
