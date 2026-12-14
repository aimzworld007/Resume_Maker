import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { DecorativePreview } from "@/components/lazy-preview";
import { johnDoeResumeData } from "@/lib/sample-resume";

const benefits = ["Free PDF", "ATS check", "Start as guest"];

export function LandingHero() {
  return (
    <section className="border-b">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <h1 className="max-w-xl text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Build your CV in minutes.
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            Pick a template. Add your details. Download a clean PDF.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" className="h-12 w-full rounded-full px-7 sm:w-auto">
              <Link href="/builder">
                Start building <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-full px-7 sm:w-auto">
              <Link href="/templates">Templates</Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {benefits.map((benefit) => (
              <span key={benefit} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" />
                {benefit}
              </span>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[560px] rounded-2xl border bg-background p-2 shadow-xl shadow-primary/10 sm:p-4">
          <DecorativePreview><ResumePreview data={johnDoeResumeData} layout="political" /></DecorativePreview>
        </div>
      </div>
    </section>
  );
}
