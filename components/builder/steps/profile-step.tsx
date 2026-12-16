"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Check, Globe, ImagePlus, Lightbulb, Link2, ListPlus, Mail, MapPin, Phone, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FieldIcon, Input } from "@/components/ui/input";
import { useBuilder } from "@/components/builder/builder-context";
import { countryOptions, RequiredStar, socialLinkTypes } from "@/components/builder/builder-shared";
import { AiSuggestButton, FieldError } from "@/components/builder/fields";

export function ProfileStep() {
  const { autosaveStatus, form, getFieldMessage, invalidFieldClass, photo, removePhoto, setIsPhotoCropOpen, setPhotoCropSource, socialLinkFields, t, uid, uploadPhoto } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <CardTitle>{t("builder.personalInfo")}</CardTitle>
              <p className="text-xs text-muted-foreground">{t("builder.basicEssentials")} · <span className="font-bold text-red-600">*</span> {t("builder.requiredBasic")}</p>
            </div>
          </div>
          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary sm:flex">
            <Check className="h-3.5 w-3.5" />
            {autosaveStatus === "saving" ? t("builder.autosave.saving") : autosaveStatus === "error" ? t("builder.autosave.error") : t("builder.autoSaved")}
          </span>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-2xl bg-secondary/50 p-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-secondary">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={t("builder.cvProfileAlt")} className="h-full w-full object-cover object-center" />
            ) : (
              <ImagePlus className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild type="button" variant="outline">
              <label>
                <ImagePlus className="h-4 w-4" />
                {t("builder.uploadPhoto")}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    uploadPhoto(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            </Button>
            {photo ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setPhotoCropSource(photo);
                  setIsPhotoCropOpen(true);
                }}
              >
                {t("builder.cropPhoto")}
              </Button>
            ) : null}
            {photo ? (
              <Button
                type="button"
                variant="ghost"
                onClick={removePhoto}
              >
                <X className="h-4 w-4" />
                {t("builder.remove")}
              </Button>
            ) : null}
          </div>
        </div>
        <div className="flex gap-3 rounded-2xl bg-primary/5 p-4">
          <Lightbulb className="h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold">{t("builder.proTip")}</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("builder.proTipPhoto")}</p>
          </div>
        </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="field-data-personalInfo-fullName">{t("builder.fullName").replace(" *", "")}<RequiredStar /></Label>
            <Input icon={UserRound} id="field-data-personalInfo-fullName"
              placeholder="Your full name"
              aria-invalid={Boolean(getFieldMessage("data.personalInfo.fullName"))}
              className={invalidFieldClass("data.personalInfo.fullName")}
              {...form.register("data.personalInfo.fullName")}
            />
            <FieldError path="data.personalInfo.fullName" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-personalInfo-headline">{t("builder.jobTitle")}</Label>
            <div className="flex gap-2">
            <Input icon={Briefcase} id="field-data-personalInfo-headline" placeholder="e.g. Sales Executive" {...form.register("data.personalInfo.headline")} />
            <AiSuggestButton
              id="personal-headline"
              label="Headline"
              value={form.watch("data.personalInfo.headline")}
              section="summary"
              onApply={(text) => form.setValue("data.personalInfo.headline", text, { shouldDirty: true, shouldValidate: true })}
            />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-personalInfo-email">{t("builder.email").replace(" *", "")}<RequiredStar /></Label>
            <Input icon={Mail} id="field-data-personalInfo-email"
              type="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(getFieldMessage("data.personalInfo.email"))}
              className={invalidFieldClass("data.personalInfo.email")}
              {...form.register("data.personalInfo.email")}
            />
            <FieldError path="data.personalInfo.email" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-personalInfo-phone">{t("builder.mobileWhatsapp")}</Label>
            <Input icon={Phone} id="field-data-personalInfo-phone" type="tel" placeholder="+971 5X XXX XXXX" {...form.register("data.personalInfo.phone")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-personalInfo-location">{t("builder.currentCity")}</Label>
            <Input icon={MapPin} id="field-data-personalInfo-location" placeholder="e.g. Dubai" {...form.register("data.personalInfo.location")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-personalInfo-country">{t("builder.country")}</Label>
            <FieldIcon icon={Globe}>
              <select id="field-data-personalInfo-country" className="h-11 w-full rounded-md border bg-background px-3 pl-10 text-sm" {...form.register("data.personalInfo.country")}>
                <option value="">{t("builder.selectCountry")}</option>
                {countryOptions.map((country) => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </FieldIcon>
          </div>
        </div>
        <div className="space-y-3 rounded-lg border bg-secondary/30 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold">{t("builder.socialLinks")}</p>
              <p className="text-xs text-muted-foreground">{t("builder.socialLinksDesc")}</p>
            </div>
            <Button type="button" variant="outline" size="sm" className="max-md:h-11" onClick={() => socialLinkFields.append({ id: uid("social"), type: "LinkedIn", url: "" })}>
              <ListPlus className="h-4 w-4" /> {t("builder.addLink")}
            </Button>
          </div>
          {socialLinkFields.fields.map((field, index) => (
            <div key={field.id} className="grid gap-2 sm:grid-cols-[160px_1fr_auto]">
              <select aria-label={t("builder.linkType")} className="h-11 rounded-md border bg-background px-3 text-sm" {...form.register(`data.personalInfo.socialLinks.${index}.type`)}>
                {socialLinkTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              <Input icon={Link2} placeholder="Paste your link" {...form.register(`data.personalInfo.socialLinks.${index}.url`)} />
              <Button type="button" variant="ghost" size="sm" className="max-md:text-red-600 max-md:hover:bg-red-50 max-md:hover:text-red-700 max-md:dark:text-red-400 max-md:dark:hover:bg-red-950/40 max-md:h-11" onClick={() => socialLinkFields.remove(index)}>
                <X className="h-4 w-4" /> Remove
              </Button>
            </div>
          ))}
          {!socialLinkFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noLinks")}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}
