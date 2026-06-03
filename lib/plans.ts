export const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    priceLabel: "$0",
    features: ["Basic templates", "Save resumes", "Download PDF", "AI resume generation", "1 ATS report", "1 cover letter"]
  },
  {
    id: "premium-monthly",
    name: "Premium Monthly",
    price: 19,
    priceLabel: "$19/mo",
    stripePriceEnv: "STRIPE_PREMIUM_MONTHLY_PRICE_ID",
    features: ["Premium templates", "More ATS reports", "More cover letters", "AI rewrite"]
  },
  {
    id: "premium-yearly",
    name: "Premium Yearly",
    price: 149,
    priceLabel: "$149/yr",
    stripePriceEnv: "STRIPE_PREMIUM_YEARLY_PRICE_ID",
    features: ["Everything in Premium", "Discounted pricing", "Priority AI usage"]
  }
] as const;

export type PaidPlanId = "premium-monthly" | "premium-yearly";
