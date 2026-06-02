import { Lock, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TemplateSummary } from "@/types/resume";

export function TemplateGallery({ templates }: { templates: TemplateSummary[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {templates.map((template) => (
        <Card key={template.id} className="overflow-hidden">
          <div className="aspect-[0.707/1] bg-gradient-to-br from-white to-slate-100 p-5 text-slate-900">
            <div className="h-full rounded border bg-white p-4 shadow-sm">
              <div className="h-4 w-2/3 rounded bg-slate-900" />
              <div className="mt-3 h-2 w-full rounded bg-teal-600" />
              <div className="mt-6 space-y-2">
                <div className="h-2 rounded bg-slate-200" />
                <div className="h-2 rounded bg-slate-200" />
                <div className="h-2 w-3/4 rounded bg-slate-200" />
              </div>
            </div>
          </div>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              {template.name}
              {template.tier === "PREMIUM" ? <Lock className="h-4 w-4 text-accent" /> : <Sparkles className="h-4 w-4 text-primary" />}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{template.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
