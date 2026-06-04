import Link from "next/link";
import { FileText, Moon, Sun } from "lucide-react";
import { getOptionalSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { donateUrl } from "@/lib/donate";

export async function SiteHeader() {
  const session = await getOptionalSession();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <FileText className="h-5 w-5 text-primary" />
          AI Resume Builder
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <Link href="/templates">Templates</Link>
          <Link href="/builder">Builder</Link>
          <a href={donateUrl} target="_blank" rel="noreferrer">Donate</a>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon" title="Theme">
            <Link href="?theme=toggle">
              <Sun className="h-4 w-4 dark:hidden" />
              <Moon className="hidden h-4 w-4 dark:block" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={session ? "/dashboard" : "/login"}>{session ? "Dashboard" : "Login"}</Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/builder">Build Resume</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
