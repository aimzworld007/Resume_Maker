import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingCta() {
  return (
    <section className="py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:py-14">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to build?</h2>
          <Button asChild size="lg" className="mt-7 rounded-full bg-white text-slate-950 hover:bg-slate-100">
            <Link href="/builder">
              Start building <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
