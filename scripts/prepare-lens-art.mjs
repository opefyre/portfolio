import { writeFile, rename, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const source = new URL("../public/lens/lens-still.webp", import.meta.url);
for (const width of [1200, 768]) {
  const name = width === 1200 ? "lens-still.avif" : "lens-still-768.avif";
  const output = new URL(`../public/lens/${name}`, import.meta.url);
  const temporary = new URL(`../public/lens/.lens-still-${width}-${process.pid}.avif`, import.meta.url);
  try {
    const image = await sharp(fileURLToPath(source)).resize({ width }).avif({ quality: 65, effort: 6 }).toBuffer();
    await writeFile(temporary, image);
    await rename(temporary, output);
    console.log(`Prepared ${name}: ${image.length} bytes.`);
  } finally {
    await rm(temporary, { force: true });
  }
}
