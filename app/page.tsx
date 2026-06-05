import type { Metadata } from "next";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingHowItWorks } from "@/components/landing/landing-how-it-works";
import { LandingTemplateShowcase } from "@/components/landing/landing-template-showcase";
import { SiteHeader } from "@/components/site-header";
import { getActiveTemplates } from "@/lib/template-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free AI Resume Builder & CV Maker",
  description:
    "Build a professional, ATS-friendly resume online with AI-assisted writing, polished CV templates, live preview, and free PDF download.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Free AI Resume Builder & CV Maker",
    description:
      "Create a professional CV in minutes with AI-assisted writing, ATS-friendly templates, live preview, and PDF download.",
    url: "/"
  }
};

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
