import Link from "next/link";
import { Prisma } from "@prisma/client";
import { Download, Eye, EyeOff, FileText, FolderOpen, Plus } from "lucide-react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { DashboardDraftImporter } from "@/components/dashboard-draft-importer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardResumeActions } from "@/components/dashboard-resume-actions";
import { DashboardResumeTools } from "@/components/dashboard-resume-tools";
import { DashboardOnboardingChecklist } from "@/components/dashboard-onboarding-checklist";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResumeData } from "@/types/resume";
import { parseResumeShareVisibility } from "@/lib/resume-share";
import { ensureUserUsername } from "@/lib/username";

export const dynamic = "force-dynamic";

type DashboardResume = Awaited<ReturnType<typeof prisma.resume.findMany>>[number] & {
  template: {
    name: string;
  } | null;
  share: {
    slug: string;
    permanentUserId: string | null;
    isActive: boolean;
    allowDownload: boolean;
    expiresAt: Date | null;
    publishedAt: Date;
    updatedAt: Date;
    viewCount: number;
    lastViewedAt: Date | null;
    snapshot: unknown;
  } | null;
  atsReports: Array<{ score: number }>;
};

type DashboardCoverLetter = {
  id: string;
  jobTitle: string;
  company: string;
  content: string;
  updatedAt: Date;
  resume: { title: string } | null;
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const username = await ensureUserUsername(session.user.id, session.user.name);
  const [resumes, coverLetters, profile] = await Promise.all([
    prisma.resume.findMany({
      where: { userId: session.user.id, isArchived: false },
      include: {
        template: true,
        share: true,
        atsReports: { orderBy: { createdAt: "desc" }, take: 1 }
      },
      orderBy: { updatedAt: "desc" }
    }),
    prisma.coverLetter.findMany({
      where: { userId: session.user.id },
      include: { resume: { select: { title: true } } },
      orderBy: { updatedAt: "desc" },
      take: 6
    }),
    prisma.candidateProfile.findUnique({ where: { userId: session.user.id } })
  ]);
  const dashboardResumes = resumes as DashboardResume[];
  const dashboardCoverLetters = coverLetters as DashboardCoverLetter[];
  const latest = resumes[0]?.updatedAt;
  const resumeIds = dashboardResumes.map((resume: DashboardResume) => resume.id);
  const [resumeDownloadRows, shareDownloadRows] = resumeIds.length
    ? await Promise.all([
        prisma.$queryRaw<Array<{ id: string; pdfDownloadCount: number }>>`
          SELECT "id", "pdfDownloadCount"
          FROM "resumes"
          WHERE "id" IN (${Prisma.join(resumeIds)})
        `,
        prisma.$queryRaw<Array<{ resumeId: string; downloadCount: number }>>`
          SELECT "resumeId", "downloadCount"
          FROM "resume_shares"
          WHERE "resumeId" IN (${Prisma.join(resumeIds)})
        `
      ])
    : [[], []];
  const resumeDownloads = new Map<string, number>(resumeDownloadRows.map((row: { id: string; pdfDownloadCount: number }) => [row.id, Number(row.pdfDownloadCount)]));
  const shareDownloads = new Map<string, number>(shareDownloadRows.map((row: { resumeId: string; downloadCount: number }) => [row.resumeId, Number(row.downloadCount)]));
  const totalPublicViews = dashboardResumes.reduce((total: number, resume: DashboardResume) => total + (resume.share?.viewCount ?? 0), 0);
  const totalPublicDownloads = dashboardResumes.reduce((total: number, resume: DashboardResume) => total + (shareDownloads.get(resume.id) ?? 0), 0);
  const hasProfile = Boolean(profile || dashboardResumes.some((resume: DashboardResume) => {
    const data = resume.data as unknown as ResumeData;
    return Boolean(data.personalInfo?.fullName && data.personalInfo?.email && data.summary);
  }));
  const hasExperience = dashboardResumes.some((resume: DashboardResume) => ((resume.data as unknown as ResumeData).experience ?? []).length > 0);
  const hasTemplate = dashboardResumes.some((resume: DashboardResume) => Boolean(resume.templateId));
  const hasAtsReport = dashboardResumes.some((resume: DashboardResume) => resume.atsReports.length > 0);
  const hasDownloadedPdf = dashboardResumes.some((resume: DashboardResume) => (resumeDownloads.get(resume.id) ?? 0) > 0);
  const hasPublishedCv = dashboardResumes.some((resume: DashboardResume) => Boolean(resume.share?.isActive));

  return (
    <DashboardShell>
      <DashboardDraftImporter />
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">My CVs</h1>
          <p className="mt-1 text-sm text-muted-foreground">Edit and download your CVs.</p>
        </div>
        <Button asChild size="lg" className="h-12 w-full rounded-full text-base sm:w-auto">
          <Link href="/builder"><Plus className="h-5 w-5" /> New CV</Link>
        </Button>
      </div>

      <DashboardOnboardingChecklist
        hasProfile={hasProfile}
        hasExperience={hasExperience}
        hasTemplate={hasTemplate}
        hasAtsReport={hasAtsReport}
        hasDownloadedPdf={hasDownloadedPdf}
        hasPublishedCv={hasPublishedCv}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FileText className="h-4 w-4" />
              Saved CVs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold sm:text-3xl">{resumes.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Eye className="h-4 w-4" />
              CV Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold sm:text-3xl">{totalPublicViews.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Download className="h-4 w-4" />
              Downloads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold sm:text-3xl">{totalPublicDownloads.toLocaleString()}</p>
            <p className="mt-1 hidden text-sm text-muted-foreground sm:block">PDF downloads from shared CV links</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FolderOpen className="h-4 w-4" />
              Latest Update
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{latest ? latest.toLocaleDateString() : "No resumes yet"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{latest ? latest.toLocaleTimeString() : "Create your first CV"}</p>
          </CardContent>
        </Card>
      </div>

      {!resumes.length ? (
        <div className="rounded-lg border bg-background p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border bg-secondary">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">No saved resumes yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Build a CV as a guest or logged-in user. Once you save it, it will appear here for editing and download.
          </p>
          <Button asChild size="lg" className="mt-5 h-12 w-full rounded-full sm:w-auto">
            <Link href="/builder"><Plus className="h-5 w-5" /> Create CV</Link>
          </Button>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dashboardResumes.map((resume: DashboardResume) => (
          <Card key={resume.id}>
            <CardHeader>
              <CardTitle className="flex items-start gap-2 text-lg">
                <FileText className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <span className="line-clamp-2">{resume.title}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {resume.template?.name ?? "Default"} · Updated {resume.updatedAt.toLocaleDateString()}
              </p>
              {resume.share ? (
                <div className="grid gap-2 rounded-md bg-secondary p-2 text-sm">
                  <p className="flex items-center gap-2">
                    {resume.share.isActive ? <Eye className="h-4 w-4 text-primary" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
                    <span>{resume.share.isActive ? "Public link active" : "Public link inactive"}</span>
                  </p>
                  <p>Views: <span className="font-semibold">{resume.share.viewCount.toLocaleString()}</span></p>
                  <p>PDF downloads: <span className="font-semibold">{(shareDownloads.get(resume.id) ?? 0).toLocaleString()}</span></p>
                  <p className="text-xs text-muted-foreground">
                    {resume.share.lastViewedAt ? `Last viewed ${resume.share.lastViewedAt.toLocaleDateString()}` : "No public views yet"}
                  </p>
                </div>
              ) : null}
              {resume.atsReports[0] ? (
                <p className="rounded-md bg-secondary p-2 text-sm">
                  Latest ATS score: <span className="font-semibold">{resume.atsReports[0].score}</span>
                </p>
              ) : null}
              <DashboardResumeActions
                resumeId={resume.id}
                username={username}
                share={resume.share ? {
                  slug: resume.share.slug,
                  username,
                  useUsernamePath: Boolean(resume.share.permanentUserId),
                  isActive: resume.share.isActive,
                  allowDownload: resume.share.allowDownload,
                  expiresAt: resume.share.expiresAt?.toISOString() ?? null,
                  publishedAt: resume.share.publishedAt.toISOString(),
                  updatedAt: resume.share.updatedAt.toISOString(),
                  viewCount: resume.share.viewCount,
                  downloadCount: shareDownloads.get(resume.id) ?? 0,
                  lastViewedAt: resume.share.lastViewedAt?.toISOString() ?? null,
                  visibility: parseResumeShareVisibility(resume.share.snapshot)
                } : null}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {resumes.length ? (
        <DashboardResumeTools
          resumes={dashboardResumes.map((resume: DashboardResume) => ({
            id: resume.id,
            title: resume.title,
            data: resume.data as unknown as ResumeData
          }))}
        />
      ) : null}

      {dashboardCoverLetters.length ? (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">Recent Cover Letters</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {dashboardCoverLetters.map((letter: DashboardCoverLetter) => (
              <Card key={letter.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{letter.jobTitle}</CardTitle>
                  <p className="text-sm text-muted-foreground">{letter.company}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="line-clamp-4 text-sm text-muted-foreground">{letter.content}</p>
                  <p className="text-xs text-muted-foreground">
                    {letter.resume?.title ?? "Standalone"} · Updated {letter.updatedAt.toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </DashboardShell>
  );
}
