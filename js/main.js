/**
 * Rizal Rahman Portfolio — Playful Scrapbook Edition
 * Vanilla JavaScript for 60fps animations, interactive case study modal,
 * live IST clock, email copy toast, and dynamic synchronization with Content Store.
 */

function scheduleMainTask(fn, timeout = 1500) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(fn, { timeout });
  } else {
    window.setTimeout(fn, 16);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  initContactForm();
  initLazyFeatureTriggers();

  const deferredTasks = [
    initNavigationScrollSpy,
    () => { if (typeof getProjects === 'function') renderDynamicProjects(); },
    () => { if (typeof getProjects === 'function') renderDynamicTestimonials(); },
    () => { if (typeof getProjects === 'function') renderDynamicProfile(); },
    initHomeBlogSync,
    initCaseStudyModal,
    initProjectsSectionVisibility,
    initCreativeStudioInteractivity,
    initSoftwareSnakeTrack,
    initEmailCopy,
    initLiveIndiaClock,
  ];
  let taskIdx = 0;
  const runNextDeferred = () => {
    if (taskIdx >= deferredTasks.length) return;
    const fn = deferredTasks[taskIdx++];
    try { fn(); } catch (_) {}
    if (taskIdx < deferredTasks.length) scheduleMainTask(runNextDeferred, 1200);
  };
  if (document.readyState === 'complete') {
    scheduleMainTask(runNextDeferred, 1200);
  } else {
    window.addEventListener('load', () => scheduleMainTask(runNextDeferred, 1200), { once: true });
  }
});

function initLazyFeatureTriggers() {
  const aiLauncher = document.getElementById('ai-pet-launcher');
  if (aiLauncher) {
    aiLauncher.addEventListener('click', async () => {
      try {
        const mod = await import('/js/ai-pet.js');
        if (mod && typeof mod.mountAndOpenRizzAI === 'function') {
          await mod.mountAndOpenRizzAI();
        }
      } catch (_) {}
    }, { once: true });
  }

  const gameTrigger = document.getElementById('secret-walker-trigger');
  if (gameTrigger) {
    gameTrigger.addEventListener('click', async () => {
      try {
        const mod = await import('/js/sketch-game.js');
        if (mod && typeof mod.openSketchbookArcade === 'function') {
          mod.openSketchbookArcade();
        }
      } catch (_) {}
    }, { once: true });
  }
}

/* ==========================================================================
   1. STICKY HEADER & SCROLLSPY
   ========================================================================== */
function initStickyHeader() {
  const header = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top-btn');
  if (!header) return;

  let ticking = false;
  let lastScrolled = false;
  const syncHeader = () => {
    ticking = false;
    const nextScrolled = window.scrollY > 40;
    if (nextScrolled !== lastScrolled) {
      lastScrolled = nextScrolled;
      header.classList.toggle('scrolled', nextScrolled);
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(syncHeader);
    }
  }, { passive: true });
  if (window.scrollY > 40) requestAnimationFrame(syncHeader);

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      if (window.lenis) {
        window.lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }
}

function initNavigationScrollSpy() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id], header[id]');

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        const hasMatch = Array.from(navLinks).some((link) => link.getAttribute('data-nav') === id);
        if (!hasMatch) return;
        navLinks.forEach((link) => {
          if (link.getAttribute('data-nav') === id) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));
}

/* ==========================================================================
   2. MOBILE DRAWER MENU
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!toggleBtn || !navMenu) return;

  const mqMobile = window.matchMedia('(max-width: 768px)');
  const syncMobileInert = () => {
    const isOpen = navMenu.classList.contains('open');
    if (mqMobile.matches && !isOpen) {
      navMenu.setAttribute('inert', '');
      navMenu.setAttribute('aria-hidden', 'true');
    } else {
      navMenu.removeAttribute('inert');
      navMenu.removeAttribute('aria-hidden');
    }
  };
  syncMobileInert();
  if (typeof mqMobile.addEventListener === 'function') {
    mqMobile.addEventListener('change', syncMobileInert);
  } else {
    window.addEventListener('resize', syncMobileInert);
  }

  const closeMenu = () => {
    navMenu.classList.remove('open');
    toggleBtn.classList.remove('active');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    syncMobileInert();
  };

  const toggle = () => {
    const isOpen = navMenu.classList.toggle('open');
    toggleBtn.classList.toggle('active', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
    syncMobileInert();
    if (isOpen && navMenu.querySelector('.nav-link')) {
      setTimeout(() => navMenu.querySelector('.nav-link').focus(), 20);
    }
  };

  toggleBtn.addEventListener('click', toggle);

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMenu();
      toggleBtn.focus();
    }
  });
}

/* ==========================================================================
   2B. PROJECTS SECTION VISIBILITY & NAVIGATION STATE
   ========================================================================== */
function initProjectsSectionVisibility() {
  const projectsSection = document.getElementById('projects');
  if (!projectsSection) return;

  const header = document.getElementById('site-header');
  const navMenu = document.getElementById('nav-menu');
  const toggleBtn = document.getElementById('mobile-toggle');

  function closeMobileDrawer() {
    if (navMenu && navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
      if (toggleBtn) {
        toggleBtn.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
      }
      document.body.style.overflow = '';
    }
  }

  function scrollToElement(el, instant) {
    if (!el) return;
    const headerHeight = header ? header.offsetHeight : 80;
    if (window.lenis) {
      window.lenis.scrollTo(el, { offset: -(headerHeight + 8), immediate: Boolean(instant) });
      return;
    }
    const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerHeight - 8);
    window.scrollTo({
      top: targetTop,
      behavior: instant ? 'instant' : 'smooth'
    });
  }

  function setActiveNavLink(navId) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-nav') === navId);
    });
  }

  function setProjectsVisible(visible) {
    if (visible) {
      projectsSection.hidden = false;
      projectsSection.setAttribute('aria-hidden', 'false');
      if (typeof window.refreshScrapbookAnimations === 'function') {
        window.refreshScrapbookAnimations();
      }
      requestAnimationFrame(() => {
        projectsSection.querySelectorAll('.reveal-on-scroll, .reveal-stamp, .reveal-from-left, .reveal-from-right, .reveal-pop')
          .forEach((el) => el.classList.add('is-revealed'));
      });
    } else {
      projectsSection.hidden = true;
      projectsSection.setAttribute('aria-hidden', 'true');
    }
  }

  function showProjectsAndScroll(options = {}) {
    const { updateHistory = true, instant = false } = options;
    closeMobileDrawer();
    setProjectsVisible(true);
    setActiveNavLink('projects');
    if (updateHistory && window.location.hash !== '#projects') {
      history.pushState({ section: 'projects' }, '', '#projects');
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToElement(projectsSection, instant);
      });
    });
  }

  // Handle all #projects triggers (top nav, mobile drawer, hero CTA)
  document.querySelectorAll('a[href="#projects"]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      showProjectsAndScroll({ updateHistory: true, instant: false });
    });
  });

  // Handle other main navigation links: hide Projects again & scroll cleanly
  document.querySelectorAll('.nav-link[href^="#"], .header-cta-btn[href^="#"]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href === '#projects') return;

    link.addEventListener('click', (e) => {
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeMobileDrawer();
      setProjectsVisible(false);
      setActiveNavLink(href.slice(1));
      if (window.location.hash !== href) {
        history.pushState({ section: href.slice(1) }, '', href);
      }
      requestAnimationFrame(() => {
        scrollToElement(target, false);
      });
    });
  });

  // Sync state on direct /#projects load, refresh, and browser back/forward
  function syncFromLocation(isInitialLoad) {
    const hash = window.location.hash;
    if (hash === '#projects') {
      showProjectsAndScroll({ updateHistory: false, instant: isInitialLoad });
    } else {
      setProjectsVisible(false);
      if (!isInitialLoad) {
        if (hash && hash.startsWith('#')) {
          const target = document.querySelector(hash);
          if (target) {
            requestAnimationFrame(() => scrollToElement(target, false));
          }
        } else {
          if (window.lenis) {
            window.lenis.scrollTo(0);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      }
    }
  }

  window.addEventListener('popstate', () => syncFromLocation(false));
  window.addEventListener('hashchange', () => syncFromLocation(false));

  syncFromLocation(true);
}

/* ==========================================================================
   3. DYNAMIC CONTENT SYNCHRONIZATION WITH ADMIN STORE
   ========================================================================== */
function initHomeBlogSync() {
  if (typeof getProjects !== 'function') return;
  renderDynamicHomeBlogs();
  window.addEventListener('rizal:blogs-synced', () => {
    renderDynamicHomeBlogs();
  });
}

function renderDynamicHomeBlogs() {
  const grid = document.getElementById('home-blog-grid');
  if (!grid || typeof getBlogPosts !== 'function') return;

  const allPosts = getBlogPosts().filter(p => p.status === 'published');
  const latestPosts = allPosts.slice(0, 3);
  if (latestPosts.length === 0) {
    if (grid.children.length > 0) return;
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1.25rem; border-radius: 16px; border: 2px dashed rgba(148, 163, 184, 0.45); background: var(--bg-paper);">
        <div style="font-size: 2.2rem; margin-bottom: 0.4rem;">📓</div>
        <h3 style="font-family: var(--font-cutout); font-size: 1.5rem; color: var(--ink-primary);">New articles coming soon.</h3>
        <p style="color: var(--ink-muted); margin-top: 0.35rem;">Fresh notes on digital marketing, design, and creative strategy will appear here once published.</p>
      </div>
    `;
    return;
  }

  const nextSlugs = latestPosts
    .map(p => p.slug || (typeof window.slugifyBlogTitle === 'function' ? window.slugifyBlogTitle(p.title) : p.id))
    .join(',');
  if (grid.getAttribute('data-rendered-slugs') === nextSlugs && grid.querySelector('.blog-card')) {
    latestPosts.forEach((post) => {
      const slug = post.slug || (typeof window.slugifyBlogTitle === 'function' ? window.slugifyBlogTitle(post.title) : post.id);
      const card = grid.querySelector(`.blog-card[data-post-slug="${slug}"]`);
      const vc = card ? card.querySelector('.blog-views-count') : null;
      if (vc) vc.textContent = `👁 ${post.views || 0}`;
    });
    return;
  }
  grid.setAttribute('data-rendered-slugs', nextSlugs);
  const tapeColors = ['tape-yellow', 'tape-pink', 'tape-blue', 'tape-cream'];
  const fillerHtml = typeof getScrapbookFillerDoodles === 'function' ? getScrapbookFillerDoodles(latestPosts.length, 3) : '';

  grid.innerHTML = latestPosts.map((post, idx) => {
    const tapeClass = tapeColors[idx % tapeColors.length];
    const slug = post.slug || (typeof window.slugifyBlogTitle === 'function' ? window.slugifyBlogTitle(post.title) : post.id);
    const articleUrl = `/blog/${encodeURIComponent(slug)}/`;
    return `
      <article class="blog-card" onclick="if(!event.target.closest('a,button')) window.openHomeBlogArticle('${post.id}')">
        <div class="blog-card-media">
          <span class="blog-badge-category">${post.category}</span>
          <div class="washi-tape tape-tr ${tapeClass}"></div>
          <img src="${post.coverImage || '/assets/images/mihdab-perfume-brand-identity-design.webp'}" alt="${post.title}" width="640" height="360" loading="lazy" decoding="async">
        </div>
        <div class="blog-card-content">
          <div class="blog-meta-row">
            <span>${post.date}</span>
            <span class="blog-meta-dot">✦</span>
            <span>${post.readTime}</span>
          </div>
          <h3 class="blog-card-title"><a href="${articleUrl}" onclick="if(!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0){ event.preventDefault(); window.openHomeBlogArticle('${post.id}'); }">${post.title}</a></h3>
          <p class="blog-card-excerpt">${post.excerpt}</p>
          <div class="blog-card-footer">
            <a class="btn-read-entry" href="${articleUrl}" onclick="if(!event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0){ event.preventDefault(); window.openHomeBlogArticle('${post.id}'); }">Read Entry <span>↗</span></a>
            <div style="display: inline-flex; align-items: center; gap: 0.45rem;">
              <button type="button" class="btn-admin-action" onclick="event.stopPropagation(); window.shareBlogArticle && window.shareBlogArticle('${post.id}')" title="Share this blog post">🔗 Share</button>
              <span class="blog-views-count">👁 ${post.views || 0}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('') + fillerHtml;

  const modal = document.getElementById('article-modal');

  let lastArticleFocus = null;
  const closeArticleModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');
    modal.innerHTML = '';
    document.body.style.overflow = '';
    if (lastArticleFocus && typeof lastArticleFocus.focus === 'function') {
      lastArticleFocus.focus();
      lastArticleFocus = null;
    }
  };

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeArticleModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeArticleModal();
    }
  });

  window.openHomeBlogArticle = (postId) => {
    const post = typeof getBlogPost === 'function' ? getBlogPost(postId) : allPosts.find(p => p.id === postId);
    if (!post || post.status !== 'published' || post.deletedAt || !modal) return;
    lastArticleFocus = document.activeElement;
    window._activeHomeArticleId = postId;
    if (typeof incrementPostView === 'function') incrementPostView(postId);

    const tpl = document.getElementById('article-modal-tpl');
    if (tpl && !modal.querySelector('.article-modal-window')) {
      modal.appendChild(tpl.content.cloneNode(true));
    }
    const closeBtn = document.getElementById('article-modal-close');
    const doneBtn = document.getElementById('article-modal-done-btn');
    if (closeBtn) closeBtn.onclick = closeArticleModal;
    if (doneBtn) doneBtn.onclick = closeArticleModal;

    const catEl = document.getElementById('modal-article-category');
    const titleEl = document.getElementById('modal-article-title');
    const dateEl = document.getElementById('modal-article-date');
    const timeEl = document.getElementById('modal-article-time');
    const viewsEl = document.getElementById('modal-article-views');
    const imgEl = document.getElementById('modal-article-image');
    const contentEl = document.getElementById('modal-article-content');

    if (catEl) catEl.textContent = post.category;
    if (titleEl) titleEl.textContent = post.title;
    if (dateEl) dateEl.textContent = post.date;
    if (timeEl) timeEl.textContent = post.readTime;
    if (viewsEl) viewsEl.textContent = `${(post.views || 0) + 1} reads`;
    if (imgEl) {
      if (post.coverImage) {
        imgEl.src = post.coverImage;
        imgEl.style.display = 'block';
      } else {
        imgEl.style.display = 'none';
      }
    }
    if (contentEl) {
      const rawBody = post.content || `<p>${post.excerpt}</p>`;
      contentEl.innerHTML = typeof window.formatBlogArticleHtml === 'function' ? window.formatBlogArticleHtml(rawBody) : rawBody;
    }

    const modalShareBtn = document.getElementById('modal-article-share-btn');
    if (modalShareBtn) {
      modalShareBtn.onclick = () => {
        if (window._activeHomeArticleId && typeof window.shareBlogArticle === 'function') {
          window.shareBlogArticle(window._activeHomeArticleId);
        }
      };
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    modal.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
    if (closeBtn) setTimeout(() => closeBtn.focus(), 60);
  };

  // Auto-open shared article URL (?article=...)
  const sharedId = new URLSearchParams(window.location.search).get('article');
  if (sharedId && !window._sharedArticleOpened) {
    window._sharedArticleOpened = true;
    setTimeout(() => window.openHomeBlogArticle(sharedId), 150);
  }

  if (typeof window.refreshScrapbookAnimations === 'function') {
    window.refreshScrapbookAnimations();
  }
}

function renderDynamicProjects() {
  const container = document.querySelector('#projects .projects-showcase-grid');
  if (!container) return;

  const projects = getProjects() || [];
  const bgClasses = ['card-bg-orange', 'card-bg-purple', 'card-bg-mint', 'card-bg-blue', 'card-bg-pink', 'card-bg-yellow'];
  const tapeClasses = ['tape-tl tape-pink', 'tape-tr tape-yellow', 'tape-tr tape-cream', 'tape-tl tape-yellow', 'tape-tr tape-pink', 'tape-center tape-cream'];
  const fillerHtml = typeof getScrapbookFillerDoodles === 'function' ? getScrapbookFillerDoodles(projects.length, 3) : '';

  container.innerHTML = projects.map((p, idx) => {
    const num = idx + 1 < 10 ? '0' + (idx + 1) : '' + (idx + 1);
    const bg = p.bgClass || bgClasses[idx % bgClasses.length];
    const tape = p.tapeClass || tapeClasses[idx % tapeClasses.length];
    const badgeText = p.badge || `${num} // ${p.category ? p.category.split('&')[0].trim().toUpperCase() : 'PROJECT'}`;

    return `
      <article class="scrapbook-project-card" data-project-id="${p.id}">
        <div class="card-visual-container ${bg}">
          <span class="card-corner-badge">${badgeText}</span>
          <div class="washi-tape ${tape}"></div>
          
          <div class="card-mockup-frame">
            <img src="${p.image || 'assets/images/mihdab-perfume-brand-identity-design.webp'}" alt="${p.title}" class="card-mockup-img" width="400" height="500" loading="lazy" decoding="async">
          </div>
        </div>

        <div class="card-content-body">
          <div class="card-category-tag">${p.category}</div>
          <h3 class="card-project-title">${p.title}</h3>
          <div class="card-project-subtitle">${p.subtitle || ''}</div>
          <p class="card-project-excerpt">
            ${p.excerpt}
          </p>
          
          <div class="card-footer-action">
            <span class="btn-view-study">Open Case Study <span>↗</span></span>
            <span class="card-study-pill">${p.impact || 'Case Study ✦'}</span>
          </div>
        </div>
      </article>
    `;
  }).join('') + fillerHtml;

  // Re-bind modal click listeners
  bindModalTriggers();

  // Refresh animations for newly injected cards
  if (typeof window.refreshScrapbookAnimations === 'function') {
    window.refreshScrapbookAnimations();
  }
}

function renderDynamicTestimonials() {
  const container = document.querySelector('.sticky-notes-grid');
  if (!container || typeof getTestimonials !== 'function') return;

  const testimonials = getTestimonials() || [];
  const colors = ['sticky-yellow', 'sticky-pink', 'sticky-blue'];
  const tapes = ['tape-center tape-cream', 'tape-center tape-yellow', 'tape-center tape-pink'];
  const fillerHtml = typeof getScrapbookFillerDoodles === 'function' ? getScrapbookFillerDoodles(testimonials.length, 3) : '';

  container.innerHTML = testimonials.map((t, idx) => {
    const col = t.colorClass || colors[idx % colors.length];
    const tape = t.tapeClass || tapes[idx % tapes.length];
    return `
      <div class="sticky-note-card ${col}">
        <div class="washi-tape ${tape}"></div>
        <p class="sticky-note-quote">${t.quote}</p>
        <div class="sticky-note-author">
          <div class="author-name">${t.author}</div>
          <div class="author-role">${t.role}</div>
        </div>
      </div>
    `;
  }).join('') + fillerHtml;

  if (typeof window.refreshScrapbookAnimations === 'function') {
    window.refreshScrapbookAnimations();
  }
}

function renderDynamicProfile() {
  if (typeof getProfileData !== 'function') return;
  const p = getProfileData();
  if (!p) return;

  // Tagline
  const taglineEl = document.querySelector('.hero-description-note');
  if (taglineEl && p.tagline && p.isCustomized) {
    taglineEl.textContent = p.tagline;
  }

  // Hero badge
  const badgeEl = document.querySelector('.hero-role-badge');
  if (badgeEl && p.roleBadge) {
    badgeEl.innerHTML = `<span>★</span> ${p.roleBadge.replace(/^★\s*/, '')}`;
  }

  // Direct email
  const emailLink = document.querySelector('.contact-val a[href^="mailto:"]');
  if (emailLink && p.email) {
    emailLink.href = `mailto:${p.email}`;
    emailLink.textContent = p.email;
  }

  // About me paragraphs (preserve HTML markup such as the CDA Academy link unless explicitly customized via Admin)
  if (p.isCustomized) {
    const bodyPars = document.querySelectorAll('.about-notepad-body p');
    if (bodyPars.length >= 3) {
      if (p.bioP1) bodyPars[0].textContent = p.bioP1;
      if (p.bioP2) bodyPars[1].textContent = p.bioP2;
      if (p.bioP3) bodyPars[2].textContent = p.bioP3;
    }
  }
}

/* ==========================================================================
   4. CASE STUDY MODAL & NOTEBOOK POPUP
   ========================================================================== */
function initCaseStudyModal() {
  const modal = document.getElementById('case-study-modal');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });

  bindModalTriggers();
}

let lastCaseStudyFocus = null;
function closeModal() {
  const modal = document.getElementById('case-study-modal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');
    modal.innerHTML = '';
    document.body.style.overflow = '';
    if (lastCaseStudyFocus && typeof lastCaseStudyFocus.focus === 'function') {
      lastCaseStudyFocus.focus();
      lastCaseStudyFocus = null;
    }
  }
}

function bindModalTriggers() {
  const modal = document.getElementById('case-study-modal');
  const projectCards = document.querySelectorAll('#projects .scrapbook-project-card[data-project-id]');
  if (!modal) return;

  const openModal = (projectId) => {
    let data = null;
    if (typeof getProjects === 'function') {
      const allProjects = getProjects();
      data = allProjects.find(p => p.id === projectId);
    }

    if (!data) return;

    const tpl = document.getElementById('case-study-modal-tpl');
    if (tpl && !modal.querySelector('.modal-paper-window')) {
      modal.appendChild(tpl.content.cloneNode(true));
    }

    const closeBtnEl = document.getElementById('modal-close-btn');
    if (closeBtnEl) closeBtnEl.onclick = closeModal;

    const titleEl = document.getElementById('modal-project-title');
    const subtitleEl = document.getElementById('modal-project-subtitle');
    const categoryEl = document.getElementById('modal-project-category');
    const imageEl = document.getElementById('modal-project-image');
    const challengeEl = document.getElementById('modal-project-challenge');
    const solutionEl = document.getElementById('modal-project-solution');
    const clientEl = document.getElementById('modal-project-client');
    const roleEl = document.getElementById('modal-project-role');
    const toolsEl = document.getElementById('modal-project-tools');
    const impactEl = document.getElementById('modal-project-impact');

    if (titleEl) titleEl.textContent = data.title;
    if (subtitleEl) subtitleEl.textContent = data.subtitle || '';
    if (categoryEl) categoryEl.textContent = data.category;
    if (imageEl) {
      imageEl.src = data.image || 'assets/images/mihdab-perfume-brand-identity-design.webp';
      imageEl.alt = data.title;
    }
    if (challengeEl) challengeEl.textContent = data.challenge || data.excerpt;
    if (solutionEl) solutionEl.textContent = data.solution || 'Custom creative execution tailored to client brand goals.';
    if (clientEl) clientEl.textContent = data.client || 'Client Partnership';
    if (roleEl) roleEl.textContent = data.role || 'Design & Strategy Lead';
    if (toolsEl) toolsEl.textContent = data.tools || 'Creative Suite';
    if (impactEl) impactEl.textContent = data.impact || 'Project Overview';

    lastCaseStudyFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    modal.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
    if (closeBtnEl) setTimeout(() => closeBtnEl.focus(), 60);
  };

  projectCards.forEach((card) => {
    card.onclick = () => {
      const id = card.getAttribute('data-project-id');
      openModal(id);
    };
  });
}

/* ==========================================================================
   5. EMAIL COPY WITH PAPER TOAST
   ========================================================================== */
function initEmailCopy() {
  const copyBtn = document.getElementById('copy-email-btn');
  const toast = document.getElementById('paper-toast');

  if (!copyBtn || !toast) return;

  copyBtn.addEventListener('click', async () => {
    let email = document.body.getAttribute('data-email') || 'rizalrahman8055@gmail.com';
    if (typeof getProfileData === 'function') {
      const p = getProfileData();
      if (p && p.email && p.isCustomized) email = p.email;
    }

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(email);
      }
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 2500);
    } catch (err) {
      console.log('Copy error:', err);
    }
  });
}

/* ==========================================================================
   6. LIVE INDIA IST CLOCK
   ========================================================================== */
function initLiveIndiaClock() {
  const clockEl = document.getElementById('live-ist-clock');
  if (!clockEl) return;

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const updateClock = () => {
    clockEl.textContent = `${formatter.format(new Date())} IST`;
  };

  updateClock();
  setInterval(updateClock, 1000);
}

/* ==========================================================================
   7. CONTACT INQUIRY FORM & GA4 / GTM SEPARATE EVENT TRACKING
   ========================================================================== */
function trackAnalyticsEvent(eventName, params = {}) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...params });
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  } catch {}
}

document.addEventListener('click', (e) => {
  const link = e.target && e.target.closest ? e.target.closest('a[href*="wa.me"]') : null;
  if (!link) return;
  if (link.id === 'share-wa-link' || link.getAttribute('data-wa-source') === 'contact-form-fallback') return;
  trackAnalyticsEvent('whatsapp_click', {
    link_url: link.getAttribute('href') || '',
    link_text: (link.textContent || '').trim().slice(0, 80),
    page_path: window.location.pathname,
  });
});

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const msgInput = document.getElementById('contact-message');
  const phoneInput = form.querySelector('#contact-phone, input[name="phone"]');
  const nameErrEl = document.getElementById('contact-name-error');
  const emailErrEl = document.getElementById('contact-email-error');
  const msgErrEl = document.getElementById('contact-message-error');
  const errEl = document.getElementById('contact-form-error');
  const tyModal = document.getElementById('contact-thankyou-modal');
  const tyMsg = document.getElementById('contact-thankyou-message');
  const tyCloseBtn = document.getElementById('contact-thankyou-close');
  const tyDoneBtn = document.getElementById('contact-thankyou-done');

  let lastFocus = null;
  const closeThankYou = () => {
    if (!tyModal) return;
    tyModal.classList.remove('open');
    tyModal.setAttribute('aria-hidden', 'true');
    tyModal.setAttribute('inert', '');
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
      lastFocus = null;
    }
  };
  const openThankYou = (visitorName) => {
    if (!tyModal) return;
    if (tyMsg) {
      tyMsg.textContent = `Thank you, ${visitorName}! Your enquiry has been sent. I'll get back to you within 24 hours.`;
    }
    lastFocus = document.activeElement;
    tyModal.classList.add('open');
    tyModal.setAttribute('aria-hidden', 'false');
    tyModal.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
    if (tyCloseBtn) setTimeout(() => tyCloseBtn.focus(), 50);
  };
  if (tyCloseBtn) tyCloseBtn.addEventListener('click', closeThankYou);
  if (tyDoneBtn) tyDoneBtn.addEventListener('click', closeThankYou);
  if (tyModal) {
    tyModal.addEventListener('click', (ev) => {
      if (ev.target === tyModal) closeThankYou();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && tyModal.classList.contains('open')) closeThankYou();
    });
  }

  const clearFieldError = (inputEl, fieldErrEl) => {
    if (inputEl) {
      inputEl.removeAttribute('aria-invalid');
      inputEl.removeAttribute('aria-describedby');
    }
    if (fieldErrEl) {
      fieldErrEl.hidden = true;
      fieldErrEl.textContent = '';
    }
  };

  [
    [nameInput, nameErrEl],
    [emailInput, emailErrEl],
    [msgInput, msgErrEl],
  ].forEach(([el, fErr]) => {
    if (!el) return;
    el.addEventListener('input', () => {
      clearFieldError(el, fErr);
      if (errEl && !errEl.hidden) {
        errEl.hidden = true;
        errEl.textContent = '';
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const botEl = form.querySelector('input[name="botcheck"]');
    if (botEl && (botEl.type === 'checkbox' ? botEl.checked : botEl.value.trim() !== '')) {
      return;
    }

    const name = (nameInput?.value || '').trim();
    const email = (emailInput?.value || '').trim();
    const phone = (phoneInput?.value || '').trim();
    const message = (msgInput?.value || '').trim();
    let firstInvalid = null;

    clearFieldError(nameInput, nameErrEl);
    clearFieldError(emailInput, emailErrEl);
    clearFieldError(msgInput, msgErrEl);

    if (!name) {
      if (nameErrEl) {
        nameErrEl.textContent = 'Please enter your name.';
        nameErrEl.hidden = false;
      }
      if (nameInput) {
        nameInput.setAttribute('aria-invalid', 'true');
        nameInput.setAttribute('aria-describedby', 'contact-name-error');
        if (!firstInvalid) firstInvalid = nameInput;
      }
    }
    if (!email) {
      if (emailErrEl) {
        emailErrEl.textContent = 'Please enter your email address.';
        emailErrEl.hidden = false;
      }
      if (emailInput) {
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.setAttribute('aria-describedby', 'contact-email-error');
        if (!firstInvalid) firstInvalid = emailInput;
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (emailErrEl) {
        emailErrEl.textContent = 'Please enter a valid email address.';
        emailErrEl.hidden = false;
      }
      if (emailInput) {
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.setAttribute('aria-describedby', 'contact-email-error');
        if (!firstInvalid) firstInvalid = emailInput;
      }
    }
    if (!message) {
      if (msgErrEl) {
        msgErrEl.textContent = 'Please enter your message.';
        msgErrEl.hidden = false;
      }
      if (msgInput) {
        msgInput.setAttribute('aria-invalid', 'true');
        msgInput.setAttribute('aria-describedby', 'contact-message-error');
        if (!firstInvalid) firstInvalid = msgInput;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
    }

    const selectedServices = Array.from(form.querySelectorAll('input[name="services"]:checked'))
      .map((cb) => cb.parentElement ? cb.parentElement.textContent.trim() : cb.value);
    const services = selectedServices.join(', ');
    const APPS_SCRIPT_URL = document.body.getAttribute('data-apps-script-url') || '[PASTE YOUR APPS SCRIPT WEB APP URL]';
    const isAr = document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl';

    try {
      const res = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          name,
          email,
          phone,
          service: services,
          budget: (form.querySelector('[name="budget"]')?.value || '').trim(),
          message,
          page: window.location.href,
          lang: isAr ? 'AR' : 'EN',
          website: '',
        }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (!data || data.ok !== true) throw new Error('Apps Script failed');

      trackAnalyticsEvent('form_submit', { form_location: window.location.pathname || '/' });
      const waBtn = document.getElementById('contact-thankyou-wa');
      if (waBtn) {
        const waText = `Hi Rizal, I just sent an enquiry on your website.\nName: ${name}\nService: ${services || 'Not specified'}\nMessage: ${message}`;
        waBtn.href = `https://wa.me/919633710746?text=${encodeURIComponent(waText)}`;
        waBtn.onclick = () => trackAnalyticsEvent('whatsapp_click', { source: 'thankyou_popup' });
      }
      form.reset();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
      openThankYou(name);
    } catch {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
      if (errEl) {
        errEl.innerHTML = 'Something went wrong. Please try again or <a href="https://wa.me/919633710746" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;font-weight:700;">message me on WhatsApp</a>.';
        errEl.hidden = false;
      }
    }
  });
}

/* ==========================================================================
   8. CREATIVE STUDIO LAB & LIVING PLAYGROUND INTERACTIVITY
   ========================================================================== */
function initCreativeStudioInteractivity() {
  const artboard = document.getElementById('creative-lab');
  const tickerText = document.getElementById('studio-ticker-text');
  if (!artboard) return;

  const setTicker = (msg) => {
    if (tickerText) tickerText.textContent = msg;
  };

  const defaultMessage = "Hover or tap any tool or specialty to explore details!";

  // Tool elements
  const toolRocket = document.getElementById('tool-rocket');
  const toolCamera = document.getElementById('tool-camera');
  const toolPencil = document.getElementById('tool-pencil');
  const toolClapper = document.getElementById('tool-clapper');
  const toolAiOrb = document.getElementById('tool-ai-orb');
  const flashFx = document.getElementById('camera-flash-fx');

  // Category list items (left column)
  const categoryItems = document.querySelectorAll('.category-bubbly-item');

  const specialtyMap = {
    'digital-marketing': {
      tool: toolRocket,
      msg: '🚀 Digital Marketing: Performance Meta Ads, Omnichannel Funnels & +300% Growth drives!'
    },
    'graphic-design': {
      tool: toolPencil,
      msg: '🎨 Graphic Design: Vector marks, Bespoke Typography & Print Packaging Craft!'
    },
    'creative-strategy': {
      tool: toolCamera,
      msg: '💡 Creative Strategy: High-concept Art Direction, Visual Narratives & Brand Positioning!'
    },
    'ai-visuals': {
      tool: toolAiOrb,
      msg: '✨ AI Visuals: Generative Higgsfield AI Imagery, Video Motion & Synthetic Assets!'
    },
    'motion-video': {
      tool: toolClapper,
      msg: '🎬 Motion Graphics: 60fps Broadcast Animation, Kinetic Typography & Reels!'
    }
  };

  const clearAllFocus = () => {
    [toolRocket, toolCamera, toolPencil, toolClapper, toolAiOrb].forEach(t => t?.classList.remove('active-focus'));
    categoryItems.forEach(c => c.classList.remove('is-active-sync'));
    setTicker(defaultMessage);
  };

  // 1. Hover & Touch on Left Specialties
  categoryItems.forEach(item => {
    const filterKey = item.getAttribute('data-filter');
    const info = specialtyMap[filterKey];
    if (!info) return;

    const activateSpecialty = () => {
      clearAllFocus();
      item.classList.add('is-active-sync');
      if (info.tool) {
        info.tool.classList.add('active-focus');
      }
      setTicker(info.msg);
    };

    item.addEventListener('mouseenter', activateSpecialty);
    item.addEventListener('click', activateSpecialty);
    item.addEventListener('touchstart', activateSpecialty, { passive: true });

    item.addEventListener('mouseleave', () => {
      clearAllFocus();
    });
  });

  // 2. Hover, Touch, and Clicks on Right Tools
  const bindToolInteraction = (toolEl, filterKey, customClickFn) => {
    if (!toolEl) return;
    const info = specialtyMap[filterKey];

    const activateTool = () => {
      clearAllFocus();
      toolEl.classList.add('active-focus');
      const targetCategory = document.querySelector(`.category-bubbly-item[data-filter="${filterKey}"]`);
      if (targetCategory) targetCategory.classList.add('is-active-sync');
      if (info) setTicker(info.msg);
    };

    toolEl.addEventListener('mouseenter', activateTool);

    toolEl.addEventListener('click', (e) => {
      activateTool();
      if (customClickFn) customClickFn();
    });

    toolEl.addEventListener('touchstart', (e) => {
      activateTool();
      if (customClickFn) customClickFn();
    }, { passive: true });

    toolEl.addEventListener('mouseleave', () => {
      clearAllFocus();
    });
  };

  // Rocket Click: rocket boost effect
  bindToolInteraction(toolRocket, 'digital-marketing', () => {
    toolRocket.classList.add('active-focus');
    setTicker("🚀 Whoosh! Ad campaign launched with 4.8x ROAS!");
    setTimeout(clearAllFocus, 1800);
  });

  // Camera Click: flash effect + photo eject
  bindToolInteraction(toolCamera, 'creative-strategy', () => {
    if (flashFx) {
      flashFx.style.transition = 'opacity 0.05s ease';
      flashFx.style.opacity = '0.9';
      setTimeout(() => {
        flashFx.style.transition = 'opacity 0.5s ease';
        flashFx.style.opacity = '0';
      }, 100);
    }
    setTicker("📸 Snap! Polaroid captured for Rizal's art gallery!");
    setTimeout(clearAllFocus, 2000);
  });

  // Pencil Click: pencil wiggle
  bindToolInteraction(toolPencil, 'graphic-design', () => {
    toolPencil.classList.add('active-focus');
    setTicker("✏️ Magic pencil drew a bespoke vector identity!");
    setTimeout(clearAllFocus, 1800);
  });

  // Clapper Click: arm snaps down
  bindToolInteraction(toolClapper, 'motion-video', () => {
    toolClapper.classList.remove('clapped');
    void toolClapper.offsetWidth; // trigger reflow
    toolClapper.classList.add('clapped');
    setTicker("🎬 Clapper snapped! 60fps reel is rendering!");
    setTimeout(() => {
      toolClapper.classList.remove('clapped');
      clearAllFocus();
    }, 1800);
  });

  // AI Orb Click: glow pulse
  bindToolInteraction(toolAiOrb, 'ai-visuals', () => {
    toolAiOrb.classList.add('active-focus');
    setTicker("✨ Prompt synthesized! Higgsfield AI video generation complete!");
    setTimeout(clearAllFocus, 1800);
  });
}

/* ==========================================================================
   9. ANIMATED SOFTWARE SNAKE INTERACTION (BIDIRECTIONAL TOUCH & TAP ENGINE)
   ========================================================================== */
function initSoftwareSnakeTrack() {
  const snakeNodes = document.querySelectorAll('.snake-icon-node');
  const footerNote = document.querySelector('.snake-track-footer');
  const softwareRows = document.querySelectorAll('.software-row');

  if (!snakeNodes.length || !footerNote) return;

  const defaultMsg = "<span>✦</span> Tap or hover any tool icon to inspect details.";

  const toolDetails = [
    { name: 'Meta Ads Manager', desc: 'Performance marketing funnels, ROAS scaling & paid acquisition' },
    { name: 'Adobe Photoshop', desc: 'Expert raster compositing, high-end retouching & key visuals' },
    { name: 'Adobe Illustrator', desc: 'Bespoke vector marks, brand geometry & print packaging' },
    { name: 'Adobe After Effects', desc: '60fps motion design, kinetic type & broadcast brand reels' },
    { name: 'Figma', desc: 'Interactive UI/UX design systems, component libraries & wireframes' },
    { name: 'Higgsfield AI', desc: 'Cinematic AI video models, camera physics & generative motion' },
    { name: 'Google Analytics (GA4)', desc: 'User flow telemetry, conversion tracking & audience funnels' },
    { name: 'Blender 3D', desc: '3D spatial product models, CGI lighting & photorealistic asset renders' }
  ];

  let selectedIdx = 0; // Default active on 01 Meta Ads Manager (1st)

  // Map snake node visual order (1: Meta, 2: Ps, 3: Ai, 4: Figma, 5: Higgs, 6: GA4, 7: Ae, 8: Blender)
  // to software list order (0: Meta, 1: Ps, 2: Ai, 3: Ae, 4: Figma, 5: Higgs, 6: GA4, 7: Blender)
  // In our markup:
  // Node 1 = Meta (index 0)
  // Node 2 = Ps (index 1)
  // Node 3 = Ai (index 2)
  // Node 4 = Figma (index 4 in software list)
  // Node 5 = Higgs (index 5 in software list)
  // Node 6 = GA4 (index 6 in software list)
  // Node 7 = Ae (index 3 in software list)
  // Node 8 = Blender (index 7 in software list)

  const nodeToSoftwareMap = [0, 1, 2, 4, 5, 6, 3, 7];
  const softwareToNodeMap = [0, 1, 2, 6, 3, 4, 5, 7];

  const activateSoftware = (softIdx, isExplicitSelection = false) => {
    if (softIdx < 0 || softIdx >= toolDetails.length) return;
    const detail = toolDetails[softIdx];
    if (!detail) return;

    if (isExplicitSelection) {
      selectedIdx = softIdx;
    }

    const correspondingNodeIdx = softwareToNodeMap[softIdx];

    // 1. Update all snake nodes
    snakeNodes.forEach((node, nIdx) => {
      if (nIdx === correspondingNodeIdx) {
        node.classList.add('is-active');
        node.setAttribute('aria-pressed', 'true');
      } else {
        node.classList.remove('is-active');
        node.setAttribute('aria-pressed', 'false');
      }
    });

    // 2. Update all software rows
    softwareRows.forEach((row, sIdx) => {
      if (sIdx === softIdx) {
        row.classList.add('is-active');
        row.setAttribute('aria-pressed', 'true');
      } else {
        row.classList.remove('is-active');
        row.setAttribute('aria-pressed', 'false');
      }
    });

    // 3. Update footer note with high clarity
    footerNote.innerHTML = `<strong>${detail.name}:</strong> ${detail.desc}`;
  };

  // Wire up touch & click on each Snake Node
  snakeNodes.forEach((node, nodeIdx) => {
    const softIdx = nodeToSoftwareMap[nodeIdx] ?? nodeIdx;
    const detail = toolDetails[softIdx];

    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', detail?.name || 'Software Tool');

    // Instant touch & tap handler
    const handleTouchOrClick = (e) => {
      activateSoftware(softIdx, true);
    };

    node.addEventListener('click', handleTouchOrClick);
    node.addEventListener('touchstart', handleTouchOrClick, { passive: true });

    // Keyboard support (Enter / Space)
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateSoftware(softIdx, true);
      }
    });

    // Desktop hover preview
    node.addEventListener('mouseenter', () => {
      activateSoftware(softIdx, false);
    });

    node.addEventListener('mouseleave', () => {
      activateSoftware(selectedIdx, false);
    });
  });

  // Wire up touch & click on each Software Row (Right Column)
  softwareRows.forEach((row, softIdx) => {
    const detail = toolDetails[softIdx];

    row.setAttribute('tabindex', '0');
    row.setAttribute('role', 'button');
    row.setAttribute('aria-label', detail?.name || 'Software Tool');

    const handleTouchOrClick = (e) => {
      activateSoftware(softIdx, true);
    };

    row.addEventListener('click', handleTouchOrClick);
    row.addEventListener('touchstart', handleTouchOrClick, { passive: true });

    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateSoftware(softIdx, true);
      }
    });

    row.addEventListener('mouseenter', () => {
      activateSoftware(softIdx, false);
    });

    row.addEventListener('mouseleave', () => {
      activateSoftware(selectedIdx, false);
    });
  });

  // Initialize with Meta Ads (1st) active
  activateSoftware(0, true);
}
