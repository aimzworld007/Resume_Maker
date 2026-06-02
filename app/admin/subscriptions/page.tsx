import { DashboardShell } from "@/components/dashboard-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSubscriptionsPage() {
  const subscriptions = await prisma.subscription.findMany({
    include: { user: true },
    orderBy: { updatedAt: "desc" },
    take: 100
  });

  return (
    <DashboardShell>
      <h1 className="mb-6 text-3xl font-bold">Subscriptions</h1>
      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left">
            <tr>
              <th className="p-3">User</th>
              <th className="p-3">Plan</th>
              <th className="p-3">Status</th>
              <th className="p-3">Renews</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((subscription) => (
              <tr key={subscription.id} className="border-t">
                <td className="p-3">{subscription.user.email}</td>
                <td className="p-3">{subscription.plan}</td>
                <td className="p-3">{subscription.status}</td>
                <td className="p-3">{subscription.currentPeriodEnd?.toLocaleDateString() ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
