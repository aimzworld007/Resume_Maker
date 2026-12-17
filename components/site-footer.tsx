"use client";

import { Heart } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

/**
 * Site-wide credit line, rendered once in the root layout. On phones it keeps
 * clear of the fixed bottom bar (the tab bar, or the builder's Back / Next bar).
 */
const linkClass =
  "font-semibold text-primary underline underline-offset-4 hover:no-underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t px-4 pb-[calc(1.25rem+88px+env(safe-area-inset-bottom))] pt-5 text-center text-sm text-muted-foreground md:pb-5">
      <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
        <span className="inline-flex items-center gap-1.5">
          {t("footer.builtWith")}
          <Heart className="h-4 w-4 fill-red-500 text-red-500" aria-label={t("footer.love")} role="img" />
          {t("footer.by")}
        </span>
        <a href="https://naxasit.com" target="_blank" rel="noreferrer" className={linkClass}>
          Naxas IT
        </a>
        <span aria-hidden="true">·</span>
        <a
          href="https://naxasit.com"
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          naxasit.com
        </a>
      </p>
    </footer>
  );
}
