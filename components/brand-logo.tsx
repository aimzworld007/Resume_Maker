/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

// Trimmed brand assets in public/brand: the wordmark is 605x128, the mark 115x128.
const LOGO_SIZE = { width: 605, height: 128 };
const MARK_SIZE = { width: 115, height: 128 };

/**
 * The BuildCV.online logo, swapping to the light-on-dark artwork in dark mode.
 * `compactBelow400` shows only the B-check mark on phones narrower than 400px,
 * where the header has no room for the full wordmark.
 */
export function BrandLogo({ className, compactBelow400 = false }: { className?: string; compactBelow400?: boolean }) {
  const img = "block h-full w-auto max-w-none";

  return (
    <span className={cn("inline-flex h-9 shrink-0 items-center", className)}>
      {compactBelow400 ? (
        <>
          <img src="/brand/icon.png" alt="" {...MARK_SIZE} className={cn(img, "min-[400px]:hidden dark:hidden")} />
          <img src="/brand/icon-dark.png" alt="" {...MARK_SIZE} className={cn(img, "hidden dark:block min-[400px]:dark:hidden")} />
        </>
      ) : null}
      <img
        src="/brand/logo.png"
        alt="BuildCV.online"
        {...LOGO_SIZE}
        className={cn(img, "dark:hidden", compactBelow400 && "hidden min-[400px]:block")}
      />
      <img
        src="/brand/logo-dark.png"
        alt="BuildCV.online"
        {...LOGO_SIZE}
        className={cn(img, "hidden", compactBelow400 ? "min-[400px]:dark:block" : "dark:block")}
      />
    </span>
  );
}
