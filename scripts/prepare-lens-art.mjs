import { writeFile, rename, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const source = new URL("../public/lens/lens-still.webp", import.meta.url);
const output = new URL("../public/lens/lens-still.avif", import.meta.url);
const temporary = new URL(`../public/lens/.lens-still-${process.pid}.avif`, import.meta.url);
try {
  const image = await sharp(fileURLToPath(source)).avif({ quality: 65, effort: 6 }).toBuffer();
  await writeFile(temporary, image);
  await rename(temporary, output);
  console.log(`Prepared lens artwork: ${image.length} bytes.`);
} finally {
  await rm(temporary, { force: true });
}
