// Lenis smooth scrolling initializer (desktop non-reduced-motion only, lazy-loaded after first paint)
(function () {
  if (typeof window === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var isTouch =
    'ontouchstart' in window ||
    (navigator.maxTouchPoints || 0) > 0 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (isTouch) return;

  function setupLenis() {
    if (typeof window.Lenis !== 'function' || window.lenis) return;

    var lenis = new window.Lenis({
      autoRaf: true,
      duration: 1.15,
      smoothWheel: true,
      prevent: function (node) {
        return Boolean(
          node &&
            node.closest &&
            node.closest('.scrapbook-modal-backdrop.open, .mobile-nav-drawer.open, #nav-menu.open, [data-lenis-prevent]')
        );
      },
    });

    window.lenis = lenis;

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      var link = e.target && e.target.closest ? e.target.closest('a[href*="#"]') : null;
      if (!link) return;
      var rawHref = link.getAttribute('href');
      if (!rawHref || rawHref === '#') return;

      var url;
      try {
        url = new URL(link.href, window.location.href);
      } catch (_) {
        return;
      }

      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) {
        return;
      }

      var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target || target.hidden) return;

      e.preventDefault();
      lenis.scrollTo(target, { offset: -96 });
    });

    var syncBodyLock = function () {
      var locked =
        document.body.style.overflow === 'hidden' ||
        document.body.classList.contains('menu-open');
      if (locked && !lenis.isStopped) {
        lenis.stop();
      } else if (!locked && lenis.isStopped) {
        lenis.start();
      }
    };

    if (typeof MutationObserver === 'function' && document.body) {
      new MutationObserver(syncBodyLock).observe(document.body, {
        attributes: true,
        attributeFilter: ['style', 'class'],
      });
    }
  }

  function loadAndInitLenis() {
    if (typeof window.Lenis === 'function') {
      setupLenis();
      return;
    }
    var s = document.createElement('script');
    s.src = '/js/lenis.min.js';
    s.async = true;
    s.onload = setupLenis;
    document.head.appendChild(s);
  }

  function scheduleLenis() {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadAndInitLenis, { timeout: 2500 });
    } else {
      window.setTimeout(loadAndInitLenis, 250);
    }
  }

  if (document.readyState === 'complete') {
    scheduleLenis();
  } else {
    window.addEventListener('load', scheduleLenis, { once: true });
  }
})();
