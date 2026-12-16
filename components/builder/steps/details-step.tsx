"use client";

import { BookOpen, CalendarDays, Flag, IdCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { FieldIcon, Input } from "@/components/ui/input";
import { useBuilder } from "@/components/builder/builder-context";
import { dobFromInputValue, dobToInputValue, nationalityOptions, OptionalBadge, OptionalNote, SectionIcon } from "@/components/builder/builder-shared";

export function DetailsStep() {
  const { form, setShowEmiratesId, setShowPassport, showEmiratesId, showPassport, t } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><SectionIcon icon={IdCard} />{t("builder.moreDetails")} <OptionalBadge /></CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="field-data-personalDetails-nationality">{t("builder.nationality")}</Label>
          <FieldIcon icon={Flag}>
            <select id="field-data-personalDetails-nationality" className="h-11 w-full rounded-md border bg-background px-3 pl-10 text-sm" {...form.register("data.personalDetails.nationality")}>
              <option value="">{t("builder.selectNationality")}</option>
              {nationalityOptions.map((nationality) => (
                <option key={nationality} value={nationality}>{nationality}</option>
              ))}
            </select>
          </FieldIcon>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="field-dateOfBirth">{t("builder.dateOfBirth")}</Label>
          <Input icon={CalendarDays} id="field-dateOfBirth"
            type="date"
            value={dobToInputValue(form.watch("data.personalDetails.dateOfBirth"))}
            onChange={(event) => form.setValue("data.personalDetails.dateOfBirth", dobFromInputValue(event.target.value), { shouldDirty: true })}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="field-data-personalDetails-visaStatus">{t("builder.visaStatus")} <OptionalBadge /></Label>
          <select id="field-data-personalDetails-visaStatus" className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalDetails.visaStatus")}>
            <option value="">{t("builder.selectVisaOptional")}</option>
            {["Employment Visa", "Residence Visa", "Visit Visa", "Tourist Visa", "Golden Visa", "Freelance Visa", "Student Visa", "Family Visa", "Own Visa", "No Visa"].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          <OptionalNote />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="field-data-personalDetails-drivingLicense">{t("builder.drivingLicense")} <OptionalBadge /></Label>
          <select id="field-data-personalDetails-drivingLicense" className="h-11 w-full rounded-md border bg-background px-3 text-sm" {...form.register("data.personalDetails.drivingLicense")}>
            <option value="">Don&apos;t show (optional)</option>
            {["UAE Driving License", "GCC Driving License", "Bangladesh Driving License", "International Driving License", "Valid Driving License"].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          <OptionalNote />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="field-passportNumber">{t("builder.passportNumber")} <OptionalBadge /></Label>
          <select id="field-passportNumber"
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            value={showPassport ? "yes" : "no"}
            onChange={(event) => {
              const show = event.target.value === "yes";
              setShowPassport(show);
              if (!show) form.setValue("data.personalDetails.passportNo", "", { shouldDirty: true });
            }}
          >
            <option value="no">{t("builder.dontShowOptional")}</option>
            <option value="yes">{t("builder.addPassport")}</option>
          </select>
          {showPassport ? <Input icon={BookOpen} placeholder={t("builder.passportNumberPh")} {...form.register("data.personalDetails.passportNo")} /> : null}
          <OptionalNote />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="field-emiratesId">{t("builder.emiratesId")} <OptionalBadge /></Label>
          <select id="field-emiratesId"
            className="h-11 w-full rounded-md border bg-background px-3 text-sm"
            value={showEmiratesId ? "yes" : "no"}
            onChange={(event) => {
              const show = event.target.value === "yes";
              setShowEmiratesId(show);
              if (!show) form.setValue("data.personalDetails.emiratesId", "", { shouldDirty: true });
            }}
          >
            <option value="no">{t("builder.dontShowOptional")}</option>
            <option value="yes">{t("builder.addEmiratesId")}</option>
          </select>
          {showEmiratesId ? <Input icon={IdCard} placeholder="784-XXXX-XXXXXXX-X" {...form.register("data.personalDetails.emiratesId")} /> : null}
          <OptionalNote />
        </div>
      </CardContent>
    </Card>
  );
}
