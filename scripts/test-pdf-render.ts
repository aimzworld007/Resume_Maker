import { POST as renderGuestPdf } from "../app/api/resumes/pdf/route";
import { parseSavedResumeForPdf } from "../lib/resume-pdf";
import { johnDoeResumeData } from "../lib/sample-resume";
import { resumeLayoutValues, type ResumeData, type ResumeLayout } from "../types/resume";

const onePixelJpeg =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABBQJ//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwF//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAGPwJ//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPyF//9oADAMBAAIAAwAAAB//xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/EH//xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/EH//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/EH//2Q==";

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

  for (const layout of resumeLayoutValues) {
    await assertPdfResponse(johnDoeResumeData, layout);
    await assertPdfResponse(
      {
        ...johnDoeResumeData,
        personalInfo: {
          ...johnDoeResumeData.personalInfo,
          photo: onePixelJpeg
        }
      },
      layout
    );
    console.log(`PDF OK: ${layout} with and without profile photo`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
