import { SiteHeader } from "@/components/site-header";
import { TemplateGallery } from "@/components/template-gallery";
import { getActiveTemplates } from "@/lib/template-service";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const templates = await getActiveTemplates();

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold">Template Gallery</h1>
          <p className="mt-3 text-muted-foreground">
            Thirteen resume templates: nine free and four premium, ready for dynamic switching in the builder.
          </p>
        </div>
        <TemplateGallery templates={templates} />
      </main>
    </div>
  );
}
