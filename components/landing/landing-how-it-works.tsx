"use client";

import Link from "next/link";
import { ArrowRight, Briefcase, Download, Eye, LayoutTemplate, Share2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

const steps: Array<{ icon: typeof LayoutTemplate; title: TranslationKey; desc: TranslationKey }> = [
  { icon: LayoutTemplate, title: "home.step1", desc: "home.step1Desc" },
  { icon: UserRound, title: "home.step2", desc: "home.step2Desc" },
  { icon: Briefcase, title: "home.step3", desc: "home.step3Desc" },
  { icon: Eye, title: "home.step4", desc: "home.step4Desc" },
  { icon: Download, title: "home.step5", desc: "home.step5Desc" },
  { icon: Share2, title: "home.step6", desc: "home.step6Desc" }
];

export function LandingHowItWorks() {
  const { t } = useLanguage();
  return (
    <section className="border-b bg-slate-950 py-14 text-white sm:py-16">
      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight">{t("home.steps")}</h2>
        <p className="mx-auto mt-3 max-w-xl text-white/70">{t("home.guideSub")}</p>
        <div className="mx-auto mt-10 max-w-[320px] overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
          <iframe
            className="aspect-[9/16] w-full bg-black"
            src="https://www.youtube-nocookie.com/embed/ydnhz80XppI"
            title="How to make your CV on BuildCV.online"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <div className="mx-auto mt-10 grid max-w-5xl gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
          {steps.map(({ icon: Icon, title, desc }, index) => (
            <div key={title} className="relative rounded-2xl border border-white/10 bg-white/5 p-6">
              <span className="absolute right-5 top-4 text-3xl font-black text-white/10">{index + 1}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon className="h-6 w-6" />
              </span>
              <p className="mt-4 font-semibold">{t(title)}</p>
              <p className="mt-1 text-sm leading-6 text-white/70">{t(desc)}</p>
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
