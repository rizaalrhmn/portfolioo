// ─────────────────────────────────────────────────────────────
//  SHARED PAGE CONTENT — Multi-page portfolio (rizalrhmn.com)
// ─────────────────────────────────────────────────────────────

export const LOCALITIES = [
  'Dammam',
  'Khobar',
  'Dhahran',
  'Jubail',
  'Qatif',
  'Al Ahsa',
  'Riyadh',
  'Jeddah',
  'Eastern Province',
];

export const BRANDS = [
  {
    name: 'RPM – Response Plus Medical Complex',
    country: 'Saudi Arabia',
    flag: '🇸🇦',
    industry: 'Healthcare & Medical',
    services: 'Meta Ads (Facebook & Instagram) lead generation and Homecare campaign',
    result: '', // pending real client metric
    accent: 'pink',
    tapeClass: 'tape-pink',
    doodle: 'megaphone',
  },
  {
    name: 'Prometheus Training Center KSA',
    country: 'Saudi Arabia',
    flag: '🇸🇦',
    industry: 'CPR & Medical Training',
    services: 'Meta Ads lead generation for CPR and medical training programs',
    result: '', // pending real client metric
    accent: 'blue',
    tapeClass: 'tape-blue',
    doodle: 'target',
  },
  {
    name: 'Al Kharj Furniture',
    country: 'Saudi Arabia',
    flag: '🇸🇦',
    industry: 'Sofas & Furniture',
    services: 'Full TikTok Ads management (strategy, creatives, campaigns) + Snapchat lead ads',
    result: '', // pending real client metric
    accent: 'yellow',
    tapeClass: 'tape-yellow',
    doodle: 'phone',
  },
  {
    name: 'Liyan Studio',
    country: 'Saudi Arabia',
    flag: '🇸🇦',
    industry: 'Creative Studio',
    services: '', // pending real services description
    result: '', // pending real client metric
    accent: 'mint',
    tapeClass: 'tape-pink',
    doodle: 'palette',
  },
  {
    name: 'Zviz',
    country: 'India',
    flag: '🇮🇳',
    industry: 'Coconut Water Powder Brand',
    services: '', // pending real services description
    result: '', // pending real client metric
    accent: 'purple',
    tapeClass: 'tape-blue',
    doodle: 'package',
  },
];

export const PLATFORMS = [
  { name: 'Meta Ads', detail: 'Facebook & Instagram Lead Gen', accent: 'pink' },
  { name: 'Google Ads', detail: 'High-Intent Search & PMax', accent: 'blue' },
  { name: 'TikTok Ads', detail: 'Vertical Hooks & Full Strategy', accent: 'yellow' },
  { name: 'Snapchat Ads', detail: 'Mobile-First Lead Campaigns', accent: 'mint' },
];

export const INDUSTRIES = [
  [
    'Healthcare & Medical',
    'Clinics, medical complexes, and homecare services generating patient enquiries via Meta and Google Ads.',
  ],
  [
    'Training & Education',
    'CPR, medical, and professional training centres scaling course enrolments with targeted lead generation.',
  ],
  [
    'Furniture & Home Décor',
    'Showrooms and home brands driving enquiries via TikTok and Snapchat Ads.',
  ],
  [
    'Food & Beverage',
    'Consumer beverage and packaged food brands building shelf appeal, social engagement, and demand.',
  ],
  [
    'Creative Studios & Media',
    'Creative studios and media teams strengthening visual identity and campaign rollouts.',
  ],
  [
    'Retail & E-commerce',
    'Local and online retailers across Dammam, Eastern Province, and Saudi Arabia turning ad clicks into measurable orders.',
  ],
];

export const WHY_WORK_WITH_ME = [
  {
    title: 'Strategy & Design Under One Roof',
    detail:
      'Paid ads and ad creatives are built by the same person—no hand-off delays or disconnected messaging.',
    accent: 'pink',
    doodle: 'brush',
  },
  {
    title: 'Tracked From Click to Enquiry',
    detail:
      'Clean Meta Pixel, CAPI, GA4, and WhatsApp tracking first, so every campaign decision is grounded in real leads.',
    accent: 'blue',
    doodle: 'target',
  },
  {
    title: 'Direct Senior Execution',
    detail:
      'You speak directly with the person running your ads and designing your visuals—fast feedback, zero agency bloat.',
    accent: 'yellow',
    doodle: 'sparkle',
  },
  {
    title: 'Saudi Business-Hour Overlap',
    detail:
      'Remote collaboration from Kerala aligned with Sunday to Thursday, 09:00–17:00 AST (Saudi Arabia time) for quick day-to-day replies.',
    accent: 'mint',
    doodle: 'rocket',
  },
];

export const HOW_I_WORK = [
  {
    step: '01',
    title: 'Quick Audit & Offer Check',
    detail: 'We review your business goals, current ad account or brand assets, and what makes a good lead.',
    accent: 'pink',
  },
  {
    step: '02',
    title: 'Clean Setup & Creative Plan',
    detail: 'Verify tracking (Pixel, GA4, WhatsApp), organize campaign structure, and craft visual hooks.',
    accent: 'blue',
  },
  {
    step: '03',
    title: 'Launch & Disciplined Testing',
    detail: 'Deploy ads or brand deliverables, monitor early signals closely, and cut what wastes budget.',
    accent: 'yellow',
  },
  {
    step: '04',
    title: 'Refine, Report & Grow',
    detail: 'Rotate fresh creatives before fatigue hits and deliver straightforward updates focused on real enquiries.',
    accent: 'mint',
  },
];

// Synced word-for-word with the visible homepage FAQ (index.html #faq).
// The build fails if the visible questions/answers drift from this list.
export const HOME_FAQS = [
  [
    'What does a freelance digital marketing consultant in Dammam do?',
    'A freelance digital marketing consultant plans, launches and manages your online marketing personally, with no agency layers in between. For my clients that means choosing the right platforms, setting up tracking, designing the ad creatives, running and optimising Meta, Snapchat, TikTok or Google campaigns, and reporting every month on leads, cost per lead and sales.',
  ],
  [
    'How much does a freelance digital marketer cost in Dammam?',
    'It depends on the platforms, the number of campaigns and how much creative you need. After a free consultation I quote a fixed monthly management fee in writing. Your ad budget is paid directly to Meta, Snapchat, TikTok or Google from your own ad account, so you always see exactly where the money goes, and work runs month to month.',
  ],
  [
    'Is Snapchat or Meta better for lead generation in Saudi Arabia?',
    'Neither wins every time. Meta (Facebook and Instagram) usually gives more control over audiences and Instant Form quality, which suits clinics, training centers and service businesses. Snapchat reaches a large, younger Saudi audience at efficient costs and works well for visual products and quick offers. Many businesses test both with small budgets, then scale whichever brings cheaper qualified leads.',
  ],
  [
    'Can you run Arabic and English ads?',
    'Yes. Campaigns can target Arabic-speaking and English-speaking audiences separately, each with its own ads and landing message. I handle the strategy, targeting, design and setup for both. Arabic ad copy is written or reviewed by a native Arabic speaker before launch, either from your team or a translator, so the wording sounds natural to Saudi customers.',
  ],
  [
    'How does working remotely from India with Saudi clients work?',
    'I work from Kerala, India and keep fixed overlap with Saudi business hours, Sunday to Thursday, 09:00–17:00 AST. Day-to-day communication runs on WhatsApp and email, calls happen on Google Meet or Zoom, and I reply within one business day. All campaigns are built inside ad accounts and analytics that your business owns.',
  ],
  [
    'How fast will I get leads?',
    'Paid campaigns often bring the first enquiries within a few days of launch, once tracking is live and the ads are approved. The first two to four weeks are a testing phase while the platforms learn and we find the best audiences and creatives. After that, cost per lead usually becomes steadier and easier to predict.',
  ],
  [
    'Why is my website getting traffic but no leads?',
    'Usually one of three problems. The traffic has the wrong intent, such as people researching rather than buying. The page is slow or confusing on mobile, so visitors leave before they understand the offer. Or the next step is hard: a long form, a hidden phone number or no WhatsApp button. Fixing intent, speed and the call to action normally lifts enquiries.',
  ],
  [
    'Do you design the ad creatives too?',
    'Yes. I design the static ads, carousels and 9:16 videos for Meta, Snapchat and TikTok myself, so strategy and creative stay aligned and new versions can be tested quickly. When a campaign needs a fresh angle, I can design and launch it the same week instead of waiting on a separate designer or agency.',
  ],
];

// Full FAQ for Contact page (pricing-free)
export const CONTACT_FAQS = [
  [
    'What services do you offer?',
    'I run paid ad campaigns (Meta, Google, TikTok, and Snapchat Ads), lead generation for clinics, SEO, social media management, and graphic design (ad creatives, social media design, branding, and packaging).',
  ],
  [
    'Which platforms do you run ads on?',
    'Meta (Facebook and Instagram), Google Ads (Search and Performance Max), TikTok Ads, and Snapchat Ads.',
  ],
  [
    'Do you work with clients in Dammam and across Saudi Arabia?',
    'Yes. I work remotely from Kerala, India with brands in Dammam, Khobar, Dhahran, Riyadh, and across Saudi Arabia, including Saudi RPM, Prometheus Training Center KSA, and Al Kharj Furniture.',
  ],
  [
    'How soon can we start?',
    'Usually within 2 to 3 business days after our initial discovery chat and account access setup.',
  ],
  [
    'Do you handle both the ad strategy and the design creatives?',
    'Yes. Campaign planning, media buying, and visual design are handled together so ad angles and creatives stay aligned.',
  ],
  [
    'How do I contact you?',
    'Message me directly on WhatsApp or submit the "Send a Quick Note" form on this page. I reply within 24 hours.',
  ],
];

export const ABOUT = {
  title: 'Rizal Rahman | Freelance Digital Marketing Consultant',
  description:
    'Meet Rizal Rahman, a freelance digital marketing consultant serving businesses in Dammam, Saudi Arabia with Meta, TikTok & Snapchat ads. WhatsApp now.',
  ogDescription:
    'Background, skills and CDA Academy training of Rizal Rahman — hands-on paid ads, lead generation, social media and graphic design from strategy to delivery.',
  h1: 'About Rizal Rahman, Freelance Digital Marketing Consultant',
  lead:
    'Freelance Digital Marketing Consultant serving Dammam, Riyadh and Al Kharj, Saudi Arabia (working remotely from Kerala, India).',
  paragraphs: [
    'Rizal Rahman is a freelance digital marketing consultant serving Dammam, Riyadh and Al Kharj, Saudi Arabia, working remotely from Kerala, India. Rizal runs Meta, Snapchat and TikTok lead-generation campaigns for Saudi healthcare, training and furniture businesses. Rizal is the Manager at Monochrome FX in Kerala, India, with 4+ years in creative project management and hands-on paid-ads management since 2025.',
    'Day to day, I work as Manager at Monochrome FX, a creative production studio in Kerala. My role covers the operational backbone of every project: scoping briefs with clients, organising schedules, and coordinating our VFX, motion, and graphic design artists so every deliverable leaves on time and on brand.',
    'For roughly the past year, I have also managed paid advertising and social media channels directly for Saudi and international clients—including Saudi RPM (Response Plus Medical), Prometheus Training Center KSA, and Al Kharj Furniture—spanning healthcare lead campaigns, medical training courses, furniture showrooms, and consumer packaging.',
    'I recently completed a professional digital marketing course at [CDA Academy](https://cda.academy), training on live agency-style projects covering paid acquisition, SEO, social planning, and GA4 analytics.',
    'Today I collaborate remotely with businesses in Dammam, Al Khobar, Dhahran, and across Saudi Arabia. Clients deal directly with one specialist from ad setup to visual design, receiving clear reports focused on enquiries and cost per lead during Sunday to Thursday, 09:00–17:00 AST (Saudi Arabia time).',
  ],
  skills: [
    { group: 'Paid Acquisition & Growth', items: ['Meta Ads (FB & IG)', 'Google Search & PMax', 'TikTok Ads', 'Snapchat Lead Ads', 'Lead Generation Funnels', 'Technical & Local SEO'] },
    { group: 'Design & Creative Tools', items: ['Ad Creative Systems', 'Social Media Feeds', 'Brand Identity', 'Packaging & Dielines', 'Adobe Photoshop & Illustrator', 'Figma, After Effects & Blender'] },
  ],
  timeline: [
    ['2023 — Present', 'Manager, Monochrome FX (Kerala, India) — Studio Operations, Project Delivery & Creative Team Management'],
    ['2021 — 2022', 'Video Editor — Optic Forex'],
  ],
};
