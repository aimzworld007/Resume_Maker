import { resumeDataSchema, resumeLayoutSchema } from "@/schemas/resume";

export function parseSavedResumeForPdf(data: unknown, layout: unknown) {
  const parsedData = resumeDataSchema.safeParse(data);
  const parsedLayout = resumeLayoutSchema.safeParse(layout);

  if (!parsedData.success || !parsedLayout.success) {
    return null;
  }

  return {
    data: parsedData.data,
    layout: parsedLayout.data
  };
}
