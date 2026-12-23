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
    } catch { }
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
        if (window.DoodleGapFiller && typeof window.DoodleGapFiller.refresh === 'function') {
          window.DoodleGapFiller.refresh();
        }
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

  // ── 7. Contact "Send a Quick Note" Form -> Web3Forms ────────
  const contactForm = document.getElementById('contact-form') || document.getElementById('quickContactForm');
  if (false && contactForm) { // Handled by /thank-you.js
    const nameEl = document.getElementById('contact-name') || document.getElementById('qf-name');
    const emailEl = document.getElementById('contact-email') || document.getElementById('qf-email');
    const msgEl = document.getElementById('contact-message') || document.getElementById('qf-message');
    const phoneEl = contactForm.querySelector('#contact-phone, input[name="phone"]');
    const nameErrEl = document.getElementById('contact-name-error');
    const emailErrEl = document.getElementById('contact-email-error');
    const msgErrEl = document.getElementById('contact-message-error');
    const errEl = document.getElementById('contact-form-error');
    const tyModal = document.getElementById('contact-thankyou-modal');
    const tyMsg = document.getElementById('contact-thankyou-message');
    const tyCloseBtn = document.getElementById('contact-thankyou-close');
    const tyDoneBtn = document.getElementById('contact-thankyou-done');

    let lastFocus = null;
    const closeThankYou = function () {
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
    const openThankYou = function (visitorName) {
      if (!tyModal) return;
      if (tyMsg) {
        tyMsg.textContent = 'Thank you, ' + visitorName + "! Your enquiry has been sent. I'll get back to you within 24 hours.";
      }
      lastFocus = document.activeElement;
      tyModal.classList.add('open');
      tyModal.setAttribute('aria-hidden', 'false');
      tyModal.removeAttribute('inert');
      document.body.style.overflow = 'hidden';
      if (tyCloseBtn) setTimeout(function () { tyCloseBtn.focus(); }, 50);
    };
    if (tyCloseBtn) tyCloseBtn.addEventListener('click', closeThankYou);
    if (tyDoneBtn) tyDoneBtn.addEventListener('click', closeThankYou);
    if (tyModal) {
      tyModal.addEventListener('click', function (ev) {
        if (ev.target === tyModal) closeThankYou();
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && tyModal.classList.contains('open')) closeThankYou();
      });
    }

    const clearFieldError = function (inputEl, fErr) {
      if (inputEl) {
        inputEl.removeAttribute('aria-invalid');
        inputEl.removeAttribute('aria-describedby');
      }
      if (fErr) {
        fErr.hidden = true;
        fErr.textContent = '';
      }
    };

    [[nameEl, nameErrEl], [emailEl, emailErrEl], [msgEl, msgErrEl]].forEach(function (pair) {
      const el = pair[0];
      const fErr = pair[1];
      if (!el) return;
      el.addEventListener('input', function () {
        clearFieldError(el, fErr);
        if (errEl && !errEl.hidden) {
          errEl.hidden = true;
          errEl.textContent = '';
        }
      });
    });

    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const botEl = contactForm.querySelector('input[name="botcheck"]');
      if (botEl && (botEl.type === 'checkbox' ? botEl.checked : botEl.value.trim() !== '')) {
        return;
      }

      const name = (nameEl && nameEl.value || '').trim();
      const email = (emailEl && emailEl.value || '').trim();
      const phone = (phoneEl && phoneEl.value || '').trim();
      const message = (msgEl && msgEl.value || '').trim();
      let firstInvalid = null;

      clearFieldError(nameEl, nameErrEl);
      clearFieldError(emailEl, emailErrEl);
      clearFieldError(msgEl, msgErrEl);

      if (!name) {
        if (nameErrEl) {
          nameErrEl.textContent = 'Please enter your name.';
          nameErrEl.hidden = false;
        }
        if (nameEl) {
          nameEl.setAttribute('aria-invalid', 'true');
          nameEl.setAttribute('aria-describedby', 'contact-name-error');
          if (!firstInvalid) firstInvalid = nameEl;
        }
      }
      if (!email) {
        if (emailErrEl) {
          emailErrEl.textContent = 'Please enter your email address.';
          emailErrEl.hidden = false;
        }
        if (emailEl) {
          emailEl.setAttribute('aria-invalid', 'true');
          emailEl.setAttribute('aria-describedby', 'contact-email-error');
          if (!firstInvalid) firstInvalid = emailEl;
        }
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (emailErrEl) {
          emailErrEl.textContent = 'Please enter a valid email address.';
          emailErrEl.hidden = false;
        }
        if (emailEl) {
          emailEl.setAttribute('aria-invalid', 'true');
          emailEl.setAttribute('aria-describedby', 'contact-email-error');
          if (!firstInvalid) firstInvalid = emailEl;
        }
      }
      if (!message) {
        if (msgErrEl) {
          msgErrEl.textContent = 'Please enter your message.';
          msgErrEl.hidden = false;
        }
        if (msgEl) {
          msgEl.setAttribute('aria-invalid', 'true');
          msgEl.setAttribute('aria-describedby', 'contact-message-error');
          if (!firstInvalid) firstInvalid = msgEl;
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
      const APPS_SCRIPT_URL = document.body.getAttribute('data-apps-script-url') || 'https://script.google.com/macros/s/AKfycbzTRHfV6npW7CeiKmibge4yi6pCc0V26B0p7oRKRnk1LKg_bCt_2Mwna69KhICnr8e2Cg/exec';
      const isAr = document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl';

      try {
        const res = await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            name: name,
            email: email,
            phone: phone,
            service: services,
            budget: (contactForm.querySelector('[name="budget"]') ? contactForm.querySelector('[name="budget"]').value : '').trim(),
            message: message,
            page: window.location.href,
            lang: isAr ? 'AR' : 'EN',
            website: '',
          }),
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!data || data.ok !== true) throw new Error('Apps Script failed');

        trackAnalyticsEvent('form_submit', { form_location: window.location.pathname || '/contact/' });
        const waBtn = document.getElementById('contact-thankyou-wa');
        if (waBtn) {
          const waText = 'Hi Rizal, I just sent an enquiry on your website.\nName: ' + name + '\nService: ' + (services || 'Not specified') + '\nMessage: ' + message;
          waBtn.href = 'https://wa.me/919633710746?text=' + encodeURIComponent(waText);
          waBtn.onclick = function () { trackAnalyticsEvent('whatsapp_click', { source: 'thankyou_popup' }); };
        }
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
        openThankYou(name);
      } catch (err) {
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

  // ── 7b. Thank-You Page (/thank-you/) Pre-fill, Focus & Tracking ──
  const thankYouHeading = document.getElementById('thank-you-heading');
  const thankYouWaBtn = document.getElementById('thank-you-wa-btn');
  if (thankYouHeading) {
    try {
      thankYouHeading.focus({ preventScroll: true });
    } catch { }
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
    } catch { }
    thankYouWaBtn.href = 'https://wa.me/' + getWaNumber() + '?text=' + encodeURIComponent(waMessage).replace(/'/g, '%27');
    thankYouWaBtn.addEventListener('click', function () {
      trackAnalyticsEvent('whatsapp_click', { link_location: 'thank_you' });
    });
  }

  // ── 8. Copy Email Button & Live Saudi Arabia Clock (/contact/) ────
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

  const saudiClockEl = document.getElementById('saudi-clock');
  if (saudiClockEl) {
    const startSaudiClock = function () {
      const saudiFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Riyadh',
        hour: '2-digit',
        minute: '2-digit',
      });
      const tickClock = function () {
        saudiClockEl.textContent = saudiFmt.format(new Date());
      };
      tickClock();
      window.setInterval(tickClock, 30000);
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(startSaudiClock, { timeout: 2500 });
    } else {
      window.setTimeout(startSaudiClock, 250);
    }
  }
})();
