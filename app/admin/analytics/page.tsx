import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [atsReports, coverLetters, activeSubscribers] = await Promise.all([
    prisma.atsReport.count(),
    prisma.coverLetter.count(),
    prisma.subscription.count({ where: { status: "ACTIVE", plan: { in: ["PREMIUM_MONTHLY", "PREMIUM_YEARLY"] } } })
  ]);

  return (
    <DashboardShell>
      <h1 className="mb-6 text-3xl font-bold">Analytics</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader><CardTitle>ATS Reports</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{atsReports}</CardContent></Card>
        <Card><CardHeader><CardTitle>Cover Letters</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{coverLetters}</CardContent></Card>
        <Card><CardHeader><CardTitle>Legacy Subscribers</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{activeSubscribers}</CardContent></Card>
      </div>
    </DashboardShell>
  );
}
