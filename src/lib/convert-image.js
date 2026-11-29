/**
 * Convert gambar PNG/JPG/JPEG menjadi WEBP.
 *
 * Fungsi ini berjalan di environment Node.js / server-side.
 * Tidak ditujukan untuk browser secara langsung.
 *
 * Contoh:
 * await convertImage('./input.png', './output/');
 * await convertImage('./input.jpg', './output/result.webp', { quality: 85 });
 * await convertImage('./input.jpeg', null, { overwrite: true });
 */

import path from 'node:path';
import fs from 'node:fs/promises';

const DEFAULT_OPTIONS = {
  quality: 80,
  effort: 4,
  lossless: false,
  removeAlpha: false,
  overwrite: false,
  createDir: true,
};

const ALLOWED_INPUT_EXTENSIONS = ['.png', '.jpg', '.jpeg'];

export async function convertImage(inputPath, outputPath = null, options = {}) {
  if (typeof inputPath !== 'string' || inputPath.trim() === '') {
    throw new Error('inputPath harus berupa string path ke file gambar.');
  }

  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const sharp = await loadSharp();

  const inputExt = path.extname(inputPath).toLowerCase();

  if (!ALLOWED_INPUT_EXTENSIONS.includes(inputExt)) {
    throw new Error(
      `Format input harus salah satu dari: ${ALLOWED_INPUT_EXTENSIONS.join(', ')}`
    );
  }

  const sourceStats = await fs.stat(inputPath).catch(() => null);

  if (!sourceStats || !sourceStats.isFile()) {
    throw new Error(`File gambar tidak ditemukan: ${inputPath}`);
  }

  const targetPath = await resolveOutputPath(inputPath, outputPath);

  const targetExists = await fileExists(targetPath);

  if (targetExists && !config.overwrite) {
    throw new Error(
      `File output sudah ada: ${targetPath}. Gunakan option { overwrite: true } untuk menimpa.`
    );
  }

  if (config.createDir) {
    await fs.mkdir(path.dirname(targetPath), {
      recursive: true,
    });
  }

  const pipeline = sharp(inputPath);

  if (config.removeAlpha && typeof pipeline.removeAlpha === 'function') {
    pipeline.removeAlpha();
  }

  await pipeline.webp(buildWebpOptions(config)).toFile(targetPath);

  const targetStats = await fs.stat(targetPath);

  return {
    success: true,
    inputPath,
    outputPath: targetPath,
    originalSize: sourceStats.size,
    convertedSize: targetStats.size,
    savedBytes: sourceStats.size - targetStats.size,
    savedPercent: calculateSavedPercent(sourceStats.size, targetStats.size),
  };
}

export async function convertImageBuffer(buffer, options = {}) {
  if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) {
    throw new Error('convertImageBuffer menerima Buffer atau Uint8Array.');
  }

  const sharp = await loadSharp();

  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const pipeline = sharp(buffer);

  if (config.removeAlpha && typeof pipeline.removeAlpha === 'function') {
    pipeline.removeAlpha();
  }

  return pipeline.webp(buildWebpOptions(config)).toBuffer();
}

async function loadSharp() {
  try {
    const sharpModule = await import('sharp');

    return sharpModule.default ?? sharpModule;
  } catch (error) {
    if (error?.code === 'ERR_MODULE_NOT_FOUND') {
      throw new Error(
        'Package "sharp" belum terinstall. Jalankan: npm install sharp'
      );
    }

    throw new Error(
      `Gagal memuat package "sharp". Pastikan sharp terinstall dengan benar. Detail: ${error?.message}`
    );
  }
}

async function resolveOutputPath(inputPath, outputPath) {
  if (!outputPath) {
    return ensureWebpExtension(replaceExtension(inputPath, '.webp'));
  }

  const hasTrailingSlash =
    outputPath.endsWith('/') || outputPath.endsWith(path.sep);

  const resolvedPath = path.resolve(outputPath);

  if (hasTrailingSlash) {
    const baseName = path.basename(inputPath, path.extname(inputPath));

    return path.join(resolvedPath, `${baseName}.webp`);
  }

  const stats = await fs.stat(resolvedPath).catch(() => null);

  if (stats && stats.isDirectory()) {
    const baseName = path.basename(inputPath, path.extname(inputPath));

    return path.join(resolvedPath, `${baseName}.webp`);
  }

  return ensureWebpExtension(resolvedPath);
}

function buildWebpOptions(config) {
  return {
    quality: normalizeNumber(config.quality, 0, 100, 80),
    effort: normalizeNumber(config.effort, 0, 6, 4),
    lossless: Boolean(config.lossless),
  };
}

function normalizeNumber(value, min, max, defaultValue) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return defaultValue;
  }

  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function calculateSavedPercent(originalSize, convertedSize) {
  if (originalSize <= 0) {
    return 0;
  }

  const saved = originalSize - convertedSize;

  return Number(((saved / originalSize) * 100).toFixed(2));
}

function replaceExtension(filePath, newExtension) {
  const dir = path.dirname(filePath);
  const base = path.basename(filePath, path.extname(filePath));

  return path.join(dir, `${base}${newExtension}`);
}

function ensureWebpExtension(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.webp') {
    return filePath;
  }

  return replaceExtension(filePath, '.webp');
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);

    return true;
  } catch {
    return false;
  }
}

export default convertImage;