import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [users, resumes, payments, templates] = await Promise.all([
    prisma.user.count(),
    prisma.resume.count(),
    prisma.payment.count(),
    prisma.template.count()
  ]);

  return (
    <DashboardShell>
      <h1 className="mb-6 text-3xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Users", users],
          ["Resumes", resumes],
          ["Payments", payments],
          ["Templates", templates]
        ].map(([label, value]) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{value}</CardContent>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
