#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────
//  build-seo.mjs — Multi-page static site builder for rizalrhmn.com
//
//  Generates:
//   - /                (Summary Home, 9 sections)
//   - /about/          (Story, skills, platforms, Brands I've Worked With)
//   - /services/       (Digital Marketing & Graphic Design overview + doodles)
//   - /services/<slug>/ (10 individual Malta-focused service pages)
//   - /projects/       (Filterable portfolio grid)
//   - /blog/           (Published blog listing from Supabase)
//   - /blog/<slug>/    (Pre-rendered articles with extracted cover images)
//   - /contact/        (Send a Quick Note form + 6 FAQs + overlap info)
//   - /thank-you/      (noindex, nofollow; 3s return to referrer)
//   - /404.html        (noindex, follow)
//   - robots.txt, sitemap.xml, IndexNow key file
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../site.config.mjs';
import { SERVICE_GROUPS, SERVICES, HOME_SERVICES } from '../content/services.mjs';
import { KEYWORD_PAGES, ARABIC_HOME } from '../content/keyword-pages.mjs';
import { PROJECTS, FEATURED_PROJECTS, FILM_PRODUCTION, FILM_PRODUCTION_AR } from '../content/projects.mjs';
import {
  BRANDS,
  PLATFORMS,
  INDUSTRIES,
  WHY_WORK_WITH_ME,
  HOW_I_WORK,
  HOME_FAQS,
  CONTACT_FAQS,
  ABOUT,
} from '../content/pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const EXCLUDE = new Set([
  'dist',
  'node_modules',
  '.git',
  '.vercel',
  'scripts',
  'content',
  'snippets',
  'docs',
  '.antigravity',
  '.github',
]);
const EXCLUDE_FILES = /^(site\.config\.mjs|package(-lock)?\.json|vercel(\.after-domain)?\.json|.*\.md|\.env.*|\.gitignore)$/i;

const WA_NUMBER = String(SITE.whatsapp || '919633710746').replace(/\D/g, '');
const encodeWa = (s) => encodeURIComponent(s).replace(/'/g, '%27');
const waLink = (msg = SITE.whatsappDefaultEn) => `https://wa.me/${WA_NUMBER}?text=${encodeWa(msg)}`;
const waLinkAr = (msg = SITE.whatsappDefaultAr) => `https://wa.me/${WA_NUMBER}?text=${encodeWa(msg)}`;
const isRealValue = (v) => Boolean(v && !/\[ADD\b/i.test(String(v)));
const sitemap = [];
const warnings = [];
const today = new Date().toISOString().slice(0, 10);
const ASSET_V = Date.now().toString(36);

// ── Helpers ──────────────────────────────────────────────────
const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const abs = (p) => SITE.url + p;

function projectThumbHtml(pr) {
  const webp = pr.image.replace(/\.(png|jpe?g)$/i, '.webp');
  const hasWebp = webp !== pr.image;
  if (pr.isLogo) {
    const bgAttr = pr.logoBg ? ` style="background-color:${esc(pr.logoBg)};"` : '';
    const dimAttrs = pr.logoWidth && pr.logoHeight ? ` width="${pr.logoWidth}" height="${pr.logoHeight}"` : '';
    const imgTag = `<img src="${esc(pr.image)}" alt="${esc(pr.imageAlt)}" class="project-logo-img"${dimAttrs} loading="lazy" decoding="async">`;
    return `<div class="project-thumb project-thumb--logo"${bgAttr}>
      ${hasWebp ? `<picture><source srcset="${esc(webp)}" type="image/webp">${imgTag}</picture>` : imgTag}
    </div>`;
  }
  const imgTag = `<img src="${esc(pr.image)}" alt="${esc(pr.imageAlt)}" class="project-thumb" width="400" height="500" loading="lazy" decoding="async">`;
  return hasWebp ? `<picture><source srcset="${esc(webp)}" type="image/webp">${imgTag}</picture>` : imgTag;
}

function portraitPictureHtml({ alt, className = 'mp-hero-photo', eager = true } = {}) {
  const webp = SITE.portrait.replace(/\.(png|jpe?g)$/i, '.webp');
  const attrs = eager ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  return `<picture><source srcset="${esc(webp)}" type="image/webp"><img src="${esc(SITE.portrait)}" alt="${esc(alt)}" class="${esc(className)}" width="800" height="1067" ${attrs}></picture>`;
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
  const attrs = `width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" style="pointer-events:none;flex-shrink:0;"`;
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

const personLd = () => ({
  '@type': 'Person',
  '@id': personId,
  name: SITE.name,
  jobTitle: SITE.jobTitle,
  url: abs('/'),
  image: abs(SITE.portrait),
  email: `mailto:${SITE.email}`,
  worksFor: { '@type': 'Organization', name: 'Monochrome FX' },
  knowsAbout: [
    'Meta Advertising',
    'Google Ads',
    'TikTok Advertising',
    'Snapchat Advertising',
    'Search Engine Optimization',
    'Lead Generation',
    'Ad Creative Design',
    'Social Media Design',
    'Brand Identity',
    'Packaging Design',
  ],
  ...(SITE.sameAs.length ? { sameAs: SITE.sameAs } : {}),
});

const professionalServiceLd = () => ({
  '@type': 'ProfessionalService',
  '@id': serviceId,
  name: SITE.brand,
  url: abs('/'),
  image: abs(SITE.portrait),
  email: SITE.email,
  ...(SITE.whatsapp ? { telephone: '+' + SITE.whatsapp } : {}),
  founder: { '@id': personId },
  areaServed: ['Malta', 'Gozo', 'Saudi Arabia', 'India'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Digital Marketing & Graphic Design Services',
    itemListElement: [
      ...KEYWORD_PAGES.map((kp) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: kp.h1,
          url: abs(`/${kp.slug}/`),
        },
      })),
      ...SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.name,
          url: abs(`/services/${s.slug}/`),
        },
      })),
    ],
  },
  ...(SITE.sameAs.length ? { sameAs: SITE.sameAs } : {}),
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

const faqLd = (idSuffix, faqs) => ({
  '@type': 'FAQPage',
  '@id': abs(idSuffix),
  mainEntity: faqs.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const ldScript = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

// ── Single Shared Header, Footer & Layout ────────────────────
const NAV_LINKS = [
  ['/', 'Home'],
  ['/about/', 'About'],
  ['/services/', 'Services'],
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
        <a href="/services/" class="nav-link${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''} data-nav-dropdown-toggle aria-expanded="false" aria-haspopup="true">
          ${esc(label)} <span class="nav-dropdown-caret" aria-hidden="true">▾</span>
        </a>
        <div class="nav-dropdown-panel" id="services-nav-menu" aria-hidden="true">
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
          <button type="button" class="mobile-services-btn" data-mobile-services-toggle aria-expanded="false" aria-label="Toggle Services Submenu" style="width:auto;border:1.5px solid var(--ink-primary);">▾</button>
        </div>
        <div class="mobile-services-panel" id="mobileServicesPanel">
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
        <button type="button" class="theme-toggle-btn" id="theme-toggle-btn" aria-label="Switch to dark mode" title="Toggle Dark / Light Mode">
          <span class="theme-icon-sun" aria-hidden="true">☀️</span>
          <span class="theme-icon-moon" aria-hidden="true">🌙</span>
        </button>
        <a href="${navWa}" target="_blank" rel="noopener noreferrer" class="header-cta-btn">Get a Quote <span>✎</span></a>
      </div>
      <button type="button" class="mobile-nav-toggle" id="mobileMenuBtn" aria-label="Toggle navigation menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
  <div class="mobile-nav-drawer" id="mobileNavDrawer" aria-label="Mobile Navigation">
    <ul class="mobile-drawer-list">
      ${mobileLinks}
    </ul>
    <div style="margin-top:1rem;">
      <a href="${navWa}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary" style="width:100%;">Get a Free Consultation →</a>
    </div>
  </div>
</header>`;
}

function footerHtml(isArabic = false) {
  const footWa = isArabic ? waLinkAr() : waLink();
  return `<footer class="scrapbook-footer">
  <div class="container">
    <div class="seo-footer-grid">
      <div>
        <div class="footer-stamp-mark" style="margin-bottom:0.65rem;">
          <a href="/" class="footer-home-link" aria-label="Rizal Rahman Home">RIZAL RAHMAN<span style="color:var(--color-pink);">®</span></a>
        </div>
        <p style="font-weight:700;color:var(--ink-primary);">Freelance Digital Marketing &amp; Graphic Design</p>
        <p>Based in ${esc(SITE.basedIn)} · Remote partner for businesses in Malta, Saudi Arabia &amp; India.</p>
        <p>Working hours: ${esc(SITE.workingOverlap)}</p>
        <p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a> · <a href="${footWa}" target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
      </div>
      <div>
        <h4>Navigation</h4>
        <ul>
          ${NAV_LINKS.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}
        </ul>
      </div>
      <div>
        <h4>Core Service Pages</h4>
        <ul>
          ${KEYWORD_PAGES.map((kp) => `<li><a href="/${kp.slug}/">${esc(kp.h1.replace(/ in Malta$/, ''))}</a></li>`).join('')}
          <li><a href="/ar/" hreflang="ar" style="color:var(--color-pink);font-weight:700;">النسخة العربية (AR) →</a></li>
        </ul>
      </div>
    </div>
    <p class="f-copy">© ${new Date().getFullYear()} ${esc(SITE.name)} · Digital Marketer &amp; Graphic Designer.</p>
  </div>
</footer>`;
}

function layout({
  pathName,
  activeNav = pathName,
  activeServiceSlug = '',
  title,
  description,
  body,
  graph = [],
  crumbs = null,
  ogImage = null,
  ogType = 'website',
  ogLocale = 'en_GB',
  htmlLang = 'en-MT',
  dir = '',
  alternateLinks = [],
  noindex = false,
  robots = null,
  extraHead = '',
  extraScripts = '',
}) {
  if (!noindex && pathName !== '/404' && pathName !== '/thank-you/') {
    sitemap.push({ loc: abs(pathName), lastmod: today });
  }
  if (title.length > 60) title = title.replace(/ \| Rizal Rahman$/, '');
  if (title.length > 60) title = title.slice(0, 57).trimEnd() + '...';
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
  const gtmHead = SITE.gtmId
    ? `<!-- Google Tag Manager -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${esc(SITE.gtmId)}');</script>\n<!-- End Google Tag Manager -->\n`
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
${pathName !== '/thank-you/' && pathName !== '/404' ? `<link rel="canonical" href="${canonical}">\n` : ''}${hreflangTags ? hreflangTags + '\n' : ''}<meta name="robots" content="${robotsValue}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(SITE.brand)}">
<meta property="og:locale" content="${esc(ogLocale)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${img}">
${SITE.googleVerification ? `<meta name="google-site-verification" content="${esc(SITE.googleVerification)}">` : ''}
${SITE.bingVerification ? `<meta name="msvalidate.01" content="${esc(SITE.bingVerification)}">` : ''}
<meta name="theme-color" content="#FAF8F5">
<link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/images/favicon.png">
<link rel="apple-touch-icon" sizes="180x180" href="/images/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${SITE.fontsHref}">
<link rel="stylesheet" href="/css/style.css?v=${ASSET_V}">
<link rel="stylesheet" href="/css/seo-pages.css?v=${ASSET_V}">
<link rel="stylesheet" href="/css/lenis.css?v=${ASSET_V}">
<script src="/js/theme.js?v=${ASSET_V}"></script>
${extraHead}
${graph.length ? ldScript(graph) : ''}
</head>
<body class="seo-page" data-wa="${esc(WA_NUMBER)}" data-email="${esc(SITE.email)}">
${gtmBody}<a class="skip" href="#main">Skip to content</a>
${headerHtml(activeNav, activeServiceSlug, dir === 'rtl')}
<main id="main">
${crumbHtml}
${body}
</main>
${footerHtml(dir === 'rtl')}
${extraScripts}
<script src="/js/lenis.min.js?v=${ASSET_V}" defer></script>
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
          <p class="lead" style="color:#111827;">${esc(sub)}</p>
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
    <p class="faq-accordion-answer">${esc(a)}</p>
  </details>`
    )
    .join('')}
</div>`;
}

// ── 1. Home Page (/) ─────────────────────────────────────────
function buildHomePage(latestPosts) {
  const brandChips = BRANDS.map(
    (b) => `<li class="brands-strip-chip"><span>${b.flag}</span><span>${esc(b.name)}</span></li>`
  ).join('');

  const servicesGrid = HOME_SERVICES.map(
    (s) => `<a href="/services/${s.slug}/" class="paper-card">
      <div class="washi-tape tape-tr ${esc(s.tapeClass)}"></div>
      <div class="card-top-row">
        <span class="eyebrow-pill ${esc(s.accent)}">${esc(s.eyebrow)}</span>
        <span class="card-doodle-badge ${esc(s.accent)}">${doodleSvg(s.doodle, 26)}</span>
      </div>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.summary)}</p>
      <span class="paper-card-link-cta">Explore ${esc(s.shortName)} →</span>
    </a>`
  ).join('');

  const whyGrid = WHY_WORK_WITH_ME.map(
    (w) => `<div class="paper-card">
      <div class="card-top-row">
        <span class="card-doodle-badge ${esc(w.accent)}">${doodleSvg(w.doodle, 24)}</span>
      </div>
      <h3>${esc(w.title)}</h3>
      <p>${esc(w.detail)}</p>
    </div>`
  ).join('');

  const processGrid = HOW_I_WORK.map(
    (st) => `<div class="process-step-card">
      <span class="process-step-num ${esc(st.accent)}">${esc(st.step)}</span>
      <h3>${esc(st.title)}</h3>
      <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">${esc(st.detail)}</p>
    </div>`
  ).join('');

  const projectsGrid = FEATURED_PROJECTS.map(
    (pr) => `<article class="paper-card">
      ${projectThumbHtml(pr)}
      <div class="card-top-row">
        <span class="eyebrow-pill">${esc(pr.country)}</span>
        <span class="chip-tag">${esc(pr.categoryLabel)}</span>
      </div>
      <h3>${esc(pr.client)}</h3>
      ${isRealValue(pr.summary) ? `<p>${esc(pr.summary)}</p>` : ''}
      ${isRealValue(pr.result) ? `<div class="project-result-pill">Result: ${esc(pr.result)}</div>` : ''}
    </article>`
  ).join('');

  const blogSectionContent = latestPosts.length
    ? `<div class="mp-grid-3">
        ${latestPosts
          .slice(0, 3)
          .map(
            (c) => `<a href="/blog/${c.slug}/" class="paper-card">
          ${c.cover ? `<img src="${esc(c.cover)}" alt="${esc(c.title)}" class="project-thumb" width="600" height="315" loading="lazy" decoding="async">` : ''}
          <span class="eyebrow-pill pink">${esc(c.category)}</span>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.description)}</p>
          <span class="paper-card-link-cta">Read article →</span>
        </a>`
          )
          .join('')}
      </div>`
    : `<div class="paper-card" style="text-align:center;"><h3>Fresh Marketing Guides Coming Soon</h3><p>Actionable breakdowns on Meta Ads, TikTok creatives, and local Malta search visibility.</p></div>`;

  const body = `
<section class="mp-hero">
  <div class="wrap">
    <div class="mp-hero-grid">
      <div>
        <span class="eyebrow-pill">★ Digital Marketing &amp; Graphic Design · Malta</span>
        <h1>Ads that bring leads. Designs that build brands.</h1>
        <p class="lead">I help businesses in Malta, Saudi Arabia, and India grow online—combining Meta, Google, TikTok &amp; Snapchat paid campaigns with thumb-stopping visuals crafted to convert.</p>
        <div class="cta-row">
          <a href="${waLink("Hi Rizal, I'd like a free consultation about my marketing.")}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary">Get a Free Consultation →</a>
          <a href="/services/" class="btn-scrapbook-secondary">View Services</a>
        </div>
      </div>
      <div class="mp-hero-card">
        <div class="washi-tape tape-tl tape-yellow"></div>
        <div class="mp-hero-star">${doodleSvg('sparkle', 42)}</div>
        ${portraitPictureHtml({ alt: 'Rizal Rahman, freelance digital marketer and graphic designer serving Malta' })}
        <div class="mp-hero-caption">
          <span>Mon–Fri · Malta Hours</span>
          <span>Meta · Google · TikTok · Design</span>
        </div>
        <div class="mp-hero-float-note">Strategy + Creative ✦</div>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="brands-strip-box">
      <div style="text-align:center;">
        <span class="eyebrow-pill blue">Brands I’ve Worked With</span>
      </div>
      <ul class="brands-strip-list">${brandChips}</ul>
      <p class="brands-strip-sub">Healthcare &amp; Medical · Training &amp; Education · Furniture &amp; Home Décor · Food &amp; Beverage · Creative Studios · Retail</p>
    </div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="section-head-row">
      <div>
        <span class="eyebrow-pill pink">Services Overview</span>
        <h2>What I Do</h2>
        <p class="lead">Performance marketing and creative execution built together—pick a service to explore how it works.</p>
      </div>
      <a href="/services/" class="btn-scrapbook-secondary">See All Services →</a>
    </div>
    <div class="mp-grid-3">${servicesGrid}</div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill mint">Why Rizal Rahman</span>
      <h2>Why Work With Me</h2>
      <p class="lead">Senior strategy and hands-on design working seamlessly from click to enquiry.</p>
    </div>
    <div class="mp-grid-4">${whyGrid}</div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill">Workflow</span>
      <h2>How I Work</h2>
      <p class="lead">Four straightforward steps from tracking check to repeatable campaign growth.</p>
    </div>
    <div class="process-steps-row">${processGrid}</div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-row">
      <div>
        <span class="eyebrow-pill blue">Selected Work</span>
        <h2>Featured Projects</h2>
        <p class="lead">Campaigns and creative work across healthcare, training, and retail brands.</p>
      </div>
      <a href="/projects/" class="btn-scrapbook-secondary">View All Projects →</a>
    </div>
    <div class="mp-grid-3">${projectsGrid}</div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="section-head-row">
      <div>
        <span class="eyebrow-pill pink">Field Notes &amp; Guides</span>
        <h2>Latest From the Blog</h2>
        <p class="lead">Practical notes on paid ads, creatives, SEO, and growth in Malta.</p>
      </div>
      <a href="/blog/" class="btn-scrapbook-secondary">Read the Blog →</a>
    </div>
    ${blogSectionContent}
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill">Quick Answers</span>
      <h2>Frequently Asked Questions</h2>
    </div>
    ${faqAccordionHtml(HOME_FAQS)}
  </div>
</section>

${ctaBandHtml(
  'Ready to grow your brand?',
  'Book a free consultation on WhatsApp or send a quick note—replies within 1 business day (Malta time).',
  "Hi Rizal, I'm ready to grow my brand—let's chat!",
  'rocket'
)}`;

  const graph = [
    { '@type': 'WebSite', '@id': websiteId, url: abs('/'), name: SITE.brand, inLanguage: 'en', publisher: { '@id': personId } },
    { '@type': 'ProfilePage', '@id': abs('/#profilepage'), url: abs('/'), name: 'Rizal Rahman | Digital Marketing & Design Malta', isPartOf: { '@id': websiteId }, mainEntity: { '@id': personId } },
    personLd(),
    professionalServiceLd(),
    faqLd('/#faq', HOME_FAQS),
  ];

  return write(
    'index.html',
    layout({
      pathName: '/',
      activeNav: '/',
      title: 'Rizal Rahman | Digital Marketing & Design Malta',
      description:
        'Freelance digital marketer and graphic designer serving Malta, Saudi Arabia & India. Meta Ads, Google Ads, TikTok, SEO, ad creatives & branding.',
      body,
      graph,
    })
  );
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
    <div class="mp-hero-grid">
      <div>
        <span class="eyebrow-pill pink">About Rizal Rahman</span>
        <h1>${esc(ABOUT.h1)}</h1>
        <p class="lead">${esc(ABOUT.lead)}</p>
        <div style="margin-top:1.2rem;display:grid;gap:0.9rem;color:var(--ink-secondary);line-height:1.7;">
          ${ABOUT.paragraphs.map((p) => `<p style="margin:0;">${esc(p)}</p>`).join('')}
        </div>
        <div class="cta-row">
          <a href="/services/" class="btn-scrapbook-primary">Explore My Services →</a>
          <a href="/contact/" class="btn-scrapbook-secondary">Get in Touch ✎</a>
        </div>
      </div>
      <div class="mp-hero-card">
        <div class="washi-tape tape-tl tape-pink"></div>
        ${portraitPictureHtml({ alt: 'Portrait of Rizal Rahman' })}
        <div class="mp-hero-caption">
          <span>Kerala, India → Malta Remote</span>
          <span>Monochrome FX</span>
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
      <p class="lead">Trusted by brands in Saudi Arabia and India, now helping businesses in Malta grow online.</p>
    </div>
    <div class="brands-cards-grid">${brandCards}</div>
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
    <div class="mp-grid-3" style="margin-top:1.1rem;">
      ${ABOUT.timeline
        .map(
          ([yr, role]) => `<div class="paper-card">
        <span class="eyebrow-pill">${esc(yr)}</span>
        <p style="margin-top:0.5rem;color:var(--ink-primary);font-weight:700;">${esc(role)}</p>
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
      body,
      crumbs: [['Home', '/'], ['About', '/about/']],
      ogType: 'profile',
      extraHead: `<link rel="preload" as="image" type="image/webp" href="${esc(SITE.portrait.replace(/\.(png|jpe?g)$/i, '.webp'))}">`,
      graph: [
        { '@type': 'ProfilePage', '@id': abs('/about/#profilepage'), url: abs('/about/'), name: ABOUT.title, mainEntity: { '@id': personId } },
        personLd(),
      ],
    })
  );
}

// ── 3. Services Overview (/services/) ────────────────────────
function buildServicesOverviewPage() {
  const dmCards = SERVICES.filter((s) => s.group === 'digital-marketing');
  const gdCards = SERVICES.filter((s) => s.group === 'graphic-design');

  const renderCards = (list) =>
    `<div class="mp-grid-3">${list
      .map(
        (s) => `<a href="/services/${s.slug}/" class="paper-card">
          <div class="washi-tape tape-tr ${esc(s.tapeClass)}"></div>
          <div class="card-top-row">
            <span class="eyebrow-pill ${esc(s.accent)}">${esc(s.eyebrow)}</span>
            <span class="card-doodle-badge ${esc(s.accent)}">${doodleSvg(s.doodle, 26)}</span>
          </div>
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.summary)}</p>
          <span class="paper-card-link-cta">See deliverables &amp; FAQs →</span>
        </a>`
      )
      .join('')}</div>`;

  const body = `
<section class="page-section services-scrapbook-section" id="services-overview">
  <div class="services-stage-container wrap" style="position:relative;">
    <div id="services-doodle-stage" class="services-doodle-layer is-active" aria-hidden="true"></div>
    <div class="section-head-center" style="position:relative;z-index:2;">
      <span class="eyebrow-pill pink">10 Dedicated Services · Malta &amp; Beyond</span>
      <h1>Services</h1>
      <p class="lead">Choose a focus area to switch categories, or open any service card for deliverables, workflow, and FAQs.</p>
    </div>

    <div class="filter-tabs-bar" role="tablist" aria-label="Service Categories" style="position:relative;z-index:2;">
      <button type="button" class="filter-tab-btn active" role="tab" aria-selected="true" data-service-tab="digital-marketing">📢 Digital Marketing (${dmCards.length})</button>
      <button type="button" class="filter-tab-btn" role="tab" aria-selected="false" data-service-tab="graphic-design">🎨 Graphic Design (${gdCards.length})</button>
    </div>

    <div data-service-panel="digital-marketing" class="active" style="position:relative;z-index:2;">
      <p style="text-align:center;color:var(--ink-secondary);margin-bottom:1.5rem;">${esc(SERVICE_GROUPS[0].tagline)}</p>
      ${renderCards(dmCards)}
    </div>

    <div data-service-panel="graphic-design" hidden style="position:relative;z-index:2;">
      <p style="text-align:center;color:var(--ink-secondary);margin-bottom:1.5rem;">${esc(SERVICE_GROUPS[1].tagline)}</p>
      ${renderCards(gdCards)}
    </div>
  </div>
</section>

${ctaBandHtml(
  'Not sure which channel to prioritise first?',
  'Tell me your business model and target audience in Malta and I will recommend the sharpest starting mix.',
  "Hi Rizal, can you help me choose the right marketing or design service?"
)}`;

  return write(
    'services/index.html',
    layout({
      pathName: '/services/',
      activeNav: '/services/',
      title: 'Digital Marketing & Design Services Malta | Rizal Rahman',
      description:
        'Explore Meta Ads, Google Ads, TikTok & Snapchat Ads, SEO, Lead Generation, Ad Creatives, Social Media Design, Brand Identity & Packaging in Malta.',
      body,
      crumbs: [['Home', '/'], ['Services', '/services/']],
      graph: [personLd(), professionalServiceLd()],
      extraScripts: `<script src="/js/service-doodles.js?v=${ASSET_V}" defer></script>`,
    })
  );
}

// ── 4. All 10 Individual Service Pages (/services/<slug>/) ────
function buildServiceDetailPages() {
  for (const s of SERVICES) {
    const p = `/services/${s.slug}/`;
    const related = PROJECTS.filter((pr) => pr.serviceSlugs.includes(s.slug));
    const otherServices = SERVICES.filter((other) => other.slug !== s.slug && other.group === s.group).slice(0, 3);

    const includedHtml = `<ul class="checklist-ul">
      ${s.included.map((item) => `<li><span class="check-dot">✓</span><span>${esc(item)}</span></li>`).join('')}
    </ul>`;

    const whoForHtml = `<div class="mp-grid-3">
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
          (t) => `<span class="tool-chip"><img src="${esc(t.icon)}" alt="" width="22" height="22" loading="lazy" decoding="async"><span>${esc(t.label)}</span></span>`
        )
        .join('')}
    </div>`;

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
          <div class="mp-grid-${Math.min(3, Math.max(2, related.length))}">
            ${related
              .map(
                (pr) => `<article class="paper-card">
              ${projectThumbHtml(pr)}
              <span class="eyebrow-pill">${esc(pr.country)}</span>
              <h3>${esc(pr.client)}</h3>
              ${isRealValue(pr.summary) ? `<p>${esc(pr.summary)}</p>` : ''}
              ${isRealValue(pr.result) ? `<div class="project-result-pill">Result: ${esc(pr.result)}</div>` : ''}
            </article>`
              )
              .join('')}
          </div>
        </div>
      </section>`
      : '';

    const faqPairs = s.faqs.map((f) => [f.q, f.a]);

    const body = `
<section class="page-section">
  <div class="wrap">
    <div class="mp-hero-grid">
      <div>
        <span class="eyebrow-pill ${esc(s.accent)}">${esc(s.eyebrow)} · Malta</span>
        <h1>${esc(s.name)} in Malta</h1>
        <p class="lead">${esc(s.promise)}</p>
        <div class="cta-row">
          <a href="${waLink()}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary">Get a ${esc(s.shortName)} Quote on WhatsApp →</a>
          <a href="/contact/" class="btn-scrapbook-secondary">Send Project Brief ✎</a>
        </div>
      </div>
      <div class="paper-card" style="transform:rotate(1deg);">
        <div class="washi-tape tape-tr ${esc(s.tapeClass)}"></div>
        <div class="card-top-row">
          <span class="eyebrow-pill">At a Glance</span>
          <span class="card-doodle-badge ${esc(s.accent)}">${doodleSvg(s.doodle, 28)}</span>
        </div>
        <h3>Built for Real Enquiries</h3>
        <p>${esc(s.summary)}</p>
        <p style="margin-top:0.5rem;font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-primary);">✓ Direct execution · Mon–Fri Malta hours overlap</p>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div style="max-width:820px;">
      <span class="eyebrow-pill">Deliverables</span>
      <h2>What’s Included</h2>
      <div class="paper-card" style="margin-top:1.1rem;">${includedHtml}</div>
    </div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <span class="eyebrow-pill blue">Best Fit</span>
    <h2>Who It’s For</h2>
    <div style="margin-top:1.1rem;">${whoForHtml}</div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <span class="eyebrow-pill">4-Step Process</span>
    <h2>How It Works</h2>
    <div style="margin-top:1.25rem;">${processHtml}</div>
  </div>
</section>

<section class="page-section">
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
  `Ready to launch ${s.shortName} in Malta?`,
  'Message me on WhatsApp with your goal and current setup, and I will outline next steps clearly.',
  s.whatsappText,
  s.doodle
)}

<section class="page-section page-section-alt">
  <div class="wrap">
    <h3>More ${esc(s.eyebrow)} Services</h3>
    <div class="mp-grid-3" style="margin-top:1rem;">
      ${otherServices
        .map(
          (o) => `<a href="/services/${o.slug}/" class="paper-card">
        <h4>${esc(o.name)}</h4>
        <p>${esc(o.summary)}</p>
        <span class="paper-card-link-cta">Explore →</span>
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
        name: `${s.name} in Malta`,
        description: s.metaDescription,
        url: abs(p),
        provider: { '@id': personId },
        areaServed: 'Malta',
      },
      personLd(),
      faqLd(p + '#faq', faqPairs),
    ];

    write(
      `services/${s.slug}/index.html`,
      layout({
        pathName: p,
        activeNav: '/services/',
        activeServiceSlug: s.slug,
        title: s.title,
        description: s.metaDescription,
        body,
        crumbs: [['Home', '/'], ['Services', '/services/'], [s.name, p]],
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
        <picture class="film-thumb-bg-picture" aria-hidden="true">
          <source srcset="${esc(item.imageBase)}.webp" type="image/webp">
          <img src="${esc(item.imageBase)}.jpg" alt="" aria-hidden="true" class="film-thumb-bg" loading="lazy" decoding="async">
        </picture>
        <picture class="film-thumb-fg-picture">
          <source srcset="${esc(item.imageBase)}.webp" type="image/webp">
          <img src="${esc(item.imageBase)}.jpg" alt="${esc(item.imageAlt)}" class="film-thumb" width="${item.width}" height="${item.height}" loading="lazy" decoding="async">
        </picture>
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
      <!-- TODO: add trailer/video link -->
    </article>`
    )
    .join('');

  return `<section class="${esc(sectionClass)}" id="${esc(id)}">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill purple">${esc(eyebrow)}</span>
      <h2>${esc(heading)}</h2>
      <p class="lead">${esc(subheading)}</p>
    </div>
    <div class="mp-grid-3">${cards}</div>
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
    (pr) => `<article class="paper-card" data-project-category="${esc(pr.category)}">
      <div class="washi-tape tape-tr tape-yellow"></div>
      ${projectThumbHtml(pr)}
      <div class="card-top-row">
        <span class="eyebrow-pill">${esc(pr.country)}</span>
        <span class="chip-tag">${esc(pr.categoryLabel)}</span>
      </div>
      <h3>${esc(pr.client)}</h3>
      ${isRealValue(pr.summary) ? `<p>${esc(pr.summary)}</p>` : ''}
      <div class="chips-row">
        ${pr.tags.map((t) => `<span class="chip-tag">${esc(t)}</span>`).join('')}
      </div>
      ${isRealValue(pr.result) ? `<div class="project-result-pill">Result: ${esc(pr.result)}</div>` : ''}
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
      <p class="lead">Selected paid advertising, creative systems, and search architecture work across Saudi Arabia, India, and Malta.</p>
    </div>

    <div class="filter-tabs-bar" role="group" aria-label="Filter projects by category">
      ${filterButtons
        .map(
          ([key, label], idx) =>
            `<button type="button" class="filter-tab-btn${idx === 0 ? ' active' : ''}" data-project-filter="${key}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${label}</button>`
        )
        .join('')}
    </div>

    <div class="mp-grid-3">${cards}</div>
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
      title: 'Projects & Portfolio | Rizal Rahman',
      description:
        'Selected Meta Ads, TikTok Ads, Snapchat lead campaigns, packaging design, brand identity, and Malta SEO projects by Rizal Rahman.',
      body,
      crumbs: [['Home', '/'], ['Projects', '/projects/']],
      graph: [{ '@type': 'CollectionPage', url: abs('/projects/'), name: 'Projects & Portfolio — Rizal Rahman', author: { '@id': personId } }, personLd()],
    })
  );
}

// ── 6. Blog Pages (/blog/ and /blog/<slug>/) ──────────────────
async function fetchPosts() {
  const { url, key, table } = SITE.supabase;
  try {
    const res = await fetch(`${url}/rest/v1/${table}?status=eq.published&order=published_at.desc&select=*`, {
      headers: { apikey: key },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    return Array.isArray(rows) ? rows : [];
  } catch (e) {
    warnings.push(`Could not fetch blog posts from Supabase (${e.message}). Blog built without remote posts.`);
    return [];
  }
}

async function saveCover(slug, cover) {
  if (!cover) return null;
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/i.exec(cover);
  if (!m) return cover;
  const ext = m[1].toLowerCase().replace('jpeg', 'jpg');
  const rel = `/images/blog/${slug}.${ext}`;
  await write(rel.slice(1), Buffer.from(m[2], 'base64'));
  return rel;
}

async function buildBlogPages(posts) {
  const cards = [];
  for (const row of posts) {
    const slug = slugify(row.slug || row.title);
    const p = `/blog/${slug}/`;
    const cover = await saveCover(slug, row.cover_image);
    const coverAbs = cover ? (cover.startsWith('http') ? cover : abs(cover)) : null;
    const text = String(row.content || '').replace(/<[^>]+>/g, ' ');
    const words = text.split(/\s+/).filter(Boolean).length;
    const published = row.published_at || new Date().toISOString();
    const modified = row.updated_at || published;
    const description = (row.excerpt || text).replace(/\s+/g, ' ').trim().slice(0, 155);
    const tags = Array.isArray(row.tags) ? row.tags : [];
    const dateLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(published)
    );

    const body = `<article class="page-section post">
  <div class="wrap post-article-wrap">
    <p style="margin-bottom:0.85rem;"><a href="/blog/" class="btn-scrapbook-secondary" style="padding:0.45rem 1rem;font-size:0.88rem;">← Back to Blog</a></p>
    <span class="eyebrow-pill pink">${esc(row.category || 'Digital Marketing')}</span>
    <h1>${esc(row.title)}</h1>
    <p style="font-family:var(--font-mono);font-size:0.82rem;color:var(--ink-secondary);">
      By <a href="/about/" rel="author" style="color:var(--ink-primary);font-weight:700;">${esc(row.author || SITE.name)}</a> · <time datetime="${published}">${dateLabel}</time> · ${Math.max(1, Math.round(words / 220))} min read
    </p>
    ${cover ? `<img class="cover" src="${esc(cover)}" alt="${esc(row.title)}" width="1200" height="630" fetchpriority="high" decoding="async">` : ''}
    <div class="prose">${row.content || ''}</div>
    ${tags.length ? `<div class="chips-row" style="margin-top:1.5rem;">${tags.map((t) => `<span class="chip-tag">#${esc(t)}</span>`).join('')}</div>` : ''}
    <div class="paper-card" style="margin-top:2rem;">
      <h3>Need help applying this in Malta?</h3>
      <p>Explore my <a href="/services/" style="color:var(--color-pink);font-weight:700;">Digital Marketing &amp; Design services</a> or <a href="/contact/" style="color:var(--color-pink);font-weight:700;">send a quick note</a>.</p>
    </div>
  </div>
</article>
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

    write(
      `blog/${slug}/index.html`,
      layout({
        pathName: p,
        activeNav: '/blog/',
        title: `${row.title} | Rizal Rahman`,
        description,
        body,
        graph,
        ogImage: coverAbs,
        ogType: 'article',
        crumbs: [['Home', '/'], ['Blog', '/blog/'], [row.title, p]],
        extraHead: `<meta property="article:published_time" content="${published}"><meta property="article:modified_time" content="${modified}">`,
      })
    );
    sitemap[sitemap.length - 1].lastmod = modified.slice(0, 10);
    cards.push({
      slug,
      title: row.title,
      description,
      cover,
      dateLabel,
      published,
      category: row.category || 'Digital Marketing',
      tags,
    });
  }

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
    ? `<script>(function(){var s=document.getElementById('blog-search'),p=document.getElementById('blog-pills'),g=document.getElementById('blog-grid'),e=document.getElementById('blog-empty');if(!g)return;var cat='all',q='';function run(){var n=0;g.querySelectorAll('[data-cat]').forEach(function(c){var mc=cat==='all'||c.dataset.cat===cat;var mq=!q||(c.dataset.search||'').indexOf(q)!==-1;var show=mc&&mq;c.style.display=show?'':'none';if(show)n++;});if(e)e.style.display=n?'none':'block';}if(s)s.addEventListener('input',function(){q=s.value.trim().toLowerCase();run();});if(p)p.addEventListener('click',function(ev){var b=ev.target.closest('button[data-cat]');if(!b)return;p.querySelectorAll('button').forEach(function(x){x.classList.remove('active');});b.classList.add('active');cat=b.dataset.cat;run();});})();</script>`
    : '';

  const listBody = `<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill pink">Blog &amp; Field Notes</span>
      <h1>Digital Marketing Blog</h1>
      <p class="lead">Practical notes and guides on SEO, Google Ads, Meta Ads, creative testing, and growth in Malta.</p>
    </div>
    ${controls}
    ${
      cards.length
        ? `<div class="mp-grid-3" id="blog-grid">${cards
            .map(
              (c) => `<a href="/blog/${c.slug}/" class="paper-card" data-cat="${esc(c.category)}" data-search="${esc((c.title + ' ' + c.description + ' ' + c.category + ' ' + c.tags.join(' ')).toLowerCase())}">
            ${c.cover ? `<img src="${esc(c.cover)}" alt="" class="project-thumb" width="600" height="315" loading="lazy" decoding="async">` : ''}
            <span class="eyebrow-pill">${esc(c.category)}</span>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.description)}</p>
            <span class="paper-card-link-cta">Read article →</span>
          </a>`
            )
            .join('')}</div><div id="blog-empty" class="paper-card" style="display:none;text-align:center;">No matching articles found. Try clearing your search.</div>`
        : '<div class="paper-card" style="text-align:center;"><h3>Articles Coming Soon</h3><p>New digital marketing and design breakdowns are on the way.</p></div>'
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
      description: 'Practical guides on Meta Ads, Google Ads, TikTok, SEO, and graphic design for businesses in Malta and beyond.',
      body: listBody,
      crumbs: [['Home', '/'], ['Blog', '/blog/']],
      graph: [{ '@type': 'Blog', name: 'Rizal Rahman Blog', url: abs('/blog/'), author: { '@id': personId } }, personLd()],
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
              <svg class="curly-phone-icon" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" aria-hidden="true">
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
                <a href="${waLink()}" target="_blank" rel="noopener noreferrer">+91 96337 10746 →</a>
              </span>
            </div>

            <div class="contact-detail-row">
              <span class="contact-label">Location &amp; Malta Overlap</span>
              <span class="contact-val" style="flex-direction: column; align-items: flex-start; gap: 0.2rem;">
                <span><strong>Remote, serving Malta &amp; Gozo</strong></span>
                <span style="font-size: 0.84rem; font-weight: 500; color: var(--ink-secondary);">Live overlap: ${esc(SITE.workingOverlap)}</span>
                <span style="font-size: 0.84rem;">Malta time now: <span id="malta-clock">—</span></span>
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
            <svg class="phone-svg-art" viewBox="0 0 280 220" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M 40 50 C 35 25 60 10 85 25 C 100 35 90 60 75 75 C 65 85 70 105 85 120 C 100 135 120 140 130 130 C 145 115 170 105 180 120 C 195 145 180 170 155 165 C 115 160 55 110 40 50 Z" fill="#FFFFFF" />
              <path d="M 85 120 C 60 145 60 175 80 190 C 105 205 125 180 115 160 C 105 140 85 155 90 175 C 95 195 130 200 150 185 C 175 165 170 130 150 115 C 130 100 115 120 125 140 C 135 160 185 170 210 140 C 235 110 240 70 270 40" stroke="#18181B" stroke-dasharray="6 6" />
            </svg>
          </div>
        </div>

        <div class="contact-form-notepad ruled-paper">
          <div class="washi-tape tape-tl tape-yellow"></div>
          <div class="washi-tape tape-tr tape-pink"></div>

          <h2 class="notepad-form-title">Send a Quick Note ✎</h2>

          <form class="scrapbook-form" id="contact-form">
            <div class="form-group">
              <label for="contact-name" class="form-label">Your Name</label>
              <input type="text" id="contact-name" class="form-input" placeholder="e.g. Maya Lin" required>
            </div>

            <div class="form-group">
              <label for="contact-email" class="form-label">Email Address</label>
              <input type="email" id="contact-email" class="form-input" placeholder="maya@example.com" required>
            </div>

            <div class="form-group">
              <span class="form-label">Services You Need</span>
              <div class="services-checkbox-grid">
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
                  <input type="checkbox" name="services" value="Other"> Other
                </label>
              </div>
            </div>

            <div class="form-group">
              <label for="contact-message" class="form-label">Tell Me About Your Project</label>
              <textarea id="contact-message" class="form-textarea" rows="4" placeholder="Briefly describe your goals, timeline, and vision..." required></textarea>
            </div>

            <button type="submit" class="btn-send-message">
              Deliver Message <span>✈</span>
            </button>

            <div id="contact-form-status" class="contact-form-status" role="status" aria-live="polite" hidden style="margin-top: 0.75rem; padding: 0.75rem 1rem; border-radius: 10px; border: 1.5px solid var(--color-mint); background: var(--color-mint-soft); color: #064E3B; font-size: 0.9rem; font-weight: 600;"></div>
          </form>
        </div>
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
      title: 'Contact Rizal Rahman | Digital Marketing & Design Malta',
      description:
        'Send a quick note or message Rizal Rahman on WhatsApp for Meta Ads, Google Ads, TikTok, SEO, or graphic design for your Malta business.',
      body,
      crumbs: [['Home', '/'], ['Contact', '/contact/']],
      graph: [
        { '@type': 'ContactPage', url: abs('/contact/'), name: 'Contact Rizal Rahman', about: { '@id': serviceId } },
        professionalServiceLd(),
        faqLd('/contact/#faq', CONTACT_FAQS),
      ],
    })
  );
}

// ── 8. Thank You Page (/thank-you/) & 404 Page (/404.html) ───
function buildThankYouPage() {
  const body = `<section class="page-section">
  <div class="wrap" style="max-width:640px;">
    <div class="paper-card" style="text-align:center;padding:2.5rem 1.75rem;">
      <div class="washi-tape tape-center tape-yellow"></div>
      <span class="eyebrow-pill mint">Message Sent ✈</span>
      <h1>Thank You!</h1>
      <p class="lead">Your quick note is ready in WhatsApp. ${esc(SITE.responseSla)}.</p>
      <p style="margin:1.1rem 0 1.4rem;color:var(--ink-secondary);font-family:var(--font-mono);font-size:0.86rem;">
        Returning you back in <strong id="ty-seconds">3</strong> seconds…
      </p>
      <a href="/" id="ty-back-link" class="btn-scrapbook-primary">Back Now →</a>
    </div>
  </div>
</section>
<script>
(function () {
  var target = '/';
  try {
    var saved = sessionStorage.getItem('thankYouReturnUrl');
    if (saved && saved.charAt(0) === '/') target = saved;
  } catch (e) {}
  var back = document.getElementById('ty-back-link');
  if (back) back.setAttribute('href', target);
  var sec = 3;
  var el = document.getElementById('ty-seconds');
  var timer = setInterval(function () {
    sec -= 1;
    if (el && sec >= 0) el.textContent = String(sec);
    if (sec <= 0) {
      clearInterval(timer);
      window.location.replace(target);
    }
  }, 1000);
})();
</script>`;

  return write(
    'thank-you/index.html',
    layout({
      pathName: '/thank-you/',
      activeNav: '/contact/',
      title: 'Thank You | Rizal Rahman',
      description: 'Thank you for reaching out to Rizal Rahman.',
      body,
      noindex: true,
      robots: 'noindex, nofollow',
    })
  );
}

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

// ── 9. Dedicated Root Keyword Service Pages (Step 2) ──────────
function buildKeywordPages() {
  for (const kp of KEYWORD_PAGES) {
    const p = `/${kp.slug}/`;
    const sectionsHtml = kp.sections
      .map(
        (sec) => `<article class="longform-block">
      <h2>${esc(sec.heading)}</h2>
      ${sec.paragraphs.map((para) => `<p>${esc(para)}</p>`).join('')}
    </article>`
      )
      .join('');

    const includedHtml = `<ul class="checklist-ul">
      ${kp.included.map((item) => `<li><span class="check-dot">✓</span><span>${esc(item)}</span></li>`).join('')}
    </ul>`;

    const whoForHtml = `<div class="mp-grid-3">
      ${kp.whoFor
        .map(
          (w, idx) => `<div class="paper-card">
        <span class="eyebrow-pill ${esc(kp.accent)}">Ideal Fit 0${idx + 1}</span>
        <p style="color:var(--ink-primary);font-weight:600;">${esc(w)}</p>
      </div>`
        )
        .join('')}
    </div>`;

    const processHtml = `<div class="process-steps-row">
      ${kp.process
        .map(
          (step, idx) => `<div class="process-step-card">
        <span class="process-step-num ${esc(kp.accent)}">0${idx + 1}</span>
        <h3>${esc(step.title)}</h3>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.92rem;line-height:1.55;">${esc(step.detail)}</p>
      </div>`
        )
        .join('')}
    </div>`;

    const toolsHtml = `<div class="tools-chip-row">
      ${kp.tools
        .map(
          (t) => `<span class="tool-chip"><img src="${esc(t.icon)}" alt="" width="22" height="22" loading="lazy" decoding="async"><span>${esc(t.label)}</span></span>`
        )
        .join('')}
    </div>`;

    const relatedHtml = `<div class="mp-grid-2" style="margin-top:1rem;">
      ${kp.related
        .map(
          (rel) => `<a href="${esc(rel.href)}" class="paper-card">
        <h3>${esc(rel.label)}</h3>
        <span class="paper-card-link-cta">Explore Service →</span>
      </a>`
        )
        .join('')}
    </div>`;

    const faqPairs = kp.faqs.map((f) => [f.q, f.a]);

    const body = `
<section class="page-section">
  <div class="wrap">
    <div class="mp-hero-grid">
      <div>
        <span class="eyebrow-pill ${esc(kp.accent)}">${esc(kp.eyebrow)}</span>
        <h1>${esc(kp.h1)}</h1>
        <p class="lead">${esc(kp.lead)}</p>
        <div class="cta-row">
          <a href="${waLink()}" target="_blank" rel="noopener noreferrer" class="btn-scrapbook-primary">Message on WhatsApp →</a>
          <a href="/contact/" class="btn-scrapbook-secondary">Contact Form ✎</a>
          <a href="/" class="btn-scrapbook-secondary">← Back to Homepage</a>
        </div>
      </div>
      <div class="paper-card" style="transform:rotate(1deg);">
        <div class="washi-tape tape-tr ${esc(kp.tapeClass)}"></div>
        <div class="card-top-row">
          <span class="eyebrow-pill">Malta &amp; GCC</span>
          <span class="card-doodle-badge ${esc(kp.accent)}">${doodleSvg(kp.doodle, 28)}</span>
        </div>
        <h2>Direct Specialist Execution</h2>
        <p>Remote partner based in Kerala, India with fixed Monday–Friday overlap hours (09:00–17:00 CET/CEST Malta time). You own every ad account, pixel, and asset.</p>
      </div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="longform-prose">
      ${sectionsHtml}
    </div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div style="max-width:860px;">
      <span class="eyebrow-pill">Deliverables</span>
      <h2>What Is Included</h2>
      <div class="paper-card" style="margin-top:1.1rem;">${includedHtml}</div>
    </div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <span class="eyebrow-pill blue">Best Fit</span>
    <h2>Who This Is Built For</h2>
    <div style="margin-top:1.1rem;">${whoForHtml}</div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <span class="eyebrow-pill">Workflow</span>
    <h2>How Campaigns Launch &amp; Scale</h2>
    <div style="margin-top:1.25rem;">${processHtml}</div>
  </div>
</section>

<section class="page-section page-section-alt">
  <div class="wrap">
    <span class="eyebrow-pill">Platforms &amp; Software</span>
    <h2>Core Tools Used</h2>
    <div style="margin-top:1rem;">${toolsHtml}</div>
  </div>
</section>

<section class="page-section">
  <div class="wrap">
    <div class="section-head-center">
      <span class="eyebrow-pill">FAQ</span>
      <h2>Frequently Asked Questions</h2>
    </div>
    ${faqAccordionHtml(faqPairs)}
  </div>
</section>

${ctaBandHtml(
  `Ready to get started with ${kp.h1}?`,
  'Message me directly on WhatsApp or send a quick note via Contact to review your goals and next steps.',
  kp.whatsappText,
  kp.doodle
)}

<section class="page-section page-section-alt">
  <div class="wrap">
    <div class="section-head-row">
      <div>
        <h2>Related Services &amp; Pages</h2>
        <p class="lead">Explore complementary channels or return to the <a href="/" style="color:var(--color-pink);font-weight:700;">main homepage</a>.</p>
      </div>
      <a href="/services/" class="btn-scrapbook-secondary">All Services Overview →</a>
    </div>
    ${relatedHtml}
  </div>
</section>`;

    const graph = [
      {
        '@type': 'Service',
        '@id': abs(p + '#service'),
        name: kp.h1,
        description: kp.metaDescription,
        url: abs(p),
        provider: { '@id': personId },
        areaServed: ['Malta', 'Gozo', 'Saudi Arabia'],
      },
      personLd(),
      faqLd(p + '#faq', faqPairs),
    ];

    write(
      `${kp.slug}/index.html`,
      layout({
        pathName: p,
        activeNav: '/services/',
        title: kp.title,
        description: kp.metaDescription,
        body,
        crumbs: [['Home', '/'], ['Services', '/services/'], [kp.h1, p]],
        graph,
      })
    );
  }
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
        ${portraitPictureHtml({ alt: 'ريزال رحمن — تسويق رقمي وتصميم جرافيك' })}
        <div class="mp-hero-caption">
          <span>مالطا والسعودية والخليج</span>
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
        <p class="lead" style="color:#111827;">${esc(ar.ctaBody)}</p>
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
    { '@type': 'WebSite', '@id': websiteId + '-ar', url: abs('/ar/'), name: ar.title, inLanguage: 'ar', publisher: { '@id': personId } },
    personLd(),
    professionalServiceLd(),
    faqLd('/ar/#faq', ar.faqs),
  ];

  return write(
    'ar/index.html',
    layout({
      pathName: '/ar/',
      activeNav: '/',
      title: ar.title,
      description: ar.metaDescription,
      body,
      graph,
      htmlLang: 'ar',
      dir: 'rtl',
      ogLocale: 'ar_AR',
      alternateLinks: hreflangs,
      extraHead: `<link rel="preload" as="image" type="image/webp" href="${esc(SITE.portrait.replace(/\.(png|jpe?g)$/i, '.webp'))}">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;800&display=swap">\n<style>[dir="rtl"] body, [dir="rtl"] h1, [dir="rtl"] h2, [dir="rtl"] h3 { font-family: 'Cairo', 'Plus Jakarta Sans', sans-serif; }</style>`,
    })
  );
}

async function patchHomeHtml(cards) {
  const homePath = path.join(DIST, 'index.html');
  let s = await fs.readFile(homePath, 'utf8');
  if (SITE.url !== SITE.legacyHost) s = s.split(SITE.legacyHost).join(SITE.url);
  s = s.split('rizalrahman8055@gmail.com').join(SITE.email);
  if (!/data-wa="/.test(s)) {
    s = s.replace('<body', `<body data-wa="${esc(WA_NUMBER)}" data-email="${esc(SITE.email)}"`);
  }
  s = s.replace(/(href|src)="(\/(?:css|js)\/[^"?]+)"/g, `$1="$2?v=${ASSET_V}"`);
  const hreflangHead = [
    `<link rel="alternate" hreflang="en" href="${abs('/')}">`,
    `<link rel="alternate" hreflang="ar" href="${abs('/ar/')}">`,
    `<link rel="alternate" hreflang="x-default" href="${abs('/')}">`,
  ].join('\n  ');
  if (!/<link[^>]+rel="alternate"[^>]+hreflang="ar"/i.test(s)) {
    s = s.replace(/<link\s+rel="canonical"\s+href="https:\/\/rizalrhmn\.com\/"\s*>/i, `<link rel="canonical" href="https://rizalrhmn.com/">\n  ${hreflangHead}`);
  }
  const graph = [
    { '@type': 'WebSite', '@id': websiteId, url: abs('/'), name: SITE.brand, inLanguage: 'en', publisher: { '@id': personId } },
    { '@type': 'ProfilePage', '@id': abs('/#profilepage'), url: abs('/'), name: 'Freelance Digital Marketing in Malta | Rizal Rahman', isPartOf: { '@id': websiteId }, mainEntity: { '@id': personId } },
    personLd(),
    professionalServiceLd(),
    faqLd('/#faq', HOME_FAQS),
  ];
  const ld = ldScript(graph);
  s = /<script type="application\/ld\+json">[\s\S]*?<\/script>/i.test(s)
    ? s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, ld)
    : s.replace('</head>', `${ld}\n</head>`);
  const list = `<ul class="seo-latest" style="list-style:none;padding:0;margin:1.75rem auto 0;max-width:780px;display:flex;flex-wrap:wrap;justify-content:center;gap:0.65rem 1.25rem;font-size:0.95rem;">${cards
    .slice(0, 6)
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
  sitemap.unshift({ loc: abs('/'), lastmod: today });
}

async function patchCopiedAssets() {
  const files = (await walk(DIST)).filter((f) => /\.(html|xml|txt|webmanifest|json)$/i.test(f));
  for (const f of files) {
    let s = await fs.readFile(f, 'utf8');
    const before = s;
    if (SITE.url !== SITE.legacyHost) s = s.split(SITE.legacyHost).join(SITE.url);
    const rel = path.relative(DIST, f).replace(/\\/g, '/');
    if (rel === 'admin.html' && !/name="robots"/i.test(s)) {
      s = s.replace('</head>', '<meta name="robots" content="noindex, nofollow">\n</head>');
    }
    if (s !== before) await fs.writeFile(f, s);
  }
}

async function seoFiles() {
  await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);
  const seen = new Set();
  const urls = sitemap.filter((u) => !seen.has(u.loc) && seen.add(u.loc));
  await write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`)
      .join('\n')}\n</urlset>\n`
  );
  await write(`${SITE.indexNowKey}.txt`, SITE.indexNowKey);
  return urls.length;
}

// ── Execute Build ────────────────────────────────────────────
await fs.rm(DIST, { recursive: true, force: true });
await copyDir(ROOT, DIST);

const posts = await fetchPosts();
const blogCards = await buildBlogPages(posts);
await buildAboutPage();
await buildServicesOverviewPage();
buildServiceDetailPages();
buildKeywordPages();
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
