import { prisma } from "@/lib/prisma";

export async function ensureUserFreeSubscription(userId: string) {
  const existing = await prisma.subscription.findFirst({
    where: { userId },
    select: { id: true }
  });

  if (existing) return;

  await prisma.subscription.create({
    data: {
      userId,
      plan: "FREE",
      status: "ACTIVE"
    }
  });
}
