import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { defaultTemplateSummaries } from "@/lib/templates";

export const getActiveTemplates = unstable_cache(async () => {
  try {
    return await prisma.template.findMany({
      where: { isActive: true },
      orderBy: [{ tier: "asc" }, { name: "asc" }]
    });
  } catch (error) {
    console.error("Unable to load templates from database. Falling back to bundled templates.", error);
    return defaultTemplateSummaries;
  }
}, ["active-templates"], { revalidate: 60 });
