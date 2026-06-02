import { PricingCards } from "@/components/pricing-cards";
import { SiteHeader } from "@/components/site-header";

export default function PricingPage() {
  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold">Plans for every job search</h1>
          <p className="mt-3 text-muted-foreground">
            Start free, then upgrade when you need ATS scoring, cover letters, rewrite tools, and premium templates.
          </p>
        </div>
        <PricingCards />
      </main>
    </div>
  );
}
