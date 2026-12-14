import Link from "next/link";
import { getOptionalSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { donateUrl } from "@/lib/donate";
import { AccountMenu } from "@/components/auth/account-menu";

export async function SiteHeader() {
  const session = await getOptionalSession();
  const isLoggedIn = Boolean(session?.user?.id);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 lg:px-8">
        <Link href="/" className="rounded-md bg-white px-1 py-0.5" aria-label="BuildCV.online home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/buildcv-online-logo.svg"
            alt="BuildCV.online"
            className="h-8 w-auto max-w-[150px] sm:h-10 sm:max-w-[220px]"
          />
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <Link href="/templates">Templates</Link>
          <Link href="/builder">Builder</Link>
          <Link href="/resume-tools">Tools</Link>
          {isLoggedIn ? <Link href="/dashboard">Dashboard</Link> : null}
          <a href={donateUrl} target="_blank" rel="noreferrer">Donate</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isLoggedIn ? (
            <AccountMenu
              name={session?.user?.name}
              email={session?.user?.email}
              image={session?.user?.image}
              isAdmin={session?.user?.role === "ADMIN"}
            />
          ) : (
            <>
              <Button asChild variant="outline" size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>
      </div>
      <nav
        className="flex gap-1 overflow-x-auto border-t px-4 py-2 text-sm [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
        aria-label="Mobile"
      >
        <Link href="/templates" className="shrink-0 rounded-full bg-secondary px-4 py-2 font-medium">Templates</Link>
        <Link href="/builder" className="shrink-0 rounded-full bg-secondary px-4 py-2 font-medium">Builder</Link>
        <Link href="/resume-tools" className="shrink-0 rounded-full bg-secondary px-4 py-2 font-medium">Tools</Link>
        {isLoggedIn ? (
          <Link href="/dashboard" className="shrink-0 rounded-full bg-secondary px-4 py-2 font-medium">Dashboard</Link>
        ) : (
          <Link href="/register" className="shrink-0 rounded-full bg-secondary px-4 py-2 font-medium">Register</Link>
        )}
        <a href={donateUrl} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-secondary px-4 py-2 font-medium">Donate</a>
      </nav>
    </header>
  );
}
