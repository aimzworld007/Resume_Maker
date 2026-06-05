import Link from "next/link";
import { Activity, FileText, ShieldOff, Users } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminCredentials } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const adminEmail = getAdminCredentials()?.email;

  const [users, resumes, weeklyActiveUsers, revokedUsers, recentUsers] = await Promise.all([
    prisma.user.count(),
    prisma.resume.count(),
    prisma.user.count({
      where: {
        isRevoked: false,
        OR: [{ lastActiveAt: { gte: sevenDaysAgo } }, { createdAt: { gte: sevenDaysAgo } }]
      }
    }),
    prisma.user.count({ where: { isRevoked: true } }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        role: true,
        isRevoked: true,
        createdAt: true,
        lastActiveAt: true,
        _count: { select: { resumes: true } }
      }
    })
  ]);

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-muted-foreground">Admin</p>
          <h1 className="text-3xl font-bold">User Dashboard</h1>
          <p className="mt-2 text-muted-foreground">Track registered users, generated CVs, account activity, and access status.</p>
        </div>
        <Button asChild>
          <Link href="/admin/users"><Users className="h-4 w-4" /> Manage Users</Link>
        </Button>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Registered Users", value: users, icon: Users },
          { label: "Total CVs Generated", value: resumes, icon: FileText },
          { label: "Weekly Active Users", value: weeklyActiveUsers, icon: Activity },
          { label: "Revoked Accounts", value: revokedUsers, icon: ShieldOff }
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Icon className="h-4 w-4" />
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{value.toLocaleString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b p-4">
          <div>
            <h2 className="font-semibold">Recent Users</h2>
            <p className="text-sm text-muted-foreground">Newest accounts with profile links and activity status.</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/users">View all</Link>
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-secondary text-left">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Profile</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3">CVs</th>
                <th className="p-3">Last Active</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((user) => (
                <tr key={user.id} className="border-t">
                  <td className="p-3">
                    <p className="font-medium">{user.name ?? "Unnamed user"}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </td>
                  <td className="p-3">
                    {user.username ? (
                      <Link className="text-primary hover:underline" href={`/${user.username}`}>
                        /{user.username}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">Not set</span>
                    )}
                  </td>
                  <td className="p-3">{user.email === adminEmail ? "ADMIN" : "USER"}</td>
                  <td className="p-3">
                    <span className={user.isRevoked ? "text-destructive" : "text-emerald-600"}>
                      {user.isRevoked ? "Revoked" : "Active"}
                    </span>
                  </td>
                  <td className="p-3">{user._count.resumes}</td>
                  <td className="p-3">{user.lastActiveAt?.toLocaleDateString() ?? user.createdAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
