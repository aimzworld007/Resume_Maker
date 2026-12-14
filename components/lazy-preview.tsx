"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders heavy sample-CV previews only when they approach the viewport.
 * Decorative: hidden from assistive tech and marked data-nosnippet so
 * sample "John Doe" content is not treated as page content.
 */
export function LazyPreview({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || visible) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} aria-hidden="true" data-nosnippet className={className}>
      {visible ? children : <div className="h-full w-full animate-pulse bg-slate-100" />}
    </div>
  );
}

export function DecorativePreview({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" data-nosnippet className={className}>
      {children}
    </div>
  );
}
