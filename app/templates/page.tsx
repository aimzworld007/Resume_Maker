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
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-3xl font-bold">Templates</h1>
        <TemplateGallery templates={templates} />
      </main>
    </div>
  );
}
