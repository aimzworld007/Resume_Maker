import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { defaultTemplateSummaries } from "@/lib/templates";
import { getLayoutForTemplate } from "@/lib/template-layout";

const preferredTemplateByLayout = new Map([
  ["ncp-political", "ncp-political-resume"],
  ["political", "political-resume"],
  ["modern", "modern"],
  ["classic", "classic"],
  ["compact", "compact"],
  ["corporate", "corporate"],
  ["executive", "executive"],
  ["uae-gulf", "uae-gulf-cv"],
  ["docx-minimalist", "minimalist-resume-template"],
  ["docx-executive", "executive-resume"],
  ["docx-professional", "professional-cv-template"],
  ["docx-elon", "elon-musk-resume"],
  ["docx-modern", "modern-resume-template"],
  ["docx-pro", "pro-resume-template"],
  ["3d-template", "3d-template"],
  ["premium-taylor-mono", "premium-taylor-mono"],
  ["premium-taylor-teal", "premium-taylor-teal"]
]);

const retiredTemplateSlugs = new Set([
  "executive-resume",
  "elon-musk-resume",
  "freshers-resume-template",
  "modern-resume-template",
  "pro-resume-template",
  "premium-baxter-timeline",
  "student-fresher-cv",
  "premium-taylor-mono"
]);

function templateRank(slug: string) {
  const layout = getLayoutForTemplate(slug);
  return preferredTemplateByLayout.get(layout) === slug ? 0 : 1;
}

function uniqueTemplatesByLayout<T extends { slug: string; name: string }>(templates: T[]) {
  const uniqueTemplates = new Map<string, T>();

  for (const template of templates) {
    const layout = getLayoutForTemplate(template.slug);
    const existing = uniqueTemplates.get(layout);

    if (!existing || templateRank(template.slug) < templateRank(existing.slug)) {
      uniqueTemplates.set(layout, template);
    }
  }

  return Array.from(uniqueTemplates.values()).sort((a, b) => {
    const layoutA = getLayoutForTemplate(a.slug);
    const layoutB = getLayoutForTemplate(b.slug);
    const indexA = Array.from(preferredTemplateByLayout.keys()).indexOf(layoutA);
    const indexB = Array.from(preferredTemplateByLayout.keys()).indexOf(layoutB);

    return indexA - indexB || a.name.localeCompare(b.name);
  });
}

export const getActiveTemplates = unstable_cache(async () => {
  try {
    const templates = (await prisma.template.findMany({
      where: { isActive: true },
      orderBy: [{ tier: "asc" }, { name: "asc" }]
    })).filter((template) => !retiredTemplateSlugs.has(template.slug));
    const dbSlugs = new Set(templates.map((template) => template.slug));
    const bundledOnly = defaultTemplateSummaries.filter((template) => !dbSlugs.has(template.slug));
    return uniqueTemplatesByLayout([...templates, ...bundledOnly]);
  } catch (error) {
    console.error("Unable to load templates from database. Falling back to bundled templates.", error);
    return uniqueTemplatesByLayout(defaultTemplateSummaries);
  }
}, ["active-templates-v5"], { revalidate: 60 });
