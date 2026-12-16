"use client";

import { useState } from "react";
import { ChevronDown, UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { initialsFrom } from "@/components/auth/account-menu";
import { MobileMenuPanel } from "@/components/mobile-menu-panel";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type MobileHeaderMenuProps = {
  isLoggedIn: boolean;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  isAdmin?: boolean;
};

/**
 * Phone header menu: account links (or Login / Register), language and theme
 * in one place, so the header only needs the logo and this button.
 */
export function MobileHeaderMenu({ isLoggedIn, name, email, image, isAdmin = false }: MobileHeaderMenuProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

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

        <MobileMenuPanel isLoggedIn={isLoggedIn} isAdmin={isAdmin} onNavigate={close} />
      </DialogContent>
    </Dialog>
  );
}
