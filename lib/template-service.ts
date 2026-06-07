import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { defaultTemplateSummaries } from "@/lib/templates";

export const getActiveTemplates = unstable_cache(async () => {
  try {
    const templates = await prisma.template.findMany({
      where: { isActive: true },
      orderBy: [{ tier: "asc" }, { name: "asc" }]
    });
    const dbSlugs = new Set(templates.map((template) => template.slug));
    const bundledOnly = defaultTemplateSummaries.filter((template) => !dbSlugs.has(template.slug));
    return [...templates, ...bundledOnly];
  } catch (error) {
    console.error("Unable to load templates from database. Falling back to bundled templates.", error);
    return defaultTemplateSummaries;
  }
}, ["active-templates-v2"], { revalidate: 60 });
