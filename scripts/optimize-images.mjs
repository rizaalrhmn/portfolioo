#!/usr/bin/env node
// Image optimization script (local/CI when sharp is installed: npm i -D sharp)
// Resizes each non-exception raster image to max 2x display size (capped at 2000px,
// never upscaling), strips EXIF metadata, and writes optimized .webp next to it:
//   - quality 90 (alpha preserved) for logos, text graphics & signatures
//   - quality 80 for photos & film posters (plus 480w responsive portrait variant)
// Exceptions kept as JPG/PNG: images/og-default.jpg, favicon*.png, apple-touch-icon.png
import fs from 'node:fs/promises';
import path from 'node:path';

const sharp = (await import('sharp')).default;

const EXCEPTIONS = new Set([
  'images/og-default.jpg',
  'images/favicon.png',
  'images/favicon-32x32.png',
  'images/apple-touch-icon.png',
]);

const TARGET_MAX = {
  'images/freelance-digital-marketing-in-malta.jpg': { maxW: 800, maxH: 1067, quality: 80, responsive480: true },
  'assets/images/signature.png': { maxW: 480, maxH: 160, quality: 90 },
  'assets/images/project-saudi-rpm.png': { maxW: 560, maxH: 280, quality: 90 },
  'assets/images/project-prometheus-medical-international.png': { maxW: 560, maxH: 280, quality: 90 },
  'assets/images/project-al-kharj-furniture.png': { maxW: 560, maxH: 280, quality: 90 },
  'assets/images/project-zviz.png': { maxW: 560, maxH: 280, quality: 90 },
  'assets/images/vanitha-mess.jpg': { maxW: 640, maxH: 1200, quality: 80 },
  'assets/images/sarkeet.jpg': { maxW: 640, maxH: 1000, quality: 80 },
  'assets/images/rpm-aster-hajj-ad.jpg': { maxW: 720, maxH: 500, quality: 80 },
  'assets/images/shabab-al-bomb-film.jpg': { maxW: 463, maxH: 662, quality: 80 },
  'assets/images/shabab-al-bomb-2-film.jpg': { maxW: 463, maxH: 662, quality: 80 },
};

async function walk(d, out = []) {
  for (const e of await fs.readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (/\.(jpe?g|png|gif|bmp|tiff?)$/i.test(e.name)) out.push(p);
  }
  return out;
}

const files = [
  ...(await walk('images').catch(() => [])),
  ...(await walk('assets/images').catch(() => [])),
];

for (const file of files) {
  const rel = file.replace(/\\/g, '/');
  if (EXCEPTIONS.has(rel)) {
    console.log(`SKIP (exception): ${rel}`);
    continue;
  }
  const spec = TARGET_MAX[rel] || { maxW: 2000, maxH: 2000, quality: 80 };
  const out = file.replace(/\.[^.]+$/, '.webp');
  const pipeline = sharp(file)
    .rotate()
    .resize({ width: Math.min(2000, spec.maxW), height: Math.min(2000, spec.maxH), fit: 'inside', withoutEnlargement: true });
  const info = await pipeline.webp({ quality: spec.quality, alphaQuality: 100 }).toFile(out);
  const before = (await fs.stat(file)).size;
  console.log(`${out}  ${info.width}x${info.height}  ${(before / 1024).toFixed(1)}KB -> ${(info.size / 1024).toFixed(1)}KB`);

  if (spec.responsive480) {
    const out480 = file.replace(/\.[^.]+$/, '-480w.webp');
    const info480 = await sharp(file)
      .rotate()
      .resize({ width: 480, withoutEnlargement: true })
      .webp({ quality: spec.quality })
      .toFile(out480);
    console.log(`${out480}  ${info480.width}x${info480.height}  -> ${(info480.size / 1024).toFixed(1)}KB`);
  }
}
