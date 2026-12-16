"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Monitor, Moon, Settings, Sun, UserPlus, UserRound } from "lucide-react";
import { signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { initialsFrom } from "@/components/auth/account-menu";
import { type Language, type TranslationKey, useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type MobileHeaderMenuProps = {
  isLoggedIn: boolean;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  isAdmin?: boolean;
};

const languages: Array<{ value: Language; label: string }> = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা" }
];

const themes: Array<{ value: "light" | "dark" | "system"; key: TranslationKey; icon: typeof Sun }> = [
  { value: "light", key: "theme.light", icon: Sun },
  { value: "dark", key: "theme.dark", icon: Moon },
  { value: "system", key: "theme.system", icon: Monitor }
];

function Segment({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

const linkClass = "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium hover:bg-secondary";

/**
 * Phone header menu: account links (or Login / Register), language and theme
 * in one place, so the header only needs the logo and this button.
 */
export function MobileHeaderMenu({ isLoggedIn, name, email, image, isAdmin = false }: MobileHeaderMenuProps) {
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayName = name || email || t("nav.account");
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex h-11 items-center gap-1.5 rounded-full border bg-background pl-1 pr-2.5 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="sr-only">{t("nav.menu")}</span>
          <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
            {isLoggedIn ? (
              image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="" className="h-full w-full object-cover" />
              ) : (
                initialsFrom(name, email)
              )
            ) : (
              <UserRound className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent
        className={cn(
          "left-auto right-3 top-[calc(3.5rem+8px)] w-[min(calc(100vw-24px),340px)] translate-x-0 translate-y-0 gap-0 rounded-2xl p-0",
          "max-h-[calc(100dvh-4.5rem)] sm:top-[calc(4rem+8px)]"
        )}
      >
        <div className="border-b px-4 pb-3 pr-14 pt-4">
          <DialogTitle className="truncate text-base font-semibold">{isLoggedIn ? displayName : t("nav.menu")}</DialogTitle>
          <DialogDescription className={cn("truncate text-xs text-muted-foreground", !(isLoggedIn && email) && "sr-only")}>
            {isLoggedIn && email ? email : t("nav.menuHint")}
          </DialogDescription>
        </div>

        {isLoggedIn ? (
          <nav className="grid p-2" aria-label={t("nav.account")}>
            <Link href={isAdmin ? "/admin" : "/dashboard"} onClick={close} className={linkClass}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              {t("nav.dashboard")}
            </Link>
            <Link href="/profile" onClick={close} className={linkClass}>
              <UserRound className="h-4 w-4" aria-hidden="true" />
              {t("nav.cvProfile")}
            </Link>
            <Link href="/settings/account" onClick={close} className={linkClass}>
              <Settings className="h-4 w-4" aria-hidden="true" />
              {t("nav.accountSettings")}
            </Link>
          </nav>
        ) : (
          <div className="grid grid-cols-2 gap-2 p-3">
            <Button asChild className="h-11">
              <Link href="/login" onClick={close}>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {t("nav.login")}
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11">
              <Link href="/register" onClick={close}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {t("nav.register")}
              </Link>
            </Button>
          </div>
        )}

        <div className="space-y-3 border-t p-3">
          <div role="group" aria-labelledby="mobile-menu-language">
            <p id="mobile-menu-language" className="mb-1.5 px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t("nav.language")}
            </p>
            <div className="flex gap-1 rounded-full bg-secondary p-1">
              {languages.map((option) => (
                <Segment key={option.value} active={language === option.value} onClick={() => setLanguage(option.value)}>
                  {option.label}
                </Segment>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="mobile-menu-theme">
            <p id="mobile-menu-theme" className="mb-1.5 px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t("nav.theme")}
            </p>
            <div className="flex gap-1 rounded-full bg-secondary p-1">
              {themes.map((option) => {
                const Icon = option.icon;
                return (
                  <Segment key={option.value} active={mounted && theme === option.value} onClick={() => setTheme(option.value)}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {t(option.key)}
                  </Segment>
                );
              })}
            </div>
          </div>
        </div>

        {isLoggedIn ? (
          <div className="border-t p-2">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className={cn(linkClass, "w-full text-left text-red-600 dark:text-red-400")}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t("nav.logout")}
            </button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
