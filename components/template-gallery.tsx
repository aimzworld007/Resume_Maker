"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Download, Eye, Grid3X3, Layers3, List, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResumePreview } from "@/components/resume-preview";
import { ScaledResumePage } from "@/components/scaled-resume-page";
import { DecorativePreview, LazyPreview } from "@/components/lazy-preview";
import { johnDoeResumeData } from "@/lib/sample-resume";
import { getLayoutForTemplate } from "@/lib/template-layout";
import { cn } from "@/lib/utils";
import type { TemplateSummary } from "@/types/resume";

const pageSize = 10;
const categoryOptions = [
  "All",
  "Political",
  "Free",
  "Premium",
  "Modern",
  "Classic",
  "Compact",
  "Corporate",
  "Executive",
  "UAE",
  "DOCX",
  "3D"
] as const;

type Category = (typeof categoryOptions)[number];
type ViewMode = "grid" | "list";
type SortMode = "featured" | "name" | "free" | "premium" | "layout";

function getTemplateCategory(template: TemplateSummary) {
  const layout = getLayoutForTemplate(template.slug);

  if (layout === "ncp-political" || layout === "political") return "Political";
  if (layout === "uae-gulf") return "UAE";
  if (layout.startsWith("docx-")) return "DOCX";
  if (layout === "3d-template") return "3D";
  return layout.charAt(0).toUpperCase() + layout.slice(1);
}

function matchesCategory(template: TemplateSummary, category: Category) {
  if (category === "All") return true;
  if (category === "Free") return template.tier === "FREE";
  if (category === "Premium") return template.tier === "PREMIUM";
  return getTemplateCategory(template) === category;
}

export function TemplateGallery({ templates }: { templates: TemplateSummary[] }) {
  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? "");
  const [category, setCategory] = useState<Category>("All");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [query, setQuery] = useState("");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const nextTemplates = templates.filter((template) => {
      const layout = getLayoutForTemplate(template.slug);
      const text = `${template.name} ${template.description} ${template.tier} ${layout}`.toLowerCase();
      return matchesCategory(template, category) && (!normalizedQuery || text.includes(normalizedQuery));
    });

    return [...nextTemplates].sort((a, b) => {
      if (sortMode === "name") return a.name.localeCompare(b.name);
      if (sortMode === "free") return Number(b.tier === "FREE") - Number(a.tier === "FREE") || a.name.localeCompare(b.name);
      if (sortMode === "premium") {
        return Number(b.tier === "PREMIUM") - Number(a.tier === "PREMIUM") || a.name.localeCompare(b.name);
      }
      if (sortMode === "layout") {
        return getLayoutForTemplate(a.slug).localeCompare(getLayoutForTemplate(b.slug)) || a.name.localeCompare(b.name);
      }
      return 0;
    });
  }, [category, query, sortMode, templates]);

  const visibleTemplates = filteredTemplates.slice(0, visibleCount);
  const selectedTemplate = useMemo(() => {
    const selected = templates.find((template) => template.id === selectedId);
    if (selected && filteredTemplates.some((template) => template.id === selected.id)) return selected;
    return visibleTemplates[0] ?? templates[0];
  }, [filteredTemplates, selectedId, templates, visibleTemplates]);
  const selectedLayout = getLayoutForTemplate(selectedTemplate?.slug);
  const totalPages = Math.max(1, Math.ceil(filteredTemplates.length / pageSize));
  const currentPage = Math.max(1, Math.ceil(Math.min(visibleCount, filteredTemplates.length || 1) / pageSize));

  async function downloadPreview(template: TemplateSummary) {
    setDownloadingId(template.id);
    try {
      const response = await fetch("/api/resumes/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: johnDoeResumeData, layout: getLayoutForTemplate(template.slug) })
      });

      if (!response.ok) throw new Error("Unable to generate preview");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${template.slug}-preview.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
  }

  function updateCategory(nextCategory: Category) {
    setCategory(nextCategory);
    setVisibleCount(pageSize);
  }

  if (!selectedTemplate) {
    return (
      <div className="rounded-lg border bg-background p-8 text-center">
        <p className="text-sm text-muted-foreground">No templates are available yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-lg border bg-background p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto] lg:items-center">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <span className="sr-only">Search templates</span>
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(pageSize);
              }}
              placeholder="Search templates"
              className="pl-9"
            />
          </label>

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <Layers3 className="h-4 w-4" />
            <span className="sr-only">Sort templates</span>
            <select
              value={sortMode}
              onChange={(event) => {
                setSortMode(event.target.value as SortMode);
                setVisibleCount(pageSize);
              }}
              className="h-11 flex-1 rounded-md border bg-background px-3 text-base sm:flex-none sm:text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="featured">Featured first</option>
              <option value="name">Name A-Z</option>
              <option value="free">Free first</option>
              <option value="premium">Premium first</option>
              <option value="layout">Layout type</option>
            </select>
          </label>

          <div className="flex rounded-md border bg-secondary/40 p-1">
            <Button
              type="button"
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="icon"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant={viewMode === "list" ? "default" : "ghost"}
              size="icon"
              onClick={() => setViewMode("list")}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {categoryOptions.map((item) => (
            <Button
              key={item}
              type="button"
              onClick={() => updateCategory(item)}
              variant={category === item ? "default" : "outline"}
              size="sm"
              className="shrink-0 rounded-full"
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold">{filteredTemplates.length} templates found</p>
          <p className="text-sm text-muted-foreground">Showing {visibleTemplates.length} templates, 10 per page.</p>
        </div>
        <p className="text-sm text-muted-foreground">
          Page {currentPage} of {totalPages}
        </p>
      </div>

      {visibleTemplates.length ? (
        <div className={cn(viewMode === "grid" ? "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4" : "space-y-4")}>
          {visibleTemplates.map((template) => {
            const layout = getLayoutForTemplate(template.slug);
            const isSelected = template.id === selectedTemplate.id;
            const categoryName = getTemplateCategory(template);

            return (
              <article
                key={template.id}
                className={cn(
                  "group overflow-hidden rounded-lg border bg-background shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl",
                  isSelected && "border-primary ring-2 ring-primary/15",
                  viewMode === "list" && "grid gap-4 p-3 sm:grid-cols-[180px_1fr]"
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(template.id)}
                  className={cn(
                    "relative block aspect-[0.707/1] w-full overflow-hidden bg-secondary/60 text-left",
                    viewMode === "grid" ? "border-b" : "rounded-md border"
                  )}
                >
                  <span className="sr-only">{template.name}, </span>
                  <span aria-hidden="true" className="contents">
                  <LazyPreview className="absolute left-1/2 top-0 h-full w-[760px] origin-top -translate-x-1/2 scale-[0.2] transition-transform duration-500 min-[420px]:scale-[0.24] sm:scale-[0.31] sm:group-hover:scale-[0.35]">
                    <ResumePreview data={johnDoeResumeData} layout={layout} />
                  </LazyPreview>
                  </span>
                  <span className="absolute left-3 top-3 rounded-md bg-background/95 px-2 py-1 text-xs font-semibold shadow-sm">
                    {categoryName}
                  </span>
                  <span
                    className={cn(
                      "absolute right-3 top-3 rounded-md px-2 py-1 text-xs font-semibold shadow-sm",
                      template.tier === "PREMIUM" ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
                    )}
                  >
                    {template.tier === "PREMIUM" ? "Premium" : "Free"}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-foreground/80 px-3 py-2 text-sm font-semibold text-background opacity-0 transition group-hover:opacity-100">
                    <Eye className="h-4 w-4" />
                    Quick preview
                  </span>
                </button>

                <div className={cn("space-y-3", viewMode === "grid" ? "p-3 sm:p-4" : "p-1")}>
                  <div>
                    <h2 className="line-clamp-1 text-base font-semibold">{template.name}</h2>
                    <p className="mt-1 line-clamp-2 hidden text-sm text-muted-foreground sm:block">{template.description}</p>
                    <p className="mt-2 text-xs uppercase tracking-normal text-muted-foreground">{layout} PDF layout</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button asChild size="sm">
                      <Link href={`/builder?template=${encodeURIComponent(template.id)}&step=template`}>
                        Use <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => downloadPreview(template)}
                      disabled={downloadingId === template.id}
                    >
                      <Download className="h-4 w-4" />
                      {downloadingId === template.id ? "Making" : "Preview"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border bg-background p-8 text-center">
          <p className="text-sm text-muted-foreground">No templates match this category or search.</p>
        </div>
      )}

      {visibleCount < filteredTemplates.length ? (
        <div className="flex justify-center">
          <Button type="button" variant="outline" onClick={() => setVisibleCount((count) => count + pageSize)}>
            Load 10 More <Sparkles className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-lg border bg-background">
        <div className="flex flex-col gap-4 border-b bg-secondary/20 p-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-normal text-primary">Selected preview</p>
            <h2 className="mt-2 text-xl font-bold">{selectedTemplate.name}</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{selectedTemplate.description}</p>
            <p className="mt-2 text-xs uppercase tracking-normal text-muted-foreground">
              {selectedTemplate.tier === "PREMIUM" ? "Premium" : "Free"} · {selectedLayout} PDF layout
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href={`/builder?template=${encodeURIComponent(selectedTemplate.id)}&step=template`}>
                Use Template <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => downloadPreview(selectedTemplate)}
              disabled={downloadingId === selectedTemplate.id}
            >
              <Download className="h-4 w-4" />
              {downloadingId === selectedTemplate.id ? "Generating" : "Download Preview"}
            </Button>
          </div>
        </div>
        <div className="bg-secondary/30 p-2 sm:p-6">
          <DecorativePreview>
            <ScaledResumePage>
              <ResumePreview data={johnDoeResumeData} layout={selectedLayout} />
            </ScaledResumePage>
          </DecorativePreview>
        </div>
      </section>
    </div>
  );
}
