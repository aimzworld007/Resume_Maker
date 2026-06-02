import { PrismaClient, TemplateTier } from "@prisma/client";
import { defaultTemplates } from "../lib/templates";

const prisma = new PrismaClient();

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
          accent: tier === "PREMIUM" ? "#0f766e" : "#2563eb",
          font: "Inter",
          density: slug === "compact" ? "compact" : "comfortable"
        }
      }
    });
  }

  await prisma.featureFlag.upsert({
    where: { key: "ai_rewrite" },
    update: { enabled: true },
    create: {
      key: "ai_rewrite",
      description: "Enables premium AI rewrite features.",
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
