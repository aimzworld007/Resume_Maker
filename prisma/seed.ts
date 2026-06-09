import { TemplateTier } from "@prisma/client";
import { defaultTemplates } from "../lib/templates";
import { prisma } from "../lib/prisma";

const retiredTemplateSlugs = ["freshers-resume-template", "premium-baxter-timeline", "student-fresher-cv"];

async function main() {
  for (const [slug, name, description, tier] of defaultTemplates) {
    await prisma.template.upsert({
      where: { slug },
      update: { name, description, tier: tier as TemplateTier, isActive: true },
      create: {
        slug,
        name,
        description,
        tier: tier as TemplateTier,
        config: {
          accent: "#2563eb",
          font: "Inter",
          density: slug === "compact" ? "compact" : "comfortable"
        }
      }
    });
  }

  await prisma.template.updateMany({
    where: { slug: { in: retiredTemplateSlugs } },
    data: { isActive: false }
  });

  await prisma.featureFlag.upsert({
    where: { key: "ai_rewrite" },
    update: { enabled: true },
    create: {
      key: "ai_rewrite",
      description: "Enables open-source AI rewrite features.",
      enabled: true
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
