"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileSignature, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { type TranslationKey } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { useBuilder } from "@/components/builder/builder-context";
import { FieldHelp, OptionalBadge, SectionIcon, signatureFontOptions, signatureSizeOptions } from "@/components/builder/builder-shared";

export function SignatureStep() {
  const { form, signatureFont, signatureImage, signatureSize, t, uploadSignature } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SectionIcon icon={FileSignature} />
          {t("builder.signature")} <OptionalBadge />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="field-data-customization-signatureText">{t("builder.signature")}</Label>
            <OptionalBadge />
            <FieldHelp text={t("builder.signatureHelp")} />
          </div>
          <p className="text-xs text-muted-foreground">{t("builder.signatureNote")}</p>
          <Input id="field-data-customization-signatureText" placeholder={t("builder.typedSignaturePh")} {...form.register("data.customization.signatureText")} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="signature-font">{t("builder.signatureFont")}</Label>
              <select
                id="signature-font"
                className="h-10 w-full rounded-md border bg-background px-3 text-sm max-md:h-11"
                value={signatureFont ?? "script"}
                onChange={(event) =>
                  form.setValue(
                    "data.customization.signatureFont",
                    event.target.value as "script" | "handwriting" | "classic" | "clean",
                    { shouldDirty: true, shouldValidate: true }
                  )
                }
              >
                {signatureFontOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {t(`builder.signatureFont.${option.id}` as TranslationKey)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label id="group-signature-size">{t("builder.signatureSize")}</Label>
              <div role="group" aria-labelledby="group-signature-size" className="grid grid-cols-3 gap-2">
                {signatureSizeOptions.map((option) => (
                  <Button
                    key={option.id}
                    type="button"
                    variant={signatureSize === option.id ? "secondary" : "outline"}
                    size="sm" className="max-md:h-11"
                    aria-pressed={signatureSize === option.id}
                    onClick={() =>
                      form.setValue("data.customization.signatureSize", option.id, {
                        shouldDirty: true,
                        shouldValidate: true
                      })
                    }
                  >
                    {t(`builder.signatureSize.${option.id}` as TranslationKey)}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          {form.watch("data.customization.signatureText") ? (
            <div className="rounded-md border bg-secondary/30 p-3">
              <p
                className="leading-none"
                style={{
                  fontFamily: signatureFontOptions.find((option) => option.id === (signatureFont ?? "script"))?.fontFamily,
                  fontSize: signatureSize === "large" ? "28px" : signatureSize === "medium" ? "23px" : "19px",
                  fontStyle: signatureFont === "clean" ? "italic" : undefined
                }}
              >
                {form.watch("data.customization.signatureText")}
              </p>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild type="button" variant="outline">
              <label>
                <FileSignature className="h-4 w-4" />
                {t("builder.uploadSignature")}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(event) => uploadSignature(event.target.files?.[0])}
                />
              </label>
            </Button>
            {signatureImage ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => form.setValue("data.customization.signatureImage", "", { shouldDirty: true })}
              >
                <X className="h-4 w-4" />
                {t("builder.remove")}
              </Button>
            ) : null}
          </div>
          {signatureImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={signatureImage} alt={t("builder.signaturePreviewAlt")} className="h-14 max-w-[220px] rounded-md border object-contain p-2" />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
