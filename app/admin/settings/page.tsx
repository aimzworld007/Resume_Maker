import { DashboardShell } from "@/components/dashboard-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FeatureFlagsPage() {
  const flags = await prisma.featureFlag.findMany({ orderBy: { key: "asc" } });

  return (
    <DashboardShell>
      <h1 className="mb-6 text-3xl font-bold">Feature Flags</h1>
      <div className="rounded-lg border bg-card">
        {flags.map((flag) => (
          <div key={flag.id} className="flex items-center justify-between border-b p-4 last:border-b-0">
            <div>
              <p className="font-medium">{flag.key}</p>
              <p className="text-sm text-muted-foreground">{flag.description}</p>
            </div>
            <span className="rounded-md bg-secondary px-2 py-1 text-xs">{flag.enabled ? "Enabled" : "Disabled"}</span>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
