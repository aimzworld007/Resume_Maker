import Link from "next/link";
import { getOptionalSession } from "@/lib/session";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { HeaderAuthButtons, HeaderNav } from "@/components/header-controls";
import { donateUrl } from "@/lib/donate";
import { AccountMenu } from "@/components/auth/account-menu";

export async function SiteHeader() {
  const session = await getOptionalSession();
  const isLoggedIn = Boolean(session?.user?.id);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-[52px] max-w-7xl sm:h-16 items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link href="/" className="rounded-md bg-white px-1 py-0.5" aria-label="BuildCV.online home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/buildcv-online-logo.svg"
            alt="BuildCV.online"
            className="h-7 w-auto max-w-[128px] sm:h-10 sm:max-w-[220px]"
          />
        </Link>
        <HeaderNav isLoggedIn={isLoggedIn} donateUrl={donateUrl} />
        <div className="flex items-center gap-2">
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
      </div>
    </header>
  );
}
