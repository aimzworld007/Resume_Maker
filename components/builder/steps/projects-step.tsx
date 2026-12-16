"use client";

import { Trash2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type FieldPath } from "react-hook-form";
import { ResumeFormInput } from "@/schemas/resume";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useBuilder } from "@/components/builder/builder-context";
import { FieldHelp, OptionalBadge, languageOptions, languageProficiencyOptions, quickSelectClass } from "@/components/builder/builder-shared";
import { AiSuggestButton, FieldError } from "@/components/builder/fields";

export function ProjectsSection() {
  const { form, getFieldMessage, invalidFieldClass, projectFields, splitListText, t, uid } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">{t("builder.projects")} <OptionalBadge /></span>
          <Button
            type="button"
            variant="outline"
            size="sm" className="max-md:h-11 max-md:shrink-0 max-md:whitespace-nowrap"
            onClick={() => projectFields.append({ id: uid("project"), name: "", description: "", highlights: [] })}
          >
            <Plus className="h-4 w-4 md:hidden" aria-hidden="true" />
            {t("builder.add")}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {projectFields.fields.map((field, index) => (
          <div key={field.id} className="space-y-3 rounded-md border p-3">
            <div className="flex justify-end">
              <Button type="button" variant="ghost" size="sm" className="max-md:text-red-600 max-md:hover:bg-red-50 max-md:hover:text-red-700 max-md:dark:text-red-400 max-md:dark:hover:bg-red-950/40 max-md:h-11" onClick={() => projectFields.remove(index)}>
                <Trash2 className="h-4 w-4 md:hidden" aria-hidden="true" />
                {t("builder.remove")}
              </Button>
            </div>
            <div className="grid gap-2">
              <Input
                placeholder="Customer Onboarding Redesign"
                aria-invalid={Boolean(getFieldMessage(`data.projects.${index}.name` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.projects.${index}.name` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.projects.${index}.name`)}
              />
              <FieldError path={`data.projects.${index}.name` as FieldPath<ResumeFormInput>} />
            </div>
            <Input placeholder="https://johndoe.example.com/project" {...form.register(`data.projects.${index}.url`)} />
            <div className="grid gap-2">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Redesigned the onboarding workflow and success metrics for a self-service product."
                  aria-invalid={Boolean(getFieldMessage(`data.projects.${index}.description` as FieldPath<ResumeFormInput>))}
                  className={invalidFieldClass(`data.projects.${index}.description` as FieldPath<ResumeFormInput>)}
                  {...form.register(`data.projects.${index}.description`)}
                />
                <AiSuggestButton id={`project-${index}-description`} label="Project description" value={form.watch(`data.projects.${index}.description`)} section="projects" onApply={(text) => form.setValue(`data.projects.${index}.description`, text, { shouldDirty: true, shouldValidate: true })} />
              </div>
              <FieldError path={`data.projects.${index}.description` as FieldPath<ResumeFormInput>} />
            </div>
            <div className="flex gap-2">
              <Textarea
                placeholder="Improved activation by 18%"
                value={form.watch(`data.projects.${index}.highlights`).join("\n")}
                onChange={(event) =>
                  form.setValue(
                    `data.projects.${index}.highlights`,
                    event.target.value.split("\n").map((item) => item.trim()).filter(Boolean)
                  )
                }
              />
              <AiSuggestButton id={`project-${index}-highlights`} label="Project highlights" value={form.watch(`data.projects.${index}.highlights`).join("\n")} section="projects" onApply={(text) => form.setValue(`data.projects.${index}.highlights`, splitListText(text), { shouldDirty: true, shouldValidate: true })} />
            </div>
          </div>
        ))}
        {!projectFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noProjects")}</p> : null}
      </CardContent>
    </Card>
  );
}

export function LanguagesSection() {
  const { form, getFieldMessage, invalidFieldClass, languageFields, t, uid } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">{t("builder.languages")} <OptionalBadge /></span>
          <span className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm" className="max-md:h-11"
              disabled={!languageFields.fields.length}
              onClick={() => form.setValue("data.languages", [], { shouldDirty: true, shouldValidate: true })}
            >
              {t("builder.skipLanguages")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm" className="max-md:h-11"
              onClick={() => languageFields.append({ id: uid("lang"), name: "", proficiency: "" })}
            >
              {t("builder.addManually")}
            </Button>
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="quick-language">{t("builder.quickAddLanguage")}</Label>
            <FieldHelp text={t("builder.languageHelp")} />
          </div>
          <select
            id="quick-language"
            className={quickSelectClass}
            defaultValue=""
            onChange={(event) => {
              const language = event.target.value;
              const exists = form.getValues("data.languages").some((item) => item.name.toLowerCase() === language.toLowerCase());
              if (language && !exists) {
                languageFields.append({ id: uid("lang"), name: language, proficiency: language === "Bangla" ? "Native" : language === "English" ? "Working Proficiency" : "Conversational" });
              }
              event.currentTarget.value = "";
            }}
          >
            <option value="">{t("builder.chooseLanguageToAdd")}</option>
            {languageOptions.map((language) => (
              <option key={language} value={language}>{language}</option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">{t("builder.languagesNote")}</p>
        </div>
        {languageFields.fields.map((field, index) => (
          <div key={field.id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto]">
            <div className="grid gap-2">
              <select
                aria-label={t("builder.chooseLanguage")}
                className={quickSelectClass}
                value={languageOptions.includes(form.watch(`data.languages.${index}.name`)) ? form.watch(`data.languages.${index}.name`) : ""}
                onChange={(event) => form.setValue(`data.languages.${index}.name`, event.target.value, { shouldDirty: true, shouldValidate: true })}
              >
                <option value="">{t("builder.chooseLanguage")}</option>
                {languageOptions.map((language) => (
                  <option key={language} value={language}>{language}</option>
                ))}
              </select>
              <Input
                placeholder={t("builder.typeAnotherLanguage")}
                aria-invalid={Boolean(getFieldMessage(`data.languages.${index}.name` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.languages.${index}.name` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.languages.${index}.name`)}
              />
              <FieldError path={`data.languages.${index}.name` as FieldPath<ResumeFormInput>} />
            </div>
            <div className="grid gap-2">
              <select
                aria-label={t("builder.chooseProficiency")}
                className={quickSelectClass}
                value={languageProficiencyOptions.includes(form.watch(`data.languages.${index}.proficiency`)) ? form.watch(`data.languages.${index}.proficiency`) : ""}
                onChange={(event) => form.setValue(`data.languages.${index}.proficiency`, event.target.value, { shouldDirty: true, shouldValidate: true })}
              >
                <option value="">{t("builder.chooseProficiency")}</option>
                {languageProficiencyOptions.map((proficiency) => (
                  <option key={proficiency} value={proficiency}>{proficiency}</option>
                ))}
              </select>
              <Input
                placeholder={t("builder.typeAnotherProficiency")}
                aria-invalid={Boolean(getFieldMessage(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>))}
                className={invalidFieldClass(`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>)}
                {...form.register(`data.languages.${index}.proficiency`)}
              />
              <FieldError path={`data.languages.${index}.proficiency` as FieldPath<ResumeFormInput>} />
              <p className="text-xs text-muted-foreground">{t("builder.proficiencyNote")}</p>
            </div>
            <Button type="button" variant="ghost" size="sm" className="max-md:text-red-600 max-md:hover:bg-red-50 max-md:hover:text-red-700 max-md:dark:text-red-400 max-md:dark:hover:bg-red-950/40 max-md:h-11" onClick={() => languageFields.remove(index)}>
              <Trash2 className="h-4 w-4 md:hidden" aria-hidden="true" />
              {t("builder.remove")}
            </Button>
          </div>
        ))}
        {!languageFields.fields.length ? <p className="text-sm text-muted-foreground">{t("builder.noLanguages")}</p> : null}
      </CardContent>
    </Card>
  );
}
