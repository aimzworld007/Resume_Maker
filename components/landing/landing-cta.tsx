import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingCta() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border bg-primary px-6 py-14 text-center text-primary-foreground shadow-2xl shadow-primary/20 sm:px-12 sm:py-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.22),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.14),transparent_32%)]" />
          <div className="relative mx-auto max-w-3xl">
            <Sparkles className="mx-auto h-8 w-8" />
            <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Your next application deserves a better resume</h2>
            <p className="mt-5 text-lg leading-8 text-primary-foreground/80">
              Start with a professional template, shape your story, and download a resume you feel confident sending.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="rounded-full bg-white text-slate-950 hover:bg-slate-100">
                <Link href="/builder">
                  Build My Resume <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full border-white/40 bg-transparent text-white hover:bg-white/10">
                <Link href="/templates">Explore Templates</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
