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
  // The builder (also on /profile) has its own fixed action bar at the bottom.
  if (pathname.startsWith("/builder") || pathname === "/profile") return null;

  return (
    <>
    {/* Keeps the end of the page clear of the fixed bar. */}
    <div aria-hidden className="h-[calc(60px+env(safe-area-inset-bottom))] md:hidden" />
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_16px_rgba(0,0,0,0.10)] backdrop-blur md:hidden"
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
                "relative flex min-h-[68px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground transition active:scale-95",
                active && "text-primary"
              )}
            >
              {center ? (
                <span className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-background">
                  <Icon className="h-6 w-6" />
                </span>
              ) : (
                <span className={cn("flex h-8 w-14 items-center justify-center rounded-full transition-all", active && "bg-primary/15")}>
                  <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 1.9} />
                </span>
              )}
              <span>{t(label)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
    </>
  );
}
