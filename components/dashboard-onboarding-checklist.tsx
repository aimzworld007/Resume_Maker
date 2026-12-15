import Link from "next/link";
import { BarChart3, CheckCircle2, Download, FileText, LayoutTemplate, Radio, Share2, UserRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ChecklistItem = {
  label: string;
  complete: boolean;
  href: string;
  icon: typeof UserRound;
};

export function DashboardOnboardingChecklist({
  hasProfile,
  hasExperience,
  hasTemplate,
  hasAtsReport,
  hasDownloadedPdf,
  hasPublishedCv
}: {
  hasProfile: boolean;
  hasExperience: boolean;
  hasTemplate: boolean;
  hasAtsReport: boolean;
  hasDownloadedPdf: boolean;
  hasPublishedCv: boolean;
}) {
  const items: ChecklistItem[] = [
    { label: "Add profile", complete: hasProfile, href: "/profile", icon: UserRound },
    { label: "Add experience", complete: hasExperience, href: "/builder?step=experience", icon: FileText },
    { label: "Pick template", complete: hasTemplate, href: "/builder?step=template", icon: LayoutTemplate },
    { label: "Run ATS check", complete: hasAtsReport, href: "/dashboard#ats-score", icon: BarChart3 },
    { label: "Download PDF", complete: hasDownloadedPdf, href: "/dashboard", icon: Download },
    { label: "Publish CV link", complete: hasPublishedCv, href: "/dashboard", icon: Share2 }
  ];
  const completed = items.filter((item) => item.complete).length;
  const progress = Math.round((completed / items.length) * 100);

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3 text-lg">
          <span className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-primary" />
            Get started
          </span>
          <span className="text-sm font-medium text-muted-foreground">{completed}/{items.length}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-2 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
        </div>
        <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
          {items.map(({ label, complete, href, icon: Icon }) => (
            <Link key={label} href={href} className="flex min-h-11 items-center gap-2 rounded-md border bg-background p-2.5 text-[13px] hover:bg-secondary/60 sm:gap-3 sm:p-3 sm:text-sm">
              {complete ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Icon className="h-4 w-4 text-muted-foreground" />}
              <span className={complete ? "font-medium" : "text-muted-foreground"}>{label}</span>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
