import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { absoluteUrl } from "@/lib/utils";

const checkoutSchema = z.object({
  plan: z.enum(["premium-monthly", "premium-yearly"])
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!stripe) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 500 });
  }

  const parsed = checkoutSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const priceId =
    parsed.data.plan === "premium-monthly"
      ? process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID
      : process.env.STRIPE_PREMIUM_YEARLY_PRICE_ID;

  if (!priceId) {
    return NextResponse.json({ error: "Stripe price is not configured." }, { status: 500 });
  }

  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: session.user.email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: absoluteUrl("/dashboard?billing=success"),
    cancel_url: absoluteUrl("/pricing?billing=cancelled"),
    metadata: {
      userId: session.user.id,
      plan: parsed.data.plan
    }
  });

  await prisma.payment.create({
    data: {
      userId: session.user.id,
      stripeCheckoutSession: checkout.id,
      amount: 0,
      status: "PENDING",
      metadata: { plan: parsed.data.plan }
    }
  });

  return NextResponse.json({ url: checkout.url });
}
