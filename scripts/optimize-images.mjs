#!/usr/bin/env node
// Image optimization script (local/CI when sharp is installed: npm i -D sharp)
// Reads from image-backup-originals/, resizes to max 2x display size (capped at 2000px,
// never upscaling), strips EXIF metadata, steps quality down (min 60) if over targetKB,
// and writes SEO-renamed .webp files to the workspace.
// Exceptions kept as JPG/PNG: images/og-freelance-digital-marketing-consultant-dammam.webp, favicon*.png, apple-touch-icon.png
import fs from 'node:fs/promises';
import path from 'node:path';

const sharp = (await import('sharp')).default;

const SRC_ROOT = 'image-backup-originals';

const EXCEPTIONS = new Set([
  'images/og-default.jpg',
  'images/favicon.png',
  'images/favicon-32x32.png',
  'images/apple-touch-icon.png',
]);

const TARGET_SPECS = {
  'images/freelance-digital-marketing-in-Dammam, Saudi Arabia.jpg': {
    out: 'images/freelance-digital-marketing-consultant-dammam.webp',
    maxW: 800, maxH: 1067, quality: 80, targetKB: 150, responsive480: true,
  },
  'assets/images/signature.png': {
    out: 'assets/images/rizal-rahman-handwritten-signature.webp',
    maxW: 480, maxH: 160, quality: 90, targetKB: 15,
  },
  'assets/images/project-saudi-rpm.png': {
    out: 'assets/images/saudi-rpm-logo.webp',
    maxW: 560, maxH: 280, quality: 90, targetKB: 30,
  },
  'assets/images/project-prometheus-medical-international.png': {
    out: 'assets/images/prometheus-training-center-ksa-logo.webp',
    maxW: 560, maxH: 280, quality: 90, targetKB: 30,
  },
  'assets/images/project-al-kharj-furniture.png': {
    out: 'assets/images/al-kharj-furniture-client-logo.webp',
    maxW: 560, maxH: 280, quality: 90, targetKB: 30,
  },
  'assets/images/project-zviz.png': {
    out: 'assets/images/zviz-client-logo.webp',
    maxW: 560, maxH: 280, quality: 90, targetKB: 30,
  },
  'assets/images/project-1-art.jpg': {
    out: 'assets/images/mihdab-perfume-brand-identity-design.webp',
    maxW: 400, maxH: 500, quality: 80, targetKB: 100,
  },
  'assets/images/project-2-art.jpg': {
    out: 'assets/images/saudi-rpm-healthcare-lead-generation.webp',
    maxW: 400, maxH: 500, quality: 80, targetKB: 100,
  },
  'assets/images/project-3-art.jpg': {
    out: 'assets/images/zviz-pouch-packaging-design.webp',
    maxW: 400, maxH: 500, quality: 80, targetKB: 100,
  },
  'assets/images/project-4-card.jpg': {
    out: 'assets/images/brand-identity-social-media-design.webp',
    maxW: 400, maxH: 500, quality: 80, targetKB: 100,
  },
  'assets/images/project-5-card.jpg': {
    out: 'assets/images/kinetix-motion-ad-creatives-design.webp',
    maxW: 400, maxH: 500, quality: 80, targetKB: 100,
  },
  'assets/images/project-6-card.jpg': {
    out: 'assets/images/meta-ads-campaign-dammam-saudi-arabia.webp',
    maxW: 400, maxH: 500, quality: 80, targetKB: 100,
  },
  'assets/images/vanitha-mess.jpg': {
    out: 'assets/images/vanitha-mess-movie-poster-vfx-coordinator.webp',
    maxW: 640, maxH: 1200, quality: 80, targetKB: 100,
  },
  'assets/images/sarkeet.jpg': {
    out: 'assets/images/sarkeet-movie-poster-vfx.webp',
    maxW: 640, maxH: 1000, quality: 80, targetKB: 100,
  },
  'assets/images/shabab-al-bomb-2-film.jpg': {
    out: 'assets/images/shabab-al-bomb-2-movie-poster-vfx.webp',
    maxW: 463, maxH: 662, quality: 80, targetKB: 100,
  },
  'assets/images/shabab-al-bomb-film.jpg': {
    out: 'assets/images/shabab-al-bomb-movie-poster-vfx.webp',
    maxW: 463, maxH: 662, quality: 80, targetKB: 100,
  },
  'assets/images/rpm-aster-hajj-ad.jpg': {
    out: 'assets/images/rpm-aster-hajj-ad-film-production.webp',
    maxW: 720, maxH: 500, quality: 80, targetKB: 100,
  },
};

for (const [rel, spec] of Object.entries(TARGET_SPECS)) {
  if (EXCEPTIONS.has(rel)) continue;
  const srcFile = path.join(SRC_ROOT, rel);
  let q = spec.quality;
  let buf;
  let info;
  while (true) {
    const res = await sharp(srcFile)
      .rotate()
      .resize({ width: Math.min(2000, spec.maxW), height: Math.min(2000, spec.maxH), fit: 'inside', withoutEnlargement: true })
      .webp({ quality: q, alphaQuality: 100 })
      .toBuffer({ resolveWithObject: true });
    buf = res.data;
    info = res.info;
    if (buf.length <= spec.targetKB * 1024 || q <= 60) break;
    q = Math.max(60, q - 4);
  }
  await fs.writeFile(spec.out, buf);
  const before = (await fs.stat(srcFile)).size;
  console.log(`${spec.out}  ${info.width}x${info.height}  q=${q}  ${(before / 1024).toFixed(1)}KB -> ${(buf.length / 1024).toFixed(1)}KB`);

  if (spec.responsive480) {
    const out480 = spec.out.replace(/\.webp$/i, '-480w.webp');
    const info480 = await sharp(srcFile)
      .rotate()
      .resize({ width: 480, withoutEnlargement: true })
      .webp({ quality: q })
      .toFile(out480);
    console.log(`${out480}  ${info480.width}x${info480.height}  -> ${(info480.size / 1024).toFixed(1)}KB`);
  }
}
