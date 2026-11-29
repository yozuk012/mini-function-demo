/**
 * Convert gambar (PNG/JPG/JPEG) menjadi WEBP di Node.js.
 *
 * Contoh:
 * await convertImage('./foto.jpg'); // -> ./foto.webp
 * await convertImage('./foto.png', './hasil/baru.webp', 85);
 * const webpBuffer = await convertImageBuffer(buffer);
 */

import path from 'node:path';
import fs from 'node:fs/promises';
import sharp from 'sharp';

export async function convertImage(inputPath, outputPath = null, quality = 80) {
  const parsed = path.parse(inputPath);
  const targetPath = outputPath
    ? path.format({ ...path.parse(outputPath), base: undefined, ext: '.webp' })
    : path.join(parsed.dir, `${parsed.name}.webp`);

  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await sharp(inputPath).webp({ quality }).toFile(targetPath);

  return targetPath;
}

export async function convertImageBuffer(buffer, quality = 80) {
  return sharp(buffer).webp({ quality }).toBuffer();
}

export default convertImage;