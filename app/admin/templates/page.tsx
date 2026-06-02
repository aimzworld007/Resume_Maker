import { DashboardShell } from "@/components/dashboard-shell";
import { TemplateGallery } from "@/components/template-gallery";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminTemplatesPage() {
  const templates = await prisma.template.findMany({ orderBy: [{ tier: "asc" }, { name: "asc" }] });

  return (
    <DashboardShell>
      <h1 className="mb-6 text-3xl font-bold">Template Management</h1>
      <TemplateGallery templates={templates} />
    </DashboardShell>
  );
}
