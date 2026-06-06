import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { TemplateGallery } from "@/components/template-gallery";
import { getActiveTemplates } from "@/lib/template-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Professional Resume & CV Templates",
  description:
    "Browse professional, ATS-friendly resume and CV templates. Preview each design and start building your resume online.",
  alternates: {
    canonical: "/templates"
  },
  openGraph: {
    title: "Professional Resume & CV Templates",
    description: "Browse polished, ATS-friendly CV templates and start building your resume online.",
    url: "/templates"
  }
};

export default async function TemplatesPage() {
  const templates = await getActiveTemplates();

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold">Template Gallery</h1>
          <p className="mt-3 text-muted-foreground">
            Filter by category, switch views, preview each resume style, and start building from the template that fits.
          </p>
        </div>
        <TemplateGallery templates={templates} />
      </main>
    </div>
  );
}
