"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type FieldPath } from "react-hook-form";
import { ResumeFormInput } from "@/schemas/resume";
import { ListPlus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useBuilder } from "@/components/builder/builder-context";
import { OptionalBadge } from "@/components/builder/builder-shared";
import { AiSuggestButton, FieldError } from "@/components/builder/fields";

export function ReferencesSection() {
  const { form, getFieldMessage, invalidFieldClass, referenceFields, t, uid } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">{t("builder.references")} <OptionalBadge /></span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => referenceFields.append({ id: uid("ref"), name: "", relation: "", contact: "" })}
          >
            {t("builder.add")}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {referenceFields.fields.map((field, index) => (
          <div key={field.id} className="space-y-3 rounded-md border p-3">
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" onClick={() => referenceFields.remove(index)}>
                {t("builder.remove")}
              </Button>
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="Jane Smith"
                aria-invalid={Boolean(getFieldMessage(`data.references.${index}.name` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.references.${index}.name` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.references.${index}.name`)}
              />
              <FieldError path={`data.references.${index}.name` as FieldPath<ResumeFormInput>} />
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="Manager, Northstar Labs"
                aria-invalid={Boolean(getFieldMessage(`data.references.${index}.relation` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.references.${index}.relation` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.references.${index}.relation`)}
              />
              <FieldError path={`data.references.${index}.relation` as FieldPath<ResumeFormInput>} />
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="jane.smith@example.com"
                aria-invalid={Boolean(getFieldMessage(`data.references.${index}.contact` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.references.${index}.contact` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.references.${index}.contact`)}
              />
              <FieldError path={`data.references.${index}.contact` as FieldPath<ResumeFormInput>} />
            </div>
          </div>
        ))}
        {!referenceFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noReferences")}</p> : null}
      </CardContent>
    </Card>
  );
}

export function CustomSectionsSection() {
  const { addCustomField, customSectionFields, customSections, form, getFieldMessage, invalidFieldClass, removeCustomField, t, uid } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <ListPlus className="h-5 w-5" />
            {t("builder.extras")}
            <OptionalBadge />
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              customSectionFields.append({
                id: uid("section"),
                title: "",
                fields: [{ id: uid("field"), label: "", value: "" }]
              })
            }
          >
            {t("builder.addSection")}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {customSectionFields.fields.map((section, sectionIndex) => {
          const sectionFields = customSections[sectionIndex]?.fields ?? [];

          return (
            <div key={section.id} className="space-y-3 rounded-md border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-[220px] flex-1 grid gap-2">
                  <Input
                    placeholder={t("builder.sectionTitlePh")}
                    aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>))}
                    className={invalidFieldClass(`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>)}
                    {...form.register(`data.customSections.${sectionIndex}.title`)}
                  />
                  <FieldError path={`data.customSections.${sectionIndex}.title` as FieldPath<ResumeFormInput>} />
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => customSectionFields.remove(sectionIndex)}>
                  {t("builder.removeSection")}
                </Button>
              </div>

              <div className="space-y-3">
                {sectionFields.map((field, fieldIndex) => (
                  <div key={field.id} className="grid gap-3 rounded-md bg-secondary/40 p-3 sm:grid-cols-[0.8fr_1.2fr_auto]">
                    <div className="grid gap-2">
                      <Input
                        placeholder={t("builder.fieldLabelPh")}
                        aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>))}
                        className={invalidFieldClass(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>)}
                        {...form.register(`data.customSections.${sectionIndex}.fields.${fieldIndex}.label`)}
                      />
                      <FieldError path={`data.customSections.${sectionIndex}.fields.${fieldIndex}.label` as FieldPath<ResumeFormInput>} />
                    </div>
                    <div className="grid gap-2">
                      <div className="flex gap-2">
                        <Textarea
                          placeholder={t("builder.fieldValuePh")}
                          aria-invalid={Boolean(getFieldMessage(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>))}
                          className={invalidFieldClass(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>)}
                          {...form.register(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`)}
                        />
                        <AiSuggestButton id={`custom-${sectionIndex}-${fieldIndex}-value`} label="Custom field value" value={form.watch(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`)} section="other" onApply={(text) => form.setValue(`data.customSections.${sectionIndex}.fields.${fieldIndex}.value`, text, { shouldDirty: true, shouldValidate: true })} />
                      </div>
                      <FieldError path={`data.customSections.${sectionIndex}.fields.${fieldIndex}.value` as FieldPath<ResumeFormInput>} />
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeCustomField(sectionIndex, fieldIndex)}>
                      {t("builder.remove")}
                    </Button>
                  </div>
                ))}
              </div>

              <Button type="button" variant="outline" size="sm" onClick={() => addCustomField(sectionIndex)}>
                {t("builder.addField")}
              </Button>
            </div>
          );
        })}
        {!customSectionFields.fields.length ? (
          <p className="text-sm text-muted-foreground">
            Add custom sections for awards, publications, volunteer work, availability, or any other CV details.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
