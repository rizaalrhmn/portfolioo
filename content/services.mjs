export const SERVICE_GROUPS = [
  {
    id: 'digital-marketing',
    label: 'Digital Marketing',
    shortLabel: 'Digital Marketing',
    accent: 'pink',
    tagline: 'Paid acquisition, search visibility, and lead funnels tuned for buyers in Malta.',
  },
  {
    id: 'graphic-design',
    label: 'Graphic Design',
    shortLabel: 'Graphic Design',
    accent: 'blue',
    tagline: 'Scroll-stopping ad creatives, cohesive social feeds, brand systems, and packaging.',
  },
];

export const SERVICES = [
  {
    slug: 'meta-ads',
    group: 'digital-marketing',
    name: 'Meta Ads',
    shortName: 'Meta Ads',
    featuredOnHome: true,
    accent: 'pink',
    tapeClass: 'tape-pink',
    doodle: 'megaphone',
    title: 'Meta Ads Management in Malta | Rizal Rahman',
    metaDescription:
      'Meta Ads management for Malta businesses. Audience testing, scroll-stopping ad creatives, pixel tracking, and lead campaigns built for measurable enquiries.',
    eyebrow: 'Digital Marketing',
    summary:
      'Facebook & Instagram lead generation, retargeting, and creative testing built to turn local attention into qualified enquiries.',
    promise:
      'Full-funnel Facebook & Instagram campaigns that pair crisp visual creatives with disciplined audience testing and clean tracking.',
    whatsappText: "Hi Rizal, I'm interested in Meta Ads management for my business.",
    included: [
      'Meta Business Manager, Pixel & Conversions API audit or setup',
      'Campaign structure for cold prospecting, warm retargeting, and leads',
      'Audience research covering Malta, Gozo, or targeted international niches',
      'Static & carousel ad creative concepts paired with direct-response copy',
      'Weekly budget pacing, creative fatigue checks, and CPA optimization',
      'Clear monthly performance summary focused on leads and cost per result',
    ],
    whoFor: [
      'Clinics, training centres, hospitality, and home services seeking steady local leads',
      'Retail & e-commerce brands wanting stronger ROAS from Instagram and Facebook',
      'Businesses tired of boosted posts that burn budget without real enquiries',
    ],
    process: [
      { title: 'Audit & Offer Check', detail: 'Review your past ad account data, landing experience, and offer positioning.' },
      { title: 'Tracking & Structure', detail: 'Verify Pixel/CAPI events, instant forms, or WhatsApp conversion routing.' },
      { title: 'Creative & Launch', detail: 'Build visual variations, sharp hooks, and segmented campaigns.' },
      { title: 'Test & Scale', detail: 'Cut wasted spend weekly, refresh winning angles, and scale what converts.' },
    ],
    tools: [
      { label: 'Meta Ads Manager', icon: '/assets/icons/meta.svg' },
      { label: 'Google Analytics', icon: '/assets/icons/googleanalytics.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
    ],
    faqs: [
      {
        q: 'Do you handle both the ad strategy and the ad graphics?',
        a: 'Yes. Because I do both paid media and graphic design, your campaign strategy and ad creatives are built together instead of handed off between two people.',
      },
      {
        q: 'Should we send traffic to Instant Forms, WhatsApp, or a landing page?',
        a: 'It depends on your ticket size and sales process. We test the cleanest path—often instant forms with qualifying questions or direct landing pages—to balance lead volume and quality.',
      },
      {
        q: 'How do you manage Malta time-zone communication from India?',
        a: 'I work standard Monday–Friday hours overlapping 09:00–17:00 CET/CEST (Malta time), with campaign reviews and WhatsApp/email replies within one business day.',
      },
    ],
  },
  {
    slug: 'google-ads',
    group: 'digital-marketing',
    name: 'Google Ads',
    shortName: 'Google Ads',
    featuredOnHome: true,
    accent: 'blue',
    tapeClass: 'tape-blue',
    doodle: 'target',
    title: 'Google Ads Management in Malta | Rizal Rahman',
    metaDescription:
      'Google Ads search and Performance Max management in Malta. Keyword research, ad copy, conversion tracking, and bid control to capture high-intent leads.',
    eyebrow: 'Digital Marketing',
    summary:
      'High-intent Search and Performance Max campaigns capturing people actively searching for what you offer in Malta.',
    promise:
      'Intent-driven Google Search and display campaigns with tight negative keywords and clean GA4 conversion tracking.',
    whatsappText: "Hi Rizal, I'm interested in Google Ads management for my business.",
    included: [
      'Account structure, keyword intent mapping, and competitor research',
      'Extensive negative keyword lists to block irrelevant clicks early',
      'Responsive Search Ad copywriting with sitelink, callout, and call extensions',
      'GA4 & Google Tag Manager conversion tracking setup for forms, calls, and purchases',
      'Geo-targeting across Malta, Gozo, or key commercial zones',
      'Ongoing search-term pruning, bid adjustments, and landing-page feedback',
    ],
    whoFor: [
      'Service providers where buyers search Google the moment they need help',
      'Healthcare, dental, clinics, training institutes, and B2B teams in Malta',
      'Businesses wasting spend on broad match keywords without proper exclusions',
    ],
    process: [
      { title: 'Keyword Intent Map', detail: 'Group high-buying-intent terms separately from research-only searches.' },
      { title: 'Tracking First', detail: 'Ensure GTM and GA4 measure real form submissions and phone clicks before launch.' },
      { title: 'Tight Search Build', detail: 'Launch structured ad groups with matching headlines and extension assets.' },
      { title: 'Search Term Pruning', detail: 'Review actual queries every week, add negatives, and refine bids.' },
    ],
    tools: [
      { label: 'Google Analytics', icon: '/assets/icons/googleanalytics.svg' },
      { label: 'Google Tag Manager', icon: '/assets/icons/googleanalytics.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
    ],
    faqs: [
      {
        q: 'Can you audit an existing Google Ads account before taking over?',
        a: 'Yes. I review wasted search terms, location settings, conversion tracking accuracy, and quality score issues so we know exactly what to fix first.',
      },
      {
        q: 'What budget is needed to start Google Ads in Malta?',
        a: 'Malta search volumes are smaller than large European markets, so focused campaigns often start efficiently with a modest monthly ad spend once keywords are tightly grouped.',
      },
      {
        q: 'Do I keep full ownership of my Google Ads and Analytics accounts?',
        a: 'Always. Everything runs inside your own ad account and GA4 property so you retain 100% ownership of your historical data.',
      },
    ],
  },
  {
    slug: 'tiktok-snapchat-ads',
    group: 'digital-marketing',
    name: 'TikTok & Snapchat Ads',
    shortName: 'TikTok & Snapchat',
    featuredOnHome: true,
    accent: 'yellow',
    tapeClass: 'tape-yellow',
    doodle: 'phone',
    title: 'TikTok & Snapchat Ads in Malta | Rizal Rahman',
    metaDescription:
      'TikTok and Snapchat Ads in Malta. Short-form vertical creatives, pixel setup, audience testing, and lead forms tailored for mobile-first consumers.',
    eyebrow: 'Digital Marketing',
    summary:
      'Full-funnel TikTok and Snapchat paid campaigns, creative direction, and native lead forms built for fast mobile discovery.',
    promise:
      'Platform-native vertical ad campaigns—proven in competitive GCC furniture & retail markets—designed to stop thumbs and capture leads.',
    whatsappText: "Hi Rizal, I'm interested in TikTok & Snapchat Ads for my business.",
    included: [
      'TikTok Ads Manager & Snapchat Ads Manager account and Pixel setup',
      'Short-form vertical creative briefs, hooks, and edit guidelines',
      'Native lead generation forms, WhatsApp click flows, and website traffic campaigns',
      'Broad vs. interest segmentation built around platform algorithm learning',
      'Motion and static companion graphics tailored for 9:16 mobile screens',
      'Regular creative rotation before frequency and CPMs spike',
    ],
    whoFor: [
      'Furniture, retail, food & beverage, and lifestyle brands targeting mobile-first buyers',
      'Businesses seeing rising CPMs on Meta that want a high-reach second channel',
      'Brands expanding across Malta or regional MENA/GCC consumer markets',
    ],
    process: [
      { title: 'Angle & Hook Brief', detail: 'Define 3–5 opening visual hooks tailored to how users scroll TikTok and Snap.' },
      { title: 'Pixel & Lead Flow', detail: 'Configure tracking events and low-friction instant lead forms.' },
      { title: 'Creative Launch', detail: 'Deploy vertical cuts and test audiences side by side.' },
      { title: 'Refresh Cadence', detail: 'Spot winning hooks early and feed fresh creative variations.' },
    ],
    tools: [
      { label: 'TikTok Ads', icon: '/assets/icons/higgsfield.svg' },
      { label: 'After Effects', icon: '/assets/icons/adobeaftereffects.svg' },
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
      { label: 'Google Analytics', icon: '/assets/icons/googleanalytics.svg' },
    ],
    faqs: [
      {
        q: 'Do I need polished studio videos for TikTok and Snapchat ads?',
        a: 'Often authentic, well-paced product demos and clean motion typography outperform over-polished TV-style ads. I help plan and design the creatives to fit the feed.',
      },
      {
        q: 'Can TikTok and Snapchat generate direct leads, not just views?',
        a: 'Yes. Using TikTok Instant Forms, Snapchat Lead Gen Ads, and optimized landing pages, campaigns optimize specifically for submitted enquiries.',
      },
      {
        q: 'Do you also run TikTok and Snapchat campaigns for MENA/GCC markets?',
        a: 'Yes—for example, I managed full TikTok Ads strategy and Snapchat lead ads for Al Kharj Furniture in Saudi Arabia.',
      },
    ],
  },
  {
    slug: 'social-media-management',
    group: 'digital-marketing',
    name: 'Social Media Management',
    shortName: 'Social Media',
    featuredOnHome: false,
    accent: 'mint',
    tapeClass: 'tape-yellow',
    doodle: 'sparkle',
    title: 'Social Media Management in Malta | Rizal Rahman',
    metaDescription:
      'Monthly social media management in Malta. Content calendars, custom visuals, reels concepts, captions, and consistent posting that builds brand trust.',
    eyebrow: 'Digital Marketing',
    summary:
      'Consistent monthly content calendars, branded visuals, captions, and channel hygiene so your brand looks active and credible.',
    promise:
      'A reliable monthly publishing engine that keeps your Instagram, Facebook, and LinkedIn sharp, cohesive, and aligned with active promotions.',
    whatsappText: "Hi Rizal, I'm interested in Social Media Management.",
    included: [
      'Monthly content pillars mapped to your offers, seasons, and FAQs',
      'Custom static posts, educational carousels, and story frames',
      'Short-form reel concepts and cover design aligned with your grid',
      'Conversion-aware captions with clean local and niche hashtag sets',
      'Scheduled publishing calendar with straightforward approval before posts go live',
      'Monthly reach, engagement, and profile action recap',
    ],
    whoFor: [
      'Growing local businesses in Malta whose pages have gone quiet for months',
      'Founders who want cohesive visuals without hiring a full in-house team',
      'Brands running paid ads whose visitors check their Instagram grid before enquiring',
    ],
    process: [
      { title: 'Brand & Voice Audit', detail: 'Align tone, colours, and core topics buyers actually care about.' },
      { title: 'Content Calendar', detail: 'Plan the month ahead with clear themes, promotions, and dates.' },
      { title: 'Design & Copy', detail: 'Produce cohesive graphics and copy for your review in one batch.' },
      { title: 'Publish & Refine', detail: 'Schedule posts cleanly and carry top performers into future months.' },
    ],
    tools: [
      { label: 'Meta Business Suite', icon: '/assets/icons/meta.svg' },
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
      { label: 'Illustrator', icon: '/assets/icons/adobeillustrator.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
    ],
    faqs: [
      {
        q: 'How many posts per month are included?',
        a: 'Packages are tailored to your business—typically 8 to 16 designed feed posts plus supporting stories each month, adjusted around your campaigns.',
      },
      {
        q: 'Do I approve the content before anything goes live?',
        a: 'Yes. You review the full monthly batch of graphics and captions upfront so edits are quick and stress-free.',
      },
      {
        q: 'Can social media management be paired with Meta Ads?',
        a: 'Definitely. Many clients pair consistent organic posting with paid lead campaigns so paid clicks land on an active, trustworthy profile.',
      },
    ],
  },
  {
    slug: 'seo',
    group: 'digital-marketing',
    name: 'SEO & Local Search',
    shortName: 'SEO',
    featuredOnHome: true,
    accent: 'purple',
    tapeClass: 'tape-blue',
    doodle: 'search',
    title: 'SEO & Local Search in Malta | Rizal Rahman',
    metaDescription:
      'Technical, on-page, and local SEO for businesses in Malta. Clean site structure, Google Business Profile optimization, and content that earns organic traffic.',
    eyebrow: 'Digital Marketing',
    summary:
      'Technical cleanup, local Malta SEO, Google Business Profile optimization, and search-structured pages that earn steady organic leads.',
    promise:
      'Clean technical foundations, structured service pages, and local search signals so customers find you without paying for every click.',
    whatsappText: "Hi Rizal, I'm interested in SEO for my website.",
    included: [
      'Technical site crawl: indexing, canonicals, redirects, speed, and schema markup',
      'Local Malta keyword research mapped cleanly to dedicated service pages',
      'On-page title tags, meta descriptions, headings, and internal linking upgrades',
      'Google Business Profile optimization, categories, services, and Q&A hygiene',
      'JSON-LD structured data (LocalBusiness, Service, FAQ, BreadcrumbList)',
      'Search Console monitoring and IndexNow / sitemap health tracking',
    ],
    whoFor: [
      'Service businesses in Malta invisible on page one for their core services',
      'Websites rebuilt without proper redirects, canonicals, or dedicated service URLs',
      'Founders looking to balance paid ads with compounding organic visibility',
    ],
    process: [
      { title: 'Technical & Local Audit', detail: 'Spot crawl blockers, duplicate pages, and missed Malta search terms.' },
      { title: 'Architecture & On-Page', detail: 'Structure titles, headings, internal links, and schema cleanly.' },
      { title: 'Local Trust Signals', detail: 'Tighten Google Business Profile and location relevance.' },
      { title: 'Content & Measure', detail: 'Publish helpful pages and monitor Search Console impressions and clicks.' },
    ],
    tools: [
      { label: 'Google Analytics', icon: '/assets/icons/googleanalytics.svg' },
      { label: 'Search Console', icon: '/assets/icons/googleanalytics.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
    ],
    faqs: [
      {
        q: 'How long does SEO take to show traction in Malta?',
        a: 'Technical fixes and Google Business Profile improvements can lift impressions within weeks, while competitive commercial keywords typically build over 3 to 6 months.',
      },
      {
        q: 'Do you implement schema markup and technical fixes directly?',
        a: 'Yes—on static HTML/JS sites, Webflow, WordPress, or modern frontends, I can prepare or implement clean metadata, canonicals, and JSON-LD directly.',
      },
      {
        q: 'Do you promise #1 Google rankings?',
        a: 'No honest SEO guarantees specific rankings. I focus on clean technical execution, intent-aligned pages, and measurable organic traffic and enquiries.',
      },
    ],
  },
  {
    slug: 'lead-generation',
    group: 'digital-marketing',
    name: 'Lead Generation Funnels',
    shortName: 'Lead Generation',
    featuredOnHome: false,
    accent: 'orange',
    tapeClass: 'tape-pink',
    doodle: 'funnel',
    title: 'Lead Generation Campaigns in Malta | Rizal Rahman',
    metaDescription:
      'Full-funnel lead generation campaigns in Malta. Paid ads, high-converting lead forms or landing pages, and WhatsApp routing for qualified enquiries.',
    eyebrow: 'Digital Marketing',
    summary:
      'End-to-end acquisition systems pairing targeted ads, landing pages or qualifying lead forms, and WhatsApp/CRM follow-up paths.',
    promise:
      'Connected ad-to-enquiry funnels built to filter out tyre-kickers and send ready-to-talk prospects straight to your sales team.',
    whatsappText: "Hi Rizal, I'm interested in setting up a Lead Generation funnel.",
    included: [
      'Offer framing and lead magnet or consultation hook positioning',
      'Paid traffic setup across Meta, Google, TikTok, or Snapchat depending on buyer intent',
      'Landing page wireframe/copy or native Instant Form with qualifying questions',
      'Direct WhatsApp, email, or CRM lead routing with conversion tracking',
      'Thank-you page and follow-up timing recommendations to lift close rates',
      'Weekly cost-per-qualified-lead tracking rather than vanity clicks',
    ],
    whoFor: [
      'Clinics, training institutes, and service brands needing booked consultations',
      'Sales teams overwhelmed by low-intent or accidental lead form submissions',
      'Businesses launching a new offer that needs validated demand quickly',
    ],
    process: [
      { title: 'Map Buyer Journey', detail: 'Clarify what makes a lead qualified for your team before launching ads.' },
      { title: 'Build Capture Flow', detail: 'Design the ad angle, qualifying questions, and landing/form experience.' },
      { title: 'Launch & Track', detail: 'Connect ads with verified form/WhatsApp tracking events.' },
      { title: 'Filter & Optimize', detail: 'Tune targeting and form friction based on real sales feedback.' },
    ],
    tools: [
      { label: 'Meta Ads', icon: '/assets/icons/meta.svg' },
      { label: 'Google Analytics', icon: '/assets/icons/googleanalytics.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
    ],
    faqs: [
      {
        q: 'How do you improve lead quality, not just lead volume?',
        a: 'By matching ad copy tightly to price/service expectations and adding smart qualifying steps in forms or landing pages so unqualified clicks self-filter.',
      },
      {
        q: 'Can leads go directly to WhatsApp?',
        a: 'Yes. Many businesses in Malta and GCC markets convert faster over WhatsApp—we can send qualified enquiries directly with pre-filled context.',
      },
      {
        q: 'What industries have you generated leads for?',
        a: 'Healthcare & medical homecare, CPR & clinical training centres, furniture & sofas, and local B2C services.',
      },
    ],
  },
  {
    slug: 'social-media-design',
    group: 'graphic-design',
    name: 'Social Media Design',
    shortName: 'Social Design',
    featuredOnHome: false,
    accent: 'blue',
    tapeClass: 'tape-blue',
    doodle: 'palette',
    title: 'Social Media Design in Malta | Rizal Rahman',
    metaDescription:
      'Custom social media design in Malta. Branded Instagram, Facebook, and LinkedIn posts, carousels, stories, and templates ready for consistent publishing.',
    eyebrow: 'Graphic Design',
    summary:
      'Branded Instagram grids, educational carousels, story templates, and campaign graphics designed for clarity on small screens.',
    promise:
      'Clean typography, deliberate hierarchy, and scroll-stopping visual systems that make your social channels look unmistakably yours.',
    whatsappText: "Hi Rizal, I'm interested in Social Media Design.",
    included: [
      'Custom static posts, multi-slide carousels, and vertical story layouts',
      'Cohesive Instagram/LinkedIn grid visual system built around your brand palette',
      'Reusable Figma or Photoshop templates if your team also posts internally',
      'Print/web-matched promotional banners for offers, events, and launches',
      'Mobile readability checks so headlines pop even on compact phone screens',
      'Ready-to-upload exports plus organized source files',
    ],
    whoFor: [
      'Brands whose feeds look pieced together from generic Canva templates',
      'Teams launching seasonal campaigns or new products that need cohesive visuals',
      'Founders who write their own posts but want sharp designer-made graphics',
    ],
    process: [
      { title: 'Visual Direction', detail: 'Review your existing brand assets and align on clean grid references.' },
      { title: 'Layout System', detail: 'Create modular post, carousel, and story layouts with strong type hierarchy.' },
      { title: 'Batch Production', detail: 'Design your monthly set or template kit in a single coherent sprint.' },
      { title: 'Export & Handover', detail: 'Deliver crisp PNG/JPG exports and editable source files.' },
    ],
    tools: [
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
      { label: 'Illustrator', icon: '/assets/icons/adobeillustrator.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
    ],
    faqs: [
      {
        q: 'Can you design reusable templates for our internal team?',
        a: 'Yes. I can deliver editable Figma or Photoshop templates alongside finished campaign posts so your team can swap text quickly.',
      },
      {
        q: 'Do you write the text on the graphics too?',
        a: 'Yes—I help tighten headlines and bullet hierarchy on the visual itself so each post reads clearly in under two seconds.',
      },
      {
        q: 'What turnaround time should we expect?',
        a: 'Individual campaign sets typically turn around in 3–5 business days; monthly batches run on a predictable calendar schedule.',
      },
    ],
  },
  {
    slug: 'ad-creatives',
    group: 'graphic-design',
    name: 'Ad Creatives',
    shortName: 'Ad Creatives',
    featuredOnHome: true,
    accent: 'pink',
    tapeClass: 'tape-pink',
    doodle: 'brush',
    title: 'Ad Creative Design in Malta | Rizal Rahman',
    metaDescription:
      'High-converting ad creative design in Malta. Static and carousel concepts, hooks, A/B variations, and platform-native formats for Meta, TikTok, and Google.',
    eyebrow: 'Graphic Design',
    summary:
      'Performance-driven static, carousel, and motion ad creatives built with clear hooks, proof blocks, and A/B test variations.',
    promise:
      'Creatives engineered as media-buying assets—not pretty posters—so your ads win clicks and hold down cost per lead.',
    whatsappText: "Hi Rizal, I'm interested in Ad Creative Design.",
    included: [
      'Multi-angle static ad concepts (before/after, benefit callouts, offer cards, comparison)',
      'Carousel storyboards built to drive swipe-through curiosity',
      'Safe-zone formatted crops for Feed (4:5 / 1:1) and Stories/Reels/TikTok (9:16)',
      'Headline & CTA badge variations ready for systematic A/B creative testing',
      'Retouching, product cutouts, and realistic lighting composites in Photoshop',
      'Light motion / animated hook variations where short movement beats static',
    ],
    whoFor: [
      'Media buyers and founders whose winning ads are hitting creative fatigue',
      'E-commerce and service brands running Meta, TikTok, or Google Display campaigns',
      'Businesses launching offers that need multiple angles tested simultaneously',
    ],
    process: [
      { title: 'Angle Mapping', detail: 'Pick 3–4 distinct buyer pains, objections, and proof points to illustrate.' },
      { title: 'Hook & Layout', detail: 'Design punchy visual hooks with unmistakable offer clarity.' },
      { title: 'Format & Safe Zones', detail: 'Adapt cleanly for Feed and 9:16 vertical UI overlays.' },
      { title: 'Iterate on Winners', detail: 'Produce fresh colour, headline, and visual variants around top ads.' },
    ],
    tools: [
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
      { label: 'After Effects', icon: '/assets/icons/adobeaftereffects.svg' },
      { label: 'Illustrator', icon: '/assets/icons/adobeillustrator.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
    ],
    faqs: [
      {
        q: 'Why hire a designer who also runs paid ads?',
        a: 'Because creative is the biggest lever in modern Meta and TikTok algorithms. Designing with CPM, thumb-stop rate, and offer clarity in mind avoids pretty ads that fail to convert.',
      },
      {
        q: 'How many ad creative variations come in a pack?',
        a: 'Starter creative sprints typically cover 8 to 12 deliverables across angles and aspect ratios (4:5 and 9:16) so your campaigns have room to test.',
      },
      {
        q: 'Can you work with product phone photos if we lack studio shoots?',
        a: 'Yes. With Photoshop compositing, colour grading, and clean typography, everyday product photos can be elevated into crisp paid-social creatives.',
      },
    ],
  },
  {
    slug: 'brand-identity',
    group: 'graphic-design',
    name: 'Brand Identity',
    shortName: 'Brand Identity',
    featuredOnHome: true,
    accent: 'yellow',
    tapeClass: 'tape-yellow',
    doodle: 'pentool',
    title: 'Brand Identity Design in Malta | Rizal Rahman',
    metaDescription:
      'Brand identity design in Malta. Logo systems, colour palettes, typography, packaging accents, and practical brand guidelines built for digital and print.',
    eyebrow: 'Graphic Design',
    summary:
      'Logos, typography pairings, colour systems, and practical brand guidelines designed to work cleanly from favicons to signage.',
    promise:
      'Distinct, uncluttered visual identities built with vector precision so your brand stays consistent everywhere customers meet you.',
    whatsappText: "Hi Rizal, I'm interested in Brand Identity design.",
    included: [
      'Primary logo mark, secondary lockup, and compact icon/favicon variations',
      'Curated colour system with hex, RGB, and print CMYK specifications',
      'Typography hierarchy pairing display character with crisp readable body fonts',
      'Supporting brand patterns, graphic devices, or custom stationery touchpoints',
      'Concise PDF Brand Guidelines your future designers or printers can follow easily',
      'Master vector files (AI, SVG, EPS, PDF) plus web-ready PNG exports',
    ],
    whoFor: [
      'New businesses in Malta launching with a cohesive look from day one',
      'Growing companies outgrowing an amateur early logo before scaling ads',
      'Studios, clinics, and D2C brands needing clean print + digital consistency',
    ],
    process: [
      { title: 'Discovery & Positioning', detail: 'Clarify audience, personality, and visual territory you want to own.' },
      { title: 'Concept Directions', detail: 'Explore focused logo and visual system routes in context—not just black on white.' },
      { title: 'Refine & Stress-Test', detail: 'Check scalability across tiny app icons, social avatars, and packaging.' },
      { title: 'Brand Kit Handover', detail: 'Package clean vectors, colour specs, fonts guide, and usage rules.' },
    ],
    tools: [
      { label: 'Illustrator', icon: '/assets/icons/adobeillustrator.svg' },
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
      { label: 'Figma', icon: '/assets/icons/figma.svg' },
    ],
    faqs: [
      {
        q: 'Do I get full vector files and ownership after completion?',
        a: 'Yes. Once wrapped up, you receive all master vector formats (AI, SVG, EPS, PDF) and full usage rights to your identity.',
      },
      {
        q: 'Can you refresh an existing logo without throwing away brand recognition?',
        a: 'Yes—many clients just need cleaner vector geometry, modern typography, and a unified colour palette while keeping their core emblem recognizable.',
      },
      {
        q: 'Can you apply the new identity straight onto packaging or social templates?',
        a: 'Yes, brand identity projects pair smoothly with packaging design and social media template kits.',
      },
    ],
  },
  {
    slug: 'packaging-design',
    group: 'graphic-design',
    name: 'Packaging Design',
    shortName: 'Packaging Design',
    featuredOnHome: false,
    accent: 'mint',
    tapeClass: 'tape-blue',
    doodle: 'package',
    title: 'Packaging Design in Malta | Rizal Rahman',
    metaDescription:
      'Print-ready packaging design in Malta. Dielines, label layouts, hierarchy, shelf impact, and clean production files ready for manufacturers.',
    eyebrow: 'Graphic Design',
    summary:
      'Shelf-ready boxes, pouches, and product labels with clean hierarchy, compliance space, and press-ready vector artwork.',
    promise:
      'Tactile, eye-catching packaging artwork built directly onto printer dielines—including 3D mockups before you pay for print runs.',
    whatsappText: "Hi Rizal, I'm interested in Packaging Design.",
    included: [
      'Front-of-pack visual hierarchy designed to stand out on shelves and in product photos',
      'Accurate artwork placement on your manufacturer dieline with bleed and safe margins',
      'Clean layout of ingredients, nutrition tables, barcodes, and regulatory copy blocks',
      'Realistic 3D / Blender product renders for e-commerce listings and pre-launch ads',
      'Multi-SKU colour coding and flavour/variant rollouts',
      'Press-ready CMYK PDF/AI files with outlined fonts and clear spot/foil layers',
    ],
    whoFor: [
      'Food, beverage, supplement, and FMCG brands preparing retail or D2C launches',
      'Consumer product founders who need realistic 3D renders alongside print files',
      'Growing product lines rolling out new flavours or SKUs on a consistent system',
    ],
    process: [
      { title: 'Specs & Dieline Check', detail: 'Review printer dimensions, substrate finish, and mandatory label elements.' },
      { title: 'Hero Front Concept', detail: 'Establish strong typography, colour blocking, and flavour distinction.' },
      { title: '3D Mockup Preview', detail: 'Inspect balance from all angles on realistic pouch or box renders.' },
      { title: 'Pre-Press Finalize', detail: 'Verify CMYK, bleeds, barcodes, and export manufacturer-ready files.' },
    ],
    tools: [
      { label: 'Illustrator', icon: '/assets/icons/adobeillustrator.svg' },
      { label: 'Photoshop', icon: '/assets/icons/adobephotoshop.svg' },
      { label: 'Blender 3D', icon: '/assets/icons/blender.svg' },
    ],
    faqs: [
      {
        q: 'Do you work with manufacturer dielines and print tolerances?',
        a: 'Yes. Send your printer dieline PDF/AI and I build the layout strictly within bleed, trim, and fold zones so production runs go smoothly.',
      },
      {
        q: 'Can you also create 3D product mockups for our website and ads?',
        a: 'Yes—I use Blender and Photoshop to produce clean 3D packaging visuals you can use right away in social ads and product pages.',
      },
      {
        q: 'What food & consumer packaging work have you handled?',
        a: 'I designed packaging and campaign visuals for brands including Zviz coconut water powder in India.',
      },
    ],
  },
];

export const SERVICES_BY_SLUG = Object.fromEntries(SERVICES.map((s) => [s.slug, s]));
export const HOME_SERVICES = SERVICES.filter((s) => s.featuredOnHome);
export const SERVICE_SLUGS = SERVICES.map((s) => s.slug);
