import { POST as renderGuestPdf } from "../app/api/resumes/pdf/route";
import { parseSavedResumeForPdf } from "../lib/resume-pdf";
import { johnDoeResumeData } from "../lib/sample-resume";
import { resumeDataSchema } from "../schemas/resume";
import { resumeLayoutValues, type ResumeData, type ResumeLayout } from "../types/resume";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function assertPdfResponse(data: ResumeData, layout: ResumeLayout) {
  const request = new Request("http://localhost/api/resumes/pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data, layout })
  });
  const response = await renderGuestPdf(request);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const signature = new TextDecoder().decode(bytes.slice(0, 4));

  assert(response.status === 200, `${layout}: expected status 200, received ${response.status}`);
  assert(response.headers.get("content-type") === "application/pdf", `${layout}: missing PDF content type`);
  assert(response.headers.get("content-disposition")?.includes(".pdf"), `${layout}: missing PDF filename`);
  assert(signature === "%PDF", `${layout}: response is not a PDF`);
  assert(bytes.length > 1_000, `${layout}: PDF output is unexpectedly small`);
}

async function main() {
  assert(parseSavedResumeForPdf(johnDoeResumeData, "modern"), "Valid saved resume data was rejected");
  assert(!parseSavedResumeForPdf({ invalid: true }, "modern"), "Invalid saved resume data was accepted");
  assert(!parseSavedResumeForPdf(johnDoeResumeData, "invalid-layout"), "Invalid saved resume layout was accepted");
  assert(
    resumeDataSchema.safeParse({
      ...johnDoeResumeData,
      personalInfo: { ...johnDoeResumeData.personalInfo, photo: "asset:profile-photo-id" }
    }).success,
    "Asset-backed profile photo reference was rejected"
  );
  assert(
    !resumeDataSchema.safeParse({
      ...johnDoeResumeData,
      personalInfo: { ...johnDoeResumeData.personalInfo, photo: "data:image/jpeg;base64,unsafe" }
    }).success,
    "Base64 profile photo data was accepted"
  );

  for (const layout of resumeLayoutValues) {
    await assertPdfResponse(johnDoeResumeData, layout);
    console.log(`PDF OK: ${layout}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
