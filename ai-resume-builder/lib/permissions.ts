import { Plan, SubscriptionStatus, TemplateTier, UserRole } from "@prisma/client";

export function isPremium(subscriptions: Array<{ plan: Plan; status: SubscriptionStatus }>) {
  return subscriptions.some(
    (subscription) =>
      subscription.status === "ACTIVE" &&
      (subscription.plan === "PREMIUM_MONTHLY" || subscription.plan === "PREMIUM_YEARLY")
  );
}

export function canUseTemplate(
  tier: TemplateTier,
  subscriptions: Array<{ plan: Plan; status: SubscriptionStatus }>
) {
  return tier === "FREE" || isPremium(subscriptions);
}

export function requireAdmin(role?: UserRole | null) {
  if (role !== "ADMIN") {
    throw new Error("Admin access required");
  }
}
