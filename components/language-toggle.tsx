"use client";

import { ChevronDown } from "lucide-react";
import { useLanguage, type Language } from "@/lib/i18n";

const options: Array<{ value: Language; label: string; name: string }> = [
  { value: "en", label: "EN", name: "English" },
  { value: "bn", label: "বাংলা", name: "বাংলা" }
];

export function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <label className="relative flex h-10 items-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/15">
      <span className="sr-only">{t("nav.language")} / ভাষা</span>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value as Language)}
        className="h-10 cursor-pointer appearance-none rounded-full bg-transparent pl-3.5 pr-8 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} aria-label={option.name}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4" aria-hidden="true" />
    </label>
  );
}
