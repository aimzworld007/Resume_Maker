import sharp from "sharp";
import { processProfilePhoto } from "../lib/profile-photo";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  const input = await sharp({
    create: {
      width: 1200,
      height: 800,
      channels: 3,
      background: "#0f766e"
    }
  })
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toBuffer();

  const output = await processProfilePhoto(input);
  const metadata = await sharp(output.body).metadata();

  assert(output.mimeType === "image/webp", "Profile photo was not converted to WebP");
  assert(metadata.format === "webp", "Output bytes are not a real WebP image");
  assert(metadata.width === 600 && metadata.height === 600, "Profile photo was not resized to 600 x 600");
  assert(!metadata.exif, "EXIF metadata was not stripped");

  let rejected = false;
  try {
    await processProfilePhoto(Buffer.from("not an image"));
  } catch {
    rejected = true;
  }
  assert(rejected, "Invalid image bytes were accepted");

  console.log("Profile photo processing OK");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
