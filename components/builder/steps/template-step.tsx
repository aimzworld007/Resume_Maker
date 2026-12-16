"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutTemplate } from "lucide-react";
import { TemplateCarousel } from "@/components/template-carousel";
import { useBuilder } from "@/components/builder/builder-context";
import { FieldHelp, SectionIcon } from "@/components/builder/builder-shared";

export function TemplateStep() {
  const { displayPreviewData, selectTemplate, selectedTemplateId, t, templates } = useBuilder();

  return (
    <Card>
      <CardHeader className="px-4 pb-2 pt-4 sm:px-6 sm:pb-4 sm:pt-6">
        <CardTitle className="flex items-center gap-2">
          <SectionIcon icon={LayoutTemplate} />
          {t("builder.chooseTemplate")}
          <FieldHelp text={t("builder.templateHelp")} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-4 pb-4 sm:px-6 sm:pb-6">
        <p className="hidden text-sm text-muted-foreground sm:block">
          Templates and layouts are now one choice. Browse with the arrows and your preview updates instantly.
        </p>
        <TemplateCarousel
          templates={templates}
          selectedId={selectedTemplateId}
          previewData={displayPreviewData}
          onSelect={(template) => selectTemplate(template.id)}
        />
      </CardContent>
    </Card>
  );
}
