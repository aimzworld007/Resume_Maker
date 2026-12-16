"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { ScaledResumePage } from "@/components/scaled-resume-page";
import { DecorativePreview, LazyPreview } from "@/components/lazy-preview";
import { johnDoeResumeData } from "@/lib/sample-resume";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { cn, scrollBehavior, prefersReducedMotion } from "@/lib/utils";
import type { TemplateSummary } from "@/types/resume";
import { useLanguage } from "@/lib/i18n";

function ScaledPreview({ layout }: { layout: ReturnType<typeof getLayoutForTemplate> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / 760);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative aspect-[0.707/1] w-full overflow-hidden bg-white">
      <div className="pointer-events-none absolute left-0 top-0 w-[760px] origin-top-left" style={{ transform: `scale(${scale})` }}>
        <LazyPreview>
          <ResumePreview data={johnDoeResumeData} layout={layout} />
        </LazyPreview>
      </div>
    </div>
  );
}

export function LandingTemplateShowcase({ templates }: { templates: TemplateSummary[] }) {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? "");
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === selectedId) ?? templates[0],
    [selectedId, templates]
  );
  const selectedIndex = Math.max(0, templates.findIndex((template) => template.id === selectedTemplate?.id));

  useEffect(() => {
    if (paused || templates.length < 2 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      const next = templates[(selectedIndex + 1) % templates.length];
      setSelectedId(next.id);
      trackRef.current?.children[(selectedIndex + 1) % templates.length]?.scrollIntoView({ behavior: scrollBehavior(), inline: "center", block: "nearest" });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [paused, selectedIndex, templates]);

  if (!selectedTemplate) return null;
  const selectedLayout = getLayoutForTemplate(selectedTemplate.slug);

  function move(direction: 1 | -1) {
    const nextIndex = (selectedIndex + direction + templates.length) % templates.length;
    setSelectedId(templates[nextIndex].id);
    trackRef.current?.children[nextIndex]?.scrollIntoView({ behavior: scrollBehavior(), inline: "center", block: "nearest" });
  }

  return (
    <section id="templates" className="border-b bg-secondary/35 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight">{t("home.templates")}</h2>

        <div
          className="relative mt-10"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
        >
          <button type="button" aria-label="Previous template" onClick={() => move(-1)} className="absolute left-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border bg-background shadow-lg">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" aria-label="Next template" onClick={() => move(1)} className="absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border bg-background shadow-lg">
            <ChevronRight className="h-5 w-5" />
          </button>
          <div ref={trackRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-12 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {templates.map((template) => {
              const layout = getLayoutForTemplate(template.slug);
              const active = template.id === selectedTemplate.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedId(template.id)}
                  className={cn(
                    "w-[180px] shrink-0 snap-center rounded-2xl border bg-background p-2 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg sm:w-[220px] sm:p-3",
                    active ? "border-primary opacity-100 ring-2 ring-primary/20 shadow-lg" : "opacity-70"
                  )}
                  aria-pressed={active}
                >
                  <div className="relative overflow-hidden rounded-xl border">
                    <ScaledPreview layout={layout} />
                    {active ? (
                      <span className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
                        <Check className="h-4 w-4" />
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-2 block truncate text-sm font-semibold sm:mt-3">{template.name}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-1 flex flex-wrap justify-center">
            {templates.map((template, index) => (
              <button
                key={template.id}
                type="button"
                aria-label={`Template ${index + 1}`}
                aria-current={index === selectedIndex ? "true" : undefined}
                onClick={() => setSelectedId(template.id)}
                className="flex h-6 min-w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={cn("h-2 rounded-full transition-all", index === selectedIndex ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30")} />
              </button>
            ))}
          </div>
        </div>

        <aside className="mx-auto mt-8 max-w-xl rounded-2xl border bg-background p-4 shadow-xl shadow-primary/10 sm:p-6">
          <h3 className="text-center text-2xl font-bold">{selectedTemplate.name}</h3>
          <div className="mt-5 overflow-hidden rounded-xl border bg-white">
            <DecorativePreview>
              <ScaledResumePage>
                <ResumePreview data={johnDoeResumeData} layout={selectedLayout} />
              </ScaledResumePage>
            </DecorativePreview>
          </div>
          <Button asChild size="lg" className="mt-6 w-full">
            <Link href={`/builder?template=${encodeURIComponent(selectedTemplate.id)}&step=template`}>
              {t("home.useTemplate")} <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </aside>

        <div className="mt-10 text-center">
          <Button asChild variant="outline" size="lg" className="rounded-full">
            <Link href="/templates">{t("home.allTemplates")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
