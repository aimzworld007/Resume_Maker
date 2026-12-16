"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Palette, Sparkles, Type } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { type TranslationKey } from "@/lib/i18n";
import { useBuilder } from "@/components/builder/builder-context";
import { colorOptions, fontOptions, fontWeightOptions, headingColorOptions, SectionIcon, textColorOptions } from "@/components/builder/builder-shared";

export function CustomizeChoice() {
  const { goToStep, setCustomizeChoice, t } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3"><SectionIcon icon={Sparkles} />{t("builder.customizeQuestion")}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setCustomizeChoice("yes")}
          className="flex min-h-[120px] flex-col items-start justify-between rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary"
        >
          <Palette className="h-6 w-6 text-primary" />
          <span>
            <span className="block text-base font-semibold">{t("builder.yesCustomize")}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{t("builder.yesCustomizeDesc")}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            setCustomizeChoice("no");
            goToStep("review");
          }}
          className="flex min-h-[120px] flex-col items-start justify-between rounded-lg border bg-background p-4 text-left transition-colors hover:border-primary"
        >
          <Download className="h-6 w-6 text-primary" />
          <span>
            <span className="block text-base font-semibold">{t("builder.noDownload")}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{t("builder.noDownloadDesc")}</span>
          </span>
        </button>
      </CardContent>
    </Card>
  );
}

export function CustomizeOptions() {
  const { accentColor, fontFamily, fontWeight, form, headingColor, t, textColor } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SectionIcon icon={Palette} />
          {t("builder.design")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3">
          <Label id="group-accent-color">{t("builder.accentColor")}</Label>
          <div role="group" aria-labelledby="group-accent-color" className="flex flex-wrap gap-2">
            {colorOptions.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={accentColor === color}
                onClick={() => form.setValue("data.customization.accentColor", color, { shouldDirty: true, shouldValidate: true })}
                className={cn(
                  "h-10 w-10 rounded-md border transition-transform max-md:h-11 max-md:w-11 hover:scale-105",
                  accentColor === color && "ring-2 ring-primary ring-offset-2"
                )}
                style={{ backgroundColor: color }}
                aria-label={`${t("builder.useColorPrefix")}${color}${t("builder.useColorSuffix")}`}
              />
            ))}
            <Input
              type="color"
              value={accentColor || "#0f766e"}
              onChange={(event) => form.setValue("data.customization.accentColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
              className="h-10 w-16 p-1 max-md:h-11"
              aria-label={t("builder.customAccentColor")}
            />
          </div>
        </div>

        <div className="grid gap-3">
          <Label id="group-font-color">{t("builder.fontColor")}</Label>
          <div role="group" aria-labelledby="group-font-color" className="flex flex-wrap gap-2">
            {textColorOptions.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={textColor === color}
                onClick={() => form.setValue("data.customization.textColor", color, { shouldDirty: true, shouldValidate: true })}
                className={cn(
                  "h-10 w-10 rounded-md border transition-transform max-md:h-11 max-md:w-11 hover:scale-105",
                  textColor === color && "ring-2 ring-primary ring-offset-2"
                )}
                style={{ backgroundColor: color }}
                aria-label={`${t("builder.useFontColorPrefix")}${color}${t("builder.useFontColorSuffix")}`}
              />
            ))}
            <Input
              type="color"
              value={textColor || "#111827"}
              onChange={(event) => form.setValue("data.customization.textColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
              className="h-10 w-16 p-1 max-md:h-11"
              aria-label={t("builder.customFontColor")}
            />
          </div>
        </div>

        <div className="grid gap-3">
          <Label id="group-heading-color">{t("builder.headingColor")}</Label>
          <div role="group" aria-labelledby="group-heading-color" className="flex flex-wrap gap-2">
            {headingColorOptions.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={headingColor === color}
                onClick={() => form.setValue("data.customization.headingColor", color, { shouldDirty: true, shouldValidate: true })}
                className={cn(
                  "h-10 w-10 rounded-md border transition-transform max-md:h-11 max-md:w-11 hover:scale-105",
                  headingColor === color && "ring-2 ring-primary ring-offset-2"
                )}
                style={{ backgroundColor: color }}
                aria-label={`${t("builder.useHeadingColorPrefix")}${color}${t("builder.useHeadingColorSuffix")}`}
              />
            ))}
            <Input
              type="color"
              value={headingColor || "#334155"}
              onChange={(event) => form.setValue("data.customization.headingColor", event.target.value, { shouldDirty: true, shouldValidate: true })}
              className="h-10 w-16 p-1 max-md:h-11"
              aria-label={t("builder.customHeadingColor")}
            />
          </div>
        </div>

        <div className="grid gap-3">
          <Label id="group-font-family">{t("builder.font")}</Label>
          <div role="group" aria-labelledby="group-font-family" className="grid gap-2 sm:grid-cols-2">
            {fontOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={fontFamily === option.id}
                onClick={() => form.setValue("data.customization.fontFamily", option.id, { shouldDirty: true, shouldValidate: true })}
                className={cn(
                  "rounded-md border bg-background p-3 text-left text-sm transition-colors hover:border-primary",
                  fontFamily === option.id && "border-primary bg-secondary"
                )}
              >
                <span className="flex items-center gap-2 font-medium">
                  <Type className="h-4 w-4" />
                  {option.title}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">{t(`builder.font.${option.id}.desc` as TranslationKey)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          <Label id="group-font-weight">{t("builder.fontBoldness")}</Label>
          <div role="group" aria-labelledby="group-font-weight" className="grid gap-2 sm:grid-cols-3">
            {fontWeightOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={fontWeight === option.id}
                onClick={() => form.setValue("data.customization.fontWeight", option.id, { shouldDirty: true, shouldValidate: true })}
                className={cn(
                  "rounded-md border bg-background p-3 text-left text-sm transition-colors hover:border-primary",
                  fontWeight === option.id && "border-primary bg-secondary"
                )}
              >
                <span className={cn("block", option.id === "medium" && "font-medium", option.id === "bold" && "font-bold")}>
                  {t(`builder.fontWeight.${option.id}` as TranslationKey)}
                </span>
              </button>
            ))}
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
