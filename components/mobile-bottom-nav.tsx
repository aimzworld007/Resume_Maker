"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FilePlus2, Home, LayoutTemplate, Menu, Wrench } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { initialsFrom } from "@/components/auth/account-menu";
import { MobileMenuPanel } from "@/components/mobile-menu-panel";
import { cn } from "@/lib/utils";
import { useLanguage, type TranslationKey } from "@/lib/i18n";

const items = [
  { href: "/", label: "nav.home" as TranslationKey, icon: Home },
  { href: "/templates", label: "nav.templates" as TranslationKey, icon: LayoutTemplate },
  { href: "/builder", label: "nav.build" as TranslationKey, icon: FilePlus2, center: true },
  { href: "/resume-tools", label: "nav.tools" as TranslationKey, icon: Wrench }
];

const accountPaths = ["/dashboard", "/profile", "/settings", "/admin"];

type SessionUser = { name?: string | null; email?: string | null; image?: string | null; role?: string | null };

/**
 * Reads the signed-in user from the Auth.js session endpoint, so the root
 * layout does not have to read cookies (which would make every page dynamic).
 * Re-read on navigation, which is how login and logout land.
 */
function useSessionUser(pathname: string) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((session: { user?: SessionUser } | null) => {
        if (!cancelled) setUser(session?.user ?? null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return user;
}

const tabClass =
  "relative flex min-h-[68px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = useSessionUser(pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  if (pathname.startsWith("/builder")) return null;

  const isLoggedIn = Boolean(user);
  const accountActive = menuOpen || accountPaths.some((path) => pathname.startsWith(path));
  const displayName = user?.name || user?.email || t("nav.account");

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_16px_rgba(0,0,0,0.10)] backdrop-blur md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ href, label, icon: Icon, center }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn(tabClass, active && "text-primary")}>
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

        <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
          <DialogTrigger asChild>
            <button type="button" className={cn(tabClass, accountActive && "text-primary")}>
              <span className={cn("flex h-8 w-14 items-center justify-center rounded-full transition-all", accountActive && "bg-primary/15")}>
                {isLoggedIn ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-secondary text-[10px] font-semibold text-secondary-foreground",
                      accountActive && "ring-2 ring-primary"
                    )}
                  >
                    {user?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      initialsFrom(user?.name, user?.email)
                    )}
                  </span>
                ) : (
                  <Menu className="h-6 w-6" strokeWidth={accountActive ? 2.4 : 1.9} aria-hidden="true" />
                )}
              </span>
              <span>{isLoggedIn ? t("nav.account") : t("nav.menu")}</span>
            </button>
          </DialogTrigger>
          <DialogContent
            className={cn(
              "bottom-0 left-0 top-auto w-full max-w-none translate-x-0 translate-y-0 gap-0 rounded-b-none rounded-t-3xl p-0",
              "max-h-[85dvh] pb-[env(safe-area-inset-bottom)] md:hidden",
              "duration-300 data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom"
            )}
          >
            <div className="border-b px-5 pb-4 pr-14 pt-3">
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/30" aria-hidden="true" />
              <div className="flex items-center gap-3">
                {isLoggedIn ? (
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-base font-semibold text-primary"
                  >
                    {user?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      initialsFrom(user?.name, user?.email)
                    )}
                  </span>
                ) : null}
                <div className="min-w-0">
                  <DialogTitle className="truncate text-lg font-bold">{isLoggedIn ? displayName : t("nav.menu")}</DialogTitle>
                  <DialogDescription className="truncate text-sm text-muted-foreground">
                    {isLoggedIn && user?.email ? user.email : t("nav.menuHint")}
                  </DialogDescription>
                </div>
              </div>
            </div>
            <MobileMenuPanel
              isLoggedIn={isLoggedIn}
              isAdmin={user?.role === "ADMIN"}
              onNavigate={() => setMenuOpen(false)}
              idPrefix="bottom-menu"
            />
          </DialogContent>
        </Dialog>
      </div>
    </nav>
  );
}
