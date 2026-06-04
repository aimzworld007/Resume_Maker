import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumePreview } from "@/components/resume-preview";
import { johnDoeResumeData } from "@/lib/sample-resume";

const heroBenefits = ["Build as a guest", "Download a polished PDF", "Customize every section"];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,hsl(var(--primary)/0.16),transparent_35%),radial-gradient(circle_at_80%_20%,hsl(var(--accent)/0.13),transparent_28%),linear-gradient(to_bottom,hsl(var(--secondary)/0.55),hsl(var(--background)))]" />
      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:px-8 lg:py-20">
        <div className="relative z-10">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 text-sm font-medium shadow-sm backdrop-blur">
            <Sparkles className="h-4 w-4 text-primary" />
            AI-assisted resume building, without the blank page
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            Build a resume that feels ready to send.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
            Choose a professional template, write stronger content with AI, check your resume for ATS issues, and export a clean PDF in one focused workflow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base shadow-lg shadow-primary/20">
              <Link href="/builder">
                Build My Resume <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7 text-base">
              <Link href="/templates">Browse Templates</Link>
            </Button>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {heroBenefits.map((benefit) => (
              <span key={benefit} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {benefit}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[680px] py-6 lg:py-12">
          <div className="absolute -left-4 top-20 hidden h-[72%] w-[72%] -rotate-6 rounded-2xl border bg-background shadow-xl sm:block" />
          <div className="absolute -right-4 top-10 hidden h-[78%] w-[72%] rotate-6 rounded-2xl border bg-background shadow-xl sm:block" />
          <div className="relative rounded-2xl border bg-background/80 p-3 shadow-2xl shadow-primary/15 backdrop-blur sm:p-5">
            <ResumePreview data={johnDoeResumeData} layout="docx-modern" />
          </div>
          <div className="absolute -left-4 bottom-14 hidden items-center gap-3 rounded-xl border bg-background px-4 py-3 shadow-lg sm:flex">
            <span className="rounded-full bg-primary/10 p-2 text-primary">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-xs text-muted-foreground">Resume preview</span>
              <span className="block text-sm font-semibold">Clean, recruiter-ready PDF</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
