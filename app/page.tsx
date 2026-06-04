import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingHowItWorks } from "@/components/landing/landing-how-it-works";
import { LandingTemplateShowcase } from "@/components/landing/landing-template-showcase";
import { SiteHeader } from "@/components/site-header";
import { getActiveTemplates } from "@/lib/template-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const templates = await getActiveTemplates();

  return (
    <div>
      <SiteHeader />
      <main>
        <LandingHero />
        <LandingTemplateShowcase templates={templates} />
        <LandingFeatures />
        <LandingHowItWorks />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  );
}
