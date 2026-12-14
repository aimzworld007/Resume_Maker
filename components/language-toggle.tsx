"use client";

import { useLanguage, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const options: Array<{ value: Language; label: string }> = [
    { value: "en", label: "EN" },
    { value: "bn", label: "বাংলা" }
  ];

  return (
    <div className="flex rounded-full border bg-secondary/60 p-0.5" role="group" aria-label="Language / ভাষা">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setLanguage(option.value)}
          aria-pressed={language === option.value}
          className={cn(
            "min-h-9 rounded-full px-2.5 text-xs font-semibold transition-colors sm:px-3",
            language === option.value ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
