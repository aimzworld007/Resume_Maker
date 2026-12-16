"use client";

import { Trash2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type FieldPath } from "react-hook-form";
import { ResumeFormInput } from "@/schemas/resume";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useBuilder } from "@/components/builder/builder-context";
import { FieldHelp, OptionalBadge } from "@/components/builder/builder-shared";
import { AiSuggestButton, FieldError } from "@/components/builder/fields";

export function ExperienceStep() {
  const { experienceFields, form, getFieldMessage, invalidFieldClass, splitListText, t, uid } = useBuilder();

  return (
      <>
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            {t("builder.experience")}
            <OptionalBadge />
            <FieldHelp text={t("builder.experienceHelp")} />
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm" className="max-md:h-11 max-md:shrink-0 max-md:whitespace-nowrap"
            onClick={() =>
              experienceFields.append({
                id: uid("exp"),
                company: "",
                role: "",
                startDate: "",
                endDate: "",
                current: false,
                bullets: [""]
              })
            }
          >
            <Plus className="h-4 w-4 md:hidden" aria-hidden="true" />
            {t("builder.add")}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {experienceFields.fields.map((field, index) => (
          <div key={field.id} className="space-y-3 rounded-md border p-3">
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" className="max-md:text-red-600 max-md:hover:bg-red-50 max-md:hover:text-red-700 max-md:dark:text-red-400 max-md:dark:hover:bg-red-950/40 max-md:h-11" onClick={() => experienceFields.remove(index)}>
                <Trash2 className="h-4 w-4 md:hidden" aria-hidden="true" />
                {t("builder.remove")}
              </Button>
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="Senior Product Operations Manager"
                aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.role` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.experience.${index}.role` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.experience.${index}.role`)}
              />
              <FieldError path={`data.experience.${index}.role` as FieldPath<ResumeFormInput>} />
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="Northstar Labs"
                aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.company` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.experience.${index}.company` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.experience.${index}.company`)}
              />
              <FieldError path={`data.experience.${index}.company` as FieldPath<ResumeFormInput>} />
            </div>
            <Input placeholder="Austin, TX" {...form.register(`data.experience.${index}.location`)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Input
                  placeholder="Mar 2022"
                  aria-invalid={Boolean(getFieldMessage(`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>))}
                  className={invalidFieldClass(`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>)}
                  {...form.register(`data.experience.${index}.startDate`)}
                />
                <FieldError path={`data.experience.${index}.startDate` as FieldPath<ResumeFormInput>} />
              </div>
              <Input placeholder="Present" {...form.register(`data.experience.${index}.endDate`)} />
            </div>
            <div className="grid gap-2">
              <div className="flex gap-2">
                <Textarea
                  placeholder={"Led launch operations for three product lines.\nReduced support response time by 35%."}
                  aria-invalid={Boolean(
                    getFieldMessage(`data.experience.${index}.bullets` as FieldPath<ResumeFormInput>) ||
                      getFieldMessage(`data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>)
                  )}
                  className={cn(
                    invalidFieldClass(`data.experience.${index}.bullets` as FieldPath<ResumeFormInput>),
                    invalidFieldClass(`data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>)
                  )}
                  value={form.watch(`data.experience.${index}.bullets`).join("\n")}
                  onChange={(event) =>
                    form.setValue(
                      `data.experience.${index}.bullets`,
                      event.target.value.split("\n").map((bullet) => bullet.trim()).filter(Boolean),
                      { shouldDirty: true, shouldValidate: true }
                    )
                  }
                />
                <AiSuggestButton id={`experience-${index}-bullets`} label="Experience bullets" value={form.watch(`data.experience.${index}.bullets`).join("\n")} section="experience" onApply={(text) => form.setValue(`data.experience.${index}.bullets`, splitListText(text), { shouldDirty: true, shouldValidate: true })} />
              </div>
              <FieldError path={`data.experience.${index}.bullets` as FieldPath<ResumeFormInput>} />
              <FieldError path={`data.experience.${index}.bullets.0` as FieldPath<ResumeFormInput>} />
            </div>
          </div>
        ))}
        {!experienceFields.fields.length ? (
          <p className="text-sm text-muted-foreground">{t("builder.noExperience")}</p>
        ) : null}
      </CardContent>
    </Card>
      </>
  );
}
