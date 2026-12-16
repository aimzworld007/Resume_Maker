/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

// Trimmed brand assets in public/brand: the wordmark is 605x128, the mark 115x128.
const LOGO_SIZE = { width: 605, height: 128 };
const MARK_SIZE = { width: 115, height: 128 };

/**
 * The BuildCV.online logo, swapping to the light-on-dark artwork in dark mode.
 * Shows only the B-check mark where the header has no room for the wordmark:
 * `compactBelow400` on phones narrower than 400px, `compactTablet` between the
 * md and lg breakpoints, where the full desktop nav and controls are shown.
 */
export function BrandLogo({
  className,
  compactBelow400 = false,
  compactTablet = false
}: {
  className?: string;
  compactBelow400?: boolean;
  compactTablet?: boolean;
}) {
  const img = "block h-full w-auto max-w-none";
  const wrap = "h-full shrink-0 items-center";
  const compact = compactBelow400 || compactTablet;

  return (
    <span className={cn("inline-flex h-9 shrink-0 items-center", className)}>
      {compact ? (
        <span
          className={cn(
            wrap,
            compactBelow400 ? "flex min-[400px]:hidden" : "hidden",
            compactTablet && "md:flex lg:hidden"
          )}
        >
          <img src="/brand/icon.png" alt="BuildCV.online" {...MARK_SIZE} className={cn(img, "dark:hidden")} />
          <img src="/brand/icon-dark.png" alt="BuildCV.online" {...MARK_SIZE} className={cn(img, "hidden dark:block")} />
        </span>
      ) : null}
      <span
        className={cn(
          wrap,
          compactBelow400 ? "hidden min-[400px]:flex" : "flex",
          compactTablet && "md:hidden lg:flex"
        )}
      >
        <img src="/brand/logo.png" alt="BuildCV.online" {...LOGO_SIZE} className={cn(img, "dark:hidden")} />
        <img src="/brand/logo-dark.png" alt="BuildCV.online" {...LOGO_SIZE} className={cn(img, "hidden dark:block")} />
      </span>
    </span>
  );
}
