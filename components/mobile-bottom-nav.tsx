"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FilePlus2, Home, LayoutTemplate, User, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

const items = [
  { href: "/", label: "nav.home" as TranslationKey, icon: Home },
  { href: "/templates", label: "nav.templates" as TranslationKey, icon: LayoutTemplate },
  { href: "/builder", label: "nav.build" as TranslationKey, icon: FilePlus2, center: true },
  { href: "/resume-tools", label: "nav.tools" as TranslationKey, icon: Wrench },
  { href: "/dashboard", label: "nav.account" as TranslationKey, icon: User }
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ href, label, icon: Icon, center }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground active:bg-secondary",
                active && "text-primary"
              )}
            >
              {center ? (
                <span className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-background">
                  <Icon className="h-6 w-6" />
                </span>
              ) : (
                <Icon className="h-5 w-5" />
              )}
              <span>{t(label)}</span>
              {active && !center ? <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" /> : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
