"use client";

import { BarChart3, Download, LayoutTemplate, ListChecks } from "lucide-react";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

const features: Array<{ title: TranslationKey; description: TranslationKey; icon: typeof ListChecks }> = [
  { title: "feature.steps", description: "feature.stepsDesc", icon: ListChecks },
  { title: "feature.ats", description: "feature.atsDesc", icon: BarChart3 },
  { title: "feature.templates", description: "feature.templatesDesc", icon: LayoutTemplate },
  { title: "feature.pdf", description: "feature.pdfDesc", icon: Download }
];

export function LandingFeatures() {
  const { t } = useLanguage();
  return (
    <section className="border-b py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight">{t("home.everything")}</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
          {features.map(({ title, description, icon: Icon }) => (
            <article key={title} className="rounded-2xl border bg-card p-4 sm:p-5">
              <span className="inline-flex rounded-xl bg-primary/10 p-2.5 text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold">{t(title)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t(description)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
