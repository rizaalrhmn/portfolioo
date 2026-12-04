// Shared interactive behaviour across all multi-page routes
(function () {
  function getWaNumber() {
    return document.body.getAttribute('data-wa') || '919633710746';
  }
  function getContactEmail() {
    return document.body.getAttribute('data-email') || 'rizalrahman8055@gmail.com';
  }

  // ── 1. Sticky Navbar scroll state ──────────────────────────
  const navbar = document.getElementById('navbar');
  function syncNavScroll() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', syncNavScroll, { passive: true });
  syncNavScroll();

  // ── 2. Desktop Services Dropdown ───────────────────────────
  const navDropdown = document.querySelector('[data-nav-dropdown]');
  const navDropdownBtn = document.querySelector('[data-nav-dropdown-toggle]');
  const navDropdownMenu = document.getElementById('services-nav-menu');

  function setDropdownOpen(open) {
    if (!navDropdown || !navDropdownBtn || !navDropdownMenu) return;
    navDropdown.classList.toggle('open', open);
    navDropdownBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    navDropdownMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  if (navDropdown && navDropdownBtn && navDropdownMenu) {
    navDropdownBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = navDropdown.classList.contains('open');
      setDropdownOpen(!isOpen);
    });

    document.addEventListener('click', function (e) {
      if (!navDropdown.contains(e.target)) {
        setDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        closeMobileMenu();
      }
    });
  }

  // ── 3. Mobile Drawer & Accordion Submenu ───────────────────
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileServicesBtn = document.querySelector('[data-mobile-services-toggle]');
  const mobileServicesPanel = document.getElementById('mobileServicesPanel');

  function closeMobileMenu() {
    if (!mobileMenuBtn || !mobileNavDrawer) return;
    mobileMenuBtn.classList.remove('active');
    mobileNavDrawer.classList.remove('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  if (mobileMenuBtn && mobileNavDrawer) {
    mobileMenuBtn.addEventListener('click', function () {
      const next = !mobileNavDrawer.classList.contains('open');
      mobileMenuBtn.classList.toggle('active', next);
      mobileNavDrawer.classList.toggle('open', next);
      mobileMenuBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
      document.body.classList.toggle('menu-open', next);
    });

    mobileNavDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  if (mobileServicesBtn && mobileServicesPanel) {
    mobileServicesBtn.addEventListener('click', function () {
      const next = !mobileServicesPanel.classList.contains('open');
      mobileServicesPanel.classList.toggle('open', next);
      mobileServicesBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
    });
  }

  // ── 4. Services Overview Tabs + Doodle Stage ───────────────
  const serviceTabs = document.querySelectorAll('[data-service-tab]');
  const servicePanels = document.querySelectorAll('[data-service-panel]');
  const doodleStage = document.getElementById('services-doodle-stage');

  if (serviceTabs.length && servicePanels.length) {
    function activateServiceTab(targetId) {
      serviceTabs.forEach(function (btn) {
        const active = btn.getAttribute('data-service-tab') === targetId;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      servicePanels.forEach(function (panel) {
        const match = panel.getAttribute('data-service-panel') === targetId;
        panel.hidden = !match;
        panel.classList.toggle('active', match);
      });

      if (doodleStage && typeof window.renderServiceDoodles === 'function') {
        const doodleKey = targetId === 'graphic-design' ? 'design' : 'marketing';
        doodleStage.classList.add('is-fading');
        window.setTimeout(function () {
          window.renderServiceDoodles(doodleKey);
          doodleStage.classList.remove('is-fading');
        }, 180);
      }
    }

    serviceTabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateServiceTab(btn.getAttribute('data-service-tab'));
      });
    });

    if (typeof window.renderServiceDoodles === 'function') {
      const activeBtn = document.querySelector('[data-service-tab].active');
      const initId = activeBtn ? activeBtn.getAttribute('data-service-tab') : 'digital-marketing';
      window.renderServiceDoodles(initId === 'graphic-design' ? 'design' : 'marketing');
    }
  }

  // ── 5. Projects Filter Tabs ────────────────────────────────
  const projectFilters = document.querySelectorAll('[data-project-filter]');
  const projectCards = document.querySelectorAll('[data-project-category]');

  if (projectFilters.length && projectCards.length) {
    projectFilters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-project-filter');
        projectFilters.forEach(function (b) {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        projectCards.forEach(function (card) {
          const cat = card.getAttribute('data-project-category');
          const show = filter === 'all' || cat === filter;
          card.hidden = !show;
        });
      });
    });
  }

  // ── 6. Single-Open FAQ Accordion ───────────────────────────
  const faqLists = document.querySelectorAll('.faq-accordion-list');
  faqLists.forEach(function (list) {
    const items = list.querySelectorAll('details');
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      });
    });
  });

  // ── 7. Contact "Send a Quick Note" Form -> WhatsApp + Thank You ──
  const contactForm = document.getElementById('contact-form') || document.getElementById('quickContactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!contactForm.reportValidity()) return;

      const nameEl = document.getElementById('contact-name') || document.getElementById('qf-name');
      const emailEl = document.getElementById('contact-email') || document.getElementById('qf-email');
      const msgEl = document.getElementById('contact-message') || document.getElementById('qf-message');
      const name = (nameEl && nameEl.value || '').trim();
      const email = (emailEl && emailEl.value || '').trim();
      const message = (msgEl && msgEl.value || '').trim();
      const selectedServices = Array.from(contactForm.querySelectorAll('input[name="services"]:checked'))
        .map(function (cb) {
          return cb.parentElement ? cb.parentElement.textContent.trim() : cb.value;
        });

      const lines = [
        'Hi Rizal, I sent a quick note via rizalrhmn.com:',
        'Name: ' + name,
        'Email: ' + email,
        selectedServices.length ? 'Services: ' + selectedServices.join(', ') : '',
        'Message: ' + message,
      ].filter(Boolean);

      const waUrl = 'https://wa.me/' + getWaNumber() + '?text=' + encodeURIComponent(lines.join('\n')).replace(/'/g, '%27');
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      const statusEl = document.getElementById('contact-form-status');
      if (statusEl) {
        statusEl.innerHTML = '';
        const msgText = document.createTextNode(
          'Thanks' + (name ? ', ' + name : '') + '! Your message is ready to send on WhatsApp — '
        );
        const waAnchor = document.createElement('a');
        waAnchor.href = waUrl;
        waAnchor.target = '_blank';
        waAnchor.rel = 'noopener noreferrer';
        waAnchor.textContent = 'open WhatsApp chat';
        waAnchor.style.textDecoration = 'underline';
        waAnchor.style.color = 'inherit';
        statusEl.appendChild(msgText);
        statusEl.appendChild(waAnchor);
        statusEl.appendChild(document.createTextNode('.'));
        statusEl.hidden = false;
      }
      contactForm.reset();
    });
  }

  // ── 8. Copy Email Button & Live Malta Clock (/contact/) ────
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      const email = getContactEmail();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyEmailBtn.textContent = 'Copied ✓';
          window.setTimeout(function () {
            copyEmailBtn.textContent = 'Copy';
          }, 2000);
        });
      }
    });
  }

  const maltaClockEl = document.getElementById('malta-clock');
  if (maltaClockEl) {
    const tickClock = function () {
      maltaClockEl.textContent = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Malta',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
    };
    tickClock();
    window.setInterval(tickClock, 30000);
  }
})();
