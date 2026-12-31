#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────
//  build-seo.mjs — Multi-page static site builder for rizalrhmn.com
//
//  Generates:
//   - /                (Summary Home, 9 sections)
//   - /about/          (Story, skills, platforms, Brands I've Worked With)
//   - /services/       (Digital Marketing & Graphic Design overview + doodles)
//   - /services/<slug>/ (9 individual Dammam, Saudi Arabia-focused service pages)
//   - /projects/       (Filterable portfolio grid)
//   - /blog/           (Published blog listing from Supabase)
//   - /blog/<slug>/    (Pre-rendered articles with extracted cover images)
//   - /contact/        (Send a Quick Note form + 6 FAQs + overlap info)
//   - /404.html        (noindex, follow)
//   - robots.txt, sitemap.xml, IndexNow key file
// ─────────────────────────────────────────────────────────────
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { SITE } from '../site.config.mjs';
import { SERVICE_GROUPS, SERVICES } from '../content/services.mjs';
import { ARABIC_HOME } from '../content/keyword-pages.mjs';
import { PROJECTS, FILM_PRODUCTION, FILM_PRODUCTION_AR } from '../content/projects.mjs';
import { BLOG_EXTRAS, DEFAULT_BLOG_SOURCES } from '../content/blog-extras.mjs';
import { LOCAL_BLOG_POSTS } from '../content/local-blog-posts.mjs';
import {
  BRANDS,
  PLATFORMS,
  INDUSTRIES,
  HOME_FAQS,
  CONTACT_FAQS,
  ABOUT,
} from '../content/pages.mjs';
import SectionDoodles from '../assets/section-doodles.js';
import DoodleGapFiller from '../js/doodle-gap-filler.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const EXCLUDE = new Set([
  'dist',
  'api',
  'node_modules',
  '.git',
  '.vercel',
  'scripts',
  'content',
  'snippets',
  'docs',
  '.antigravity',
  '.github',
  'image-backup-originals',
  'perf-reports',
  'apps-script',
]);
const EXCLUDE_FILES = /^(site\.config\.mjs|package(-lock)?\.json|vercel(\.after-domain)?\.json|.*\.md|.*\.sql|\.env.*|\.gitignore)$/i;

const WA_NUMBER = String(SITE.whatsapp || '919633710746').replace(/\D/g, '');
const encodeWa = (s) => encodeURIComponent(s).replace(/'/g, '%27');
const waLink = (msg = SITE.whatsappDefaultEn) => `https://wa.me/${WA_NUMBER}?text=${encodeWa(msg)}`;
const waLinkAr = (msg = SITE.whatsappDefaultAr) => `https://wa.me/${WA_NUMBER}?text=${encodeWa(msg)}`;
const isRealValue = (v) => Boolean(v && !/\[ADD\b/i.test(String(v)));
const sitemap = [];
const warnings = [];
const today = new Date().toISOString().slice(0, 10);
const ASSET_V = Date.now().toString(36);

function fileLastmod(...relPaths) {
  // Real last-modified date: the last git commit that touched the file, or the file's
  // mtime when it has uncommitted edits (or git is unavailable).
  let maxMs = 0;
  for (const rel of relPaths) {
    let ms = 0;
    try {
      const dirty = execFileSync('git', ['status', '--porcelain', '--', rel], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      if (!dirty) {
        const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', rel], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
        if (iso) ms = Date.parse(iso);
      }
    } catch { }
    if (!ms) {
      try {
        ms = fsSync.statSync(path.join(ROOT, rel)).mtimeMs;
      } catch { }
    }
    if (ms > maxMs) maxMs = ms;
  }
  return maxMs ? new Date(maxMs).toISOString().slice(0, 10) : today;
}

// ── Helpers ──────────────────────────────────────────────────
const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const stripRichLinks = (s = '') => String(s).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

const renderRichText = (s = '') =>
  esc(s)
    .replace(
      /\[([^\]]+)\]\((\/[^)\s]*)\)/g,
      '<a href="$2" style="color:var(--ink-primary);text-decoration:underline;font-weight:600;">$1</a>'
    )
    .replace(
      /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:var(--ink-primary);text-decoration:underline;font-weight:600;">$1</a>'
    );

const stripSection = (src, startTok, endTok) => {
  const si = src.indexOf(startTok);
  const ei = src.indexOf(endTok, si);
  if (si === -1 || ei === -1 || ei <= si) throw new Error(`CSS section not found: ${startTok} .. ${endTok}`);
  const s = src.lastIndexOf('/*', si);
  const e = src.lastIndexOf('/*', ei);
  if (s === -1 || e === -1 || e <= s) throw new Error(`CSS comment boundary not found: ${startTok} .. ${endTok}`);
  return src.slice(0, s) + src.slice(e);
};

function minifyCss(css) {
  const strings = [];
  let out = css.replace(/\/\*[\s\S]*?\*\//g, '');
  out = out.replace(/(['"])(?:\\[\s\S]|(?!\1)[^\\\r\n])*\1/g, (m) => {
    const idx = strings.length;
    strings.push(m);
    return `__CSS_STR_${idx}__`;
  });
  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .replace(/\s*>\s*/g, '>')
    .replace(/\s*~\s*/g, '~')
    .replace(/and\(/g, 'and (')
    // Drop leading zeros in decimals (0.55rem -> .55rem, rgba(0,0,0,0.08) -> rgba(0,0,0,.08)); strings are protected above.
    .replace(/([:\s,(])0\.(\d)/g, '$1.$2')
    .trim();
  return out.replace(/__CSS_STR_(\d+)__/g, (_, i) => strings[Number(i)]);
}

let criticalHomeMin = '';
let criticalInnerMin = '';
let themeInlineJs = '';

// Safe lexer-based JS minifier: strips comments & redundant whitespace while preserving strings, template literals & regexes
function minifyJs(code) {
  let out = '';
  let i = 0;
  const n = code.length;
  let lastSig = '';
  const regexPrevTokens = new Set(['', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '\n']);

  const readIdentBefore = () => {
    let j = out.length - 1;
    while (j >= 0 && /[a-zA-Z0-9_$]/.test(out[j])) j--;
    return out.slice(j + 1);
  };

  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    // Single-line comment
    if (ch === '/' && next === '/') {
      while (i < n && code[i] !== '\n') i++;
      continue;
    }
    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    // String or template literal (simple balanced preservation including template expressions)
    if (ch === '\'' || ch === '"' || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < n) {
        const c = code[i];
        out += c;
        if (c === '\\' && i + 1 < n) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        if (quote === '`' && c === '$' && code[i + 1] === '{') {
          out += '{';
          i += 2;
          let depth = 1;
          while (i < n && depth > 0) {
            const tc = code[i];
            if (tc === '\'' || tc === '"' || tc === '`') {
              const q2 = tc;
              out += q2;
              i++;
              while (i < n) {
                const c2 = code[i];
                out += c2;
                if (c2 === '\\' && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
                if (c2 === q2) { i++; break; }
                i++;
              }
              continue;
            }
            if (tc === '{') depth++;
            else if (tc === '}') depth--;
            out += tc;
            i++;
          }
          continue;
        }
        if (c === quote) {
          i++;
          break;
        }
        i++;
      }
      lastSig = quote;
      continue;
    }
    // Regex literal check
    if (ch === '/' && (regexPrevTokens.has(lastSig) || ['return', 'case', 'typeof', 'void', 'delete', 'throw', 'await', 'in', 'of'].includes(readIdentBefore()))) {
      out += ch;
      i++;
      let inClass = false;
      while (i < n) {
        const c = code[i];
        out += c;
        if (c === '\\' && i + 1 < n) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        else if (c === '/' && !inClass) { i++; break; }
        i++;
      }
      while (i < n && /[gimsuvy]/.test(code[i])) { out += code[i++]; }
      lastSig = '/';
      continue;
    }
    // Newlines: preserve single newline for ASI safety, skip empty lines
    if (ch === '\r' || ch === '\n') {
      while (i < n && (code[i] === '\r' || code[i] === '\n' || code[i] === ' ' || code[i] === '\t')) i++;
      if (out.length && out[out.length - 1] !== '\n' && out[out.length - 1] !== ';' && out[out.length - 1] !== '{') {
        out += '\n';
        lastSig = '\n';
      }
      continue;
    }
    // Horizontal whitespace: collapse runs to single space (or omit around safe punctuation)
    if (ch === ' ' || ch === '\t') {
      while (i < n && (code[i] === ' ' || code[i] === '\t')) i++;
      const prevCh = out.length ? out[out.length - 1] : '';
      const nextCh = i < n ? code[i] : '';
      if (
        prevCh &&
        nextCh &&
        prevCh !== '\n' &&
        nextCh !== '\r' &&
        nextCh !== '\n' &&
        /[a-zA-Z0-9_$"'`)\]]/.test(prevCh) &&
        /[a-zA-Z0-9_$"'`(/\[]/.test(nextCh) ||
        (['+', '-'].includes(prevCh) && prevCh === nextCh)
      ) {
        out += ' ';
      } else if (prevCh && nextCh && ((prevCh === ']' || prevCh === ')' || /[a-zA-Z0-9_$]/.test(prevCh)) && nextCh === '{')) {
        out += ' ';
      } else if (prevCh === ':' && nextCh === ' ') {
        // skip
      }
      continue;
    }
    out += ch;
    lastSig = ch;
    i++;
  }
  return out.trim();
}

async function buildJsBundles() {
  themeInlineJs = minifyJs((await fs.readFile(path.join(ROOT, 'js', 'theme.js'), 'utf8')).replace(/\r\n/g, '\n'));
  const jsDir = path.join(DIST, 'js');
  for (const name of await fs.readdir(jsDir)) {
    if (!name.endsWith('.js') || name.endsWith('.min.js')) continue;
    const filePath = path.join(jsDir, name);
    let src = (await fs.readFile(filePath, 'utf8')).replace(/\r\n/g, '\n');
    // Append cache-busting query string on dynamic imports & lazy CSS/scripts inside built JS
    src = src
      .replace(/import\('\/js\/ai-pet\.js'\)/g, `import('/js/ai-pet.js?v=${ASSET_V}')`)
      .replace(/import\('\/js\/sketch-game\.js'\)/g, `import('/js/sketch-game.js?v=${ASSET_V}')`)
      .replace(/import\('\/js\/blog-share\.js'\)/g, `import('/js/blog-share.js?v=${ASSET_V}')`)
      .replace(/'\/css\/ai-pet\.min\.css'/g, `'/css/ai-pet.min.css?v=${ASSET_V}'`)
      .replace(/'\/js\/lenis\.min\.js'/g, `'/js/lenis.min.js?v=${ASSET_V}'`);
    await fs.writeFile(filePath, minifyJs(src));
  }
  const sdDist = path.join(DIST, 'assets', 'section-doodles.js');
  if (fsSync.existsSync(sdDist)) {
    const sdSrc = (await fs.readFile(sdDist, 'utf8')).replace(/\r\n/g, '\n');
    await fs.writeFile(sdDist, minifyJs(sdSrc));
  }
}

async function buildCssBundles() {
  const readCss = async (name) => (await fs.readFile(path.join(ROOT, 'css', name), 'utf8')).replace(/\r\n/g, '\n');

  const styleCss = await readCss('style.css');
  const blogCss = await readCss('blog.css');
  const animCss = await readCss('animations.css');
  const lenisCss = await readCss('lenis.css');
  const seoCss = await readCss('seo-pages.css');
  const aiPetCss = await readCss('ai-pet.css');

  criticalHomeMin = minifyCss(await readCss('critical-home.css'));
  criticalInnerMin = minifyCss(await readCss('critical-inner.css'));

  if (Buffer.byteLength(criticalHomeMin, 'utf8') >= 14336) {
    throw new Error(`critical-home.css too large: ${Buffer.byteLength(criticalHomeMin, 'utf8')} B`);
  }
  if (Buffer.byteLength(criticalInnerMin, 'utf8') >= 14336) {
    throw new Error(`critical-inner.css too large: ${Buffer.byteLength(criticalInnerMin, 'utf8')} B`);
  }

  // Homepage bundle: keep Section 9 testimonials layout styles ready for re-enabling; drop blog hero/admin styles; keep only AI launcher styles
  const homeStylePruned = styleCss;
  let homeBlogPruned = stripSection(blogCss, '1. BLOG HERO & FILTER BAR', '2. BLOG CARDS GRID');
  homeBlogPruned = stripSection(homeBlogPruned, '4. ADMIN PORTAL SPECIFIC STYLES', '/* Dark Mode for Blog & Admin Surfaces */');

  const aiPanelMarker = 'CHATGPT / GEMINI / SIRI CONVERSATION PANEL';
  const aiTokIdx = aiPetCss.indexOf(aiPanelMarker);
  const aiIdx = aiTokIdx !== -1 ? aiPetCss.lastIndexOf('/*', aiTokIdx) : -1;
  const aiLauncherCss = (aiIdx > 0 ? aiPetCss.slice(0, aiIdx) : '') + '\n.ai-pet-panel{display:none}\n';

  const homeBundleMin = minifyCss([homeStylePruned, homeBlogPruned, animCss, lenisCss, aiLauncherCss].join('\n'));
  await fs.writeFile(path.join(DIST, 'css', 'home.bundle.min.css'), homeBundleMin);

  // Inner-page bundle: prune homepage-only Hero, Resume/Snake, Creative Artboard, Homepage Gallery, Testimonials & Modals
  let innerStylePruned = styleCss;
  innerStylePruned = stripSection(innerStylePruned, '4. HERO SECTION', '5. ABOUT ME & RESUME SECTION');
  innerStylePruned = stripSection(innerStylePruned, '6. RESUME 2-COLUMN SECTION', '7. PROJECTS INDEX & SPECIALTIES');
  innerStylePruned = stripSection(innerStylePruned, 'CREATIVE STUDIO ARTBOARD (INTERACTIVE LAB', '8. SELECTED PROJECTS GALLERY');
  innerStylePruned = stripSection(innerStylePruned, '8. SELECTED PROJECTS GALLERY', '9. CLIENT TESTIMONIALS / STICKY NOTES');
  innerStylePruned = stripSection(innerStylePruned, '9. CLIENT TESTIMONIALS / STICKY NOTES', '10. CONTACT ME & RETRO TELEPHONE');
  innerStylePruned = stripSection(innerStylePruned, '12. PROJECT DETAIL & INTRO VIDEO MODALS', '13. KEYFRAME ANIMATIONS');

  const innerBundleMin = minifyCss([innerStylePruned, seoCss, lenisCss].join('\n'));
  await fs.writeFile(path.join(DIST, 'css', 'inner.bundle.min.css'), innerBundleMin);

  // Lazy-loaded full AI assistant stylesheet
  await fs.writeFile(path.join(DIST, 'css', 'ai-pet.min.css'), minifyCss(aiPetCss));

  // Minify remaining copied CSS files (e.g. for admin.html) and remove source critical CSS copies from dist/css
  for (const tempCrit of ['critical-home.css', 'critical-inner.css']) {
    await fs.rm(path.join(DIST, 'css', tempCrit), { force: true });
  }
  for (const name of await fs.readdir(path.join(DIST, 'css'))) {
    if (!name.endsWith('.css') || name.endsWith('.min.css')) continue;
    const p = path.join(DIST, 'css', name);
    await fs.writeFile(p, minifyCss(await fs.readFile(p, 'utf8')));
  }
}

const abs = (p) => SITE.url + p;

function projectThumbHtml(pr) {
  if (pr.isLogo) {
    const bgAttr = pr.logoBg ? ` style="background-color:${esc(pr.logoBg)};"` : '';
    const dimAttrs = pr.logoWidth && pr.logoHeight ? ` width="${pr.logoWidth}" height="${pr.logoHeight}"` : '';
    return `<div class="project-thumb project-thumb--logo"${bgAttr}>
      <img src="${esc(pr.image)}" alt="${esc(pr.imageAlt)}" class="project-logo-img"${dimAttrs} loading="lazy" decoding="async">
    </div>`;
  }
  return `<img src="${esc(pr.image)}" alt="${esc(pr.imageAlt)}" class="project-thumb" width="400" height="500" loading="lazy" decoding="async">`;
}

function portraitPictureHtml({ alt, className = 'mp-hero-photo', eager = true } = {}) {
  const webp480 = SITE.portrait.replace(/\.webp$/i, '-480w.webp');
  const attrs = eager ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  return `<img src="${esc(SITE.portrait)}" srcset="${esc(webp480)} 480w, ${esc(SITE.portrait)} 800w" sizes="(max-width: 860px) 92vw, 440px" alt="${esc(alt)}" class="${esc(className)}" width="800" height="1067" ${attrs}>`;
}

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  for (const entry of await fs.readdir(src, { withFileTypes: true })) {
    if (EXCLUDE.has(entry.name)) continue;
    if (entry.isFile() && EXCLUDE_FILES.test(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) await copyDir(s, d);
    else if (entry.isFile()) await fs.copyFile(s, d);
  }
}

async function walk(dir, out = []) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else out.push(p);
  }
  return out;
}

const pending = [];
function write(rel, content) {
  const file = path.join(DIST, rel);
  const job = fs.mkdir(path.dirname(file), { recursive: true }).then(() => fs.writeFile(file, content));
  pending.push(job);
  return job;
}

// ── Inline Hand-Drawn SVG Doodles (aria-hidden, pointer-events: none) ──
function doodleSvg(key = 'sparkle', size = 28) {
  const attrs = `width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false" style="pointer-events:none;flex-shrink:0;"`;
  switch (key) {
    case 'megaphone':
      return `<svg ${attrs}><path d="M8 20L32 10V36L8 26Z" fill="#FEF08A" stroke="#111111" stroke-width="2.2" stroke-linejoin="round"/><rect x="4" y="19" width="5" height="8" rx="1.5" fill="#EF4466" stroke="#111111" stroke-width="2"/><path d="M12 27L15 38L21 36L17 28" fill="#BAE6FD" stroke="#111111" stroke-width="2" stroke-linejoin="round"/><path d="M37 16L43 12M38 23H45M37 30L43 34" stroke="#EF4466" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    case 'target':
      return `<svg ${attrs}><circle cx="23" cy="25" r="16" fill="#FCE7F3" stroke="#111111" stroke-width="2.2"/><circle cx="23" cy="25" r="10" fill="#FFFFFF" stroke="#111111" stroke-width="2"/><circle cx="23" cy="25" r="4" fill="#EF4466" stroke="#111111" stroke-width="2"/><path d="M23 25L40 8M33 8H40V15" stroke="#111111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    case 'phone':
      return `<svg ${attrs}><rect x="13" y="6" width="22" height="36" rx="5" fill="#FFFFFF" stroke="#111111" stroke-width="2.2"/><line x1="20" y1="11" x2="28" y2="11" stroke="#111111" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="36" r="2" fill="#111111"/><path d="M37 14C35 11 30 12 30 16C30 20 37 23 37 23C37 23 44 20 44 16C44 12 39 11 37 14Z" fill="#EF4466" stroke="#111111" stroke-width="1.8"/></svg>`;
    case 'search':
      return `<svg ${attrs}><rect x="5" y="10" width="28" height="16" rx="8" fill="#FFFFFF" stroke="#111111" stroke-width="2"/><circle cx="31" cy="24" r="9" fill="#FEF08A" stroke="#111111" stroke-width="2.2"/><path d="M37 30L44 37" stroke="#111111" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    case 'funnel':
      return `<svg ${attrs}><circle cx="18" cy="7" r="2.5" fill="#3B82F6" stroke="#111111" stroke-width="1.6"/><circle cx="28" cy="6" r="2.5" fill="#EF4466" stroke="#111111" stroke-width="1.6"/><path d="M8 12H40L28 28V39L20 36V28Z" fill="#FEF08A" stroke="#111111" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
    case 'palette':
      return `<svg ${attrs}><path d="M24 7C13 7 6 15 6 24C6 33 13 40 22 40C26 40 28 37 26 34C25 32 27 29 30 29H35C39 29 42 26 42 21C42 13 34 7 24 7Z" fill="#FEF08A" stroke="#111111" stroke-width="2.2"/><circle cx="16" cy="20" r="3" fill="#EF4466" stroke="#111111" stroke-width="1.6"/><circle cx="24" cy="14" r="3" fill="#3B82F6" stroke="#111111" stroke-width="1.6"/><circle cx="33" cy="19" r="3" fill="#FACC15" stroke="#111111" stroke-width="1.6"/></svg>`;
    case 'brush':
      return `<svg ${attrs}><path d="M31 8L40 17L21 34L14 27Z" fill="#BAE6FD" stroke="#111111" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 27C8 29 7 37 5 41C12 42 18 39 21 34Z" fill="#EF4466" stroke="#111111" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
    case 'pentool':
      return `<svg ${attrs}><path d="M24 7L35 24L29 35H19L13 24Z" fill="#FFFFFF" stroke="#111111" stroke-width="2.2" stroke-linejoin="round"/><rect x="16" y="35" width="16" height="6" rx="2" fill="#FEF08A" stroke="#111111" stroke-width="2"/><line x1="24" y1="7" x2="24" y2="21" stroke="#111111" stroke-width="2"/><circle cx="24" cy="23" r="2.5" fill="#EF4466" stroke="#111111" stroke-width="1.6"/></svg>`;
    case 'package':
      return `<svg ${attrs}><path d="M24 6L40 14V34L24 42L8 34V14Z" fill="#FEF08A" stroke="#111111" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 14L24 22L40 14M24 22V42" stroke="#111111" stroke-width="2"/><path d="M16 10L32 18" stroke="#EF4466" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    case 'rocket':
      return `<svg ${attrs}><path d="M24 6C17 14 16 24 16 31H32C32 24 31 14 24 6Z" fill="#FFFFFF" stroke="#111111" stroke-width="2.2"/><circle cx="24" cy="21" r="3.5" fill="#BAE6FD" stroke="#111111" stroke-width="1.8"/><path d="M16 26L10 34L16 31ZM32 26L38 34L32 31Z" fill="#FEF08A" stroke="#111111" stroke-width="2"/><path d="M20 31L24 42L28 31Z" fill="#EF4466" stroke="#111111" stroke-width="1.8"/></svg>`;
    default:
      return `<svg ${attrs}><path d="M24 6L28 18L40 22L28 26L24 38L20 26L8 22L20 18Z" fill="#FEF08A" stroke="#111111" stroke-width="2.2" stroke-linejoin="round"/><circle cx="38" cy="11" r="2.5" fill="#EF4466" stroke="#111111" stroke-width="1.5"/></svg>`;
  }
}

// ── Shared JSON-LD Builders ───────────────────────────────────
const personId = abs('/#person');
const serviceId = abs('/#service');
const websiteId = abs('/#website');

// sameAs: LinkedIn, Instagram, Google Business Profile (when configured), then other profiles.
const SAME_AS = [
  ...new Set([SITE.linkedin, SITE.instagram, SITE.googleBusinessProfile, ...(SITE.sameAs || [])].filter(isRealValue)),
];
const AREA_SERVED_LD = [
  ...(SITE.areaServed || ['Dammam', 'Riyadh', 'Al Kharj']).map((name) => ({
    '@type': 'City',
    name,
    containedInPlace: { '@type': 'Country', name: 'Saudi Arabia' },
  })),
  { '@type': 'Country', name: 'Saudi Arabia' },
];
const KNOWS_ABOUT = ['Meta Ads', 'Snapchat Ads', 'TikTok Ads', 'Google Ads', 'SEO', 'Graphic Design'];

const personLd = () => ({
  '@type': 'Person',
  '@id': personId,
  name: SITE.name,
  alternateName: 'Rizal Rahman MK',
  jobTitle: SITE.jobTitle,
  url: abs('/'),
  image: abs(SITE.portrait),
  email: SITE.email,
  worksFor: { '@type': 'Organization', name: 'Monochrome FX' },
  alumniOf: {
    '@type': 'EducationalOrganization',
    name: 'CDA Academy',
    url: 'https://cda.academy',
  },
  hasCredential: {
    '@type': 'EducationalOccupationalCredential',
    name: 'Digital Marketing Certification',
    credentialCategory: 'certificate',
    recognizedBy: { '@type': 'EducationalOrganization', name: 'CDA Academy', url: 'https://cda.academy' },
  },
  knowsAbout: KNOWS_ABOUT,
  areaServed: AREA_SERVED_LD,
  ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
});

const professionalServiceLd = (nameOverride = null) => ({
  '@type': 'ProfessionalService',
  '@id': serviceId,
  name: nameOverride || SITE.brand,
  description: 'Rizal Rahman, Freelance Digital Marketing Consultant serving Dammam, Riyadh and Al Kharj, Saudi Arabia (working remotely from Kerala, India): Meta, Snapchat, TikTok and Google ads, SEO and graphic design.',
  url: abs('/'),
  image: abs(SITE.portrait),
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Dammam',
    addressRegion: 'Eastern Province',
    addressCountry: 'SA',
  },
  openingHours: 'Su-Th 09:00-18:00',
  email: SITE.email,
  founder: { '@id': personId },
  employee: { '@id': personId },
  areaServed: AREA_SERVED_LD,
  knowsAbout: KNOWS_ABOUT,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Digital Marketing & Graphic Design Services',
    itemListElement: SERVICES.map((s) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        '@id': abs(`/services/${s.slug}/#service`),
        name: s.name,
        url: abs(`/services/${s.slug}/`),
        provider: { '@id': serviceId },
      },
    })),
  },
  ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
});

const breadcrumbLd = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: abs(p),
  })),
});

const ldScript = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

// ── Single Shared Header, Footer & Layout ────────────────────
// Google Business Profile footer icon (rendered only once SITE.googleBusinessProfile is set).
function gbpLinkHtml() {
  if (!isRealValue(SITE.googleBusinessProfile)) return '';
  return `<a href="${esc(SITE.googleBusinessProfile)}" target="_blank" rel="noopener" aria-label="Rizal Rahman on Google Business Profile" title="Google Business Profile" class="social-icon-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/></svg></a>`;
}
const NAV_LINKS = [
  ['/', 'Home'],
  ['/about/', 'About'],
  ['/services/', 'Services'],
  ['/freelance-digital-marketing-dammam/', 'Dammam'],
  ['/projects/', 'Projects'],
  ['/blog/', 'Blog'],
  ['/contact/', 'Contact'],
];

function headerHtml(activeNav, activeServiceSlug = '', isArabic = false) {
  const dmServices = SERVICES.filter((s) => s.group === 'digital-marketing');
  const gdServices = SERVICES.filter((s) => s.group === 'graphic-design');
  const navWa = isArabic ? waLinkAr() : waLink();

  const desktopNav = NAV_LINKS.map(([href, label]) => {
    const isActive = activeNav === href;
    if (href === '/services/') {
      return `<li class="nav-dropdown-item" data-nav-dropdown>
        <a href="/services/" class="nav-link${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>
          ${esc(label)}
        </a>
        <button type="button" class="nav-dropdown-toggle-btn" data-nav-dropdown-toggle aria-expanded="false" aria-haspopup="true" aria-controls="services-nav-menu" aria-label="Toggle Services submenu">
          <span class="nav-dropdown-caret" aria-hidden="true">▾</span>
        </button>
        <div class="nav-dropdown-panel" id="services-nav-menu" aria-hidden="true" inert>
          <div class="nav-dropdown-cols">
            <div>
              <p class="nav-dropdown-group-label">Digital Marketing</p>
              <ul class="nav-dropdown-links">
                ${dmServices
          .map(
            (s) =>
              `<li><a href="/services/${s.slug}/" class="${activeServiceSlug === s.slug ? 'active' : ''}">${esc(s.shortName)} <span>→</span></a></li>`
          )
          .join('')}
              </ul>
            </div>
            <div>
              <p class="nav-dropdown-group-label blue">Graphic Design</p>
              <ul class="nav-dropdown-links">
                ${gdServices
          .map(
            (s) =>
              `<li><a href="/services/${s.slug}/" class="${activeServiceSlug === s.slug ? 'active' : ''}">${esc(s.shortName)} <span>→</span></a></li>`
          )
          .join('')}
              </ul>
            </div>
          </div>
          <div class="nav-dropdown-footer">
            <a href="/services/" class="nav-dropdown-all-link">All Services Overview →</a>
            <a href="${navWa}" target="_blank" rel="noopener noreferrer" class="nav-dropdown-all-link" style="color:var(--color-pink);">Free Consultation ✎</a>
          </div>
        </div>
      </li>`;
    }
    return `<li><a href="${href}" class="nav-link${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`;
  }).join('');

  const mobileLinks = NAV_LINKS.map(([href, label]) => {
    const isActive = activeNav === href;
    if (href === '/services/') {
      return `<li>
        <div style="display:flex;align-items:center;gap:0.4rem;">
          <a href="/services/" class="mobile-drawer-link${isActive ? ' active' : ''}" style="flex:1;">Services</a>
          <button type="button" class="mobile-services-btn" data-mobile-services-toggle aria-expanded="false" aria-controls="mobileServicesPanel" aria-label="Toggle Services Submenu" style="width:auto;border:1.5px solid var(--ink-primary);">▾</button>
        </div>
        <div class="mobile-services-panel" id="mobileServicesPanel" inert>
          <p class="mobile-services-group-title">Digital Marketing</p>
          ${dmServices
          .map(
            (s) =>
              `<a href="/services/${s.slug}/" class="${activeServiceSlug === s.slug ? 'active' : ''}">${esc(s.name)}</a>`
          )
          .join('')}
          <p class="mobile-services-group-title" style="color:var(--color-blue);">Graphic Design</p>
          ${gdServices
          .map(
            (s) =>
              `<a href="/services/${s.slug}/" class="${activeServiceSlug === s.slug ? 'active' : ''}">${esc(s.name)}</a>`
          )
          .join('')}
          <a href="/services/" style="font-weight:800;margin-top:0.25rem;">All Services →</a>
        </div>
      </li>`;
    }
    return `<li><a href="${href}" class="mobile-drawer-link${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`;
  }).join('');

  return `<header class="scrapbook-header" id="navbar">
  <div class="container">
    <div class="header-nav-row">
      <a href="/" class="brand-stamp" aria-label="Rizal Rahman Home">RIZAL<span class="brand-dot">★</span></a>
      <nav class="primary-desktop-nav" aria-label="Primary Navigation">
        <ul class="nav-links-list">${desktopNav}</ul>
      </nav>
      <div class="header-actions">
        <button type="button" class="theme-toggle-btn" id="theme-toggle-btn" aria-label="Switch to dark mode" aria-pressed="false" title="Toggle Dark / Light Mode">
          <span class="theme-icon-sun" aria-hidden="true">☀️</span>
          <span class="theme-icon-moon" aria-hidden="true">🌙</span>
        </button>
        <a href="${navWa}" target="_blank" rel="noopener noreferrer" class="header-cta-btn">Get a Quote <span aria-hidden="true">✎</span></a>
      </div>
      <button type="button" class="mobile-nav-toggle" id="mobileMenuBtn" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobileNavDrawer">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
  <nav class="mobile-nav-drawer" id="mobileNavDrawer" aria-label="Mobile Navigation" inert>
    <ul class="mobile-drawer-list">
      ${mobileLinks}
    </ul>
    <div style="margin-top:1rem;">
      <a href="${navWa}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary" style="width:100%;">Get a Free Consultation →</a>
    </div>
  </nav>
</header>`;
}

function footerHtml(isArabic = false) {
  const footWa = isArabic ? waLinkAr() : waLink();
  return `<footer class="scrapbook-footer">
  <div class="container">
    <div class="seo-footer-grid">
      <div>
        <div class="footer-stamp-mark" style="margin-bottom:0.65rem;">
          <a href="/" class="footer-home-link" aria-label="Rizal Rahman Home">RIZAL RAHMAN</a>
        </div>
        <p style="font-weight:700;color:var(--ink-primary);">${isArabic ? 'ريزال رحمن · مستشار تسويق رقمي مستقل' : 'Rizal Rahman · Freelance Digital Marketing Consultant'}</p>
        <p>${isArabic ? 'أخدم الدمام والخبر والظهران والرياض في السعودية (أعمل عن بُعد من كيرالا، الهند) · ' : 'Freelance digital marketing consultant serving Dammam, Khobar, Dhahran and Riyadh, Saudi Arabia · '}<a href="${footWa}" target="_blank" rel="noopener noreferrer">${isArabic ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}</a></p>
        <p>${isArabic ? 'ساعات العمل: الأحد إلى الخميس، 09:00–17:00 بتوقيت السعودية (AST)' : `Working hours: ${esc(SITE.workingOverlap)}`}</p>
        <p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>
        <div class="social-media-wrap">
          <p class="social-media-heading">${isArabic ? 'وسائل التواصل الاجتماعي' : 'Social Media'}</p>
          <div class="social-media-row">
            <a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener" aria-label="Rizal Rahman on LinkedIn" title="LinkedIn" class="social-icon-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg></a>
            <a href="${esc(SITE.instagram)}" target="_blank" rel="noopener" aria-label="Rizal Rahman on Instagram" title="Instagram" class="social-icon-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg></a>
            <a href="https://www.facebook.com/meet.rizal" target="_blank" rel="noopener" aria-label="Rizal Rahman on Facebook" title="Facebook" class="social-icon-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z"/></svg></a>
            <a href="https://x.com/rizalra96374963" target="_blank" rel="noopener" aria-label="Rizal Rahman on X" title="X" class="social-icon-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a>
            ${gbpLinkHtml()}
          </div>
        </div>
      </div>
      <div>
        <h2 class="footer-col-heading">${isArabic ? 'التنقل' : 'Navigation'}</h2>
        <ul>
          ${NAV_LINKS.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}
          ${isArabic
      ? '<li><a href="/" hreflang="en" style="color:var(--color-pink);font-weight:700;">English (EN) →</a></li>'
      : '<li><a href="/ar/" hreflang="ar" style="color:var(--color-pink);font-weight:700;">النسخة العربية (AR) →</a></li>'}
        </ul>
      </div>
      <div>
        <h2 class="footer-col-heading">${isArabic ? 'الخدمات' : 'Services'}</h2>
        <ul>
          ${SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.name)}</a></li>`).join('')}
        </ul>
      </div>
    </div>
    <p class="f-copy">© ${new Date().getFullYear()} ${esc(SITE.name)} · ${isArabic ? 'مستشار تسويق رقمي مستقل.' : 'Freelance Digital Marketing Consultant.'}</p>
  </div>
</footer>`;
}

function layout({
  pathName,
  activeNav = pathName,
  activeServiceSlug = '',
  title,
  description,
  ogDescription = null,
  ogSiteName = null,
  body,
  graph = [],
  crumbs = null,
  ogImage = null,
  ogImageAlt = null,
  ogType = 'website',
  ogLocale = 'en_US',
  htmlLang = 'en',
  dir = '',
  alternateLinks = [],
  noindex = false,
  robots = null,
  lastmod = null,
  preserveTitle = false,
  extraHead = '',
  extraScripts = '',
}) {
  if (!noindex && pathName !== '/404') {
    sitemap.push({ loc: abs(pathName), lastmod: lastmod || today });
  }
  // Titles: max 60 characters unless explicitly preserved. Drop ", Saudi Arabia" first, then " | Rizal Rahman".
  if (!preserveTitle) {
    if (title.length > 60) title = title.replace(', Saudi Arabia', '');
    if (title.length > 60) title = title.replace(/ \| Rizal Rahman$/, '');
    if (title.length > 60) {
      warnings.push(`Title over 60 characters on ${pathName}: "${title}"`);
      title = title.slice(0, 57).trimEnd() + '...';
    }
  }
  if (description.length > 160) description = description.slice(0, 157).trimEnd() + '...';

  const canonical = abs(pathName);
  const robotsValue = robots || (noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
  const hreflangTags = alternateLinks
    .map(([langCode, hrefUrl]) => `<link rel="alternate" hreflang="${esc(langCode)}" href="${esc(hrefUrl)}">`)
    .join('\n');
  const crumbHtml = crumbs
    ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs
      .map(([n, p], i) =>
        i === crumbs.length - 1
          ? `<li aria-current="page">${esc(n)}</li>`
          : `<li><a href="${p}">${esc(n)}</a></li>`
      )
      .join('')}</ol></nav>`
    : '';
  if (crumbs) graph = [...graph, breadcrumbLd(crumbs)];

  const img = ogImage || abs(SITE.ogImage || SITE.portrait);
  const imgAlt = ogImageAlt || `${title} — ${SITE.name}`;
  const ogDesc = (ogDescription || description).slice(0, 199);
  const siteName = ogSiteName || SITE.brand;
  const gtmHead = SITE.gtmId
    ? `<!-- Google Tag Manager (delayed until interaction, idle, or 3s fallback) -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];var loaded=false;function load(){if(loaded)return;loaded=true;w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}['pointerdown','keydown','scroll','touchstart'].forEach(function(ev){w.addEventListener(ev,load,{once:true,passive:true});});if(d.readyState==='complete'){setTimeout(load,1800);}else{w.addEventListener('load',function(){setTimeout(load,1800);},{once:true});}setTimeout(load,3000);})(window,document,'script','dataLayer','${esc(SITE.gtmId)}');</script>\n<!-- End Google Tag Manager -->\n`
    : '';
  const gtmBody = SITE.gtmId
    ? `<!-- Google Tag Manager (noscript) -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${esc(SITE.gtmId)}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n<!-- End Google Tag Manager (noscript) -->\n`
    : '';

  return `<!DOCTYPE html>
<html lang="${esc(htmlLang)}"${dir ? ` dir="${esc(dir)}"` : ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${gtmHead}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${pathName !== '/404' ? `<link rel="canonical" href="${canonical}">\n` : ''}${hreflangTags ? hreflangTags + '\n' : ''}<meta name="robots" content="${robotsValue}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(siteName)}">
<meta property="og:locale" content="${esc(ogLocale === 'en_GB' ? 'en_US' : ogLocale)}">
<meta property="og:locale:alternate" content="${esc(ogLocale === 'ar_SA' ? 'en_US' : 'ar_SA')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(ogDesc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imgAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(ogDesc)}">
<meta name="twitter:image" content="${img}">
${SITE.googleVerification ? `<meta name="google-site-verification" content="${esc(SITE.googleVerification)}">` : ''}
${SITE.bingVerification ? `<meta name="msvalidate.01" content="${esc(SITE.bingVerification)}">` : ''}
<meta name="theme-color" content="#FAF8F5">
<link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/images/favicon.png">
<link rel="apple-touch-icon" sizes="180x180" href="/images/apple-touch-icon.png">
${dir === 'rtl'
      ? `<link rel="preload" as="font" type="font/woff2" href="/fonts/cairo-arabic.woff2" crossorigin>`
      : `<link rel="preload" as="font" type="font/woff2" href="/fonts/fredoka-latin.woff2" crossorigin>\n<link rel="preload" as="font" type="font/woff2" href="/fonts/plus-jakarta-sans-latin.woff2" crossorigin>`}
<style id="critical-css">${criticalInnerMin}</style>
<link rel="stylesheet" href="/css/inner.bundle.min.css?v=${ASSET_V}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="/css/inner.bundle.min.css?v=${ASSET_V}"></noscript>
<script>${themeInlineJs}</script>
${extraHead}
${graph.length ? ldScript(graph) : ''}
</head>
<body class="seo-page" data-wa="${esc(WA_NUMBER)}" data-email="${esc(SITE.email)}" data-apps-script-url="${esc(SITE.appsScriptUrl)}">
${gtmBody}<a class="skip" href="#main">Skip to content</a>
${headerHtml(activeNav, activeServiceSlug, dir === 'rtl')}
<main id="main">
${crumbHtml}
${body}
</main>
${footerHtml(dir === 'rtl')}
${extraScripts}
<script src="/assets/section-doodles.js?v=${ASSET_V}" defer></script>
<script src="/js/lenis-init.js?v=${ASSET_V}" defer></script>
<script src="/js/site.js?v=${ASSET_V}" defer></script>
</body>
</html>`;
}

function ctaBandHtml(
  heading = 'Ready to grow your brand?',
  sub = 'Tell me what you are working on—paid ads, creative systems, or SEO—and I will share clear next steps.',
  _unusedWaText = '',
  doodle = 'rocket'
) {
  return `<section class="page-section">
  <div class="wrap">
    <div class="cta-band">
      <div class="washi-tape tape-tr tape-pink"></div>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;">
        <div style="max-width:680px;">
          <h2>${esc(heading)}</h2>
          <p class="lead">${esc(sub)}</p>
          <div class="cta-row">
            <a class="btn-scrapbook-primary" href="${waLink()}" target="_blank" rel="noopener noreferrer">Get a Free Consultation →</a>
            <a class="btn-scrapbook-secondary" href="/contact/">Send a Quick Note ✎</a>
          </div>
        </div>
        <div style="align-self:center;">${doodleSvg(doodle, 68)}</div>
      </div>
    </div>
  </div>
</section>`;
}

function faqAccordionHtml(faqs, heading = 'Frequently Asked Questions') {
  return `<div class="faq-accordion-list">
  ${faqs
      .map(
        ([q, a], idx) => `<details class="paper-card faq-accordion-item"${idx === 0 ? ' open' : ''}>
    <summary class="faq-accordion-summary">
      <h3>${esc(q)}</h3>
      <span class="faq-doodle-toggle" aria-hidden="true"></span>
    </summary>
    <p class="faq-accordion-answer">${renderRichText(a)}</p>
  </details>`
      )
      .join('')}
</div>`;
}

// ── 2. About Page (/about/) ──────────────────────────────────
function buildAboutPage() {
  const brandCards = BRANDS.map(
    (b) => `<article class="brand-paper-card">
      <div class="washi-tape tape-center ${esc(b.tapeClass)}"></div>
      <div class="card-top-row">
        <span class="eyebrow-pill ${esc(b.accent)}">${b.flag} ${esc(b.country)}</span>
        <span class="card-doodle-badge ${esc(b.accent)}">${doodleSvg(b.doodle, 24)}</span>
      </div>
      <h3>${esc(b.name)}</h3>
      <p style="font-family:var(--font-mono);font-size:0.78rem;font-weight:700;color:var(--color-pink);margin:0;">${esc(b.industry)}</p>
      ${isRealValue(b.services) ? `<p style="margin:0;font-size:0.94rem;color:var(--ink-secondary);line-height:1.55;"><strong>Services:</strong> ${esc(b.services)}</p>` : ''}
      ${isRealValue(b.result) ? `<div class="project-result-pill">Result: ${esc(b.result)}</div>` : ''}
    </article>`
  ).join('');

  const platformBadges = PLATFORMS.map(
    (p) => `<div class="paper-card" style="padding:1.1rem 1.2rem;">
      <span class="eyebrow-pill ${esc(p.accent)}">${esc(p.name)}</span>
      <p style="margin-top:0.35rem;">${esc(p.detail)}</p>
    </div>`
  ).join('');

  const skillsHtml = ABOUT.skills
    .map(
      (grp) => `<div class="paper-card">
        <h3>${esc(grp.group)}</h3>
        <ul class="checklist-ul" style="margin-top:0.5rem;">
          ${grp.items.map((it) => `<li><span class="check-dot">✓</span><span>${esc(it)}</span></li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  const industriesHtml = INDUSTRIES.map(
    ([title, desc]) => `<div class="paper-card">
      <h3>${esc(title)}</h3>
      <p>${esc(desc)}</p>
    </div>`
  ).join('');

  const body = `
<section class="page-section">
  <div class="wrap">
    <div class="mp-hero-grid" style="align-items:start;">
      <div>
        <span class="eyebrow-pill pink">About Rizal Rahman</span>
        <h1>${esc(ABOUT.h1)}</h1>
        <p class="lead">${esc(ABOUT.lead)}</p>
        <div style="margin-top:1.2rem;display:grid;gap:0.9rem;color:var(--ink-secondary);line-height:1.7;">
          ${ABOUT.paragraphs.map((p) => `<p style="margin:0;">${renderRichText(p)}</p>`).join('')}
        </div>
        <div class="cta-row">
          <a href="/services/" class="btn-scrapbook-primary">Explore My Services →</a>
          <a href="/contact/" class="btn-scrapbook-secondary">Get in Touch ✎</a>
        </div>
      </div>
      <div style="display:grid;gap:1.35rem;">
        <div class="mp-hero-card">
          <div class="washi-tape tape-tl tape-pink"></div>
          ${portraitPictureHtml({ alt: 'Rizal Rahman – Digital Marketer & Graphic Designer' })}
          <div class="mp-hero-caption">
            <span>Kerala, India → Dammam, Saudi Arabia Remote</span>
            <span>Monochrome FX</span>
          </div>
        </div>
        <div class="paper-card hide-filler-mobile" style="padding:1.25rem 1.35rem;">
          <div class="card-top-row">
            <span class="eyebrow-pill blue">How I Work</span>
            <span class="card-doodle-badge blue">${doodleSvg('sparkle', 22)}</span>
          </div>
          <h2 class="card-h3-style">3-Step Collaboration</h2>
          <ul class="checklist-ul" style="margin-top:0.45rem;font-size:0.9rem;">
            <li><span class="check-dot">1</span><span><strong>Audit:</strong> Check offer, tracking &amp; current funnel.</span></li>
            <li><span class="check-dot">2</span><span><strong>Launch:</strong> Build ad creatives &amp; clean campaigns.</span></li>
            <li><span class="check-dot">3</span><span><strong>Optimise:</strong> Weekly updates during Sun–Thu AST hours.</span></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill blue">Skills &amp; Platforms</span>
      <h2>What I Work With Daily</h2>
    </div>
    <div class="mp-grid-2" style="margin-bottom:1.5rem;">${skillsHtml}</div>
    <div class="mp-grid-4">${platformBadges}</div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill yellow">Client Experience</span>
      <h2>Brands I’ve Worked With</h2>
      <p class="lead">Trusted by healthcare, training, retail, and consumer brands across Saudi Arabia and India, serving businesses in Dammam and the Eastern Province.</p>
    </div>
    <div class="brands-cards-grid">${brandCards}<article class="brand-paper-card hide-filler-mobile">
      <div class="washi-tape tape-center tape-yellow"></div>
      <div class="card-top-row">
        <span class="eyebrow-pill yellow">🇸🇦 Dammam &amp; KSA</span>
        <span class="card-doodle-badge yellow">${doodleSvg('rocket', 24)}</span>
      </div>
      <h3>Your Business Next?</h3>
      <p style="font-family:var(--font-mono);font-size:0.78rem;font-weight:700;color:var(--color-pink);margin:0;">Direct Freelance Collaboration</p>
      <p style="margin:0;font-size:0.94rem;color:var(--ink-secondary);line-height:1.55;">Looking for hands-on Meta, TikTok, Snapchat, or Google Ads paired with custom creative? Let’s review your goals directly.</p>
      <a href="/contact/" class="paper-card-link-cta" style="margin-top:auto;">Start a Conversation →</a>
    </article></div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill mint">Sectors</span>
      <h2>Industries I Help Grow</h2>
    </div>
    <div class="mp-grid-3">${industriesHtml}</div>
  </div>
</section>

<section class="page-section">
  <div class="wrap" style="max-width:960px;">
    <span class="eyebrow-pill">Experience</span>
    <h2>Background</h2>
    <div class="mp-grid-2" style="margin-top:1.1rem;">
      ${ABOUT.timeline
      .map(
        ([yr, role]) => `<div class="paper-card">
        <span class="eyebrow-pill">${esc(yr)}</span>
        <p style="margin-top:0.5rem;color:var(--ink-primary);font-weight:700;">${renderRichText(role)}</p>
      </div>`
      )
      .join('')}
    </div>
  </div>
</section>

${ctaBandHtml(
        'Want direct, senior help on your next campaign?',
        'Send a quick message on WhatsApp or via the contact form and let’s review your goals.',
        'Hi Rizal, I read your About page and want to discuss working together.'
      )}`;

  return write(
    'about/index.html',
    layout({
      pathName: '/about/',
      activeNav: '/about/',
      title: ABOUT.title,
      description: ABOUT.description,
      ogDescription: ABOUT.ogDescription,
      ogImage: abs('/images/og/about.jpg'),
      ogImageAlt: 'About Rizal Rahman — Digital Marketer & Graphic Designer',
      body,
      crumbs: [['Home', '/'], ['About', '/about/']],
      ogType: 'profile',
      lastmod: fileLastmod('content/pages.mjs'),
      extraHead: `<link rel="preload" as="image" type="image/webp" href="${esc(SITE.portrait)}" imagesrcset="${esc(SITE.portrait.replace(/\.webp$/i, '-480w.webp'))} 480w, ${esc(SITE.portrait)} 800w" imagesizes="(max-width: 860px) 92vw, 440px" fetchpriority="high">`,
      graph: [
        { '@type': 'ProfilePage', '@id': abs('/about/#profilepage'), url: abs('/about/'), name: ABOUT.title, mainEntity: { '@id': personId } },
        personLd(),
      ],
    })
  );
}

// ── 2b. Dammam Landing Page (/freelance-digital-marketing-dammam/) ──
function buildDammamLandingPage(blogCards = []) {
  const pathName = '/freelance-digital-marketing-dammam/';
  const pageH1 = 'Freelance Digital Marketing Consultant in Dammam';
  const pageTitle = 'Freelance Digital Marketer in Dammam, Saudi Arabia | Rizal Rahman';
  const pageDesc =
    'Hire a freelance digital marketing consultant in Dammam, Saudi Arabia. Meta, Snapchat, TikTok & Google Ads, SEO and design for Saudi businesses.';

  const dammamFaqs = [
    [
      'How much does a freelance digital marketer cost in Dammam?',
      'Fees depend on the platforms, campaign count and creative volume you need. After a free 15-minute call, I quote a fixed monthly management fee in SAR in writing. Your ad budget goes directly to Meta, Snapchat, TikTok or Google from your own ad account, with no agency mark-up and month-to-month terms.',
    ],
    [
      'Snapchat or Meta: which is better for leads in Saudi Arabia?',
      'Both perform well depending on what you sell. Meta (Facebook and Instagram) offers strong audience control and qualifying Instant Forms for clinics, training centres and service firms. Snapchat reaches younger Saudi shoppers efficiently for visual retail and furniture offers. Many businesses test both with modest budgets before scaling the winner.',
    ],
    [
      'Can you run ads in Arabic and English?',
      'Yes. I structure separate Arabic and English ad sets with tailored creatives and landing journeys so each audience sees messaging in their preferred language. I manage targeting, design and tracking for both, while Arabic ad copy is written or reviewed by a native Arabic speaker from your team or a translator.',
    ],
    [
      'How do you work with Dammam clients remotely?',
      'I work remotely from Kerala, India and keep fixed overlap with Saudi working hours, Sunday to Thursday, 09:00–17:00 AST. Day-to-day updates happen on WhatsApp and email, strategy calls run on Google Meet or Zoom, and every ad account, pixel and GA4 property stays 100% owned by your business.',
    ],
    [
      'How quickly will I get leads?',
      'Paid social and Google Search campaigns often bring the first enquiries within a few days once tracking is verified and ads pass review. The first two to four weeks are a structured testing phase to identify winning audiences and creatives, after which cost per lead becomes steadier and easier to forecast.',
    ],
    [
      'Do you design the ad creatives?',
      'Yes. I design the static graphics, carousels and 9:16 vertical videos for Meta, Snapchat and TikTok myself alongside managing the media buying. Having strategy and design under one roof means fresh ad hooks can be designed, launched and tested the same week without waiting on an external designer.',
    ],
  ];

  const blogLinksHtml = blogCards.length
    ? blogCards
        .slice(0, 3)
        .map((c) => `<li><a href="/blog/${esc(c.slug)}/" style="color:var(--ink-primary);text-decoration:underline;font-weight:600;">${esc(c.title)}</a></li>`)
        .join('')
    : '<li><a href="/blog/" style="color:var(--ink-primary);text-decoration:underline;font-weight:600;">Read practical digital marketing guides on the blog</a></li>';

  const body = `
<section class="page-section">
  <div class="wrap">
    <div class="mp-hero-grid" style="align-items:start;">
      <div>
        <span class="eyebrow-pill pink">Dammam · Eastern Province · Saudi Arabia</span>
        <h1>${esc(pageH1)}</h1>
        <p class="lead">I'm Rizal Rahman, a freelance digital marketing consultant in Dammam, Saudi Arabia working remotely from Kerala, India during Saudi business hours (Sunday to Thursday, 09:00–17:00 AST). I plan and run Meta, Snapchat, TikTok and Google Ads, SEO and graphic design for Saudi businesses that want measurable enquiries rather than vanity metrics.</p>
        <div class="cta-row">
          <a href="${waLink()}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary">Message on WhatsApp →</a>
          <a href="/contact/" class="btn-scrapbook-secondary">Send a Quick Note ✎</a>
        </div>
      </div>
      <div class="mp-hero-card">
        <div class="washi-tape tape-tl tape-yellow"></div>
        ${portraitPictureHtml({ alt: 'Rizal Rahman, freelance digital marketing consultant in Dammam' })}
        <div class="mp-hero-caption">
          <span>Remote · Sun–Thu 09:00–17:00 AST</span>
          <span>Meta · Snap · TikTok · Google</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="longform-prose">
      <article class="longform-block">
        <h2>Why Dammam businesses hire a freelance marketer</h2>
        <p>Hiring a freelance digital marketing consultant in Dammam gives you direct access to the specialist who actually builds your campaigns, at a lower monthly fee than a traditional agency. You get fast WhatsApp communication during Saudi working hours and month-to-month flexibility with zero agency account-manager layers.</p>
        <p>With an agency, junior staff often run your account while your fee covers office overhead. Working directly with me keeps strategy, media buying, tracking and creatives together, with replies within one business day (Sunday to Thursday, 09:00–17:00 AST). I bring four-plus years in creative project management at Monochrome FX and about one year of hands-on paid-ads management for Saudi clients.</p>
      </article>
    </div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <span class="eyebrow-pill blue">What I Handle</span>
    <h2>Services</h2>
    <p class="lead" style="max-width:780px;margin-bottom:1.5rem;">I provide paid social ads, Google Search PPC, SEO, lead-generation funnels and graphic design for clinics, training centres, retail and real estate across Saudi Arabia. Every campaign runs inside accounts your business owns.</p>
    <div class="mp-grid-3">
      <div class="paper-card">
        <h3><a href="/services/meta-ads/" style="text-decoration:underline;">Meta Ads (Facebook &amp; Instagram)</a></h3>
        <p>Prospecting, retargeting and Instant Form campaigns with Pixel and Conversions API tracking. Built for clinics and training centres needing steady WhatsApp chats and consultations.</p>
      </div>
      <div class="paper-card">
        <h3><a href="/services/tiktok-snapchat-ads/" style="text-decoration:underline;">Snapchat Ads</a></h3>
        <p>Mobile-first 9:16 campaigns and native Snapchat Lead Ads for Saudi shoppers. Well suited to furniture showrooms, retail promotions and local consumer offers.</p>
      </div>
      <div class="paper-card">
        <h3><a href="/services/tiktok-snapchat-ads/" style="text-decoration:underline;">TikTok Ads</a></h3>
        <p>Vertical video hooks, Pixel tracking and Instant Forms built to capture mobile enquiries. Creative angles rotate regularly so cost per lead stays controlled.</p>
      </div>
      <div class="paper-card">
        <h3><a href="/services/google-ads/" style="text-decoration:underline;">Google Ads</a></h3>
        <p>High-intent Search campaigns with tight ad groups, weekly negative keywords and GA4 tracking. Captures ready buyers searching for clinics, courses or real estate.</p>
      </div>
      <div class="paper-card">
        <h3><a href="/services/seo/" style="text-decoration:underline;">SEO &amp; Local Search</a></h3>
        <p>Technical fixes, structured service pages, JSON-LD schema and Google Business Profile tuning to earn steady organic enquiries without empty ranking promises.</p>
      </div>
      <div class="paper-card">
        <h3><a href="/services/ad-creatives/" style="text-decoration:underline;">Graphic Design &amp; Ad Creatives</a></h3>
        <p>Static ads, Instagram carousels, 9:16 cuts and reusable templates built for mobile screens. Pairing design with paid media lets us test new hooks fast.</p>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <span class="eyebrow-pill yellow">Real Client Experience</span>
    <h2>Saudi clients I've worked with</h2>
    <p class="lead" style="max-width:780px;margin-bottom:1.5rem;">I have run paid social and lead-generation campaigns for Saudi brands in healthcare, training and furniture retail.</p>
    <div class="mp-grid-3 grid-balance-3">
      <article class="paper-card">
        <span class="eyebrow-pill pink">Healthcare · Meta Ads</span>
        <h3>Response Plus Medical (Saudi RPM)</h3>
        <p><strong>Work handled:</strong> Segmented Meta lead campaigns, homecare outreach, Instant Forms, ad creatives and SEO support.</p>
        <!-- TODO: add verified client results for Response Plus Medical / Saudi RPM -->
        <p style="font-family:var(--font-mono);font-size:0.82rem;color:var(--ink-secondary);"><strong>Results:</strong> Pending client confirmation.</p>
      </article>
      <article class="paper-card">
        <span class="eyebrow-pill blue">Medical Training · Meta Ads</span>
        <h3>Prometheus Training Center KSA</h3>
        <p><strong>Work handled:</strong> Meta lead ads for CPR and medical certification courses with qualifying forms and custom creatives.</p>
        <!-- TODO: add verified client results for Prometheus Training Center KSA -->
        <p style="font-family:var(--font-mono);font-size:0.82rem;color:var(--ink-secondary);"><strong>Results:</strong> Pending client confirmation.</p>
      </article>
      <article class="paper-card">
        <span class="eyebrow-pill purple">Furniture · TikTok &amp; Snapchat</span>
        <h3>Al Kharj Furniture</h3>
        <p><strong>Work handled:</strong> TikTok Ads strategy, 9:16 video hooks and campaign management plus Snapchat lead ads for showroom enquiries.</p>
        <!-- TODO: add verified client results for Al Kharj Furniture -->
        <p style="font-family:var(--font-mono);font-size:0.82rem;color:var(--ink-secondary);"><strong>Results:</strong> Pending client confirmation.</p>
      </article>
    </div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="mp-grid-2">
      <div class="paper-card">
        <span class="eyebrow-pill mint" style="align-self:flex-start;">Coverage</span>
        <h2>Areas I serve</h2>
        <p>I work remotely from Kerala, India with businesses across Dammam, Khobar, Dhahran, Jubail, Riyadh and Al Kharj, with no physical office in Saudi Arabia. Remote collaboration keeps retainers lean with live Sunday–Thursday, 09:00–17:00 AST overlap.</p>
      </div>
      <div class="paper-card">
        <span class="eyebrow-pill yellow" style="align-self:flex-start;">Transparent Retainers</span>
        <h2>Pricing in SAR</h2>
        <p>Monthly retainers are quoted as a fixed fee in SAR after a free 15-minute call, with ad spend paid directly to Meta, Snapchat, TikTok or Google from your own card.</p>
        <!-- TODO: add confirmed SAR pricing ranges from Rizal before publishing -->
        <p>Work runs month to month. Message me on WhatsApp or via the <a href="/contact/" style="color:var(--color-pink);font-weight:700;text-decoration:underline;">contact page</a> for your SAR quote.</p>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <span class="eyebrow-pill">Simple 5-Step Flow</span>
    <h2>How working together works</h2>
    <p class="lead" style="max-width:780px;margin-bottom:1.25rem;">Getting started takes five clear steps from your first WhatsApp message to your monthly performance report, with most campaigns launching within a few business days once account access is ready.</p>
    <div class="process-steps-row">
      <div class="process-step-card">
        <span class="process-step-num pink">01</span>
        <h3>WhatsApp</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">Share your business, target cities and goal on WhatsApp or via the contact form.</p>
      </div>
      <div class="process-step-card">
        <span class="process-step-num blue">02</span>
        <h3>Free 15-Min Call</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">We review your current ad accounts, tracking and offer on Google Meet or Zoom.</p>
      </div>
      <div class="process-step-card">
        <span class="process-step-num yellow">03</span>
        <h3>Plan</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">You receive a clear channel plan, creative outline and fixed monthly quote in SAR.</p>
      </div>
      <div class="process-step-card">
        <span class="process-step-num mint">04</span>
        <h3>Launch</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">Tracking, ad creatives and segmented campaigns go live inside accounts you own.</p>
      </div>
      <div class="process-step-card">
        <span class="process-step-num pink">05</span>
        <h3>Monthly Report</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">Plain-English reporting on leads, cost per lead and next month's creative tests.</p>
      </div>
    </div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill">Answers</span>
      <h2>FAQ</h2>
      <p class="lead">Straightforward answers to the most common questions Saudi business owners ask before hiring a freelance digital marketing consultant in Dammam.</p>
    </div>
    ${faqAccordionHtml(dammamFaqs)}
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="cta-band">
      <div class="washi-tape tape-tr tape-pink"></div>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;">
        <div style="max-width:680px;">
          <h2>Start with a free 15-minute consultation</h2>
          <p class="lead">Message me directly on WhatsApp or send a quick project note through the contact form and I will reply within one business day with honest next steps.</p>
          <div class="cta-row">
            <a class="btn-scrapbook-primary" href="${waLink()}" target="_blank" rel="noopener noreferrer">Message on WhatsApp →</a>
            <a class="btn-scrapbook-secondary" href="/contact/">Open Contact Form ✎</a>
          </div>
        </div>
        <div style="align-self:center;">${doodleSvg('rocket', 68)}</div>
      </div>
    </div>
    <div class="paper-card" style="margin-top:1.75rem;">
      <p style="margin:0;">Explore more: <a href="/" style="color:var(--color-pink);font-weight:700;text-decoration:underline;">Rizal Rahman Homepage</a> · <a href="/services/" style="color:var(--color-pink);font-weight:700;text-decoration:underline;">All Services</a> · <a href="/contact/" style="color:var(--color-pink);font-weight:700;text-decoration:underline;">Contact</a></p>
      <ul style="margin:0.65rem 0 0 1.2rem;display:grid;gap:0.35rem;">${blogLinksHtml}</ul>
    </div>
  </div>
</section>`;

  const graph = [
    {
      '@type': 'WebPage',
      '@id': abs(pathName + '#webpage'),
      url: abs(pathName),
      name: pageTitle,
      description: pageDesc,
      isPartOf: { '@id': websiteId },
      about: { '@id': serviceId },
    },
    {
      '@type': 'Service',
      '@id': abs(pathName + '#service'),
      name: pageH1,
      description: pageDesc,
      url: abs(pathName),
      provider: { '@id': serviceId },
      areaServed: [
        { '@type': 'City', name: 'Dammam', containedInPlace: { '@type': 'Country', name: 'Saudi Arabia' } },
        { '@type': 'Country', name: 'Saudi Arabia' },
      ],
    },
  ];

  return write(
    'freelance-digital-marketing-dammam/index.html',
    layout({
      pathName,
      activeNav: pathName,
      title: pageTitle,
      preserveTitle: true,
      description: pageDesc,
      ogDescription: pageDesc,
      ogImage: abs('/images/og/home.jpg'),
      ogImageAlt: 'Rizal Rahman, freelance digital marketing consultant in Dammam',
      body,
      crumbs: [
        ['Home', '/'],
        ['Freelance Digital Marketing in Dammam', pathName],
      ],
      lastmod: today,
      extraHead: `<link rel="preload" as="image" type="image/webp" href="${esc(SITE.portrait)}" imagesrcset="${esc(SITE.portrait.replace(/\.webp$/i, '-480w.webp'))} 480w, ${esc(SITE.portrait)} 800w" imagesizes="(max-width: 860px) 92vw, 440px" fetchpriority="high">`,
      graph,
    })
  );
}

// ── 3. Services Overview (/services/) ────────────────────────
function buildServicesOverviewPage() {
  const dmCards = SERVICES.filter((s) => s.group === 'digital-marketing');
  const gdCards = SERVICES.filter((s) => s.group === 'graphic-design');

  const renderCards = (list) =>
    `<div class="mp-grid-3${list.length === 3 ? ' grid-balance-3' : ''}">${list
      .map(
        (s) => `<article class="paper-card" onclick="if(!event.target.closest('a'))location.href='/services/${s.slug}/'" style="cursor:var(--cursor-pointer,pointer);">
          <div class="washi-tape tape-tr ${esc(s.tapeClass)}"></div>
          <div class="card-top-row">
            <span class="eyebrow-pill ${esc(s.accent)}">${esc(s.eyebrow)}</span>
            <span class="card-doodle-badge ${esc(s.accent)}">${doodleSvg(s.doodle, 26)}</span>
          </div>
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.hubSummary || s.summary)}</p>
          <a href="/services/${s.slug}/" class="paper-card-link-cta">${esc(s.dammamAnchor || `${s.name} in Dammam`)} →</a>
        </article>`
      )
      .join('')}</div>`;

  const body = `
<section class="page-section services-scrapbook-section" id="services-overview">
  <div class="services-stage-container wrap" style="position:relative;">
    <div id="services-doodle-stage" class="services-doodle-layer is-active" aria-hidden="true"></div>
    <div class="section-head-center" style="position:relative;z-index:2;">
      <span class="eyebrow-pill pink">${SERVICES.length} Dedicated Services · Dammam, Saudi Arabia &amp; Beyond</span>
      <h1>Digital Marketing Services in Dammam, Saudi Arabia</h1>
      <p class="lead">Direct freelance digital marketing and design services built for businesses across Dammam, Al Khobar, Dhahran, Jubail, and the wider Eastern Province. Switch categories below or open any service for deliverables, process, and FAQs.</p>
    </div>

    <div class="filter-tabs-bar" role="tablist" aria-label="Service Categories" style="position:relative;z-index:2;">
      <button type="button" class="filter-tab-btn active" id="tab-digital-marketing" role="tab" aria-selected="true" aria-controls="panel-digital-marketing" data-service-tab="digital-marketing">📢 Digital Marketing (${dmCards.length})</button>
      <button type="button" class="filter-tab-btn" id="tab-graphic-design" role="tab" aria-selected="false" aria-controls="panel-graphic-design" data-service-tab="graphic-design">🎨 Graphic Design (${gdCards.length})</button>
    </div>

    <div id="panel-digital-marketing" role="tabpanel" aria-labelledby="tab-digital-marketing" data-service-panel="digital-marketing" class="active" style="position:relative;z-index:2;">
      <h2 class="sr-only">Digital Marketing Services</h2>
      <p style="text-align:center;color:var(--ink-secondary);margin-bottom:1.5rem;">${esc(SERVICE_GROUPS[0].tagline)}</p>
      ${renderCards(dmCards)}
    </div>

    <div id="panel-graphic-design" role="tabpanel" aria-labelledby="tab-graphic-design" data-service-panel="graphic-design" hidden style="position:relative;z-index:2;">
      <h2 class="sr-only">Graphic Design Services</h2>
      <p style="text-align:center;color:var(--ink-secondary);margin-bottom:1.5rem;">${esc(SERVICE_GROUPS[1].tagline)}</p>
      ${renderCards(gdCards)}
    </div>
  </div>
</section>

${ctaBandHtml(
    'Not sure which channel to prioritise first?',
    'Tell me your business model and target audience in Dammam, Saudi Arabia and I will recommend the sharpest starting mix.',
    "Hi Rizal, can you help me choose the right marketing or design service?"
  )}`;

  return write(
    'services/index.html',
    layout({
      pathName: '/services/',
      activeNav: '/services/',
      title: 'Digital Marketing Services Dammam, Saudi Arabia | Rizal Rahman',
      description:
        'Explore digital marketing services Dammam, Saudi Arabia businesses use: Meta, Google & TikTok ads, SEO, lead gen, social media & design. Request a free audit.',
      ogDescription:
        'Compare all nine freelance marketing and design services from Rizal Rahman — paid social, Google Search, SEO, lead funnels, creatives and print.',
      ogImage: abs('/images/og/services.jpg'),
      ogImageAlt: 'Services: Ads, SEO & Design — Rizal Rahman',
      body,
      crumbs: [['Home', '/'], ['Services', '/services/']],
      lastmod: fileLastmod('content/services.mjs'),
      graph: [personLd(), professionalServiceLd()],
      extraScripts: `<script src="/js/service-doodles.js?v=${ASSET_V}" defer></script>`,
    })
  );
}

// ── 4. Individual Service Pages (/services/<slug>/) ────
function buildServiceDetailPages() {
  for (const s of SERVICES) {
    const p = `/services/${s.slug}/`;
    const related = PROJECTS.filter((pr) => pr.serviceSlugs.includes(s.slug));
    const otherServices = SERVICES.filter(
      (other) => other.slug !== s.slug && other.group === s.group && !(s.slug === 'lead-generation' && other.slug === 'meta-ads')
    ).slice(0, 3);

    const includedHtml = `<ul class="checklist-ul">
      ${s.included.map((item) => `<li><span class="check-dot">✓</span><span>${esc(item)}</span></li>`).join('')}
    </ul>`;

    const whoForHtml = `<div class="mp-grid-3 grid-balance-3">
      ${s.whoFor
        .map(
          (w, idx) => `<div class="paper-card">
        <span class="eyebrow-pill ${esc(s.accent)}">Ideal Fit 0${idx + 1}</span>
        <p style="color:var(--ink-primary);font-weight:600;">${esc(w)}</p>
      </div>`
        )
        .join('')}
    </div>`;

    const processHtml = `<div class="process-steps-row">
      ${s.process
        .map(
          (step, idx) => `<div class="process-step-card">
        <span class="process-step-num ${esc(s.accent)}">0${idx + 1}</span>
        <h3>${esc(step.title)}</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">${esc(step.detail)}</p>
      </div>`
        )
        .join('')}
    </div>`;

    const toolsHtml = `<div class="tools-chip-row">
      ${s.tools
        .map(
          (t) => `<span class="tool-chip"><img src="${esc(t.icon)}" alt="${esc(t.label)} logo" aria-hidden="true" width="22" height="22" loading="lazy" decoding="async"><span>${esc(t.label)}</span></span>`
        )
        .join('')}
    </div>`;

    const relatedCompanionCard = related.length === 1
      ? `<article class="paper-card hide-filler-mobile" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div class="washi-tape tape-tr ${esc(s.tapeClass)}"></div>
          <div>
            <div class="card-top-row">
              <span class="eyebrow-pill ${esc(s.accent)}">How It Runs</span>
              <span class="card-doodle-badge ${esc(s.accent)}">${doodleSvg(s.doodle, 24)}</span>
            </div>
            <h3>3-Step ${esc(s.shortName)} Rollout</h3>
            <ul class="checklist-ul" style="margin-top:0.55rem;">
              ${s.process.slice(0, 3).map((st, idx) => `<li><span class="check-dot">${idx + 1}</span><span><strong>${esc(st.title)}:</strong> ${esc(st.detail)}</span></li>`).join('')}
            </ul>
          </div>
          <a href="/contact/" class="paper-card-link-cta" style="margin-top:1rem;">Discuss a ${esc(s.shortName)} brief →</a>
        </article>`
      : '';

    const relatedGridClass = related.length === 3 ? 'mp-grid-3 grid-balance-3' : `mp-grid-${Math.min(3, Math.max(2, related.length))}`;

    const relatedHtml = related.length
      ? `<section class="page-section page-section-alt">
        <div class="wrap">
          <div class="section-head-row">
            <div>
              <span class="eyebrow-pill blue">Related Work</span>
              <h2>Projects Using ${esc(s.shortName)}</h2>
            </div>
            <a href="/projects/" class="btn-scrapbook-secondary">View All Projects →</a>
          </div>
          <div class="${relatedGridClass}">
            ${related
        .map(
          (pr) => `<article class="paper-card">
              ${projectThumbHtml(pr)}
              <span class="eyebrow-pill${pr.isConcept ? ' purple' : ''}">${esc(pr.isConcept ? (pr.conceptLabel || 'Concept · Own Project') : pr.country)}</span>
              <h3>${esc(pr.client)}</h3>
              ${isRealValue(pr.title) ? `<p>${esc(pr.title)}</p>` : ''}
              ${isRealValue(pr.result) ? `<div class="project-result-pill">Outcome: ${esc(pr.result)}</div>` : ''}
            </article>`
        )
        .join('')}${relatedCompanionCard}
          </div>
        </div>
      </section>`
      : '';

    const faqPairs = s.faqs.map((f) => [f.q, f.a]);

    const sectionsHtml =
      s.sections && s.sections.length
        ? `<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="longform-prose">
      ${s.sections
          .map(
            (sec) => `<article class="longform-block">
        <h2>${esc(sec.heading)}</h2>
        ${sec.answer ? `<p>${renderRichText(sec.answer)}</p>` : ''}${sec.paragraphs.map((para) => `<p>${renderRichText(para)}</p>`).join('')}
      </article>`
          )
          .join('')}
    </div>
  </div>
</section>`
        : '';

    const hasSections = Boolean(sectionsHtml);

    const body = `
<section class="page-section">
  <div class="wrap">
    <div class="mp-hero-grid mp-hero-grid--stretch">
      <div>
        <span class="eyebrow-pill ${esc(s.accent)}">${esc(s.eyebrow)} · Saudi Arabia</span>
        <h1>${esc(s.h1 || `${s.name} in Dammam, Saudi Arabia`)}</h1>
        <p class="lead">${esc(s.promise)}</p>
        <div class="cta-row">
          <a href="${waLink()}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary">Get a ${esc(s.shortName)} Quote on WhatsApp →</a>
          <a href="/contact/" class="btn-scrapbook-secondary">Send Project Brief ✎</a>
        </div>
      </div>
      <div class="paper-card" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div class="washi-tape tape-tr ${esc(s.tapeClass)}"></div>
        <div>
          <div class="card-top-row">
            <span class="eyebrow-pill">At a Glance</span>
            <span class="card-doodle-badge ${esc(s.accent)}">${doodleSvg(s.doodle, 28)}</span>
          </div>
          <h2 class="card-h3-style">${esc(s.cardHeading || s.name)}</h2>
          <p>${esc(s.summary)}</p>
        </div>
        <div style="margin-top:0.85rem;padding-top:0.75rem;border-top:1.5px dashed var(--grid-line);display:grid;gap:0.4rem;">
          <p style="margin:0;font-family:var(--font-mono);font-size:0.76rem;color:var(--ink-secondary);"><strong>Stack:</strong> ${esc(s.tools.map((t) => t.label).join(' · '))}</p>
          <p style="margin:0;font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-primary);">✓ ${esc(s.cardFootnote || 'Work direct with Rizal · Sun–Thu 09:00–17:00 AST')}</p>
        </div>
      </div>
    </div>
  </div>
</section>

${sectionsHtml}

<section class="page-section${hasSections ? '' : ' page-section-alt'}">
  <div class="wrap">
    <div style="max-width:820px;">
      <span class="eyebrow-pill">Deliverables</span>
      <h2>What’s Included</h2>
      <div class="paper-card" style="margin-top:1.1rem;">${includedHtml}</div>
    </div>
  </div>
</section>

<section class="page-section${hasSections ? ' page-section-alt' : ''}">
  <div class="wrap">
    <span class="eyebrow-pill blue">Best Fit</span>
    <h2>Who This Is For</h2>
    <div style="margin-top:1.1rem;">${whoForHtml}</div>
  </div>
</section>

<section class="page-section${hasSections ? '' : ' page-section-alt'}">
  <div class="wrap">
    <span class="eyebrow-pill">4-Step Process</span>
    <h2>How It Works</h2>
    <div style="margin-top:1.25rem;">${processHtml}</div>
  </div>
</section>

<section class="page-section${hasSections ? ' page-section-alt' : ''}">
  <div class="wrap">
    <span class="eyebrow-pill">Stack</span>
    <h2>Platforms &amp; Tools</h2>
    <div style="margin-top:1rem;">${toolsHtml}</div>
  </div>
</section>

${relatedHtml}

<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill">Answers</span>
      <h2>${esc(s.shortName)} FAQs</h2>
    </div>
    ${faqAccordionHtml(faqPairs)}
  </div>
</section>

${ctaBandHtml(
      `Ready to launch ${s.shortName} for your business?`,
      'Message me on WhatsApp or send a project note via the contact page, and I will outline clear next steps.',
      s.whatsappText,
      s.doodle
    )}

<section class="page-section page-section-alt">
  <div class="wrap">
    <h3>More ${esc(s.eyebrow)} Services</h3>
    <div class="mp-grid-${otherServices.length === 2 ? '2' : '3 grid-balance-3'}" style="margin-top:1rem;">
      ${otherServices
        .map(
          (o) => `<a href="/services/${o.slug}/" class="paper-card">
        <h4>${esc(o.name)}</h4>
        <p>${esc(o.cardBlurb || o.shortName)}</p>
        <span class="paper-card-link-cta">Explore ${esc(o.shortName)} →</span>
      </a>`
        )
        .join('')}
    </div>
  </div>
</section>`;

    const graph = [
      {
        '@type': 'Service',
        '@id': abs(p + '#service'),
        serviceType: s.name,
        name: s.h1 || `${s.name} in Dammam, Saudi Arabia`,
        description: s.metaDescription,
        url: abs(p),
        provider: { '@id': serviceId },
        areaServed: AREA_SERVED_LD,
      },
      professionalServiceLd(),
      personLd(),
    ];

    write(
      `services/${s.slug}/index.html`,
      layout({
        pathName: p,
        activeNav: '/services/',
        activeServiceSlug: s.slug,
        title: s.title,
        description: s.metaDescription,
        ogDescription: s.ogDescription,
        ogImage: abs(`/images/og/${s.slug}.jpg`),
        ogImageAlt: `${s.h1 || `${s.name} in Dammam, Saudi Arabia`} — Rizal Rahman`,
        body,
        crumbs: [['Home', '/'], ['Services', '/services/'], [s.name, p]],
        lastmod: fileLastmod('content/services.mjs', 'content/projects.mjs'),
        graph,
      })
    );
  }
}

function filmProductionSectionHtml({
  id = 'film-production',
  eyebrow = 'VFX & Supervision',
  heading = 'Film & Production',
  subheading = 'VFX and production work on feature films, TV and ad films.',
  items = FILM_PRODUCTION,
  roleLabel = 'Role',
  sectionClass = 'page-section page-section-alt',
} = {}) {
  const cards = items
    .map(
      (item) => `<article class="paper-card" data-film-id="${esc(item.id)}">
      <div class="washi-tape tape-tr tape-yellow"></div>
      <div class="film-thumb-wrap">
        <img src="${esc(item.imageBase)}.webp" alt="${esc(item.imageAlt)} (blurred backdrop)" aria-hidden="true" class="film-thumb-bg" width="${item.width}" height="${item.height}" loading="lazy" decoding="async">
        <img src="${esc(item.imageBase)}.webp" alt="${esc(item.imageAlt)}" class="film-thumb" width="${item.width}" height="${item.height}" loading="lazy" decoding="async">
        ${item.badge ? `<span class="film-status-badge">${esc(item.badge)}</span>` : ''}
      </div>
      <div class="card-top-row">
        <span class="eyebrow-pill blue">${esc(item.type)}</span>
      </div>
      <h3>${esc(item.title)}</h3>
      <p class="film-role-line"><strong>${esc(roleLabel)}:</strong> ${esc(item.role)}</p>
      <p>${esc(item.description)}</p>
      <div class="chips-row">
        ${item.tags.map((t) => `<span class="chip-tag">${esc(t)}</span>`).join('')}
      </div>
      ${item.link ? `<p style="margin-top:0.65rem;"><a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer" class="paper-card-link-cta">Watch trailer →</a></p>` : ''}
    </article>`
    )
    .join('');

  const isArFilm = roleLabel === 'الدور';
  const arStudioFillerCard = isArFilm && items.length % 3 !== 0
    ? `<article class="paper-card hide-filler-mobile" style="display:flex;flex-direction:column;justify-content:space-between;">
      <div class="washi-tape tape-tr tape-pink"></div>
      <div>
        <div class="card-top-row">
          <span class="eyebrow-pill pink">إدارة الإنتاج الإبداعي</span>
          <span class="card-doodle-badge pink">${doodleSvg('sparkle', 24)}</span>
        </div>
        <h3>استوديو Monochrome FX · تنسيق الإنتاج والمؤثرات</h3>
        <p class="film-role-line"><strong>${esc(roleLabel)}:</strong> مدير الاستوديو (كيرالا، الهند)</p>
        <p>إدارة سير العمل الإنتاجي من التخطيط وجدولة اللقطات إلى مراجعة المؤثرات البصرية (VFX) والموشن ديزاين والتسليم النهائي للأفلام والحملات الإعلانية.</p>
      </div>
      <div class="chips-row" style="margin-top:0.75rem;">
        <span class="chip-tag">إدارة المشاريع</span>
        <span class="chip-tag">مراجعة الجودة</span>
        <span class="chip-tag">موشن ديزاين</span>
      </div>
    </article>`
    : '';
  const filmPlaceholders = !isArFilm
    ? DoodleGapFiller.renderInitialPlaceholders('projects', items.length, (3 - (PROJECTS.length % 3)) % 3)
    : '';

  return `<section class="${esc(sectionClass)}" id="${esc(id)}">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill purple">${esc(eyebrow)}</span>
      <h2>${esc(heading)}</h2>
      <p class="lead">${esc(subheading)}</p>
    </div>
    <div class="mp-grid-3"${!isArFilm ? ' data-doodle-set="projects"' : ''}>${cards}${arStudioFillerCard}${filmPlaceholders}</div>
  </div>
</section>`;
}

// ── 5. Projects Page (/projects/) ────────────────────────────
function buildProjectsPage() {
  const filterButtons = [
    ['all', 'All'],
    ['ads', 'Ads'],
    ['design', 'Design'],
    ['seo', 'SEO'],
  ];

  const cards = PROJECTS.map(
    (pr) => `<article id="${esc(pr.id)}" class="paper-card" data-project-category="${esc(pr.category)}">
      <div class="washi-tape tape-tr tape-yellow"></div>
      ${projectThumbHtml(pr)}
      <div class="card-top-row">
        <span class="eyebrow-pill${pr.isConcept ? ' purple' : ''}">${esc(pr.isConcept ? (pr.conceptLabel || 'Concept · Own Project') : pr.country)}</span>
        <span class="chip-tag">${esc(pr.categoryLabel)}</span>
      </div>
      <h3>${esc(pr.client)}</h3>
      ${isRealValue(pr.challenge) ? `<p><strong>Problem:</strong> ${esc(pr.challenge)}</p>` : ''}
      ${isRealValue(pr.whatIDid) ? `<p><strong>What I did:</strong> ${esc(pr.whatIDid)}</p>` : ''}
      ${isRealValue(pr.result) ? `<div class="project-result-pill">Results: ${esc(pr.result)}</div>` : ''}
      <div class="chips-row">
        ${pr.tags.map((t) => `<span class="chip-tag">${esc(t)}</span>`).join('')}
      </div>
      <div style="margin-top:0.5rem;display:flex;flex-wrap:wrap;gap:0.65rem;">
        ${pr.serviceSlugs
        .map((slug) => {
          const svc = SERVICES.find((s) => s.slug === slug);
          return svc ? `<a href="/services/${svc.slug}/" class="paper-card-link-cta" style="padding-top:0;">${esc(svc.shortName)} Service →</a>` : '';
        })
        .join('')}
      </div>
    </article>`
  ).join('');

  const body = `
<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill blue">Portfolio</span>
      <h1>Projects &amp; Client Work</h1>
      <p class="lead">Selected paid advertising, creative systems, and search architecture work across Dammam, the Eastern Province, Saudi Arabia, and India.</p>
    </div>

    <div class="filter-tabs-bar" role="group" aria-label="Filter projects by category">
      ${filterButtons
      .map(
        ([key, label], idx) =>
          `<button type="button" class="filter-tab-btn${idx === 0 ? ' active' : ''}" data-project-filter="${key}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${label}</button>`
      )
      .join('')}
    </div>

    <h2 class="sr-only">Digital Marketing &amp; Design Projects</h2>
    <div class="mp-grid-3" id="projects-main-grid" data-doodle-set="projects">${cards}${DoodleGapFiller.renderInitialPlaceholders('projects', PROJECTS.length, 0)}</div>
  </div>
</section>

${filmProductionSectionHtml()}

${ctaBandHtml(
        'Have a campaign or brand rollout coming up?',
        'Tell me what you want to launch and I will share relevant examples and next steps.',
        "Hi Rizal, I checked out your Projects page and want to discuss a project."
      )}`;

  return write(
    'projects/index.html',
    layout({
      pathName: '/projects/',
      activeNav: '/projects/',
      title: 'Projects & Case Studies | Rizal Rahman',
      description:
        'Browse real client work by Rizal Rahman across healthcare Meta ads, TikTok and Snapchat furniture campaigns, product packaging and brand design.',
      ogDescription:
        'Real paid social campaigns, packaging artwork, brand systems and film VFX credits delivered by Rizal Rahman across Dammam, Saudi Arabia and India.',
      ogImage: abs('/images/og/projects.jpg'),
      ogImageAlt: 'Projects & Case Studies — Rizal Rahman',
      body,
      crumbs: [['Home', '/'], ['Projects', '/projects/']],
      lastmod: fileLastmod('content/projects.mjs'),
      graph: [{ '@type': 'CollectionPage', url: abs('/projects/'), name: 'Projects & Case Studies — Rizal Rahman', author: { '@id': personId } }, personLd()],
      extraScripts: `<script src="/js/doodle-gap-filler.js?v=${ASSET_V}" defer></script>`,
    })
  );
}

// ── 6. Blog Pages (/blog/ and /blog/<slug>/) ──────────────────
async function fetchPosts() {
  const { url, key, table } = SITE.supabase;
  let remoteRows = [];
  try {
    const res = await fetch(`${url}/rest/v1/${table}?status=eq.published&order=published_at.desc&select=*`, {
      headers: { apikey: key },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    remoteRows = Array.isArray(rows) ? rows : [];
  } catch (e) {
    warnings.push(`Could not fetch blog posts from Supabase (${e.message}). Blog built without remote posts.`);
  }
  const bySlug = new Map();
  for (const row of LOCAL_BLOG_POSTS) {
    bySlug.set(slugify(row.slug || row.title), row);
  }
  for (const row of remoteRows) {
    bySlug.set(slugify(row.slug || row.title), row);
  }
  return [...bySlug.values()].sort(
    (a, b) => Date.parse(b.published_at || 0) - Date.parse(a.published_at || 0)
  );
}

async function saveCover(slug, cover) {
  const preOptimized = `/images/blog/${slug}.webp`;
  if (fsSync.existsSync(path.join(ROOT, preOptimized.slice(1)))) return preOptimized;
  if (!cover) return null;
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(cover);
  if (!m) return cover;
  const ext = m[1].toLowerCase().replace('jpeg', 'jpg');
  const rel = `/images/blog/${slug}.${ext}`;
  await write(rel.slice(1), Buffer.from(m[2], 'base64'));
  return rel;
}

function getCoverThumb(slug, cover) {
  const thumbRel = `/images/blog/${slug}-600w.webp`;
  return fsSync.existsSync(path.join(ROOT, thumbRel.slice(1))) ? thumbRel : cover;
}

async function buildBlogPages(posts) {
  const publishedPosts = (posts || []).filter(
    (r) => String(r?.status || '').toLowerCase() === 'published' && !r?.deleted_at
  );
  const cards = [];
  const postIndex = publishedPosts.map((r) => {
    const t = String(r.content || '').replace(/<[^>]+>/g, ' ');
    return {
      slug: slugify(r.slug || r.title),
      title: r.title,
      category: r.category || 'Digital Marketing',
      tags: Array.isArray(r.tags) ? r.tags.map((x) => String(x).toLowerCase()) : [],
      description: (r.excerpt || t).replace(/\s+/g, ' ').trim().slice(0, 140),
    };
  });
  const fmtDate = (d) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
  for (const row of publishedPosts) {
    const slug = slugify(row.slug || row.title);
    const p = `/blog/${slug}/`;
    const cover = await saveCover(slug, row.cover_image);
    const coverThumb = cover ? getCoverThumb(slug, cover) : null;
    const coverAbs = cover ? (cover.startsWith('http') ? cover : abs(cover)) : null;
    const text = String(row.content || '').replace(/<[^>]+>/g, ' ');
    const words = text.split(/\s+/).filter(Boolean).length;
    const published = row.published_at || new Date().toISOString();
    const modified = row.updated_at || published;
    const tags = Array.isArray(row.tags) ? row.tags : [];
    const dateLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(published)
    );

    const matchText = `${row.category || ''} ${row.title || ''} ${tags.join(' ')}`;
    const extras = BLOG_EXTRAS[slug] || DEFAULT_BLOG_SOURCES.find((d) => d.match.test(matchText)) || { services: [], sources: [] };
    const description = (extras.metaDescription || row.excerpt || text).replace(/\s+/g, ' ').trim().slice(0, 155);
    const pageTitle = extras.seoTitle || `${row.title} | Rizal Rahman`;
    const coverAlt = extras.coverAlt || row.title;
    const extraServices = (extras.services || []).map((sl) => SERVICES.find((sv) => sv.slug === sl)).filter(Boolean);
    const matchedSvc = extraServices[0] || SERVICES.find((sv) =>
      `${row.category || ''} ${row.title || ''}`.toLowerCase().includes(sv.shortName.toLowerCase())
    );
    const svcHref = matchedSvc ? `/services/${matchedSvc.slug}/` : '/services/';
    const svcLabel = matchedSvc ? `${matchedSvc.h1 || matchedSvc.name}` : 'Digital Marketing & Design services in Dammam, Saudi Arabia';
    const modLabel = fmtDate(modified);

    const sourcesHtml = (extras.sources || []).length
      ? `<div class="paper-card" style="margin-top:2rem;">
      <h2 class="card-h3-style">Sources &amp; further reading</h2>
      <p>For the official detail behind this article, see the ${extras.sources
        .map((src) => `<a href="${esc(src.url)}" target="_blank" rel="noopener" style="color:var(--ink-primary);text-decoration:underline;font-weight:600;">${esc(src.label)}</a>`)
        .reduce((acc, link, i, arr) => acc + (i === 0 ? '' : i === arr.length - 1 ? ' and ' : ', ') + link, '')}.</p>
    </div>`
      : '';

    const authorHtml = `<div class="paper-card" style="margin-top:2rem;flex-direction:row;align-items:center;gap:1.1rem;flex-wrap:wrap;">
      <img src="${esc(SITE.portrait.replace(/\.webp$/i, '-480w.webp'))}" alt="Rizal Rahman, Freelance Digital Marketing Consultant" width="96" height="96" loading="lazy" decoding="async" style="width:96px;height:96px;object-fit:cover;border-radius:50%;border:2px solid var(--ink-primary);flex-shrink:0;">
      <div style="flex:1;min-width:220px;display:grid;gap:0.35rem;">
        <span class="eyebrow-pill" style="justify-self:start;">About the author</span>
        <h2 class="card-h3-style" style="margin:0;">${esc(SITE.name)}</h2>
        <p style="font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-primary);">${esc(SITE.jobTitle)}</p>
        <p>Rizal Rahman is a freelance digital marketing consultant serving Dammam, Riyadh and Al Kharj, Saudi Arabia, working remotely from Kerala, India. He runs Meta, Snapchat and TikTok lead-generation campaigns and is the Manager at Monochrome FX.</p>
        <p><a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener" class="paper-card-link-cta" style="padding-top:0;">Connect on LinkedIn →</a></p>
      </div>
    </div>`;

    const scorePost = (o) => {
      const ownTags = tags.map((x) => String(x).toLowerCase());
      return (o.category === (row.category || 'Digital Marketing') ? 2 : 0) + o.tags.filter((x) => ownTags.includes(x)).length;
    };
    const relatedPosts = postIndex
      .filter((o) => o.slug !== slug)
      .sort((a, b) => scorePost(b) - scorePost(a))
      .slice(0, 3);
    const fillerServices = [...extraServices, ...(matchedSvc ? [matchedSvc] : []), ...SERVICES.filter((sv) => sv.featuredOnHome)]
      .filter((sv, i, arr) => arr.findIndex((x) => x.slug === sv.slug) === i)
      .slice(0, Math.max(0, 3 - relatedPosts.length));
    const relatedHtml = `<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill blue">Keep reading</span>
      <h2>${relatedPosts.length ? 'Related articles' : 'Related services'}</h2>
    </div>
    <div class="mp-grid-3${relatedPosts.length + fillerServices.length === 3 ? ' grid-balance-3' : ''}">
      ${relatedPosts
        .map(
          (o) => `<a href="/blog/${o.slug}/" class="paper-card">
        <span class="eyebrow-pill">${esc(o.category)}</span>
        <h3>${esc(o.title)}</h3>
        <p>${esc(o.description)}</p>
        <span class="paper-card-link-cta">Read article →</span>
      </a>`
        )
        .join('')}${fillerServices
        .map(
          (sv) => `<a href="/services/${sv.slug}/" class="paper-card">
        <span class="eyebrow-pill ${esc(sv.accent)}">Service</span>
        <h3>${esc(sv.h1 || sv.name)}</h3>
        <p>${esc(sv.hubSummary || sv.summary)}</p>
        <span class="paper-card-link-cta">${esc(sv.dammamAnchor || sv.name)} →</span>
      </a>`
        )
        .join('')}
    </div>
  </div>
</section>`;

    const body = `<article class="page-section post">
  <div class="wrap post-article-wrap">
    <p style="margin-bottom:0.85rem;"><a href="/blog/" class="btn-scrapbook-secondary" style="padding:0.45rem 1rem;font-size:0.88rem;">← Back to Blog</a></p>
    <span class="eyebrow-pill pink">${esc(row.category || 'Digital Marketing')}</span>
    <h1>${esc(row.title)}</h1>
    <p style="font-family:var(--font-mono);font-size:0.82rem;color:var(--ink-secondary);">
      By <a href="/about/" rel="author" style="color:var(--ink-primary);font-weight:700;">${esc(row.author || SITE.name)}</a> · Published: <time datetime="${published}">${dateLabel}</time> · ${Math.max(1, Math.round(words / 220))} min read<br>
      Last updated: <time datetime="${modified}">${modLabel}</time>
    </p>
    ${cover ? `<img class="cover" src="${esc(cover)}"${coverThumb && coverThumb !== cover ? ` srcset="${esc(coverThumb)} 600w, ${esc(cover)} 1200w" sizes="(max-width: 768px) 100vw, 820px"` : ''} alt="${esc(coverAlt)}" width="1200" height="630" loading="eager" fetchpriority="high" decoding="async">` : ''}
    <div class="prose">${row.content || ''}</div>
    ${tags.length ? `<div class="chips-row" style="margin-top:1.5rem;">${tags.map((t) => `<span class="chip-tag">#${esc(t)}</span>`).join('')}</div>` : ''}
    ${sourcesHtml}
    <div class="paper-card" style="margin-top:2rem;">
      <h2>Need help applying this in Dammam, Saudi Arabia?</h2>
      <p>Learn more from a <a href="/" style="color:var(--color-pink);font-weight:700;">freelance digital marketing consultant in Dammam</a> or explore <a href="${svcHref}" style="color:var(--color-pink);font-weight:700;">${esc(svcLabel)}</a> or <a href="/contact/" style="color:var(--color-pink);font-weight:700;">send a quick note</a>.</p>
    </div>
    ${authorHtml}
  </div>
</article>
${relatedHtml}
${ctaBandHtml('Want help growing your business?', 'Let’s review your ads, creative, or SEO together.', `Hi Rizal, I just read "${row.title}" and would like advice.`)}`;

    const graph = [
      {
        '@type': 'BlogPosting',
        '@id': abs(p) + '#article',
        headline: row.title,
        description,
        url: abs(p),
        mainEntityOfPage: abs(p),
        datePublished: published,
        dateModified: modified,
        wordCount: words,
        inLanguage: 'en',
        ...(coverAbs ? { image: coverAbs } : {}),
        ...(tags.length ? { keywords: tags.join(', ') } : {}),
        author: { '@id': personId },
        publisher: { '@id': personId },
      },
      personLd(),
    ];

    const ogFileRel = fsSync.existsSync(path.join(ROOT, 'images/og', `${slug}.jpg`))
      ? `/images/og/${slug}.jpg`
      : null;

    write(
      `blog/${slug}/index.html`,
      layout({
        pathName: p,
        activeNav: '/blog/',
        title: pageTitle,
        description,
        ogDescription: description,
        body,
        graph,
        ogImage: ogFileRel ? abs(ogFileRel) : coverAbs,
        ogImageAlt: coverAlt,
        ogType: 'article',
        crumbs: [['Home', '/'], ['Blog', '/blog/'], [row.title, p]],
        extraHead: `<meta property="article:published_time" content="${published}"><meta property="article:modified_time" content="${modified}">`,
      })
    );
    sitemap[sitemap.length - 1].lastmod = modified.slice(0, 10);
    cards.push({
      id: row.id || slug,
      slug,
      title: row.title,
      description,
      cover,
      coverThumb,
      dateLabel,
      readTime: row.read_time || '5 min read',
      views: row.views || 0,
      published,
      modified,
      category: row.category || 'Digital Marketing',
      tags,
      excerpt: row.excerpt || description,
      content: row.content || '',
      author: row.author || SITE.name,
    });
  }

  // Client-side feed for the homepage: same merged source as /blog/ (Supabase + local posts),
  // newest first. js/content-store.js merges this with a fresh Supabase fetch on every load.
  await write(
    'blog/posts.json',
    JSON.stringify(
      cards.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        category: c.category,
        readTime: c.readTime,
        date: c.dateLabel,
        publishedAt: c.published,
        status: 'published',
        views: c.views,
        coverImage: c.cover || '',
        tags: c.tags,
        excerpt: c.excerpt,
        content: c.content,
        author: c.author,
      }))
    )
  );

  const categories = [...new Set(cards.map((c) => c.category).filter(Boolean))];
  const controls = cards.length
    ? `<div class="insights-controls">
    <label class="insights-search"><span aria-hidden="true">🔍</span><input type="search" id="blog-search" placeholder="Search articles by topic or tag..." aria-label="Search blog articles"></label>
    <div class="insights-pills" id="blog-pills" role="group" aria-label="Filter articles by category">
      <button type="button" class="pill active" data-cat="all">All (${cards.length})</button>
      ${categories.map((cat) => `<button type="button" class="pill" data-cat="${esc(cat)}">${esc(cat)}</button>`).join('')}
    </div>
  </div>`
    : '';

  const filterScript = cards.length
    ? `<script>(function(){var s=document.getElementById('blog-search'),p=document.getElementById('blog-pills'),g=document.getElementById('blog-grid'),e=document.getElementById('blog-empty');if(!g)return;var cat='all',q='';function run(){var n=0;g.querySelectorAll('[data-cat]').forEach(function(c){var mc=cat==='all'||c.dataset.cat===cat;var mq=!q||(c.dataset.search||'').indexOf(q)!==-1;var show=mc&&mq;c.style.display=show?'':'none';if(show)n++;});if(e)e.style.display=n?'none':'block';if(window.DoodleGapFiller&&typeof window.DoodleGapFiller.refresh==='function')window.DoodleGapFiller.refresh();}if(s)s.addEventListener('input',function(){q=s.value.trim().toLowerCase();run();});if(p)p.addEventListener('click',function(ev){var b=ev.target.closest('button[data-cat]');if(!b)return;p.querySelectorAll('button').forEach(function(x){x.classList.remove('active');});b.classList.add('active');cat=b.dataset.cat;run();});})();</script>`
    : '';

  const blogInitialPlaceholders = DoodleGapFiller.renderInitialPlaceholders('blog', cards.length, 0);

  const listBody = `<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill pink">Blog &amp; Field Notes</span>
      <h1>Digital Marketing Blog</h1>
      <p class="lead">Practical notes and guides on SEO, Google Ads, Meta Ads, creative testing, and growth in Dammam, Saudi Arabia.</p>
    </div>
    ${controls}
    ${cards.length
      ? `<div class="mp-grid-3" id="blog-grid" data-doodle-set="blog">${cards
        .map(
          (c) => `<a href="/blog/${c.slug}/" class="paper-card" data-cat="${esc(c.category)}" data-search="${esc((c.title + ' ' + c.description + ' ' + c.category + ' ' + c.tags.join(' ')).toLowerCase())}">
            ${c.coverThumb || c.cover ? `<div class="blog-thumb-frame"><img src="${esc(c.coverThumb || c.cover)}" alt="${esc(c.title)}" width="1200" height="630" loading="lazy" decoding="async"></div>` : ''}
            <span class="eyebrow-pill">${esc(c.category)}</span>
            <h2 class="card-h3-style">${esc(c.title)}</h2>
            <p>${esc(c.description)}</p>
            <span class="paper-card-link-cta">Read article →</span>
          </a>`
        )
        .join('')}${blogInitialPlaceholders}</div><div id="blog-empty" class="paper-card" style="display:none;text-align:center;">No matching articles found. Try clearing your search.</div>`
      : '<div class="paper-card" style="text-align:center;"><h2 class="card-h3-style">Articles Coming Soon</h2><p>New digital marketing and design breakdowns are on the way.</p></div>'
    }
  </div>
</section>
${ctaBandHtml()}${filterScript}`;

  write(
    'blog/index.html',
    layout({
      pathName: '/blog/',
      activeNav: '/blog/',
      title: 'Blog | Digital Marketing & Design Guides | Rizal Rahman',
      description: 'Practical, plain-English guides on Meta ads, Google Ads, TikTok, SEO and design for small businesses in Dammam, Saudi Arabia – written from real campaign work.',
      ogDescription: 'Read hands-on marketing, lead follow-up, SEO and creative tips tailored for Dammam, Saudi Arabia small business owners looking to turn ad clicks into customers.',
      ogImage: abs('/images/og/blog.jpg'),
      ogImageAlt: 'Digital Marketing Blog — Rizal Rahman',
      body: listBody,
      crumbs: [['Home', '/'], ['Blog', '/blog/']],
      lastmod: cards.length ? String(cards[0].modified || today).slice(0, 10) : fileLastmod('scripts/build-seo.mjs'),
      graph: [{ '@type': 'Blog', name: 'Rizal Rahman Blog', url: abs('/blog/'), author: { '@id': personId } }, personLd()],
      extraScripts: `<script src="/js/doodle-gap-filler.js?v=${ASSET_V}" defer></script>`,
    })
  );

  return cards;
}

// ── 7. Contact Page (/contact/) ──────────────────────────────
function buildContactPage() {
  const body = `
<section class="scrapbook-contact" style="padding-top: 2.2rem;">
  <div class="container">
    <div class="contact-card-frame">
      <div class="washi-tape tape-tl tape-pink"></div>
      <div class="washi-tape tape-tr tape-blue"></div>

      <div class="contact-split-grid">
        <div class="contact-info-col">
          <div class="contact-title-group">
            <h1 class="contact-lead-doodle">
              Contact Me
              <svg class="curly-phone-icon" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" aria-hidden="true" focusable="false">
                <path d="M 10 30 Q 30 10 50 30 T 90 30" />
              </svg>
            </h1>
            <div class="contact-sub-note">
              Have an exciting project, campaign, or idea? Let's build it together.
            </div>
          </div>

          <div class="contact-details-list">
            <div class="contact-detail-row">
              <span class="contact-label">Direct Email</span>
              <span class="contact-val">
                <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
                <button type="button" class="btn-copy-email" id="copy-email-btn" title="Copy to clipboard">Copy</button>
              </span>
            </div>

            <div class="contact-detail-row">
              <span class="contact-label">WhatsApp</span>
              <span class="contact-val">
                <a href="${waLink()}" target="_blank" rel="noopener noreferrer">Chat on WhatsApp →</a>
              </span>
            </div>

            <div class="contact-detail-row">
              <span class="contact-label">Location &amp; Saudi Working Hours</span>
              <span class="contact-val" style="flex-direction: column; align-items: flex-start; gap: 0.2rem;">
                <span><strong>Serving Dammam, Riyadh and Al Kharj, Saudi Arabia (working remotely from Kerala, India)</strong></span>
                <span style="font-size: 0.84rem; font-weight: 500; color: var(--ink-secondary);">Live overlap: ${esc(SITE.workingOverlap)}</span>
                <span style="font-size: 0.84rem;">Saudi Arabia time now: <span id="saudi-clock">—</span></span>
              </span>
            </div>

            <div class="contact-detail-row">
              <span class="contact-label">Current Role</span>
              <span class="contact-val">Manager at Monochrome FX</span>
            </div>

            <div class="contact-detail-row">
              <span class="contact-label">Availability</span>
              <span class="contact-val" style="color: var(--color-mint);">
                ● Available for select consulting &amp; brand design
              </span>
            </div>
          </div>

          <div class="phone-doodle-container">
            <svg class="phone-svg-art" viewBox="0 0 280 220" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M 40 50 C 35 25 60 10 85 25 C 100 35 90 60 75 75 C 65 85 70 105 85 120 C 100 135 120 140 130 130 C 145 115 170 105 180 120 C 195 145 180 170 155 165 C 115 160 55 110 40 50 Z" fill="#FFFFFF" />
              <path d="M 85 120 C 60 145 60 175 80 190 C 105 205 125 180 115 160 C 105 140 85 155 90 175 C 95 195 130 200 150 185 C 175 165 170 130 150 115 C 130 100 115 120 125 140 C 135 160 185 170 210 140 C 235 110 240 70 270 40" stroke="#18181B" stroke-dasharray="6 6" />
            </svg>
          </div>
        </div>

        <div class="contact-form-notepad ruled-paper">
          <div class="washi-tape tape-tl tape-yellow"></div>
          <div class="washi-tape tape-tr tape-pink"></div>

          <h2 class="notepad-form-title">Send a Quick Note ✎</h2>

          <form class="scrapbook-form" id="contact-form" novalidate>
            <input type="checkbox" id="contact-botcheck" name="botcheck" tabindex="-1" autocomplete="off" style="display:none;" aria-hidden="true">

            <div class="form-group">
              <label for="contact-name" class="form-label">Your Name</label>
              <input type="text" id="contact-name" class="form-input" placeholder="e.g. Maya Lin" required>
              <p id="contact-name-error" class="field-error" hidden></p>
            </div>

            <div class="form-group">
              <label for="contact-email" class="form-label">Email Address</label>
              <input type="email" id="contact-email" class="form-input" placeholder="maya@example.com" required>
              <p id="contact-email-error" class="field-error" hidden></p>
            </div>

            <div class="form-group">
              <span class="form-label" id="contact-services-label">Services You Need</span>
              <div class="services-checkbox-grid" role="group" aria-labelledby="contact-services-label">
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="Meta Ads"> Meta Ads
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="Google Ads"> Google Ads
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="TikTok & Snapchat Ads"> TikTok &amp; Snapchat Ads
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="SEO"> SEO
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="Social Media Management"> Social Media Management
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="Lead Generation"> Lead Generation
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="Graphic Design & Ad Creatives"> Graphic Design &amp; Ad Creatives
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="Brand Identity &amp; Packaging"> Brand Identity &amp; Packaging
                </label>
                <label class="service-check-item">
                  <input type="checkbox" name="services" value="Other"> Other
                </label>
              </div>
            </div>

            <div class="form-group">
              <label for="contact-message" class="form-label">Tell Me About Your Project</label>
              <textarea id="contact-message" class="form-textarea" rows="4" placeholder="Briefly describe your goals, timeline, and vision..." required></textarea>
              <p id="contact-message-error" class="field-error" hidden></p>
            </div>

            <button type="submit" class="btn-send-message">
              Send Message <span aria-hidden="true">✈</span>
            </button>

            <div id="contact-form-error" class="contact-form-error" role="alert" aria-live="assertive" hidden style="margin-top: 0.75rem; padding: 0.75rem 1rem; border-radius: 10px; border: 1.5px solid #DC2626; background: #FEF2F2; color: #991B1B; font-size: 0.9rem; font-weight: 600;"></div>

            <div id="contact-form-status" class="contact-form-status" role="status" aria-live="polite" hidden style="margin-top: 0.75rem; padding: 0.75rem 1rem; border-radius: 10px; border: 1.5px solid var(--color-mint); background: var(--color-mint-soft); color: #064E3B; font-size: 0.9rem; font-weight: 600;"></div>
          </form>
        </div>
      </div>
    </div>
  </div>

  <div class="scrapbook-modal-backdrop" id="contact-thankyou-modal" aria-hidden="true" inert role="dialog" aria-modal="true" aria-labelledby="contact-thankyou-title">
    <div class="modal-paper-window">
      <div class="washi-tape tape-tl tape-yellow"></div>
      <div class="washi-tape tape-tr tape-pink"></div>
      <button type="button" class="modal-close-btn" id="contact-thankyou-close" aria-label="Close thank-you popup">✕</button>
      <div style="font-size: 2.4rem; margin-bottom: 0.5rem;" aria-hidden="true">✉️</div>
      <h3 id="contact-thankyou-title" class="modal-title" style="padding-right: 0; font-size: 1.55rem; margin-bottom: 0.75rem;">Enquiry Sent!</h3>
      <p id="contact-thankyou-message" style="color: var(--ink-secondary); font-size: 1rem; line-height: 1.6; margin-bottom: 1.5rem;"></p>
      <button type="button" class="btn-scrapbook-primary" id="contact-thankyou-done" style="display:none;">Close</button>
      <div style="display:flex;flex-wrap:wrap;gap:0.75rem;justify-content:center;">
        <a id="contact-thankyou-wa" href="https://wa.me/919633710746" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary" style="background:#25D366;color:#111827;border-color:#111827;">💬 Continue on WhatsApp</a>
        <button type="button" class="btn-scrapbook-secondary" onclick="document.getElementById('contact-thankyou-done')?.click()">Close</button>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill">FAQ</span>
      <h2>Common Questions</h2>
    </div>
    ${faqAccordionHtml(CONTACT_FAQS)}
  </div>
</section>`;

  return write(
    'contact/index.html',
    layout({
      pathName: '/contact/',
      activeNav: '/contact/',
      title: 'Contact Rizal Rahman | Digital Marketing & Design Dammam, Saudi Arabia',
      description:
        'Send a quick project note or message Rizal Rahman on WhatsApp for Meta ads, Google Ads, TikTok, SEO or graphic design across Dammam and the Eastern Province.',
      ogDescription:
        'Reach Rizal Rahman directly on WhatsApp or via the quick note form. Sunday to Thursday, 09:00–17:00 AST (Saudi Arabia time) replies within one business day.',
      ogImage: abs('/images/og/contact.jpg'),
      extraScripts: '<script src="/thank-you.js" defer></script>',
      ogImageAlt: 'Contact Rizal Rahman — Digital Marketing & Design Dammam, Saudi Arabia',
      body,
      crumbs: [['Home', '/'], ['Contact', '/contact/']],
      lastmod: fileLastmod('content/pages.mjs', 'scripts/build-seo.mjs'),
      graph: [
        { '@type': 'ContactPage', url: abs('/contact/'), name: 'Contact Rizal Rahman', about: { '@id': serviceId } },
        personLd(),
        professionalServiceLd(),
      ],
    })
  );
}

// ── 8. Thank You Page (/thank-you/) ─────────────────────────
function buildThankYouPage() {
  const fallbackWa = waLink('Hi Rizal, I just contacted you through rizalrhmn.com.');
  const body = `<section class="page-section">
  <div class="wrap" style="max-width:740px;">
    <div class="paper-card" style="text-align:center;padding:2.75rem 2rem;">
      <div class="washi-tape tape-tl tape-yellow"></div>
      <div class="washi-tape tape-tr tape-pink"></div>
      <span class="eyebrow-pill blue">Enquiry Sent</span>
      <h1 id="thank-you-heading" tabindex="-1">Thank you – your message is on its way!</h1>
      <p class="lead" style="max-width:600px;margin:0.75rem auto 1.75rem;">I've received your details and will reply within one business day (Sunday to Thursday, 09:00–17:00 AST, Saudi Arabia time). Want a faster answer? Send me the same message on WhatsApp.</p>
      <div class="cta-row" style="justify-content:center;margin-bottom:1.5rem;">
        <a id="thank-you-wa-btn" href="${fallbackWa}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary" data-wa-source="thank-you" aria-label="Message me on WhatsApp">Message me on WhatsApp</a>
      </div>
      <div class="cta-row" style="justify-content:center;">
        <a href="/" class="btn-scrapbook-secondary">Back to home</a>
        <a href="/projects/" class="btn-scrapbook-secondary">See my projects</a>
        <a href="/blog/" class="btn-scrapbook-secondary">Read the blog</a>
      </div>
    </div>
  </div>
</section>`;

  return write(
    'thank-you/index.html',
    layout({
      pathName: '/thank-you/',
      activeNav: '/contact/',
      title: 'Thank You | Rizal Rahman',
      description: 'Thank you for contacting Rizal Rahman. Your message is on its way.',
      body,
      noindex: true,
    })
  );
}

// ── 9. 404 Page (/404.html) ───────────────────────────────────
function buildNotFoundPage() {
  const body = `<section class="page-section">
  <div class="wrap" style="max-width:680px;">
    <div class="paper-card" style="text-align:center;padding:2.5rem 1.75rem;">
      <span class="eyebrow-pill pink">404</span>
      <h1>Page Not Found</h1>
      <p class="lead">That page could not be found. Pick one of the main sections below:</p>
      <div class="cta-row" style="justify-content:center;">
        <a href="/" class="btn-scrapbook-primary">Back to Home →</a>
        <a href="/services/" class="btn-scrapbook-secondary">View Services</a>
        <a href="/contact/" class="btn-scrapbook-secondary">Contact</a>
      </div>
    </div>
  </div>
</section>`;

  return write(
    '404.html',
    layout({
      pathName: '/404',
      activeNav: '/',
      title: 'Page Not Found | Rizal Rahman',
      description: 'This page could not be found on rizalrhmn.com.',
      body,
      noindex: true,
    })
  );
}

// ── 10. Arabic Homepage (/ar/) with hreflang (Step 4) ─────────
function buildArabicHomePage() {
  const ar = ARABIC_HOME;
  const hreflangs = [
    ['en', abs('/')],
    ['ar', abs('/ar/')],
    ['x-default', abs('/')],
  ];

  const brandChips = BRANDS.map(
    (b) => `<li class="brands-strip-chip"><span>${b.flag}</span><span>${esc(b.name)}</span></li>`
  ).join('');

  const servicesHtml = `<div class="mp-grid-3">
    ${ar.servicesList
      .map(
        (item, idx) => `<a href="${esc(item.href)}" class="paper-card">
      <div class="washi-tape tape-tr ${idx % 2 === 0 ? 'tape-pink' : 'tape-blue'}"></div>
      <h3>${esc(item.name)}</h3>
      <p>${esc(item.desc)}</p>
      <span class="paper-card-link-cta">عرض التفاصيل ←</span>
    </a>`
      )
      .join('')}
  </div>`;

  const body = `
<section class="mp-hero">
  <div class="wrap">
    <div class="mp-hero-grid">
      <div>
        <span class="eyebrow-pill">${esc(ar.eyebrow)}</span>
        <h1>${esc(ar.h1)}</h1>
        <p class="lead" style="font-weight:700;color:var(--ink-primary);">${esc(ar.tagline)}</p>
        <p class="lead">${esc(ar.intro)}</p>
        <div class="cta-row">
          <a href="${waLinkAr()}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary">${esc(ar.ctaWhatsapp)} ←</a>
          <a href="/contact/" class="btn-scrapbook-secondary">${esc(ar.ctaContact)} ✎</a>
          <a href="/" hreflang="en" class="btn-scrapbook-secondary">English (EN)</a>
        </div>
      </div>
      <div class="mp-hero-card">
        <div class="washi-tape tape-tl tape-yellow"></div>
        ${portraitPictureHtml({ alt: 'ريزال رحمن – مستشار تسويق رقمي مستقل في الدمام، السعودية' })}
        <div class="mp-hero-caption">
          <span>الدمام · المنطقة الشرقية · السعودية</span>
          <span>Meta · Google · TikTok · Snap</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="brands-strip-box">
      <div style="text-align:center;">
        <span class="eyebrow-pill blue">${esc(ar.brandsHeading)}</span>
      </div>
      <ul class="brands-strip-list">${brandChips}</ul>
      <p class="brands-strip-sub">${esc(ar.brandsSub)}</p>
    </div>
  </div>
</section>

<section class="page-section" id="about">
  <div class="wrap" style="max-width:860px;">
    <div class="about-notepad-card ruled-paper">
      <div class="washi-tape tape-tl tape-yellow"></div>
      <div class="washi-tape tape-tr tape-pink"></div>
      <h2 class="about-notepad-heading">
        ${esc(ar.aboutHeading)} <span class="about-pin" aria-hidden="true">★</span>
      </h2>
      <div class="about-notepad-body">
        ${ar.aboutParagraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <h2>${esc(ar.servicesHeading)}</h2>
      <p class="lead">${esc(ar.aboutBody)}</p>
    </div>
    ${servicesHtml}
  </div>
</section>

${filmProductionSectionHtml({
    id: 'film-production',
    eyebrow: 'الأفلام والمؤثرات البصرية',
    heading: 'الأفلام والإنتاج',
    subheading: 'أعمال المؤثرات البصرية (VFX) والإشراف الإنتاجي في الأفلام السينمائية والأعمال التلفزيونية والإعلانات.',
    items: FILM_PRODUCTION_AR,
    roleLabel: 'الدور',
    sectionClass: 'page-section',
  })}

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <h2>${esc(ar.faqsHeading)}</h2>
    </div>
    ${faqAccordionHtml(ar.faqs)}
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="cta-band">
      <div class="washi-tape tape-tr tape-pink"></div>
      <div style="max-width:720px;">
        <h2>${esc(ar.ctaHeading)}</h2>
        <p class="lead">${esc(ar.ctaBody)}</p>
        <div class="cta-row">
          <a class="btn-scrapbook-primary" href="${waLinkAr()}" target="_blank" rel="noopener noreferrer">${esc(ar.ctaWhatsapp)} ←</a>
          <a class="btn-scrapbook-secondary" href="/contact/">${esc(ar.ctaContact)} ✎</a>
          <a class="btn-scrapbook-secondary" href="/" hreflang="en">العودة للنسخة الإنجليزية (EN)</a>
        </div>
      </div>
    </div>
  </div>
</section>`;

  const graph = [
    { '@type': 'WebSite', '@id': websiteId + '-ar', url: abs('/ar/'), name: 'ريزال رحمن — Rizal Rahman', inLanguage: 'ar', publisher: { '@id': personId } },
    personLd(),
    professionalServiceLd('Rizal Rahman'),
  ];

  return write(
    'ar/index.html',
    layout({
      pathName: '/ar/',
      activeNav: '/',
      title: ar.title,
      description: ar.metaDescription,
      ogDescription: ar.ogDescription,
      ogSiteName: 'Rizal Rahman',
      ogImage: abs('/images/og/ar.jpg'),
      ogImageAlt: 'ريزال رحمن – مستشار تسويق رقمي مستقل في الدمام، السعودية',
      body,
      graph,
      htmlLang: 'ar',
      dir: 'rtl',
      ogLocale: 'ar_SA',
      lastmod: fileLastmod('content/keyword-pages.mjs', 'content/projects.mjs'),
      alternateLinks: hreflangs,
      extraHead: `<link rel="preload" as="image" type="image/webp" href="${esc(SITE.portrait)}" imagesrcset="${esc(SITE.portrait.replace(/\.webp$/i, '-480w.webp'))} 480w, ${esc(SITE.portrait)} 800w" imagesizes="(max-width: 860px) 92vw, 440px" fetchpriority="high">\n<style>@font-face{font-family:'Cairo';font-style:normal;font-weight:500 800;font-display:swap;src:url('/fonts/cairo-arabic.woff2') format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC}@font-face{font-family:'Cairo';font-style:normal;font-weight:500 800;font-display:swap;src:url('/fonts/cairo-latin.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}@font-face{font-family:'Cairo Fallback';src:local('Arial'),local('Tahoma');size-adjust:90.91%;ascent-override:143%;descent-override:62.7%;line-gap-override:0%}[dir="rtl"] body, [dir="rtl"] h1, [dir="rtl"] h2, [dir="rtl"] h3 { font-family: 'Cairo', 'Cairo Fallback', 'Plus Jakarta Sans', sans-serif; }</style>`,
    })
  );
}

async function patchHomeHtml(cards) {
  const homePath = path.join(DIST, 'index.html');
  let s = await fs.readFile(homePath, 'utf8');
  if (SITE.url !== SITE.legacyHost) s = s.split(SITE.legacyHost).join(SITE.url);
  s = s.split('rizalrahman8055@gmail.com').join(SITE.email);
  if (!/data-wa="/.test(s)) {
    s = s.replace('<body', `<body data-wa="${esc(WA_NUMBER)}" data-email="${esc(SITE.email)}" data-apps-script-url="${esc(SITE.appsScriptUrl)}"`);
  } else if (!/data-web3forms-key="/.test(s)) {
    s = s.replace('<body', `<body data-apps-script-url="${esc(SITE.appsScriptUrl)}"`);
  }
  s = s.replace(
    /<!--\s*Main Stylesheets[\s\S]*?<link rel="stylesheet" href="\/css\/lenis\.css(?:\?v=[^"]+)?">/,
    `<style id="critical-css">${criticalHomeMin}</style>\n  <link rel="stylesheet" href="/css/home.bundle.min.css?v=${ASSET_V}" media="print" onload="this.media='all'">\n  <noscript><link rel="stylesheet" href="/css/home.bundle.min.css?v=${ASSET_V}"></noscript>`
  );
  s = s.replace(
    /<script src="\/js\/theme\.js(?:\?v=[^"]+)?"><\/script>/i,
    `<script>${themeInlineJs}</script>`
  );
  s = s.replace(/(href|src)="(\/(?:css|js)\/[^"?]+|\/assets\/section-doodles\.js)"/g, `$1="$2?v=${ASSET_V}"`);
  const hreflangHead = [
    `<link rel="alternate" hreflang="en" href="${abs('/')}">`,
    `<link rel="alternate" hreflang="ar" href="${abs('/ar/')}">`,
    `<link rel="alternate" hreflang="x-default" href="${abs('/')}">`,
  ].join('\n  ');
  if (!/<link[^>]+rel="alternate"[^>]+hreflang="ar"/i.test(s)) {
    s = s.replace(/<link\s+rel="canonical"\s+href="https:\/\/rizalrhmn\.com\/"\s*>/i, `<link rel="canonical" href="https://rizalrhmn.com/">\n  ${hreflangHead}`);
  }
  const graph = [
    { '@type': 'WebSite', '@id': websiteId, url: abs('/'), name: SITE.brand, alternateName: SITE.tagline, inLanguage: ['en', 'ar'], publisher: { '@id': personId } },
    { '@type': 'ProfilePage', '@id': abs('/#profilepage'), url: abs('/'), name: 'Freelance Digital Marketing Consultant in Dammam', isPartOf: { '@id': websiteId }, mainEntity: { '@id': personId } },
    personLd(),
    professionalServiceLd(),
  ];
  const ld = ldScript(graph);

  // Guard: the visible homepage FAQ must match HOME_FAQS (the FAQPage JSON-LD) word for word.
  const decode = (t) => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  const faqRegion = (s.match(/<div role="region" id="faq"[\s\S]*?<\/div>\s*<\/div>/) || [''])[0];
  const visibleFaqs = [...faqRegion.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => [decode(m[1]), decode(m[2])]);
  const faqMismatch =
    visibleFaqs.length !== HOME_FAQS.length ||
    HOME_FAQS.some(([q, a], i) => decode(q) !== visibleFaqs[i]?.[0] || decode(a) !== visibleFaqs[i]?.[1]);
  if (faqMismatch) {
    throw new Error('Homepage FAQ (index.html #faq) is out of sync with HOME_FAQS in content/pages.mjs. Update both so the visible FAQ matches the FAQPage schema.');
  }

  s = s.replace('<!-- SEO:GBP_LINK -->', gbpLinkHtml());
  s = /<script type="application\/ld\+json">[\s\S]*?<\/script>/i.test(s)
    ? s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, ld)
    : s.replace('</head>', `${ld}\n</head>`);
  const latest3 = cards.slice(0, 3);
  const tapeColors = ['tape-yellow', 'tape-pink', 'tape-blue'];
  const staticCardsHtml = latest3.length
    ? latest3
      .map((c, idx) => {
        const tapeClass = tapeColors[idx % tapeColors.length];
        const articleUrl = `/blog/${encodeURIComponent(c.slug)}/`;
        const coverImg = c.coverThumb || c.cover || '/assets/images/mihdab-perfume-brand-identity-design.webp';
        return `<article class="blog-card" data-post-slug="${esc(c.slug)}">
        <div class="blog-card-media">
          <span class="blog-badge-category">${esc(c.category)}</span>
          <div class="washi-tape tape-tr ${tapeClass}"></div>
          <img src="${esc(coverImg)}" alt="${esc(c.title)}" width="1200" height="630" loading="lazy" decoding="async">
        </div>
        <div class="blog-card-content">
          <div class="blog-meta-row">
            <span>${esc(c.dateLabel)}</span>
            <span class="blog-meta-dot">✦</span>
            <span>${esc(c.readTime || '5 min read')}</span>
          </div>
          <h3 class="blog-card-title"><a href="${articleUrl}">${esc(c.title)}</a></h3>
          <p class="blog-card-excerpt">${esc(c.description)}</p>
          <div class="blog-card-footer">
            <a class="btn-read-entry" href="${articleUrl}">Read Entry <span>↗</span></a>
            ${Number(c.views) > 0 ? `<span class="blog-views-count">👁 ${Number(c.views)}</span>` : ''}
          </div>
        </div>
      </article>`;
      })
      .join('')
    : '';

  const homeBlogUpcomingHtml = SectionDoodles.renderHomeBlogUpcomingCards(latest3.length, WA_NUMBER);

  s = s.replace(
    /<div class="blog-grid reveal-stagger" id="home-blog-grid">[\s\S]*?<\/div>\s*<!-- SEO:LATEST_POSTS -->/,
    `<div class="blog-grid reveal-stagger" id="home-blog-grid" data-rendered-slugs="${esc(latest3.map((c) => c.slug).join(','))}">${staticCardsHtml}${homeBlogUpcomingHtml}</div>\n        <!-- SEO:LATEST_POSTS -->`
  );

  const list = `<ul class="seo-latest" style="list-style:none;padding:0;margin:1.75rem auto 0;max-width:780px;display:flex;flex-wrap:wrap;justify-content:center;gap:0.65rem 1.25rem;font-size:0.95rem;">${latest3
    .map((c) => `<li><a href="/blog/${c.slug}/" style="color:var(--ink-primary);text-decoration:underline;font-weight:600;">${esc(c.title)}</a></li>`)
    .join('')}<li><a href="/blog/" style="color:var(--color-pink);text-decoration:underline;font-weight:700;">All digital marketing blog posts →</a></li></ul>`;
  s = s.replace('<!-- SEO:LATEST_POSTS -->', list);
  if (SITE.googleVerification && !s.includes('google-site-verification')) {
    s = s.replace('</head>', `<meta name="google-site-verification" content="${esc(SITE.googleVerification)}">\n</head>`);
  }
  if (SITE.bingVerification && !s.includes('msvalidate.01')) {
    s = s.replace('</head>', `<meta name="msvalidate.01" content="${esc(SITE.bingVerification)}">\n</head>`);
  }
  await fs.writeFile(homePath, s);
  sitemap.unshift({ loc: abs('/'), lastmod: fileLastmod('index.html', 'content/pages.mjs') });
}

async function patchCopiedAssets() {
  const files = (await walk(DIST)).filter((f) => /\.(html|xml|txt|webmanifest|json|js)$/i.test(f));
  for (const f of files) {
    const rel = path.relative(DIST, f).replace(/\\/g, '/');
    if (rel === 'js/lenis.min.js') continue;
    let s = await fs.readFile(f, 'utf8');
    const before = s;
    const isJs = /\.js$/i.test(f);
    if (!isJs && SITE.url !== SITE.legacyHost) s = s.split(SITE.legacyHost).join(SITE.url);
    if (SITE.email !== 'rizalrahman8055@gmail.com' && (isJs || /\.html$/i.test(f))) {
      s = s.split('rizalrahman8055@gmail.com').join(SITE.email);
    }
    if (rel === 'admin.html' && !/name="robots"/i.test(s)) {
      s = s.replace('</head>', '<meta name="robots" content="noindex, nofollow">\n</head>');
    }
    if (s !== before) await fs.writeFile(f, s);
  }
}

async function seoFiles() {
  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`;
  const seen = new Set();
  const urls = sitemap.filter((u) => !seen.has(u.loc) && seen.add(u.loc));
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${esc(u.lastmod || today)}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`;
  await write('robots.txt', robotsTxt);
  await write('sitemap.xml', sitemapXml);
  // Keep committed copies in the site root (the public folder of this static site) in sync.
  // Skipped when the build could not fetch blog posts, so blog URLs are never dropped from the copy.
  if (!warnings.some((w) => w.startsWith('Could not fetch blog posts'))) {
    await fs.writeFile(path.join(ROOT, 'robots.txt'), robotsTxt);
    await fs.writeFile(path.join(ROOT, 'sitemap.xml'), sitemapXml);
  }
  await write(`${SITE.indexNowKey}.txt`, SITE.indexNowKey);
  return urls.length;
}

// ── Execute Build ────────────────────────────────────────────
await fs.rm(DIST, { recursive: true, force: true });
await copyDir(ROOT, DIST);
await buildCssBundles();
await buildJsBundles();

const posts = await fetchPosts();
const blogCards = await buildBlogPages(posts);
await buildAboutPage();
await buildDammamLandingPage(blogCards);
await buildServicesOverviewPage();
buildServiceDetailPages();
await buildArabicHomePage();
await buildProjectsPage();
await buildContactPage();
await buildThankYouPage();
await buildNotFoundPage();

await Promise.all(pending);
await patchHomeHtml(blogCards);
await patchCopiedAssets();
const count = await seoFiles();

console.log(`\n✔ Multi-page build complete → dist/ (${count} URLs in sitemap, ${posts.length} blog posts pre-rendered)`);
console.log(`  Site URL: ${SITE.url}`);
for (const w of warnings) console.log('  ⚠ ' + w);
