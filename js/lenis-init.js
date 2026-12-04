// Lenis smooth scrolling initializer across Home and all multi-page routes
(function () {
  if (typeof window === 'undefined' || typeof window.Lenis !== 'function') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const lenis = new window.Lenis({
    autoRaf: true,
    duration: 1.15,
    smoothWheel: true,
    prevent: (node) =>
      Boolean(
        node &&
          node.closest &&
          node.closest('.scrapbook-modal-backdrop.open, .mobile-nav-drawer.open, #nav-menu.open, [data-lenis-prevent]')
      ),
  });

  window.lenis = lenis;

  // Handle standard same-page #anchor links cleanly without racing custom click handlers
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented) return;
    const link = e.target.closest('a[href*="#"]');
    if (!link) return;
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref === '#') return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (_) {
      return;
    }

    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) {
      return;
    }

    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target || target.hidden) return;

    e.preventDefault();
    lenis.scrollTo(target, { offset: -96 });
  });

  // Pause background smooth scroll when a modal or mobile drawer locks body scroll
  const syncBodyLock = () => {
    const locked =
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
})();
