import Link from "next/link";
import { Download, FileText, Plus } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  const resumes = await prisma.resume.findMany({
    where: { userId: session?.user?.id, isArchived: false },
    include: { template: true },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <DashboardShell>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Your Resumes</h1>
          <p className="mt-2 text-muted-foreground">Save, edit, version, and download multiple resumes.</p>
        </div>
        <Button asChild>
          <Link href="/builder"><Plus className="h-4 w-4" /> New Resume</Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resumes.map((resume) => (
          <Card key={resume.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                {resume.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Template: {resume.template?.name ?? "Default"} · Updated {resume.updatedAt.toLocaleDateString()}
              </p>
              <Button asChild variant="outline" className="w-full">
                <a href={`/api/resumes/${resume.id}/pdf`}><Download className="h-4 w-4" /> Download PDF</a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
