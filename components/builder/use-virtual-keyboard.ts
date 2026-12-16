"use client";

import { useEffect, useState } from "react";

const TEXT_INPUT_TYPES = new Set(["text", "email", "tel", "url", "search", "number", "password", "date", "month", ""]);

function isTextEntry(element: Element | null) {
  if (!element) return false;
  if (element instanceof HTMLTextAreaElement) return !element.readOnly;
  if (element instanceof HTMLInputElement) return !element.readOnly && TEXT_INPUT_TYPES.has(element.type);
  return element instanceof HTMLElement && element.isContentEditable;
}

/**
 * True while the on-screen keyboard is probably open: a text field has focus on
 * a touch device, or the visual viewport has shrunk well below the layout
 * viewport (iOS Safari and Android Chrome both report this).
 */
export function useVirtualKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const viewport = window.visualViewport;

    function update() {
      const focused = isTextEntry(document.activeElement);
      const shrunk = viewport ? window.innerHeight - viewport.height > 150 : false;
      setOpen(focused && (coarse.matches || shrunk));
    }

    // focusout fires before the next element is focused, so wait a tick.
    const deferred = () => window.setTimeout(update, 0);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", deferred);
    viewport?.addEventListener("resize", update);
    update();
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", deferred);
      viewport?.removeEventListener("resize", update);
    };
  }, []);

  return open;
}
