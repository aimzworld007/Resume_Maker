"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export function HeaderNav({ isLoggedIn, donateUrl }: { isLoggedIn: boolean; donateUrl: string }) {
  const { t } = useLanguage();
  return (
    <nav className="hidden items-center gap-4 whitespace-nowrap text-sm text-muted-foreground md:flex lg:gap-6">
      <Link href="/templates">{t("nav.templates")}</Link>
      <Link href="/builder">{t("nav.builder")}</Link>
      <Link href="/resume-tools">{t("nav.tools")}</Link>
      {isLoggedIn ? <Link href="/dashboard">{t("nav.dashboard")}</Link> : null}
      <a href={donateUrl} target="_blank" rel="noreferrer">
        {t("nav.donate")}
      </a>
    </nav>
  );
}

export function HeaderAuthButtons() {
  const { t } = useLanguage();
  return (
    <>
      <Button asChild variant="outline" size="sm">
        <Link href="/login">{t("nav.login")}</Link>
      </Button>
      <Button asChild size="sm" className="hidden sm:inline-flex">
        <Link href="/register">{t("nav.register")}</Link>
      </Button>
    </>
  );
}
