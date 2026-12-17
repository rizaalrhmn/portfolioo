#!/usr/bin/env node
// Generates 17 page-specific 1200x630 JPEG Open Graph images in /images/og/
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = 'c:/Users/user/OneDrive/Documents/portfolio';
const OUT_DIR = path.join(ROOT, 'images/og');
const SCRATCH = 'C:/Users/user/.gemini/antigravity/brain/bf739540-d143-48aa-8b66-63305cc41b9a/scratch';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const ACCENTS = {
  pink: { bg: '#FCE7F3', dot: '#EC4899' },
  blue: { bg: '#DBEAFE', dot: '#2563EB' },
  purple: { bg: '#F3E8FF', dot: '#9333EA' },
  yellow: { bg: '#FEF08A', dot: '#D97706' },
  orange: { bg: '#FFEDD5', dot: '#EA580C' },
  mint: { bg: '#D1FAE5', dot: '#059669' },
};

const PAGES = [
  { slug: 'home', pill: 'DAMMAM, SAUDI ARABIA', title: 'Freelance Digital Marketing Consultant in Dammam, Saudi Arabia', sub: 'Meta, TikTok, Snapchat & Google Ads, SEO, lead funnels & graphic design', accent: 'pink' },
  { slug: 'about', pill: 'ABOUT', title: 'About Rizal Rahman', sub: 'Freelance Digital Marketing Consultant · Monochrome FX & CDA Academy', accent: 'blue' },
  { slug: 'services', pill: '9 SERVICES', title: 'Digital Marketing & Design Services', sub: 'Meta, Google, TikTok & Snapchat ads, SEO, social & brand design', accent: 'pink' },
  { slug: 'meta-ads', pill: 'DIGITAL MARKETING', title: 'Meta Ads Freelancer in Dammam', sub: 'Facebook & Instagram campaigns, Pixel + CAPI tracking & ad visuals', accent: 'pink' },
  { slug: 'google-ads', pill: 'DIGITAL MARKETING', title: 'Google Ads Freelancer in Dammam', sub: 'High-intent Search campaigns, negative keywords & GA4 tracking', accent: 'blue' },
  { slug: 'seo', pill: 'DIGITAL MARKETING', title: 'SEO & Local Search in Dammam', sub: 'Technical SEO, structured schema & Google Business Profile growth', accent: 'purple' },
  { slug: 'tiktok-snapchat-ads', pill: 'DIGITAL MARKETING', title: 'TikTok & Snapchat Ads in Dammam', sub: '9:16 vertical creative hooks & native lead forms for mobile buyers', accent: 'yellow' },
  { slug: 'lead-generation', pill: 'DIGITAL MARKETING', title: 'Lead Generation Systems in Dammam', sub: 'Qualifying forms, landing pages, WhatsApp follow-up & CRM tracking', accent: 'orange' },
  { slug: 'social-media-management', pill: 'DIGITAL MARKETING', title: 'Social Media Management in Dammam', sub: 'Monthly organic content calendars, scheduling & community replies', accent: 'mint' },
  { slug: 'ad-creatives', pill: 'GRAPHIC DESIGN', title: 'Ad Creatives & Social Media Design in Dammam', sub: 'Scroll-stopping ad visuals, Instagram carousels & reusable templates', accent: 'pink' },
  { slug: 'brand-identity', pill: 'GRAPHIC DESIGN', title: 'Brand Identity Design in Dammam', sub: 'Vector logo suites, colour palettes, typography & brand guidelines', accent: 'yellow' },
  { slug: 'packaging-design', pill: 'GRAPHIC DESIGN', title: 'Packaging Design in Dammam', sub: 'Manufacturer dieline artwork for boxes, pouches & 3D mockups', accent: 'mint' },
  { slug: 'projects', pill: 'PORTFOLIO', title: 'Projects & Case Studies', sub: 'Saudi healthcare & retail paid social, packaging, brand design & VFX', accent: 'blue' },
  { slug: 'blog', pill: 'BLOG', title: 'Digital Marketing Blog for Dammam', sub: 'Plain-English guides on paid ads, lead follow-up, SEO & design', accent: 'pink' },
  { slug: 'contact', pill: 'CONTACT', title: 'Contact Rizal Rahman', sub: 'WhatsApp +91 96337 10746 · Sun–Thu 09:00–17:00 AST Saudi hours', accent: 'mint' },
  { slug: 'ar', pill: 'الدمام · السعودية', title: 'مستشار تسويق رقمي مستقل في الدمام، السعودية', sub: 'إعلانات ميتا وتيك توك وسناب شات وجوجل وتصاميم إبداعية للأعمال', accent: 'pink', rtl: true },
  { slug: '5-google-algorithms-that-quietly-decide-who-wins-page-one', pill: 'SEO GUIDE', title: '5 Google Algorithms That Quietly Decide Who Wins Page One', sub: 'How rankings work and what Dammam business owners should fix first', accent: 'purple' },
];

fs.mkdirSync(OUT_DIR, { recursive: true });
const portraitB64 = fs.readFileSync(path.join(ROOT, 'images/freelance-digital-marketing-consultant-dammam.webp')).toString('base64');
const portraitSrc = `data:image/webp;base64,${portraitB64}`;

function buildHtml(p) {
  const acc = ACCENTS[p.accent] || ACCENTS.pink;
  const isRtl = Boolean(p.rtl);
  const titleSize = p.title.length > 48 ? 42 : p.title.length > 34 ? 48 : 54;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<!DOCTYPE html>
<html lang="${isRtl ? 'ar' : 'en'}"${isRtl ? ' dir="rtl"' : ''}>
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background-color: #F1EFEA;
    background-image:
      linear-gradient(to right, rgba(24,24,27,0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(24,24,27,0.045) 1px, transparent 1px);
    background-size: 28px 28px;
    font-family: ${isRtl ? '"Segoe UI", "Tahoma", "Arial", sans-serif' : '"Segoe UI", system-ui, -apple-system, sans-serif'};
    color: #18181B;
  }
  .canvas {
    width: 1200px;
    height: 630px;
    padding: 40px 44px;
    display: flex;
    align-items: stretch;
    justify-content: center;
    position: relative;
  }
  .card {
    width: 100%;
    height: 100%;
    background: #FDFBF7;
    border: 3.5px solid #18181B;
    border-radius: 26px;
    box-shadow: 10px 12px 0 #18181B;
    padding: 44px 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 44px;
    position: relative;
  }
  .tape-tl {
    position: absolute;
    top: -14px;
    ${isRtl ? 'right' : 'left'}: 54px;
    width: 118px;
    height: 30px;
    background: #FEF08A;
    border: 2px solid #18181B;
    opacity: 0.92;
    transform: rotate(${isRtl ? '4deg' : '-4deg'});
  }
  .tape-br {
    position: absolute;
    bottom: -14px;
    ${isRtl ? 'left' : 'right'}: 56px;
    width: 112px;
    height: 28px;
    background: #FCE7F3;
    border: 2px solid #18181B;
    opacity: 0.92;
    transform: rotate(${isRtl ? '-3deg' : '3deg'});
  }
  .text-col {
    flex: 1;
    min-width: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    z-index: 2;
  }
  .top-row {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: ${acc.bg};
    color: #18181B;
    border: 2.5px solid #18181B;
    border-radius: 999px;
    padding: 8px 18px;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: ${isRtl ? '0' : '0.07em'};
    box-shadow: 3px 3px 0 #18181B;
  }
  .pill-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${acc.dot};
    border: 1.5px solid #18181B;
  }
  .title-block {
    margin: auto 0;
    padding: 12px 0;
  }
  h1 {
    font-size: ${titleSize}px;
    line-height: ${isRtl ? '1.32' : '1.14'};
    font-weight: 900;
    color: #18181B;
    letter-spacing: ${isRtl ? '0' : '-0.02em'};
    margin-bottom: 18px;
    word-wrap: break-word;
  }
  .sub {
    font-size: 23px;
    line-height: 1.42;
    color: #3F3F46;
    font-weight: 600;
    max-width: 660px;
  }
  .footer-row {
    display: flex;
    align-items: center;
    gap: 16px;
    padding-top: 12px;
    border-top: 2px dashed rgba(24,24,27,0.18);
  }
  .stamp {
    background: #18181B;
    color: #FFFFFF;
    padding: 7px 16px;
    border-radius: 10px;
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 0.04em;
    direction: ltr;
  }
  .stamp span { color: #F43F5E; }
  .domain {
    font-family: "Consolas", "Space Mono", monospace;
    font-size: 18px;
    font-weight: 700;
    color: #52525B;
    direction: ltr;
  }
  .photo-col {
    width: 324px;
    height: 430px;
    flex-shrink: 0;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .photo-frame {
    width: 312px;
    height: 416px;
    background: #FFFFFF;
    border: 3px solid #18181B;
    border-radius: 20px;
    padding: 12px;
    box-shadow: 7px 8px 0 #18181B;
    transform: rotate(${isRtl ? '-2deg' : '2deg'});
    overflow: hidden;
  }
  .photo-frame img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    border-radius: 12px;
    border: 2px solid #18181B;
    display: block;
  }
  .star-dec {
    position: absolute;
    top: -16px;
    ${isRtl ? 'left' : 'right'}: -12px;
    z-index: 4;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="card">
      <div class="tape-tl"></div>
      <div class="tape-br"></div>
      <div class="text-col">
        <div class="top-row">
          <div class="pill"><span class="pill-dot"></span><span>${esc(p.pill)}</span></div>
        </div>
        <div class="title-block">
          <h1>${esc(p.title)}</h1>
          <p class="sub">${esc(p.sub)}</p>
        </div>
        <div class="footer-row">
          <div class="stamp">RIZAL<span>★</span></div>
          <div class="domain">rizalrhmn.com</div>
        </div>
      </div>
      <div class="photo-col">
        <svg class="star-dec" width="46" height="46" viewBox="0 0 100 100" fill="none">
          <polygon points="50,4 62,36 96,38 70,60 79,94 50,74 21,94 30,60 4,38 38,36" fill="#FACC15" stroke="#18181B" stroke-width="6" stroke-linejoin="round"/>
        </svg>
        <div class="photo-frame">
          <img src="${portraitSrc}" alt="">
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

const userData = fs.mkdtempSync(path.join(SCRATCH, 'cdp-og-'));
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-pipe',
    `--user-data-dir=${userData}`,
    'about:blank',
  ],
  { stdio: ['ignore', 'pipe', 'pipe', 'pipe', 'pipe'] }
);

let msgId = 0;
let readBuf = Buffer.alloc(0);
const pending = new Map();
const events = new Map();

chrome.stdio[4].on('data', (chunk) => {
  readBuf = Buffer.concat([readBuf, chunk]);
  while (true) {
    const idx = readBuf.indexOf(0);
    if (idx === -1) break;
    const raw = readBuf.subarray(0, idx).toString('utf8');
    readBuf = readBuf.subarray(idx + 1);
    if (!raw) continue;
    const d = JSON.parse(raw);
    if (d.id && pending.has(d.id)) {
      const { resolve, reject } = pending.get(d.id);
      pending.delete(d.id);
      if (d.error) reject(new Error(d.error.message));
      else resolve(d.result);
    } else if (d.method && events.has(d.method)) {
      for (const fn of [...events.get(d.method)]) fn(d.params);
    }
  }
});

const cdp = (method, params = {}, sessionId = undefined) =>
  new Promise((resolve, reject) => {
    const id = ++msgId;
    pending.set(id, { resolve, reject });
    const p = { id, method, params };
    if (sessionId) p.sessionId = sessionId;
    chrome.stdio[3].write(JSON.stringify(p) + '\0');
  });

try {
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true });
  await cdp('Page.enable', {}, sessionId);
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: 1200,
    height: 630,
    deviceScaleFactor: 1,
    mobile: false,
  }, sessionId);

  const { frameTree } = await cdp('Page.getFrameTree', {}, sessionId);
  const frameId = frameTree.frame.id;

  for (const p of PAGES) {
    await cdp('Page.setDocumentContent', { frameId, html: buildHtml(p) }, sessionId);
    await new Promise((r) => setTimeout(r, 120));
    const { data } = await cdp('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 90,
      clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 },
    }, sessionId);
    const outPath = path.join(OUT_DIR, `${p.slug}.jpg`);
    const buf = Buffer.from(data, 'base64');
    fs.writeFileSync(outPath, buf);
    console.log(`Generated ${p.slug}.jpg (${(buf.length / 1024).toFixed(1)} KB)`);
    if (p.slug === 'home') {
      const { data: webpData } = await cdp('Page.captureScreenshot', {
        format: 'webp',
        quality: 84,
        clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 },
      }, sessionId);
      const webpBuf = Buffer.from(webpData, 'base64');
      const mainOgPath = path.join(ROOT, 'images/og-freelance-digital-marketing-consultant-dammam.webp');
      fs.writeFileSync(mainOgPath, webpBuf);
      console.log(`Generated og-freelance-digital-marketing-consultant-dammam.webp (${(webpBuf.length / 1024).toFixed(1)} KB)`);
    }
  }
} finally {
  chrome.kill();
  try { fs.rmSync(userData, { recursive: true, force: true }); } catch {}
}
