// Shared interactive behaviour across all multi-page routes
(function () {
  function getWaNumber() {
    return document.body.getAttribute('data-wa') || '919633710746';
  }
  function getContactEmail() {
    return document.body.getAttribute('data-email') || 'rizalrahman8055@gmail.com';
  }
  function trackAnalyticsEvent(eventName, params) {
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params || {});
      }
    } catch {}
  }

  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href*="wa.me"]') : null;
    if (!link) return;
    if (link.id === 'share-wa-link' || link.getAttribute('data-wa-source') === 'contact-form-fallback' || link.getAttribute('data-wa-source') === 'thank-you') return;
    trackAnalyticsEvent('whatsapp_click', {
      link_url: link.getAttribute('href') || '',
      link_text: (link.textContent || '').trim().slice(0, 80),
      page_path: window.location.pathname,
    });
  });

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
    if (open) navDropdownMenu.removeAttribute('inert');
    else navDropdownMenu.setAttribute('inert', '');
  }

  if (navDropdown && navDropdownBtn && navDropdownMenu) {
    navDropdownBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = navDropdown.classList.contains('open');
      setDropdownOpen(!isOpen);
      if (!isOpen) {
        const firstItem = navDropdownMenu.querySelector('a');
        if (firstItem) setTimeout(() => firstItem.focus(), 20);
      }
    });

    document.addEventListener('click', function (e) {
      if (!navDropdown.contains(e.target)) {
        setDropdownOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const wasDropdownOpen = navDropdown.classList.contains('open');
        const wasDrawerOpen = mobileNavDrawer && mobileNavDrawer.classList.contains('open');
        setDropdownOpen(false);
        closeMobileMenu();
        if (wasDropdownOpen) navDropdownBtn.focus();
        else if (wasDrawerOpen && mobileMenuBtn) mobileMenuBtn.focus();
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
    mobileNavDrawer.setAttribute('inert', '');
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
      if (next) {
        mobileNavDrawer.removeAttribute('inert');
        const firstLink = mobileNavDrawer.querySelector('a, button');
        if (firstLink) setTimeout(() => firstLink.focus(), 20);
      } else {
        mobileNavDrawer.setAttribute('inert', '');
      }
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
      if (next) mobileServicesPanel.removeAttribute('inert');
      else mobileServicesPanel.setAttribute('inert', '');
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

  // ── 7. Contact "Send a Quick Note" Form -> WhatsApp ────────
  const contactForm = document.getElementById('contact-form') || document.getElementById('quickContactForm');
  if (contactForm) {
    const nameEl = document.getElementById('contact-name') || document.getElementById('qf-name');
    const emailEl = document.getElementById('contact-email') || document.getElementById('qf-email');
    const msgEl = document.getElementById('contact-message') || document.getElementById('qf-message');
    const errEl = document.getElementById('contact-form-error');

    [nameEl, emailEl, msgEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        if (errEl && !errEl.hidden) {
          errEl.hidden = true;
          errEl.textContent = '';
        }
      });
    });

    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const botEl = contactForm.querySelector('input[name="botcheck"]');
      if (botEl && botEl.value.trim() !== '') {
        return;
      }

      const name = (nameEl && nameEl.value || '').trim();
      const email = (emailEl && emailEl.value || '').trim();
      const message = (msgEl && msgEl.value || '').trim();
      const errors = [];
      let firstInvalid = null;

      [nameEl, emailEl, msgEl].forEach(function (el) {
        if (el) {
          el.removeAttribute('aria-invalid');
          el.removeAttribute('aria-describedby');
        }
      });

      if (!name) {
        errors.push('please enter your name');
        if (nameEl) {
          nameEl.setAttribute('aria-invalid', 'true');
          nameEl.setAttribute('aria-describedby', 'contact-form-error');
          if (!firstInvalid) firstInvalid = nameEl;
        }
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('please enter a valid email address');
        if (emailEl) {
          emailEl.setAttribute('aria-invalid', 'true');
          emailEl.setAttribute('aria-describedby', 'contact-form-error');
          if (!firstInvalid) firstInvalid = emailEl;
        }
      }
      if (!message) {
        errors.push('please describe your project');
        if (msgEl) {
          msgEl.setAttribute('aria-invalid', 'true');
          msgEl.setAttribute('aria-describedby', 'contact-form-error');
          if (!firstInvalid) firstInvalid = msgEl;
        }
      }

      if (errors.length) {
        if (errEl) {
          errEl.textContent = 'Please fix the following: ' + errors.join('; ') + '.';
          errEl.hidden = false;
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (errEl) {
        errEl.hidden = true;
        errEl.textContent = '';
      }
      const statusEl = document.getElementById('contact-form-status');
      if (statusEl) {
        statusEl.hidden = true;
        statusEl.textContent = '';
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      const selectedServices = Array.from(contactForm.querySelectorAll('input[name="services"]:checked'))
        .map(function (cb) {
          return cb.parentElement ? cb.parentElement.textContent.trim() : cb.value;
        });
      const services = selectedServices.join(', ');
      const page = window.location.pathname || '/contact/';
      const submitted_at = new Date().toISOString();
      const accessKey = document.body.getAttribute('data-web3forms-key') || '<WEB3FORMS_ACCESS_KEY>';
      const leadPayload = { name: name, email: email, services: services, message: message, page: page, submitted_at: submitted_at };

      async function sendWeb3Forms() {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: accessKey,
            subject: 'New website lead – ' + name,
            from_name: 'rizalrhmn.com',
            replyto: email,
            name: name,
            email: email,
            services: services,
            message: message,
            page: page,
          }),
        });
        if (!res.ok) throw new Error('Web3Forms HTTP ' + res.status);
        const data = await res.json();
        if (!data || data.success !== true) throw new Error('Web3Forms failed');
        return data;
      }

      async function sendApiLead() {
        const res = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(leadPayload),
        });
        if (!res.ok) throw new Error('API Lead HTTP ' + res.status);
        const data = await res.json();
        if (!data || data.ok !== true) throw new Error('API Lead failed');
        return data;
      }

      const results = await Promise.allSettled([sendWeb3Forms(), sendApiLead()]);
      const anySucceeded = results.some(function (r) { return r.status === 'fulfilled'; });

      if (anySucceeded) {
        try {
          sessionStorage.setItem('lead', JSON.stringify({ name: name, services: services, message: message }));
        } catch {}
        trackAnalyticsEvent('generate_lead', { form_location: page });
        window.location.href = '/thank-you/';
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }

      const waLines = [
        'Hi Rizal, I tried sending the form on rizalrhmn.com:',
        'Name: ' + name,
        'Email: ' + email,
        services ? 'Services: ' + services : '',
        'Message: ' + message,
      ].filter(Boolean);
      const waUrl = 'https://wa.me/' + getWaNumber() + '?text=' + encodeURIComponent(waLines.join('\n')).replace(/'/g, '%27');

      if (errEl) {
        errEl.innerHTML = '';
        errEl.appendChild(document.createTextNode('Sorry, something went wrong. Please message me on WhatsApp instead. '));
        const wrap = document.createElement('div');
        wrap.style.marginTop = '0.65rem';
        const waBtn = document.createElement('a');
        waBtn.href = waUrl;
        waBtn.target = '_blank';
        waBtn.rel = 'noopener noreferrer';
        waBtn.className = 'btn-scrapbook-primary';
        waBtn.setAttribute('data-wa-source', 'contact-form-fallback');
        waBtn.textContent = 'Message me on WhatsApp';
        wrap.appendChild(waBtn);
        errEl.appendChild(wrap);
        errEl.hidden = false;
      }
    });
  }

  // ── 7b. Thank-You Page (/thank-you/) Pre-fill, Focus & Tracking ──
  const thankYouHeading = document.getElementById('thank-you-heading');
  const thankYouWaBtn = document.getElementById('thank-you-wa-btn');
  if (thankYouHeading) {
    try {
      thankYouHeading.focus({ preventScroll: true });
    } catch {}
  }
  if (thankYouWaBtn) {
    let waMessage = 'Hi Rizal, I just contacted you through rizalrhmn.com.';
    try {
      const rawLead = sessionStorage.getItem('lead');
      if (rawLead) {
        const parsed = JSON.parse(rawLead);
        if (parsed && typeof parsed === 'object' && (parsed.name || parsed.services || parsed.message)) {
          const parts = ['Hi Rizal, I just sent the form on rizalrhmn.com.'];
          if (parsed.name) parts.push('Name: ' + String(parsed.name));
          if (parsed.services) parts.push('Services: ' + String(parsed.services));
          if (parsed.message) parts.push('Message: ' + String(parsed.message));
          waMessage = parts.join(' ');
        }
      }
    } catch {}
    thankYouWaBtn.href = 'https://wa.me/' + getWaNumber() + '?text=' + encodeURIComponent(waMessage).replace(/'/g, '%27');
    thankYouWaBtn.addEventListener('click', function () {
      trackAnalyticsEvent('whatsapp_click', { link_location: 'thank_you' });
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
    const startMaltaClock = function () {
      const maltaFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Malta',
        hour: '2-digit',
        minute: '2-digit',
      });
      const tickClock = function () {
        maltaClockEl.textContent = maltaFmt.format(new Date());
      };
      tickClock();
      window.setInterval(tickClock, 30000);
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(startMaltaClock, { timeout: 2500 });
    } else {
      window.setTimeout(startMaltaClock, 250);
    }
  }
})();
