import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe webhook not configured." }, { status: 500 });
  }

  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata?.userId;
    const plan =
      session.metadata?.plan === "premium-yearly" ? "PREMIUM_YEARLY" : "PREMIUM_MONTHLY";

    if (userId) {
      await prisma.subscription.upsert({
        where: { stripeSubscriptionId: String(session.subscription) },
        update: { status: "ACTIVE", plan },
        create: {
          userId,
          plan,
          status: "ACTIVE",
          stripeCustomerId: String(session.customer ?? ""),
          stripeSubscriptionId: String(session.subscription)
        }
      });

      await prisma.payment.updateMany({
        where: { stripeCheckoutSession: session.id },
        data: { status: "SUCCEEDED" }
      });
    }
  }

  return NextResponse.json({ received: true });
}
