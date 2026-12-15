"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

const benefits: TranslationKey[] = ["hero.freePdf", "hero.ats", "hero.guest"];

export function LandingHero() {
  const { t } = useLanguage();
  return (
    <section className="border-b">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <h1 className="max-w-xl text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">
            {t("hero.title")}
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            {t("hero.subtitle")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" className="h-12 w-full rounded-full px-7 sm:w-auto">
              <Link href="/builder">
                {t("hero.start")} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-full px-7 sm:w-auto">
              <Link href="/templates">{t("hero.templates")}</Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {benefits.map((benefit) => (
              <span key={benefit} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" />
                {t(benefit)}
              </span>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-3xl border bg-black shadow-2xl shadow-primary/20">
          <video
            className="aspect-[9/16] w-full object-cover"
            src="https://clouddrive.buildcv.online/how-to-make-cv.mp4"
            controls
            playsInline
            preload="metadata"
          />
        </div>
      </div>
    </section>
  );
}
