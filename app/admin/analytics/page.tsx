import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function uniqueVisitors(type: string, since?: Date) {
  const rows = await prisma.analyticsEvent.findMany({
    where: { type, ...(since ? { createdAt: { gte: since } } : {}) },
    distinct: ["visitorId"],
    select: { visitorId: true }
  }).catch(() => []);
  return rows.length;
}

export default async function AnalyticsPage() {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [totalCvs, downloadSum, createdEvents, downloadEvents, guestEvents, loggedEvents, uniqueMakers, uniqueDownloaders, makersToday, downloadsToday, makersWeek, downloadsWeek, atsReports, coverLetters, activeSubscribers] = await Promise.all([
    prisma.resume.count(),
    prisma.resume.aggregate({ _sum: { pdfDownloadCount: true } }),
    prisma.analyticsEvent.count({ where: { type: "cv_created" } }).catch(() => 0),
    prisma.analyticsEvent.count({ where: { type: "cv_downloaded" } }).catch(() => 0),
    prisma.analyticsEvent.count({ where: { userId: null } }).catch(() => 0),
    prisma.analyticsEvent.count({ where: { userId: { not: null } } }).catch(() => 0),
    uniqueVisitors("cv_created"),
    uniqueVisitors("cv_downloaded"),
    uniqueVisitors("cv_created", dayAgo),
    prisma.analyticsEvent.count({ where: { type: "cv_downloaded", createdAt: { gte: dayAgo } } }).catch(() => 0),
    uniqueVisitors("cv_created", weekAgo),
    prisma.analyticsEvent.count({ where: { type: "cv_downloaded", createdAt: { gte: weekAgo } } }).catch(() => 0),
    prisma.atsReport.count(),
    prisma.coverLetter.count(),
    prisma.subscription.count({ where: { status: "ACTIVE", plan: { in: ["PREMIUM_MONTHLY", "PREMIUM_YEARLY"] } } })
  ]);
  const totalDownloads = Math.max(downloadEvents, downloadSum._sum.pdfDownloadCount ?? 0);
  const cards: Array<[string, number, string]> = [
    ["Total CVs Made", Math.max(totalCvs, createdEvents), "Saved CVs + tracked creations"],
    ["Unique Visitors Who Made CV", uniqueMakers, "Guest + logged-in, counted once per browser"],
    ["Total Downloads", totalDownloads, "PDF downloads"],
    ["Unique Visitors Who Downloaded", uniqueDownloaders, "Guest + logged-in, counted once per browser"],
    ["Unique Makers (24h)", makersToday, `${downloadsToday} downloads in 24h`],
    ["Unique Makers (7 days)", makersWeek, `${downloadsWeek} downloads in 7 days`],
    ["Guest Events", guestEvents, "Without login"],
    ["Logged-in Events", loggedEvents, "With login"],
    ["ATS Reports", atsReports, ""],
    ["Cover Letters", coverLetters, ""],
    ["Legacy Subscribers", activeSubscribers, ""]
  ];
  return (
    <DashboardShell>
      <h1 className="mb-6 text-3xl font-bold">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map(([title, value, note]) => (
          <Card key={title}>
            <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{value}</p>
              {note ? <p className="mt-1 text-sm text-muted-foreground">{note}</p> : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
