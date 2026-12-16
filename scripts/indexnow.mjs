#!/usr/bin/env node
// Ping IndexNow (Bing, Yandex, Seznam, Naver — Google does not use IndexNow)
// with changed or full URLs from sitemap.xml.
// Run AFTER a deploy is live:
//   node scripts/indexnow.mjs --changed
//   node scripts/indexnow.mjs --all
//   node scripts/indexnow.mjs https://rizalrhmn.com/blog/why-Dammam, Saudi Arabia-leads-go-cold-after-the-click/
// Local preview without network call:
//   node scripts/indexnow.mjs --changed --local --dry-run
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../site.config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const isAll = args.includes('--all');
const isDryRun = args.includes('--dry-run');
const isLocal = args.includes('--local');
const daysArg = args.find((a) => a.startsWith('--days='));
const daysWindow = Math.max(1, Number(daysArg ? daysArg.split('=')[1] : 2) || 2);
const explicitUrls = args.filter((a) => !a.startsWith('--') && /^https?:\/\//i.test(a));

const host = new URL(SITE.url).host;
const key = String(SITE.indexNowKey || '').trim();
if (!key) {
  console.error('✖ Missing SITE.indexNowKey in site.config.mjs');
  process.exit(1);
}
const keyLocation = `${SITE.url}/${key}.txt`;

let urls = explicitUrls;
if (!urls.length) {
  const xml = isLocal
    ? await fs.readFile(path.join(ROOT, 'dist', 'sitemap.xml'), 'utf8')
    : await (await fetch(`${SITE.url}/sitemap.xml`)).text();

  const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/gi)].map((m) => ({
    loc: m[1].trim(),
    lastmod: m[2] ? m[2].trim() : '',
  }));

  if (isAll || !entries.length) {
    urls = entries.map((e) => e.loc);
  } else {
    const cutoffMs = Date.now() - daysWindow * 24 * 60 * 60 * 1000;
    const recent = entries
      .filter((e) => {
        if (!e.lastmod) return false;
        const t = Date.parse(e.lastmod);
        return !Number.isNaN(t) && t >= cutoffMs;
      })
      .map((e) => e.loc);
    urls = recent.length ? recent : entries.map((e) => e.loc);
  }
}

if (!urls.length) {
  console.error('✖ No URLs resolved from sitemap.xml or arguments.');
  process.exit(1);
}

const payload = {
  host,
  key,
  keyLocation,
  urlList: [...new Set(urls)],
};

if (isDryRun) {
  console.log('DRY RUN → POST https://api.indexnow.org/indexnow');
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const keyCheck = await fetch(keyLocation);
const keyBody = keyCheck.ok ? (await keyCheck.text()).trim() : '';
if (!keyCheck.ok || keyBody !== key) {
  console.error(`✖ Key file not verified at ${keyLocation} (HTTP ${keyCheck.status}) — deploy first.`);
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log(`IndexNow → HTTP ${res.status} for ${payload.urlList.length} URL(s) (200/202 = accepted)`);
if (!res.ok) process.exit(1);
