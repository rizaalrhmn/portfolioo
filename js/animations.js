/**
 * Rizal Rahman Portfolio & Studio — Shared Animation Engine
 * Butter-smooth 60fps animations: Scroll Progress Bar, IntersectionObserver Reveals,
 * 3D Magnetic Tilt Physics, Animated Metric Counters, and Parallax Dynamics.
 */

(function () {
  'use strict';

  const scheduleChunk = (fn) => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(fn, { timeout: 1200 });
    } else {
      window.setTimeout(fn, 0);
    }
  };

  const runChunkedTasks = (tasks) => {
    let idx = 0;
    const next = () => {
      if (idx >= tasks.length) return;
      const task = tasks[idx++];
      try { task(); } catch (_) {}
      if (idx < tasks.length) scheduleChunk(next);
    };
    scheduleChunk(next);
  };

  let cachedDocHeight = Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
  const refreshDocHeight = () => {
    cachedDocHeight = Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
  };
  window.addEventListener('resize', () => requestAnimationFrame(refreshDocHeight), { passive: true });
  window.addEventListener('load', refreshDocHeight, { once: true });

  const bootAnimations = () => {
    refreshDocHeight();
    runChunkedTasks([
      initScrollRevealEngine,
      initScrollProgressBar,
      initMetricCounters,
      init3DCardTiltPhysics,
      initParallaxElements,
      initCircularBackToTop,
      initOffscreenAnimationPause,
      initCustomSmoothScroll
    ]);
  };

  if (document.readyState === 'complete') {
    bootAnimations();
  } else {
    window.addEventListener('load', bootAnimations, { once: true });
  }

  /* ==========================================================================
     2. UNIQUE SCRAPBOOK SCROLL PROGRESS BAR
     ========================================================================== */
  function initScrollProgressBar() {
    // If progress bar doesn't exist in DOM, auto-inject it!
    let bar = document.getElementById('scroll-progress-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'scroll-progress-bar';
      bar.className = 'scrapbook-scroll-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = `
        <div class="scroll-progress-fill" id="scroll-progress-fill">
          <span class="scroll-progress-nib" id="scroll-progress-nib" title="Scroll Progress">✏️</span>
        </div>
      `;
      document.body.prepend(bar);
    }

    const fill = document.getElementById('scroll-progress-fill');
    const nib = document.getElementById('scroll-progress-nib');
    if (!fill) return;

    let ticking = false;
    let lastComplete = null;

    const updateProgress = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = cachedDocHeight || Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
      const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      fill.style.transform = `scaleX(${progress})`;

      // Dynamic nib rotation based on velocity (only mutate textContent on state flip)
      if (nib) {
        const isComplete = progress > 0.98;
        if (isComplete !== lastComplete) {
          nib.textContent = isComplete ? '★' : '✏️';
          lastComplete = isComplete;
        }
        nib.style.transform = isComplete ? 'rotate(0deg) scale(1.2)' : `rotate(${15 + progress * 20}deg)`;
      }

      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });

    updateProgress();
  }

  /* ==========================================================================
     3. INTERSECTION OBSERVER SCROLL REVEAL ENGINE
     ========================================================================== */
  function initScrollRevealEngine() {
    const revealSelectors = [
      '.reveal-on-scroll',
      '.reveal-stamp',
      '.reveal-from-left',
      '.reveal-from-right',
      '.reveal-pop',
      '.reveal-stagger'
    ];

    const elements = document.querySelectorAll(revealSelectors.join(', '));
    if (!elements.length) return;

    // Check for reduced motion preference
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(el => el.classList.add('is-revealed'));
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px 40px 0px',
      threshold: 0.01
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target;
          target.classList.add('is-revealed');

          // Trigger metric counters if nested inside
          const counters = target.querySelectorAll('[data-counter-target]');
          counters.forEach(counter => animateCounter(counter));

          // Once revealed, unobserve to free resources
          observer.unobserve(target);
        }
      });
    }, observerOptions);

    elements.forEach(el => revealObserver.observe(el));
  }

  /* ==========================================================================
     4. ANIMATED METRIC COUNTERS (ROLL UP ON SCROLL)
     ========================================================================== */
  function initMetricCounters() {
    const counters = document.querySelectorAll('[data-counter-target]');
    if (!counters.length) return;

    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    counters.forEach(counter => counterObserver.observe(counter));
  }

  function animateCounter(el) {
    if (el.dataset.counterDone === 'true') return;
    el.dataset.counterDone = 'true';

    const targetVal = parseFloat(el.getAttribute('data-counter-target')) || 0;
    const prefix = el.getAttribute('data-counter-prefix') || '';
    const suffix = el.getAttribute('data-counter-suffix') || '';
    const decimals = parseInt(el.getAttribute('data-counter-decimals'), 10) || (targetVal % 1 !== 0 ? 1 : 0);
    const duration = parseInt(el.getAttribute('data-counter-duration'), 10) || 1600;

    let startTime = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);

      // EaseOutExpo curve
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = (easeProgress * targetVal).toFixed(decimals);

      el.textContent = `${prefix}${current}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${targetVal.toFixed(decimals)}${suffix}`;
        el.classList.add('counter-animated');
      }
    };

    requestAnimationFrame(step);
  }

  /* ==========================================================================
     5. 3D TACTILE CARD TILT PHYSICS WITH AMBIENT GLOSS
     ========================================================================== */
  function init3DCardTiltPhysics() {
    // Only enable on pointer-accurate devices (ignore touch screens)
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    const cardSelectors = [
      '.scrapbook-project-card',
      '.sticky-note-card',
      '.about-portrait-card',
      '.blog-card',
      '.admin-stat-card',
      '.stat-card',
      '.article-preview-card'
    ];

    const cards = document.querySelectorAll(cardSelectors.join(', '));
    cards.forEach(card => bindTiltPhysics(card));
  }

  function bindTiltPhysics(card) {
    card.classList.add('tilt-card-active');

    let rafId = null;

    const onMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Normalized coordinates (-1 to +1)
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const percentX = (x - centerX) / centerX;
      const percentY = (y - centerY) / centerY;

      // Max tilt angle (degrees)
      const maxTilt = 7;
      const tiltX = -(percentY * maxTilt);
      const tiltY = percentX * maxTilt;

      // Ambient gloss position (percentage)
      const glossX = (x / rect.width) * 100;
      const glossY = (y / rect.height) * 100;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-6px) scale3d(1.02, 1.02, 1.02)`;
        card.style.setProperty('--mouse-x', `${glossX.toFixed(1)}%`);
        card.style.setProperty('--mouse-y', `${glossY.toFixed(1)}%`);
      });
    };

    const onMouseLeave = () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.3s ease';
      card.style.transform = '';
      setTimeout(() => {
        card.style.transition = '';
      }, 500);
    };

    card.addEventListener('mousemove', onMouseMove, { passive: true });
    card.addEventListener('mouseleave', onMouseLeave, { passive: true });
  }

  /* ==========================================================================
     6. PARALLAX FLOATING SCRAPBOOK STICKERS & BACKGROUND DOODLES
     ========================================================================== */
  function initParallaxElements() {
    const parallaxItems = document.querySelectorAll('[data-parallax]');
    if (!parallaxItems.length) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let ticking = false;

    const onScroll = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;

      parallaxItems.forEach(item => {
        const speed = parseFloat(item.getAttribute('data-parallax')) || 0.1;
        const rect = item.getBoundingClientRect();
        // Check if element is close to viewport
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          const offset = (scrollY - (item.offsetTop || 0)) * speed;
          item.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      });

      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ==========================================================================
     7. CIRCULAR SCROLL PROGRESS BACK-TO-TOP BUTTON WITH ROCKET LAUNCH
     ========================================================================== */
  function initCircularBackToTop() {
    let btn = document.getElementById('floating-back-to-top') || document.getElementById('back-to-top-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'floating-back-to-top';
      btn.className = 'floating-back-to-top back-to-top-circle-wrap';
      btn.setAttribute('title', 'Launch back to top');
      btn.setAttribute('aria-label', 'Back to top');
      btn.innerHTML = `
        <svg class="back-to-top-svg-ring" viewBox="0 0 48 48">
          <defs>
            <linearGradient id="backToTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#F43F5E" />
              <stop offset="50%" stop-color="#3B82F6" />
              <stop offset="100%" stop-color="#10B981" />
            </linearGradient>
          </defs>
          <circle class="back-to-top-circle-bg" cx="24" cy="24" r="20" />
          <circle class="back-to-top-circle-progress" id="btt-circle-progress" cx="24" cy="24" r="20" />
        </svg>
        <span class="back-to-top-icon">🚀</span>
      `;
      document.body.appendChild(btn);
    }

    const progressCircle = document.getElementById('btt-circle-progress');
    const circumference = 2 * Math.PI * 20; // ~125.66

    if (progressCircle) {
      progressCircle.style.strokeDasharray = `${circumference}`;
      progressCircle.style.strokeDashoffset = `${circumference}`;
    }

    let bttTicking = false;
    let lastOffsetStr = '';
    let lastVisible = null;

    const updateRing = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = cachedDocHeight || Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight);
      const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      if (progressCircle) {
        const offsetStr = (circumference - (progress * circumference)).toFixed(1);
        if (offsetStr !== lastOffsetStr) {
          progressCircle.style.strokeDashoffset = offsetStr;
          lastOffsetStr = offsetStr;
        }
      }

      const isVisible = scrollY > 280;
      if (isVisible !== lastVisible) {
        btn.classList.toggle('visible', isVisible);
        lastVisible = isVisible;
      }
      bttTicking = false;
    };

    window.addEventListener('scroll', () => {
      if (!bttTicking) {
        bttTicking = true;
        requestAnimationFrame(updateRing);
      }
    }, { passive: true });
    updateRing();

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      btn.classList.add('is-launching');

      if (window.lenis) {
        window.lenis.scrollTo(0);
      } else {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }

      setTimeout(() => {
        btn.classList.remove('is-launching');
      }, 700);
    });

    // Also support any secondary back-to-top link in footer
    const footerBtt = document.getElementById('back-to-top-btn');
    if (footerBtt && footerBtt !== btn) {
      footerBtt.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.lenis) {
          window.lenis.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }

  function initOffscreenAnimationPause() {
    document.addEventListener('visibilitychange', () => {
      document.documentElement.classList.toggle('tab-hidden', document.hidden);
    }, { passive: true });

    if (!('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll('.scrapbook-hero, .services-scrapbook-section, .snake-stage-container, .cartoon-walker-wrap');
    if (!targets.length) return;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle('anim-paused', !entry.isIntersecting);
      }
    }, { rootMargin: '120px 0px' });
    targets.forEach((el) => io.observe(el));
  }

  /* ==========================================================================
     8. CUSTOM ULTRA-SMOOTH SCROLL ANIMATION (EASE-IN-OUT CUBIC)
     ========================================================================== */
  function initCustomSmoothScroll() {
    // Disabled custom rAF scroll-jacking to prevent scroll skipping;
    // native CSS scroll-behavior: smooth + js/main.js handle anchor scrolling cleanly.
  }

  // Export utility for dynamic renders (e.g. after adding projects or blog posts)
  window.refreshScrapbookAnimations = function () {
    initScrollRevealEngine();
    init3DCardTiltPhysics();
    initMetricCounters();
  };

})();
