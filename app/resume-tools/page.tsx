import type { Metadata } from "next";
import { ResumeToolsWorkspace } from "@/components/resume-tools-workspace";
import { SiteHeader } from "@/components/site-header";
import { LandingFooter } from "@/components/landing/landing-footer";
import { getOptionalSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { ResumeData } from "@/types/resume";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ATS Resume Checker & CV Tools",
  description:
    "Analyze your CV for ATS match, improve resume content, generate cover letters, and import an existing resume into the builder.",
  alternates: {
    canonical: "/resume-tools"
  },
  openGraph: {
    title: "ATS Resume Checker & CV Tools",
    description: "Check ATS match, improve your CV, and create stronger job applications.",
    url: "/resume-tools"
  }
};

export default async function ResumeToolsPage() {
  const session = await getOptionalSession();
  const resumes = session?.user?.id
    ? await prisma.resume.findMany({
        where: { userId: session.user.id, isArchived: false },
        orderBy: { updatedAt: "desc" },
        select: { id: true, title: true, data: true }
      })
    : [];

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Resume tools</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Analyze your CV and build stronger applications</h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Check ATS match, generate a cover letter from your CV, or upload an existing resume for improvement suggestions and builder import.
          </p>
        </div>
        <ResumeToolsWorkspace
          resumes={resumes.map((resume) => ({
            id: resume.id,
            title: resume.title,
            data: resume.data as unknown as ResumeData
          }))}
        />
      </main>
      <LandingFooter />
    </div>
  );
}
