"use client";

import { FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type TranslationKey } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useBuilder } from "@/components/builder/builder-context";
import { FieldHelp, hobbyOptions, professionOptions, quickSelectClass, RequiredStar, SectionIcon, skillPresetGroups, softSkillOptions } from "@/components/builder/builder-shared";
import { AiSuggestButton, FieldError } from "@/components/builder/fields";

export function SummaryStep() {
  const { applyProfessionPreset, form, getFieldMessage, invalidFieldClass, mergeUniqueValues, selectedProfessionId, splitListText, t } = useBuilder();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SectionIcon icon={FileText} />{t("builder.summary")}<RequiredStar />
          <span className="text-xs font-normal text-primary">{t("builder.basicEssential")}</span>
          <FieldHelp text={t("builder.summaryHelp")} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 rounded-lg border bg-secondary/30 p-3">
          <div className="grid gap-2">
            <Label htmlFor="summary-profession">Your profession</Label>
            <select
              id="summary-profession"
              className="h-11 w-full rounded-md border bg-background px-3 text-sm"
              value={selectedProfessionId}
              onChange={(event) => applyProfessionPreset(event.target.value)}
            >
              <option value="">Custom profile (write myself)</option>
              {professionOptions.map((profession) => (
                <option key={profession.id} value={profession.id}>{profession.title}</option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">Choosing a profession fills your summary and skills. You can edit both below.</p>
          </div>
          {selectedProfessionId ? (
            <div className="flex flex-wrap gap-1.5">
              {(professionOptions.find((item) => item.id === selectedProfessionId)?.skills ?? []).map((skill) => {
                const active = form.watch("data.skills").includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      form.setValue(
                        "data.skills",
                        active ? form.getValues("data.skills").filter((item) => item !== skill) : [...form.getValues("data.skills"), skill],
                        { shouldDirty: true, shouldValidate: true }
                      )
                    }
                    className={active ? "min-h-9 max-md:min-h-11 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground" : "min-h-9 max-md:min-h-11 rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground"}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
        <div className="grid gap-2">
          <div className="flex gap-2">
            <Textarea
              placeholder="Product operations manager with 7 years of experience improving customer journeys, coordinating cross-functional launches, and building efficient processes."
              aria-invalid={Boolean(getFieldMessage("data.summary"))}
              className={invalidFieldClass("data.summary")}
              {...form.register("data.summary")}
            />
            <AiSuggestButton
              id="summary"
              label="Professional summary"
              value={form.watch("data.summary")}
              section="summary"
              onApply={(text) => form.setValue("data.summary", text, { shouldDirty: true, shouldValidate: true })}
            />
          </div>
          <FieldError path="data.summary" />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="skill-preset">{t("builder.quickAddSkills")}</Label>
            <FieldHelp text={t("builder.skillsHelp")} />
          </div>
          <select
            id="skill-preset"
            className={quickSelectClass}
            defaultValue=""
            onChange={(event) => {
              const preset = skillPresetGroups.find((item) => item.id === event.target.value);
              if (preset) {
                form.setValue("data.skills", mergeUniqueValues(form.getValues("data.skills"), preset.skills), {
                  shouldDirty: true,
                  shouldValidate: true
                });
              }
              event.currentTarget.value = "";
            }}
          >
            <option value="">{t("builder.chooseSkillPreset")}</option>
            {skillPresetGroups.map((preset) => (
              <option key={preset.id} value={preset.id}>{t(`builder.skillGroup.${preset.id}` as TranslationKey)}</option>
            ))}
          </select>
          <div className="grid gap-2">
            <Label id="group-soft-skills">Soft Skills (tap to add)</Label>
            <div role="group" aria-labelledby="group-soft-skills" className="flex flex-wrap gap-1.5">
              {softSkillOptions.map((skill) => {
                const active = form.watch("data.skills").includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      form.setValue(
                        "data.skills",
                        active ? form.getValues("data.skills").filter((item) => item !== skill) : [...form.getValues("data.skills"), skill],
                        { shouldDirty: true, shouldValidate: true }
                      )
                    }
                    className={active ? "min-h-9 max-md:min-h-11 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground" : "min-h-9 max-md:min-h-11 rounded-full border bg-background px-3 text-xs font-medium text-muted-foreground"}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Product Operations, Process Improvement, Analytics"
              value={form.watch("data.skills").join(", ")}
              onChange={(event) => form.setValue("data.skills", event.target.value.split(",").map((skill) => skill.trim()).filter(Boolean))}
            />
            <AiSuggestButton
              id="skills"
              label="Skills"
              value={form.watch("data.skills").join(", ")}
              section="skills"
              onApply={(text) => form.setValue("data.skills", splitListText(text), { shouldDirty: true, shouldValidate: true })}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">{t("builder.skillsNote")}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm" className="max-md:h-11"
              disabled={!form.watch("data.skills").length}
              onClick={() => form.setValue("data.skills", [], { shouldDirty: true })}
            >
              {t("builder.skipSkills")}
            </Button>
          </div>
        </div>
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="hobby-preset">{t("builder.quickAddHobbies")}</Label>
            <FieldHelp text={t("builder.hobbiesHelp")} />
          </div>
          <select
            id="hobby-preset"
            className={quickSelectClass}
            defaultValue=""
            onChange={(event) => {
              if (event.target.value) {
                form.setValue(
                  "data.hobbies",
                  mergeUniqueValues(form.getValues("data.hobbies") ?? [], [event.target.value]),
                  { shouldDirty: true, shouldValidate: true }
                );
              }
              event.currentTarget.value = "";
            }}
          >
            <option value="">{t("builder.chooseHobby")}</option>
            {hobbyOptions.map((hobby) => (
              <option key={hobby} value={hobby}>{hobby}</option>
            ))}
          </select>
          <Input
            placeholder="Reading, Traveling, Volunteering"
            value={(form.watch("data.hobbies") ?? []).join(", ")}
            onChange={(event) => form.setValue("data.hobbies", event.target.value.split(",").map((hobby) => hobby.trim()).filter(Boolean))}
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">{t("builder.hobbiesNote")}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm" className="max-md:h-11"
              disabled={!(form.watch("data.hobbies") ?? []).length}
              onClick={() => form.setValue("data.hobbies", [], { shouldDirty: true })}
            >
              {t("builder.skipHobbies")}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
