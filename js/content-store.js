/**
 * Rizal Rahman Portfolio — Unified Content Store
 * Manages Blog Posts, Portfolio Projects, Testimonials, and Profile Info
 * with localStorage persistence and default seeds.
 */

const SUPABASE_URL = 'https://hfymxwfozvxpxjnprzvz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_WQFiD3pzqVNy3S6qFV5OOQ_ZG8kAzvK';
const ADMIN_ALLOWED_EMAIL = 'rizalrahman8055@gmail.com';
const SUPABASE_SESSION_KEY = 'rizal_supabase_session_v1';

const BLOG_STORAGE_KEY = 'rizal_blog_posts_v4';
try { localStorage.removeItem('rizal_blog_posts_v3'); } catch (e) {}
const PROJECTS_STORAGE_KEY = 'rizal_portfolio_projects_v1';
const TESTIMONIALS_STORAGE_KEY = 'rizal_portfolio_testimonials_v1';
const PROFILE_STORAGE_KEY = 'rizal_portfolio_profile_v1';
const BLOG_AUTH_KEY = 'rizal_blog_admin_auth';

/* ==========================================================================
   DEFAULT SEEDS
   ========================================================================== */
const DEFAULT_BLOG_POSTS = [];

const DEFAULT_PROJECTS = [];

const DEFAULT_TESTIMONIALS = [];

const DEFAULT_PROFILE = {
  name: 'Rizal Rahman',
  roleBadge: '★ Freelance Digital Marketer',
  tagline: '“Performance-driven Meta, TikTok, and Snapchat Ads built for qualified leads and measurable growth.”',
  bioP1: 'I\'m Rizal Rahman, Manager at Monochrome FX, a creative production studio in Kerala, India. I run the studio\'s work end to end: handling clients, leading projects from brief to delivery, and managing our VFX, motion design and graphic design teams on films, ad campaigns and brand work.',
  bioP2: 'For about 1 year I\'ve also been running paid ads on Meta, TikTok and Snapchat and managing social media for clients in Saudi Arabia and India, including healthcare, training, furniture and FMCG brands. Running a studio means I understand both sides: the business and strategy behind a campaign, and what it takes to produce the creative that runs in it.',
  bioP3: 'Today I help businesses with paid social ads, social media management and creative production, from planning and design to launch and reporting.',
  email: (typeof document !== 'undefined' && document.body && document.body.getAttribute('data-email')) || 'rizalrahman8055@gmail.com',
  location: 'Remote, serving Malta & international clients'
};

/* ==========================================================================
   BLOG METHODS
   ========================================================================== */
function getBlogPosts() {
  try {
    const raw = localStorage.getItem(BLOG_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const posts = JSON.parse(raw);
    if (!Array.isArray(posts)) return [];
    return posts
      .map((p) => {
        const slug = p.slug || (typeof window.slugifyBlogTitle === 'function' ? window.slugifyBlogTitle(p.title) : p.id);
        return { ...p, slug };
      })
      .sort((a, b) => {
        const ta = Date.parse(a.publishedAt || a.createdAt || a.date || 0) || 0;
        const tb = Date.parse(b.publishedAt || b.createdAt || b.date || 0) || 0;
        return tb - ta;
      });
  } catch (e) {
    return [];
  }
}

function getBlogPost(idOrSlug) {
  const posts = getBlogPosts();
  return posts.find(p =>
    p.id === idOrSlug ||
    p.slug === idOrSlug ||
    (typeof window.slugifyBlogTitle === 'function' && window.slugifyBlogTitle(p.title) === idOrSlug)
  ) || null;
}

function saveBlogPost(postData) {
  const posts = getBlogPosts();
  const existingIdx = posts.findIndex(p => p.id === postData.id);
  let savedPost;

  if (existingIdx >= 0) {
    savedPost = {
      ...posts[existingIdx],
      ...postData,
      slug: postData.slug || posts[existingIdx].slug || (typeof window.slugifyBlogTitle === 'function' ? window.slugifyBlogTitle(postData.title || posts[existingIdx].title) : posts[existingIdx].id),
      updatedAt: new Date().toISOString()
    };
    posts[existingIdx] = savedPost;
  } else {
    const newId = 'post-' + Date.now();
    savedPost = {
      id: newId,
      views: 0,
      createdAt: new Date().toISOString(),
      ...postData
    };
    if (!savedPost.slug) {
      savedPost.slug = savedPost.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    posts.unshift(savedPost);
  }

  localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(posts));
  return savedPost;
}

function deleteBlogPost(id) {
  const posts = getBlogPosts();
  const filtered = posts.filter(p => p.id !== id);
  localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

function togglePostStatus(id) {
  const posts = getBlogPosts();
  const target = posts.find(p => p.id === id);
  if (target) {
    target.status = target.status === 'published' ? 'draft' : 'published';
    localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(posts));
    return target.status;
  }
  return null;
}

function incrementPostView(id) {
  const posts = getBlogPosts();
  const target = posts.find(p => p.id === id);
  if (target) {
    target.views = (target.views || 0) + 1;
    localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(posts));
  }
}

function resetBlogToDefaults() {
  localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(DEFAULT_BLOG_POSTS));
  return DEFAULT_BLOG_POSTS;
}

/* ==========================================================================
   PORTFOLIO PROJECTS METHODS
   ========================================================================== */
function getProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(DEFAULT_PROJECTS));
      return [...DEFAULT_PROJECTS];
    }
    const projects = JSON.parse(raw);
    return Array.isArray(projects) ? projects : [...DEFAULT_PROJECTS];
  } catch (e) {
    return [...DEFAULT_PROJECTS];
  }
}

function saveProject(projectData) {
  const projects = getProjects();
  const existingIdx = projects.findIndex(p => p.id === projectData.id);

  if (existingIdx >= 0) {
    projects[existingIdx] = {
      ...projects[existingIdx],
      ...projectData
    };
  } else {
    const newId = projectData.id || 'project-' + Date.now();
    const count = projects.length + 1;
    const numStr = count < 10 ? '0' + count : '' + count;
    const newProject = {
      id: newId,
      number: numStr,
      badge: `${numStr} // ${projectData.category ? projectData.category.split('&')[0].trim().toUpperCase() : 'PROJECT'}`,
      bgClass: projectData.bgClass || 'card-bg-orange',
      tapeClass: projectData.tapeClass || 'tape-tr tape-yellow',
      ...projectData
    };
    projects.push(newProject);
  }

  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  return true;
}

function deleteProject(id) {
  const projects = getProjects();
  const filtered = projects.filter(p => p.id !== id);
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

function resetProjectsToDefaults() {
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(DEFAULT_PROJECTS));
  return DEFAULT_PROJECTS;
}

/* ==========================================================================
   TESTIMONIALS METHODS
   ========================================================================== */
function getTestimonials() {
  try {
    const raw = localStorage.getItem(TESTIMONIALS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(DEFAULT_TESTIMONIALS));
      return [...DEFAULT_TESTIMONIALS];
    }
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [...DEFAULT_TESTIMONIALS];
  } catch (e) {
    return [...DEFAULT_TESTIMONIALS];
  }
}

function saveTestimonial(testData) {
  const list = getTestimonials();
  const existingIdx = list.findIndex(t => t.id === testData.id);

  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], ...testData };
  } else {
    const newId = 'test-' + Date.now();
    const colors = ['sticky-yellow', 'sticky-pink', 'sticky-blue'];
    const colorClass = testData.colorClass || colors[list.length % colors.length];
    list.push({
      id: newId,
      colorClass,
      tapeClass: 'tape-center tape-cream',
      ...testData
    });
  }

  localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(list));
  return true;
}

function deleteTestimonial(id) {
  const list = getTestimonials();
  const filtered = list.filter(t => t.id !== id);
  localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

function resetTestimonialsToDefaults() {
  localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(DEFAULT_TESTIMONIALS));
  return DEFAULT_TESTIMONIALS;
}

/* ==========================================================================
   PROFILE METHODS
   ========================================================================== */
function getProfileData() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE));
      return DEFAULT_PROFILE;
    }
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch (e) {
    return DEFAULT_PROFILE;
  }
}

function saveProfileData(profileData) {
  const current = getProfileData();
  const updated = { ...current, ...profileData, isCustomized: true };
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
  return true;
}

function resetProfileToDefaults() {
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE));
  return DEFAULT_PROFILE;
}

/* Reset Everything */
function resetAllContent() {
  resetBlogToDefaults();
  resetProjectsToDefaults();
  resetTestimonialsToDefaults();
  resetProfileToDefaults();
}

/* Auth helpers */
function isAdminLoggedIn() {
  if (typeof window.getSupabaseSession === 'function' && typeof window.isSupabaseAdminSession === 'function') {
    return window.isSupabaseAdminSession(window.getSupabaseSession());
  }
  return sessionStorage.getItem(BLOG_AUTH_KEY) === 'true';
}

function setAdminLoggedIn(status) {
  if (status) {
    sessionStorage.setItem(BLOG_AUTH_KEY, 'true');
  } else {
    sessionStorage.removeItem(BLOG_AUTH_KEY);
  }
}

/* ==========================================================================
   CARTOON & PENCIL SKETCHBOOK FILLER ENGINE FOR FREE GRID SPACES
   Automatically fills empty slots in 3-column grids when items are added/deleted
   so cards never stretch into oversized boxes!
   ========================================================================== */
function getScrapbookFillerDoodles(itemCount, cols = 3) {
  const freeSlots = itemCount === 0 ? cols : (cols - (itemCount % cols)) % cols;
  if (freeSlots === 0) return '';

  const doodleTemplates = [
    // Doodle 1: Cartoon Sketchbook Cat, Steaming Coffee & Graphite Pencil
    `
      <div class="scrapbook-doodle-filler-card" aria-hidden="true">
        <div class="washi-tape tape-tl tape-yellow"></div>
        <svg class="doodle-filler-svg doodle-pencil-float" viewBox="0 0 220 180" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Dotted Sketch Spiral Trail -->
          <path d="M 20 140 Q 55 95 95 125 T 185 65" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>
          <!-- Cartoon Studio Cat Peeking Over Sketchpad -->
          <path d="M 55 110 L 55 68 L 72 82 L 98 82 L 115 68 L 115 110 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="2.8" stroke-linejoin="round"/>
          <ellipse cx="85" cy="105" rx="34" ry="24" fill="#FFFFFF" stroke="#18181B" stroke-width="2.8"/>
          <!-- Cat Eyes & Whiskers -->
          <circle cx="74" cy="100" r="3.5" fill="#18181B"/>
          <circle cx="96" cy="100" r="3.5" fill="#18181B"/>
          <ellipse cx="85" cy="106" rx="3" ry="2" fill="#F43F5E"/>
          <path d="M 82 109 Q 85 113 88 109" stroke="#18181B" stroke-width="2" stroke-linecap="round"/>
          <line x1="42" y1="102" x2="60" y2="105" stroke="#18181B" stroke-width="2" stroke-linecap="round"/>
          <line x1="42" y1="110" x2="60" y2="110" stroke="#18181B" stroke-width="2" stroke-linecap="round"/>
          <line x1="110" y1="105" x2="128" y2="102" stroke="#18181B" stroke-width="2" stroke-linecap="round"/>
          <line x1="110" y1="110" x2="128" y2="110" stroke="#18181B" stroke-width="2" stroke-linecap="round"/>
          <!-- Steaming Coffee Mug -->
          <rect x="142" y="98" width="36" height="40" rx="6" fill="#FEF08A" stroke="#18181B" stroke-width="2.8"/>
          <path d="M 178 106 H 188 C 193 106 193 126 188 126 H 178" stroke="#18181B" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M 152 88 Q 156 78 152 70" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M 166 86 Q 170 76 166 68" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Graphite Pencil Sketching -->
          <g transform="translate(125, 22) rotate(28)">
            <rect x="0" y="0" width="14" height="52" fill="#FBBF24" stroke="#18181B" stroke-width="2.4"/>
            <rect x="0" y="-10" width="14" height="10" rx="3" fill="#FB7185" stroke="#18181B" stroke-width="2.4"/>
            <polygon points="0,52 7,68 14,52" fill="#FDE68A" stroke="#18181B" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="4.5,62 7,68 9.5,62" fill="#18181B"/>
          </g>
          <!-- Hand-drawn Stars -->
          <path d="M 35 45 L 38 53 L 46 56 L 38 59 L 35 67 L 32 59 L 24 56 L 32 53 Z" fill="#38BDF8" stroke="#18181B" stroke-width="1.5"/>
          <text x="58" y="45" font-family="'Patrick Hand', cursive" font-size="14" fill="#64748B">★ doodle break</text>
        </svg>
        <div class="doodle-filler-caption">Sketchbook Margin ✎</div>
        <div class="doodle-filler-sub">Space saved for the next fresh story</div>
      </div>
    `,
    // Doodle 2: Cartoon Walking Lightbulb Mascot & Paper Airplane
    `
      <div class="scrapbook-doodle-filler-card" aria-hidden="true">
        <div class="washi-tape tape-tr tape-pink"></div>
        <svg class="doodle-filler-svg doodle-pencil-float" viewBox="0 0 220 180" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Loop-de-loop Dotted Paper Plane Trail -->
          <path d="M 18 135 C 65 145, 85 45, 50 45 C 20 45, 45 130, 155 58" stroke="#64748B" stroke-width="2.2" stroke-dasharray="5 5" stroke-linecap="round"/>
          <!-- Paper Airplane -->
          <polygon points="150,42 198,48 164,76 160,60" fill="#FFFFFF" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
          <line x1="198" y1="48" x2="160" y2="60" stroke="#18181B" stroke-width="2.2"/>
          <!-- Cartoon Smiling Lightbulb Character -->
          <g transform="translate(82, 58)">
            <!-- Glow rays -->
            <line x1="30" y1="-14" x2="30" y2="-6" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
            <line x1="-8" y1="12" x2="0" y2="16" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
            <line x1="68" y1="12" x2="60" y2="16" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
            <!-- Bulb Glass -->
            <path d="M 6 32 C 6 12, 54 12, 54 32 C 54 46, 44 54, 42 66 L 18 66 C 16 54, 6 46, 6 32 Z" fill="#FEF08A" stroke="#18181B" stroke-width="2.8" stroke-linejoin="round"/>
            <!-- Cute Eyes & Smile -->
            <circle cx="22" cy="34" r="3.2" fill="#18181B"/>
            <circle cx="38" cy="34" r="3.2" fill="#18181B"/>
            <path d="M 24 43 Q 30 49 36 43" stroke="#18181B" stroke-width="2.4" stroke-linecap="round"/>
            <!-- Screw Base -->
            <rect x="18" y="66" width="24" height="12" rx="3" fill="#CBD5E1" stroke="#18181B" stroke-width="2.5"/>
            <!-- Cartoon Legs & Sneakers -->
            <path d="M 23 78 L 20 96 M 37 78 L 40 96" stroke="#18181B" stroke-width="2.8" stroke-linecap="round"/>
            <ellipse cx="16" cy="98" rx="8" ry="4.5" fill="#F43F5E" stroke="#18181B" stroke-width="2.2"/>
            <ellipse cx="44" cy="98" rx="8" ry="4.5" fill="#F43F5E" stroke="#18181B" stroke-width="2.2"/>
          </g>
        </svg>
        <div class="doodle-filler-caption">Idea Lab Sketch ★</div>
        <div class="doodle-filler-sub">Pencil notes & creative daydreaming</div>
      </div>
    `,
    // Doodle 3: Cartoon Pencil Rocket & Hand-Drawn Stars
    `
      <div class="scrapbook-doodle-filler-card" aria-hidden="true">
        <div class="washi-tape tape-tl tape-blue"></div>
        <svg class="doodle-filler-svg doodle-pencil-float" viewBox="0 0 220 180" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Sketchy Clouds & Stars -->
          <path d="M 30 140 Q 45 125 65 135 Q 85 118 110 132 Q 135 120 155 138 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="2.5" stroke-linejoin="round"/>
          <!-- Cartoon Pencil Rocket -->
          <g transform="translate(95, 22) rotate(18)">
            <polygon points="18,0 36,26 0,26" fill="#38BDF8" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
            <polygon points="12,0 24,0 18,-10" fill="#18181B"/>
            <rect x="0" y="26" width="36" height="62" fill="#FBBF24" stroke="#18181B" stroke-width="2.6"/>
            <line x1="12" y1="26" x2="12" y2="88" stroke="#18181B" stroke-width="2"/>
            <line x1="24" y1="26" x2="24" y2="88" stroke="#18181B" stroke-width="2"/>
            <!-- Cute Rocket Face -->
            <circle cx="12" cy="52" r="3" fill="#18181B"/>
            <circle cx="24" cy="52" r="3" fill="#18181B"/>
            <path d="M 14 60 Q 18 65 22 60" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Fins -->
            <polygon points="0,68 -14,88 0,88" fill="#F43F5E" stroke="#18181B" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="36,68 50,88 36,88" fill="#F43F5E" stroke="#18181B" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- Eraser Booster -->
            <rect x="4" y="88" width="28" height="12" rx="3" fill="#FB7185" stroke="#18181B" stroke-width="2.5"/>
          </g>
          <circle cx="48" cy="54" r="5" fill="#FEF08A" stroke="#18181B" stroke-width="2"/>
          <circle cx="172" cy="84" r="6" fill="#A7F3D0" stroke="#18181B" stroke-width="2"/>
        </svg>
        <div class="doodle-filler-caption">Studio Sketchpad ✦</div>
        <div class="doodle-filler-sub">Hand-drawn margin artwork</div>
      </div>
    `
  ];

  let html = '';
  for (let i = 0; i < freeSlots; i++) {
    html += doodleTemplates[i % doodleTemplates.length];
  }
  return html;
}

/**
 * Shared 5 MB image upload + optimization helper for Blog & Project editors.
 * Validates file type and <= 5 MB size, then scales large photos for reliable localStorage persistence.
 */
window.processPortfolioImageUpload = function (file) {
  const MAX_BYTES = 5 * 1024 * 1024;
  return new Promise((resolve, reject) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, WebP, GIF).'));
      return;
    }
    if (file.size > MAX_BYTES) {
      reject(new Error('Image exceeds the 5 MB limit. Please choose a file under 5 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== 'string') {
        reject(new Error('Invalid image data.'));
        return;
      }
      // Keep small images or SVGs untouched
      if (rawDataUrl.length <= 380000 || file.type === 'image/svg+xml') {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const webpUrl = canvas.toDataURL('image/webp', 0.80);
        resolve(webpUrl.startsWith('data:image/webp') ? webpUrl : canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
};

/**
 * Automatically format plain-text blog content (newlines, numbered headings, bullets)
 * into clean structured HTML while leaving existing HTML articles untouched.
 */
window.formatBlogArticleHtml = function (raw) {
  const str = String(raw || '').trim();
  if (!str) return '';
  if (/<(p|h[1-6]|ul|ol|div|blockquote)\b/i.test(str)) {
    return str;
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const formatInline = (s) => esc(s).replace(/^((?:Common problems|How to fix it|[A-Z]{2,5}\s*\([^)]+\)):)/, '<strong>$1</strong>');

  const lines = str.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (/^[•\-*]\s+/.test(line)) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${formatInline(line.replace(/^[•\-*]\s+/, ''))}</li>`);
      continue;
    }
    closeList();
    if (/^\d+\.\s+[^?]{3,80}$/.test(line) && !line.endsWith('.')) {
      out.push(`<h3>${esc(line)}</h3>`);
    } else if (/^(Quick Checklist|Frequently Asked Questions|Final Thoughts|Conclusion|Summary|Key Takeaways)$/i.test(line)) {
      out.push(`<h3>${esc(line)}</h3>`);
    } else {
      out.push(`<p>${formatInline(line)}</p>`);
    }
  }
  closeList();
  return out.join('\n');
};

/**
 * Slug & Public URL Helpers
 */
window.slugifyBlogTitle = function (text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || ('post-' + Date.now());
};

window.getBlogPublicUrl = function (postOrId) {
  const post = typeof postOrId === 'string'
    ? (typeof getBlogPost === 'function' ? getBlogPost(postOrId) : null)
    : postOrId;
  const slug = (post && post.slug) || (post && post.title && window.slugifyBlogTitle(post.title)) || String(postOrId || '');
  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  if (isHttp) {
    return `${window.location.origin}/blog/${encodeURIComponent(slug)}/`;
  }
  return `/blog/${encodeURIComponent(slug)}/`;
};

/**
 * Supabase Auth Helpers (Email + Password JWT Auth for Admin Portal)
 */
window.getSupabaseSession = function () {
  try {
    const raw = sessionStorage.getItem(SUPABASE_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

window.setSupabaseSession = function (session) {
  if (session && session.access_token) {
    sessionStorage.setItem(SUPABASE_SESSION_KEY, JSON.stringify(session));
    sessionStorage.setItem(BLOG_AUTH_KEY, 'true');
  } else {
    sessionStorage.removeItem(SUPABASE_SESSION_KEY);
    sessionStorage.removeItem(BLOG_AUTH_KEY);
  }
};

window.isSupabaseAdminSession = function (session) {
  if (!session || !session.access_token || !session.user) return false;
  const email = String(session.user.email || '').toLowerCase();
  const appRole = session.user.app_metadata && session.user.app_metadata.role;
  return appRole === 'admin' || email === ADMIN_ALLOWED_EMAIL;
};

window.supabaseSignIn = async function (email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email: String(email || '').trim(), password })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || data.message || 'Sign in failed.');
  }
  if (!window.isSupabaseAdminSession(data)) {
    throw new Error('This account is not authorized for the Admin Portal.');
  }
  window.setSupabaseSession(data);
  return data;
};

window.supabaseSignUp = async function (email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (cleanEmail !== ADMIN_ALLOWED_EMAIL) {
    throw new Error(`Only the authorized admin email (${ADMIN_ALLOWED_EMAIL}) can register.`);
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email: cleanEmail, password })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || data.message || 'Sign up failed.');
  }
  if (data.access_token && window.isSupabaseAdminSession(data)) {
    window.setSupabaseSession(data);
  }
  return data;
};

window.supabaseSignOut = async function () {
  const session = window.getSupabaseSession();
  if (session && session.access_token) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${session.access_token}`
        }
      });
    } catch (_) {}
  }
  window.setSupabaseSession(null);
};

function mapSupabaseRowToPost(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    readTime: row.read_time,
    date: row.date,
    publishedAt: row.published_at,
    status: row.status,
    views: row.views || 0,
    coverImage: row.cover_image,
    tags: Array.isArray(row.tags) ? row.tags : [],
    excerpt: row.excerpt,
    content: row.content,
    author: row.author || 'Rizal Rahman'
  };
}

function mapPostToSupabaseRow(post) {
  const title = String(post.title || '').trim();
  const id = String(post.id || ('post-' + Date.now())).trim();
  const slug = String(post.slug || window.slugifyBlogTitle(title)).trim();
  return {
    id,
    slug,
    title,
    category: String(post.category || 'Digital Marketing').trim(),
    read_time: String(post.readTime || '5 min read').trim(),
    date: String(post.date || new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date())).trim(),
    published_at: post.publishedAt || new Date().toISOString(),
    status: post.status === 'draft' ? 'draft' : 'published',
    views: Number(post.views) || 0,
    cover_image: String(post.coverImage || 'assets/images/mihdab-perfume-brand-identity-design.webp').trim(),
    tags: Array.isArray(post.tags) ? post.tags : [],
    excerpt: String(post.excerpt || '').trim(),
    content: String(post.content || '').trim(),
    author: String(post.author || 'Rizal Rahman').trim(),
    updated_at: new Date().toISOString()
  };
}

/**
 * Persistent Server Sync directly with Supabase Postgres (RLS-enforced)
 */
window.syncBlogPostsFromServer = async function (includeDrafts = false) {
  try {
    const session = window.getSupabaseSession();
    const useAuth = includeDrafts && session && session.access_token;
    const filter = useAuth ? '' : 'status=eq.published&';
    const headers = {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json'
    };
    if (useAuth) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }
    const res = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?${filter}order=published_at.desc`, {
      headers,
      cache: 'no-store'
    });
    const rows = await res.json();
    if (!res.ok || !Array.isArray(rows)) {
      return { configured: false, posts: getBlogPosts(), error: (rows && rows.message) || `HTTP ${res.status}` };
    }
    const visibleRows = useAuth
      ? rows
      : rows.filter((r) => String(r?.status || '').toLowerCase() === 'published' && !r?.deleted_at);
    const posts = visibleRows.map(mapSupabaseRowToPost);
    localStorage.setItem(BLOG_STORAGE_KEY, JSON.stringify(posts));
    window.dispatchEvent(new CustomEvent('rizal:blogs-synced', { detail: { posts } }));
    return { configured: true, posts };
  } catch (err) {
    return { configured: false, posts: typeof getBlogPosts === 'function' ? getBlogPosts() : [], error: err.message };
  }
};

window.saveBlogPostToServer = async function (postData) {
  const session = window.getSupabaseSession();
  if (!window.isSupabaseAdminSession(session)) {
    return { ok: false, error: 'Please sign in with your Supabase Admin account first.' };
  }
  const payload = {
    ...postData,
    slug: postData.slug || window.slugifyBlogTitle(postData.title)
  };
  const row = mapPostToSupabaseRow(payload);
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation'
      },
      body: JSON.stringify([row])
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: (data && data.message) || `Supabase error (${res.status})` };
    }
    const saved = data && data[0] ? mapSupabaseRowToPost(data[0]) : mapSupabaseRowToPost(row);
    saveBlogPost(saved);
    return { ok: true, post: saved };
  } catch (err) {
    return { ok: false, error: err.message };
  }
};

window.deleteBlogPostFromServer = async function (id) {
  const session = window.getSupabaseSession();
  if (!window.isSupabaseAdminSession(session)) {
    return { ok: false, error: 'Please sign in with your Supabase Admin account first.' };
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${session.access_token}`
      }
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: false, error: (data && data.message) || `Delete failed (${res.status})` };
    }
    deleteBlogPost(id);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
};

window.migrateLocalBlogsToServer = async function () {
  const session = window.getSupabaseSession();
  if (!window.isSupabaseAdminSession(session)) {
    throw new Error('Please sign in with your Supabase Admin account first.');
  }
  const posts = getBlogPosts();
  if (!posts.length) return { ok: true, count: 0 };
  const rows = posts.map(mapPostToSupabaseRow);
  const res = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?on_conflict=id`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation'
    },
    body: JSON.stringify(rows)
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data && data.message) || 'Migration failed');
  return { ok: true, count: Array.isArray(data) ? data.length : rows.length };
};

/**
 * Full Social Share Modal (Copy Link, WhatsApp, LinkedIn, Facebook, X/Twitter, Native Share)
 */
window.shareBlogArticle = function (postId) {
  const posts = typeof getBlogPosts === 'function' ? getBlogPosts() : [];
  const post = posts.find(p => p.id === postId || p.slug === postId) || null;
  const shareUrl = window.getBlogPublicUrl(post || postId);
  const title = post ? post.title : document.title;
  const text = post ? post.excerpt : 'Check out this article on Rizal Rahman\'s blog!';

  let modal = document.getElementById('blog-share-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'blog-share-modal';
    modal.className = 'scrapbook-modal-backdrop';
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Share article');
    modal.innerHTML = `
      <div class="modal-paper-window blog-share-window" style="max-width: 480px; padding: 2rem 1.75rem;">
        <button type="button" class="modal-close-btn" id="blog-share-close" aria-label="Close share dialog">✕</button>
        <div class="washi-tape tape-tl tape-yellow"></div>
        <div class="washi-tape tape-tr tape-pink"></div>

        <span class="article-category-tag">SHARE ARTICLE ✦</span>
        <h3 id="share-modal-title" style="font-family: var(--font-cutout); font-size: 1.45rem; color: var(--ink-primary); margin: 0.45rem 0 1rem; line-height: 1.3;"></h3>

        <div class="share-url-row">
          <input type="text" id="share-modal-url" class="admin-input" readonly aria-label="Article public URL">
          <button type="button" id="share-copy-btn" class="btn-scrapbook-primary" style="padding: 0.55rem 1.1rem; font-size: 0.85rem; white-space: nowrap;">Copy Link</button>
        </div>
        <div id="share-copy-feedback" style="font-family: var(--font-mono); font-size: 0.78rem; min-height: 1.2rem; margin: 0.4rem 0 1rem; color: #16A34A;"></div>

        <div class="share-platforms-grid">
          <a id="share-wa-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-wa">💬 WhatsApp</a>
          <a id="share-li-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-li">💼 LinkedIn</a>
          <a id="share-fb-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-fb">📘 Facebook</a>
          <a id="share-x-link" target="_blank" rel="noopener noreferrer" class="share-platform-btn share-x">𝕏 Post on X</a>
        </div>

        <button type="button" id="share-native-btn" class="btn-scrapbook-secondary" style="width: 100%; justify-content: center; margin-top: 0.9rem; display: none;">
          📱 Share via Device...
        </button>
      </div>
    `;
    document.body.appendChild(modal);

    const closeShare = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      modal.setAttribute('inert', '');
      document.body.style.overflow = '';
      if (window._lastShareFocus && typeof window._lastShareFocus.focus === 'function') {
        window._lastShareFocus.focus();
        window._lastShareFocus = null;
      }
    };
    document.getElementById('blog-share-close').addEventListener('click', closeShare);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeShare();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeShare();
    });
  }

  document.getElementById('share-modal-title').textContent = title;
  const urlInput = document.getElementById('share-modal-url');
  const feedback = document.getElementById('share-copy-feedback');
  urlInput.value = shareUrl;
  feedback.textContent = '';

  const encUrl = encodeURIComponent(shareUrl);
  const encTitle = encodeURIComponent(title);
  document.getElementById('share-wa-link').href = `https://wa.me/?text=${encodeURIComponent(title + ' — ' + shareUrl)}`;
  document.getElementById('share-li-link').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
  document.getElementById('share-fb-link').href = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
  document.getElementById('share-x-link').href = `https://twitter.com/intent/tweet?text=${encTitle}&url=${encUrl}`;

  document.getElementById('share-copy-btn').onclick = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        urlInput.select();
        urlInput.setSelectionRange(0, 99999);
        document.execCommand('copy');
      }
      feedback.style.color = '#16A34A';
      feedback.textContent = '✓ Link copied to clipboard!';
    } catch (err) {
      urlInput.select();
      try {
        document.execCommand('copy');
        feedback.style.color = '#16A34A';
        feedback.textContent = '✓ Link copied!';
      } catch (e2) {
        feedback.style.color = '#EF4444';
        feedback.textContent = 'Press Ctrl+C to copy the link above.';
      }
    }
  };

  const nativeBtn = document.getElementById('share-native-btn');
  if (navigator.share) {
    nativeBtn.style.display = 'inline-flex';
    nativeBtn.onclick = async () => {
      try {
        await navigator.share({ title, text, url: shareUrl });
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          feedback.style.color = '#EF4444';
          feedback.textContent = 'Native share unavailable; use the options above.';
        }
      }
    };
  } else {
    nativeBtn.style.display = 'none';
  }

  window._lastShareFocus = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  modal.removeAttribute('inert');
  document.body.style.overflow = 'hidden';
  const shareCloseBtn = document.getElementById('blog-share-close');
  if (shareCloseBtn) setTimeout(() => shareCloseBtn.focus(), 60);
};

// Automatically sync published blog posts on idle after load (static HTML already pre-rendered at build time)
if (typeof window !== 'undefined' && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
  const scheduleBlogSync = () => {
    if (window.location.pathname.endsWith('admin.html')) return;
    const run = () => window.syncBlogPostsFromServer(false);
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      window.setTimeout(run, 1500);
    }
  };
  if (document.readyState === 'complete') {
    scheduleBlogSync();
  } else {
    window.addEventListener('load', scheduleBlogSync, { once: true });
  }
}
