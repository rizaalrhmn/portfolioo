// ─────────────────────────────────────────────────────────────
//  SITE CONFIG — the ONE place to edit your details.
//  Every generated page, canonical, sitemap and JSON-LD reads from here.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  // Primary production domain (no trailing slash).
  url: (process.env.SITE_URL || 'https://rizalrhmn.com').replace(/\/$/, ''),

  // The old host. The build rewrites it to `url` in every copied HTML file.
  legacyHost: 'https://rizalrhmn.vercel.app',

  name: 'Rizal Rahman',
  brand: 'Rizal Rahman — Freelance Digital Marketing in Malta',
  jobTitle: 'Manager',
  tagline: 'Freelance Digital Marketing in Malta Built for Measurable Pipeline',

  // Single source of truth for contact email (change here to switch to @rizalrhmn.com later).
  email: 'rizalrahman8055@gmail.com',

  // Digits only, with country code, no + or spaces.
  whatsapp: '919633710746',
  whatsappDefaultEn: "Hi Rizal, I found you on rizalrhmn.com and I'd like to discuss a project.",
  whatsappDefaultAr: 'مرحباً ريزال، وجدت موقعك rizalrhmn.com وأود مناقشة مشروع.',

  // Optional: Calendly / Cal.com link for the free 15-minute audit. '' hides it.
  calendarUrl: '',

  // Portrait image & default Open Graph preview image
  portrait: '/images/rizal-rahman-freelance-digital-marketer-malta.webp',
  ogImage: '/images/rizal-rahman-digital-marketing-malta-og.jpg',

  // TODO: add each profile URL once it exists (LinkedIn, Clutch, Tminta, BeBee, Sortlist…)
  sameAs: [
    // 'https://www.linkedin.com/in/your-profile/',
    // 'https://clutch.co/profile/your-profile',
    // 'https://tminta.com/services/your-listing/',
  ],

  // Track B (remote, serving Malta). Never add a fake Malta street address.
  basedIn: 'Kerala, India',
  workingOverlap: 'Mon–Fri, 09:00–17:00 CET/CEST (Malta time)',
  responseSla: 'Reply within 1 business day (Malta time)',

  // Search engine verification & analytics codes
  googleVerification: '', // Google Search Console → HTML tag method
  bingVerification: '',   // Bing Webmaster Tools → meta tag method
  gtmId: 'GTM-PRQG6RKG',  // Google Tag Manager container ID

  // Web3Forms public access key (set WEB3FORMS_ACCESS_KEY in Vercel or replace placeholder)
  web3formsAccessKey: process.env.WEB3FORMS_ACCESS_KEY || '<WEB3FORMS_ACCESS_KEY>',

  // IndexNow key (Bing, Yandex, Seznam…). The build writes /<key>.txt automatically.
  indexNowKey: '6450663701d9cf6dc2c8d9734b4e4e6c',

  // Supabase (same public publishable key your front end already uses).
  supabase: {
    url: process.env.SUPABASE_URL || 'https://hfymxwfozvxpxjnprzvz.supabase.co',
    key: process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_WQFiD3pzqVNy3S6qFV5OOQ_ZG8kAzvK',
    table: 'blog_posts',
  },

  // Self-hosted WOFF2 fonts live in /fonts/ (loaded via css/style.css and preloaded in <head>).
};
