"use client";

import { Trash2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { type FieldPath } from "react-hook-form";
import { ResumeFormInput } from "@/schemas/resume";
import { useBuilder } from "@/components/builder/builder-context";
import { OptionalBadge, OptionalNote, educationPresets } from "@/components/builder/builder-shared";
import { FieldError } from "@/components/builder/fields";

export function EducationSection() {
  const { educationFields, form, getFieldMessage, invalidFieldClass, t, uid } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">{t("builder.education")} <OptionalBadge /></span>
          <Button
            type="button"
            variant="outline"
            size="sm" className="max-md:h-11 max-md:shrink-0 max-md:whitespace-nowrap"
            onClick={() =>
              educationFields.append({
                id: uid("edu"),
                school: "",
                degree: ""
              })
            }
          >
            <Plus className="h-4 w-4 md:hidden" aria-hidden="true" />
            {t("builder.add")}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {educationFields.fields.map((field, index) => (
          <div key={field.id} className="space-y-3 rounded-md border p-3">
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" className="max-md:text-red-600 max-md:hover:bg-red-50 max-md:hover:text-red-700 max-md:dark:text-red-400 max-md:dark:hover:bg-red-950/40 max-md:h-11" onClick={() => educationFields.remove(index)}>
                <Trash2 className="h-4 w-4 md:hidden" aria-hidden="true" />
                {t("builder.remove")}
              </Button>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="field-education-level">Education Level</Label>
              <select id="field-education-level"
                className="h-11 w-full rounded-md border bg-background px-3 text-sm"
                value={educationPresets.includes(form.watch(`data.education.${index}.degree`)) ? form.watch(`data.education.${index}.degree`) : "Custom"}
                onChange={(event) => {
                  if (event.target.value !== "Custom") {
                    form.setValue(`data.education.${index}.degree`, event.target.value, { shouldDirty: true, shouldValidate: true });
                  }
                }}
              >
                {educationPresets.map((preset) => (
                  <option key={preset} value={preset}>{preset}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`field-data-education-${index}-degree`}>Degree / Exam Name</Label>
              <Input id={`field-data-education-${index}-degree`}
                placeholder="e.g. SSC, HSC, Honours in English"
                aria-invalid={Boolean(getFieldMessage(`data.education.${index}.degree` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.education.${index}.degree` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.education.${index}.degree`)}
              />
              <FieldError path={`data.education.${index}.degree` as FieldPath<ResumeFormInput>} />
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="University of Colorado"
                aria-invalid={Boolean(getFieldMessage(`data.education.${index}.school` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.education.${index}.school` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.education.${index}.school`)}
              />
              <FieldError path={`data.education.${index}.school` as FieldPath<ResumeFormInput>} />
            </div>
            <Input placeholder="Denver, CO" {...form.register(`data.education.${index}.location`)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input placeholder="2015" {...form.register(`data.education.${index}.startDate`)} />
              <Input placeholder="2019" {...form.register(`data.education.${index}.endDate`)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`field-data-education-${index}-result`}>Result Point / Mark <OptionalBadge /></Label>
              <div className="flex items-center gap-2">
                <Input id={`field-data-education-${index}-result`} inputMode="decimal" placeholder="e.g. 4.50" {...form.register(`data.education.${index}.result`)} />
                <span className="shrink-0 text-sm text-muted-foreground">out of</span>
                <Input inputMode="decimal" placeholder="5.00" {...form.register(`data.education.${index}.resultTotal`)} />
              </div>
              <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md border bg-background px-3 text-sm font-medium">
                Show result point on CV
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-primary"
                  checked={Boolean(form.watch(`data.education.${index}.showResult`))}
                  onChange={(event) => form.setValue(`data.education.${index}.showResult`, event.target.checked, { shouldDirty: true })}
                />
              </label>
              <OptionalNote />
            </div>
          </div>
        ))}
        {!educationFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noEducation")}</p> : null}
      </CardContent>
    </Card>
  );
}

export function CertificationsSection() {
  const { certificationFields, form, getFieldMessage, invalidFieldClass, t, uid } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">{t("builder.certifications")} <OptionalBadge /></span>
          <Button
            type="button"
            variant="outline"
            size="sm" className="max-md:h-11 max-md:shrink-0 max-md:whitespace-nowrap"
            onClick={() => certificationFields.append({ id: uid("cert"), name: "", issuer: "", issuedAt: "" })}
          >
            <Plus className="h-4 w-4 md:hidden" aria-hidden="true" />
            {t("builder.add")}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {certificationFields.fields.map((field, index) => (
          <div key={field.id} className="space-y-3 rounded-md border p-3">
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" className="max-md:text-red-600 max-md:hover:bg-red-50 max-md:hover:text-red-700 max-md:dark:text-red-400 max-md:dark:hover:bg-red-950/40 max-md:h-11" onClick={() => certificationFields.remove(index)}>
                <Trash2 className="h-4 w-4 md:hidden" aria-hidden="true" />
                {t("builder.remove")}
              </Button>
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="Certified Scrum Product Owner"
                aria-invalid={Boolean(getFieldMessage(`data.certifications.${index}.name` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.certifications.${index}.name` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.certifications.${index}.name`)}
              />
              <FieldError path={`data.certifications.${index}.name` as FieldPath<ResumeFormInput>} />
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="Scrum Alliance"
                aria-invalid={Boolean(getFieldMessage(`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.certifications.${index}.issuer`)}
              />
              <FieldError path={`data.certifications.${index}.issuer` as FieldPath<ResumeFormInput>} />
            </div>
            <Input placeholder="2023" {...form.register(`data.certifications.${index}.issuedAt`)} />
          </div>
        ))}
        {!certificationFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noCertifications")}</p> : null}
      </CardContent>
    </Card>
  );
}
