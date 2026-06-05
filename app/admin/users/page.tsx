import { ShieldOff, Trash2, Undo2 } from "lucide-react";
import { deleteUserAccount, revokeUserAccess, restoreUserAccess } from "@/actions/admin-actions";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await auth();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isRevoked: true,
      revokedAt: true,
      lastActiveAt: true,
      createdAt: true,
      _count: {
        select: {
          resumes: true,
          payments: true,
          coverLetters: true
        }
      }
    }
  });

  return (
    <DashboardShell>
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">Admin</p>
        <h1 className="text-3xl font-bold">Users</h1>
        <p className="mt-2 text-muted-foreground">Review account details, roles, access status, billing activity, and user controls.</p>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead className="bg-secondary text-left">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3">Activity</th>
                <th className="p-3">Joined</th>
                <th className="p-3">Last Active</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.id === session?.user.id;
                return (
                  <tr key={user.id} className="border-t align-top">
                    <td className="p-3">
                        <p className="font-medium">{user.name ?? "Unnamed user"}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                    </td>
                    <td className="p-3">
                      <span className="rounded-md bg-secondary px-2 py-1 text-xs">{user.role}</span>
                    </td>
                    <td className="p-3">
                      <p className={user.isRevoked ? "font-medium text-destructive" : "font-medium text-emerald-600"}>
                        {user.isRevoked ? "Revoked" : "Active"}
                      </p>
                      {user.revokedAt ? <p className="text-xs text-muted-foreground">{user.revokedAt.toLocaleDateString()}</p> : null}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      <p>{user._count.coverLetters} cover letters</p>
                      <p>{user._count.payments} payments</p>
                      <p>{user._count.resumes} resumes</p>
                    </td>
                    <td className="p-3">{user.createdAt.toLocaleDateString()}</td>
                    <td className="p-3">{user.lastActiveAt?.toLocaleDateString() ?? "-"}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <form action={user.isRevoked ? restoreUserAccess : revokeUserAccess}>
                          <input type="hidden" name="userId" value={user.id} />
                          <Button variant={user.isRevoked ? "outline" : "destructive"} size="sm" disabled={isSelf}>
                            {user.isRevoked ? (
                              <>
                                <Undo2 className="h-4 w-4" /> Restore
                              </>
                            ) : (
                              <>
                                <ShieldOff className="h-4 w-4" /> Revoke
                              </>
                            )}
                          </Button>
                        </form>
                        <form action={deleteUserAccount}>
                          <input type="hidden" name="userId" value={user.id} />
                          <Button variant="destructive" size="sm" disabled={isSelf}>
                            <Trash2 className="h-4 w-4" /> Delete
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
