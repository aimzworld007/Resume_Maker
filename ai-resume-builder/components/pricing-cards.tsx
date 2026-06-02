"use client";

import { Check, Sparkles } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { plans } from "@/lib/plans";

export function PricingCards() {
  const [isPending, startTransition] = useTransition();

  function checkout(plan: "premium-monthly" | "premium-yearly") {
    startTransition(async () => {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan })
      });
      const body = await response.json();
      if (body.url) window.location.href = body.url;
    });
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {plans.map((plan) => (
        <Card key={plan.id} className={plan.id === "premium-monthly" ? "border-primary" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              {plan.name}
              {plan.id !== "free" ? <Sparkles className="h-4 w-4 text-accent" /> : null}
            </CardTitle>
            <p className="text-3xl font-bold">{plan.priceLabel}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            {plan.id === "free" ? (
              <Button asChild variant="outline" className="w-full">
                <a href="/builder">Start free</a>
              </Button>
            ) : (
              <Button
                className="w-full"
                disabled={isPending}
                onClick={() => checkout(plan.id as "premium-monthly" | "premium-yearly")}
              >
                Upgrade
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
