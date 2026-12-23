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
  brand: 'Rizal Rahman',
  jobTitle: 'Freelance Digital Marketing Consultant',
  tagline: 'Freelance Digital Marketing Consultant in Dammam, Saudi Arabia',

  // Single source of truth for contact email (change here to switch to @rizalrhmn.com later).
  email: 'rizalrahman8055@gmail.com',

  // Digits only, with country code, no + or spaces.
  whatsapp: '919633710746',
  whatsappDefaultEn: "Hi Rizal, I found you on rizalrhmn.com and I'd like to discuss a project.",
  whatsappDefaultAr: 'مرحباً ريزال، وجدت موقعك rizalrhmn.com وأود مناقشة مشروع.',

  // Optional: Calendly / Cal.com link for the free 15-minute audit. '' hides it.
  calendarUrl: '',

  // Portrait image & default Open Graph preview image
  portrait: '/images/freelance-digital-marketing-consultant-dammam.webp',
  ogImage: '/images/og/home.jpg', // 1200x630 JPEG (best compatibility with WhatsApp/LinkedIn/X previews)

  // Social profiles (footer links + Person/ProfessionalService sameAs schema)
  linkedin: 'https://www.linkedin.com/in/rizal-rahman-mk',
  instagram: 'https://www.instagram.com/meet.rizal',
  // Paste your Google Business Profile share link here (e.g. https://g.page/r/XXXX or
  // https://maps.app.goo.gl/XXXX). While empty, the footer icon and sameAs entry are omitted.
  googleBusinessProfile: '',
  sameAs: [
    'https://www.linkedin.com/in/rizal-rahman-mk',
    'https://www.instagram.com/meet.rizal',
    'https://www.facebook.com/meet.rizal',
    'https://x.com/rizalra96374963',
  ],

  // Cities served (schema areaServed + homepage copy)
  areaServed: ['Dammam', 'Riyadh', 'Al Kharj'],

  // Remote, serving Dammam & Eastern Province, Saudi Arabia. Never add a fake Dammam street address.
  basedIn: 'Kerala, India',
  workingOverlap: 'Sunday to Thursday, 09:00–17:00 AST (Saudi Arabia time)',
  responseSla: 'Reply within 24 hours',

  // Search engine verification & analytics codes
  googleVerification: '', // Google Search Console → HTML tag method
  bingVerification: '',   // Bing Webmaster Tools → meta tag method
  gtmId: 'GTM-PRQG6RKG',  // Google Tag Manager container ID

  // Google Apps Script Web App URL for contact form -> Google Sheet + Email
  appsScriptUrl: process.env.APPS_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbzTRHfV6npW7CeiKmibge4yi6pCc0V26B0p7oRKRnk1LKg_bCt_2Mwna69KhICnr8e2Cg/exec',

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
