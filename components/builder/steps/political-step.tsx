"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { politicalPositions, translatePoliticalPosition } from "@/lib/political-positions";
import { type FieldPath } from "react-hook-form";
import { ResumeFormInput } from "@/schemas/resume";
import { Award, Building2, CalendarDays, Flag, House, Landmark, Mailbox, MapPin, UserRound, X } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useBuilder } from "@/components/builder/builder-context";
import { AddItemButton, OptionalBadge, OptionalNote, SectionIcon } from "@/components/builder/builder-shared";
import { FieldError } from "@/components/builder/fields";

export function PoliticalStep() {
  const { form, getFieldMessage, invalidFieldClass, politicalActivityFields, t, uid } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <SectionIcon icon={Landmark} />{t("builder.political")} <OptionalBadge />
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm text-muted-foreground">{t("builder.politicalDesc")}</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-fathersName">{t("builder.fathersName")}</Label>
            <Input icon={UserRound} id="field-data-politicalProfile-fathersName" placeholder={t("builder.fathersNamePh")} {...form.register("data.politicalProfile.fathersName")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-mothersName">{t("builder.mothersName")}</Label>
            <Input icon={UserRound} id="field-data-politicalProfile-mothersName" placeholder={t("builder.mothersNamePh")} {...form.register("data.politicalProfile.mothersName")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-district">{t("builder.district")}</Label>
            <Input icon={MapPin} id="field-data-politicalProfile-district" placeholder={t("builder.district")} {...form.register("data.politicalProfile.district")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-upazila">{t("builder.upazila")}</Label>
            <Input icon={MapPin} id="field-data-politicalProfile-upazila" placeholder={t("builder.upazila")} {...form.register("data.politicalProfile.upazila")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-union">{t("builder.union")}</Label>
            <Input icon={MapPin} id="field-data-politicalProfile-union" placeholder={t("builder.union")} {...form.register("data.politicalProfile.union")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-postOffice">{t("builder.postOffice")}</Label>
            <Input icon={Mailbox} id="field-data-politicalProfile-postOffice" placeholder={t("builder.postOfficePh")} {...form.register("data.politicalProfile.postOffice")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-village">{t("builder.village")}</Label>
            <Input icon={MapPin} id="field-data-politicalProfile-village" placeholder={t("builder.village")} {...form.register("data.politicalProfile.village")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-presentAddress">{t("builder.presentAddress")}</Label>
            <Input icon={House} id="field-data-politicalProfile-presentAddress" placeholder={t("builder.presentAddressPh")} {...form.register("data.politicalProfile.presentAddress")} />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="field-applyPosition">Apply for Position (আবেদনকৃত পদ) <OptionalBadge /></Label>
            <select id="field-applyPosition"
              className="h-11 w-full rounded-md border bg-background px-3 text-sm"
              value={politicalPositions.some((position) => position.en === translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition"))) ? translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition")) : ""}
              onChange={(event) => form.setValue("data.politicalProfile.applyingPosition", event.target.value, { shouldDirty: true })}
            >
              <option value="">Select position (optional)</option>
              {politicalPositions.map((position, index) => (
                <option key={position.en} value={position.en}>{index + 1}. {position.en} ({position.bn})</option>
              ))}
            </select>
            {translatePoliticalPosition(form.watch("data.politicalProfile.applyingPosition")) === "Member & Other" ? (
              <Input icon={Award}
                placeholder={t("builder.customPositionPh")}
                {...form.register("data.politicalProfile.applyingPositionCustom")}
              />
            ) : null}
            <OptionalNote />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-partyOrOrganisation">{t("builder.partyOrganisation")}</Label>
            <Input icon={Flag} id="field-data-politicalProfile-partyOrOrganisation" placeholder={t("builder.partyOrganisationPh")} {...form.register("data.politicalProfile.partyOrOrganisation")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="field-data-politicalProfile-constituency">{t("builder.constituency")}</Label>
            <Input icon={Landmark} id="field-data-politicalProfile-constituency" placeholder={t("builder.constituencyPh")} {...form.register("data.politicalProfile.constituency")} />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="field-data-politicalProfile-currentPosition">{t("builder.currentPosition")}</Label>
            <Input icon={Award} id="field-data-politicalProfile-currentPosition" placeholder="e.g. Founding Member, Media & IT Lead, Community Leader" {...form.register("data.politicalProfile.currentPosition")} />
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-semibold">Political &amp; Social Activities</h3>
            <p className="text-sm text-muted-foreground">
              Add party roles, movement support, expatriate welfare, social work, scouting, or community leadership.
            </p>
          </div>
          {politicalActivityFields.fields.map((field, index) => (
            <div key={field.id} className="space-y-3 rounded-md border p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input icon={Flag}
                  placeholder={t("builder.activityTitlePh")}
                  aria-invalid={Boolean(getFieldMessage(`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>))}
                  className={invalidFieldClass(`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>)}
                  {...form.register(`data.politicalProfile.activities.${index}.title`)}
                />
                <Input icon={Building2} placeholder={t("builder.organisationPh")} {...form.register(`data.politicalProfile.activities.${index}.organisation`)} />
                <Input icon={CalendarDays} placeholder={t("builder.periodPh")} {...form.register(`data.politicalProfile.activities.${index}.period`)} />
                <Button type="button" variant="ghost" size="sm" className="justify-self-start max-md:text-red-600 max-md:hover:bg-red-50 max-md:hover:text-red-700 max-md:dark:text-red-400 max-md:dark:hover:bg-red-950/40 max-md:h-11" onClick={() => politicalActivityFields.remove(index)}>
                  <X className="h-4 w-4" />
                  {t("builder.removeActivity")}
                </Button>
              </div>
              <FieldError path={`data.politicalProfile.activities.${index}.title` as FieldPath<ResumeFormInput>} />
              <Textarea
                placeholder={t("builder.activityDescPh")}
                {...form.register(`data.politicalProfile.activities.${index}.description`)}
              />
            </div>
          ))}
          {!politicalActivityFields.fields.length ? (
            <p className="text-sm text-muted-foreground">{t("builder.noActivities")}</p>
          ) : null}
          <AddItemButton
            onClick={() =>
              politicalActivityFields.append({
                id: uid("political-activity"),
                title: "",
                organisation: "",
                period: "",
                description: ""
              })
            }
          >
            {t("builder.addActivity")}
          </AddItemButton>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="field-data-politicalProfile-personalStatement">{t("builder.personalStatement")}</Label>
          <Textarea id="field-data-politicalProfile-personalStatement"
            placeholder="As a socially conscious expatriate and political activist, I have devoted my career to advocating for justice, expatriate welfare, and democratic reform..."
            {...form.register("data.politicalProfile.personalStatement")}
          />
        </div>
      </CardContent>
    </Card>
  );
}
