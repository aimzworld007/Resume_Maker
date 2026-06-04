import mammoth from "mammoth";
import pdf from "pdf-parse/lib/pdf-parse.js";

const maxFileSize = 8_000_000;
const supportedExtensions = new Set(["pdf", "docx", "txt", "md"]);

export async function extractCvText(file: File) {
  if (file.size > maxFileSize) {
    throw new Error("CV file must be under 8 MB.");
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!supportedExtensions.has(extension)) {
    throw new Error("Upload a PDF, DOCX, TXT, or MD file.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let text = "";

  if (extension === "pdf") {
    text = (await pdf(buffer)).text;
  } else if (extension === "docx") {
    text = (await mammoth.extractRawText({ buffer })).value;
  } else {
    text = buffer.toString("utf8");
  }

  const cleaned = text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (cleaned.length < 80) {
    throw new Error("Unable to read enough text from this CV. Try a text-based PDF, DOCX, or TXT file.");
  }

  return cleaned.slice(0, 20_000);
}
