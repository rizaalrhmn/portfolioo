// ─────────────────────────────────────────────────────────────
//  BLOG EXTRAS — build-time additions for posts stored in Supabase.
//  Post bodies live in the database (edit them in /admin.html); this file adds
//  per-post outbound sources and related service pages without touching the DB.
//  Key = post slug. Only link to official/authoritative sources, never competitors.
// ─────────────────────────────────────────────────────────────

export const BLOG_EXTRAS = {
  '5-google-algorithms-that-quietly-decide-who-wins-page-one': {
    services: ['seo', 'google-ads'],
    sources: [
      {
        label: 'Google Search Central guide to mobile-first indexing',
        url: 'https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing',
      },
      {
        label: 'Google Search Central explanation of Core Web Vitals',
        url: 'https://developers.google.com/search/docs/appearance/core-web-vitals',
      },
      {
        label: "Google's advice on creating helpful, reliable, people-first content",
        url: 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content',
      },
    ],
  },
  'snapchat-ads-for-dammam-businesses': {
    seoTitle: 'Snapchat Ads for Dammam Businesses | Rizal Rahman',
    metaDescription:
      'Snapchat ads for Dammam businesses: targeting, creative and tracking that turn Snapchat into a steady source of leads in Saudi Arabia.',
    coverAlt:
      'Snapchat ads playbook for Dammam businesses: phone showing a lead ad with a WhatsApp booking button',
    services: ['tiktok-snapchat-ads', 'lead-generation'],
    sources: [
      {
        label: 'Snapchat Business Help Center',
        url: 'https://businesshelp.snapchat.com/',
      },
    ],
  },
};

// Fallback sources for new posts that are not listed above, matched on the
// post's category, title and tags (first match wins).
export const DEFAULT_BLOG_SOURCES = [
  {
    match: /seo|search|google business|ranking/i,
    services: ['seo'],
    sources: [
      { label: 'Google Search Central SEO Starter Guide', url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide' },
    ],
  },
  {
    match: /snapchat|snap/i,
    services: ['tiktok-snapchat-ads'],
    sources: [{ label: 'Snapchat Business Help Center', url: 'https://businesshelp.snapchat.com/' }],
  },
  {
    match: /meta|facebook|instagram/i,
    services: ['meta-ads'],
    sources: [{ label: 'Meta Business Help Center', url: 'https://www.facebook.com/business/help' }],
  },
  {
    match: /saudi|ksa|dammam|riyadh/i,
    services: ['lead-generation'],
    sources: [{ label: 'official statistics from the Saudi General Authority for Statistics (GASTAT)', url: 'https://www.stats.gov.sa/' }],
  },
];
