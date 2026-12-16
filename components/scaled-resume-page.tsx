"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Width every CV template is designed and laid out at. */
export const RESUME_PAGE_WIDTH = 760;

// useLayoutEffect warns during server rendering; measure before paint on the client only.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Lays a CV page out at its real width and scales it to fit the space it is
 * given, so a phone shows the same layout as the PDF instead of a squeezed one.
 * `zoom` multiplies the fitted size; above 1 the page scrolls inside its box.
 */
export function ScaledResumePage({
  children,
  zoom = 1,
  className
}: {
  children: ReactNode;
  zoom?: number;
  className?: string;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const [pageHeight, setPageHeight] = useState<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    const outer = outerRef.current;
    const page = pageRef.current;
    if (!outer || !page) return;

    const measure = () => {
      setFit(Math.min(1, outer.clientWidth / RESUME_PAGE_WIDTH) || 1);
      setPageHeight(page.offsetHeight);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  const scale = fit * zoom;

  return (
    <div ref={outerRef} className={cn("w-full overflow-auto", className)}>
      <div
        className="relative mx-auto"
        style={{
          width: RESUME_PAGE_WIDTH * scale,
          height: pageHeight === null ? undefined : pageHeight * scale
        }}
      >
        <div
          ref={pageRef}
          className={cn("left-0 top-0 origin-top-left", pageHeight === null ? "relative invisible" : "absolute")}
          style={{ width: RESUME_PAGE_WIDTH, transform: `scale(${scale})` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
