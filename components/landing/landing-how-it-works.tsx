"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

const steps: Array<{ number: string; title: TranslationKey }> = [
  { number: "1", title: "home.step1" },
  { number: "2", title: "home.step2" },
  { number: "3", title: "home.step3" }
];

export function LandingHowItWorks() {
  const { t } = useLanguage();
  return (
    <section className="border-b bg-slate-950 py-14 text-white sm:py-16">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight">{t("home.steps")}</h2>
        <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
          {steps.map(({ number, title }) => (
            <div key={number} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <span className="text-2xl font-bold text-emerald-300">{number}</span>
              <p className="mt-2 font-semibold">{t(title)}</p>
            </div>
          ))}
        </div>
        <Button asChild size="lg" className="mt-10 rounded-full bg-white text-slate-950 hover:bg-slate-200">
          <Link href="/builder">
            {t("hero.start")} <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
