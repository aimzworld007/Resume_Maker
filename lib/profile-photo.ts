import sharp from "sharp";

const allowedFormats = new Set(["jpeg", "png", "webp"]);
const outputSize = 600;

export type ProcessedProfilePhoto = {
  body: Buffer;
  mimeType: "image/webp";
  width: number;
  height: number;
};

export async function processProfilePhoto(input: Buffer): Promise<ProcessedProfilePhoto> {
  const image = sharp(input, {
    failOn: "error",
    limitInputPixels: 40_000_000
  });
  const metadata = await image.metadata();

  if (!metadata.format || !allowedFormats.has(metadata.format)) {
    throw new Error("Profile photo must be a real JPG, PNG, or WebP image.");
  }
  if ((metadata.pages ?? 1) > 1) {
    throw new Error("Animated profile photos are not supported.");
  }

  const body = await image
    .rotate()
    .resize(outputSize, outputSize, {
      fit: "cover",
      position: "centre",
      withoutEnlargement: false
    })
    .webp({
      quality: 82,
      effort: 5
    })
    .toBuffer();

  return {
    body,
    mimeType: "image/webp",
    width: outputSize,
    height: outputSize
  };
}
