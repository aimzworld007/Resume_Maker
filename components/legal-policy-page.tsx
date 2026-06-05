import Link from "next/link";
import { LandingFooter } from "@/components/landing/landing-footer";
import { SiteHeader } from "@/components/site-header";
import { siteName } from "@/lib/site";

type LegalSection = {
  title: string;
  body?: string[];
  items?: string[];
};

type LegalPolicyPageProps = {
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
};

export function LegalPolicyPage({ title, description, lastUpdated, sections }: LegalPolicyPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="border-b pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{siteName}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">{description}</p>
          <p className="mt-4 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
        </div>

        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title} className="space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
              {section.body?.map((paragraph) => (
                <p key={paragraph} className="leading-7 text-muted-foreground">
                  {paragraph}
                </p>
              ))}
              {section.items ? (
                <ul className="list-disc space-y-2 pl-5 leading-7 text-muted-foreground">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-lg border bg-secondary/35 p-5 text-sm leading-6 text-muted-foreground">
          Questions about these terms or privacy practices can be sent to{" "}
          <a className="font-medium text-foreground hover:text-primary" href="mailto:support@buildcv.online">
            support@buildcv.online
          </a>
          . You can also return to the{" "}
          <Link className="font-medium text-foreground hover:text-primary" href="/">
            {siteName} home page
          </Link>
          .
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
