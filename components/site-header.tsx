import Link from "next/link";
import { getOptionalSession } from "@/lib/session";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { HeaderAuthButtons, HeaderNav } from "@/components/header-controls";
import { donateUrl } from "@/lib/donate";
import { AccountMenu } from "@/components/auth/account-menu";
import { BrandLogo } from "@/components/brand-logo";
import { MobileHeaderMenu } from "@/components/mobile-header-menu";

export async function SiteHeader() {
  const session = await getOptionalSession();
  const isLoggedIn = Boolean(session?.user?.id);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-md" aria-label="BuildCV.online home">
          <BrandLogo compactBelow400 compactTablet className="h-8 sm:h-9" />
        </Link>
        <HeaderNav isLoggedIn={isLoggedIn} donateUrl={donateUrl} />
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <LanguageToggle />
          <ThemeToggle />
          {isLoggedIn ? (
            <AccountMenu
              name={session?.user?.name}
              email={session?.user?.email}
              image={session?.user?.image}
              isAdmin={session?.user?.role === "ADMIN"}
            />
          ) : (
            <HeaderAuthButtons />
          )}
        </div>
        <div className="shrink-0 md:hidden">
          <MobileHeaderMenu
            isLoggedIn={isLoggedIn}
            name={session?.user?.name}
            email={session?.user?.email}
            image={session?.user?.image}
            isAdmin={session?.user?.role === "ADMIN"}
          />
        </div>
      </div>
    </header>
  );
}
