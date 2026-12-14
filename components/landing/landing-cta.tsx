"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export function LandingCta() {
  const { t } = useLanguage();
  return (
    <section className="py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-primary px-6 py-10 text-center text-primary-foreground sm:py-14">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("home.ready")}</h2>
          <Button asChild size="lg" className="mt-7 rounded-full bg-white text-slate-950 hover:bg-slate-100">
            <Link href="/builder">
              {t("hero.start")} <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
