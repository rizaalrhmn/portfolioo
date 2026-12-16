/* Enquiry form -> Google Sheet + Thank-you card + WhatsApp button
   Rizal Rahman portfolio (rizalrhmn.com)
   1. Paste your Apps Script Web App URL below.
   2. Load this file on the page: <script src="/thank-you.js" defer></script> just before </body>. */
(function () {
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzTRHfV6npW7CeiKmibge4yi6pCc0V26B0p7oRKRnk1LKg_bCt_2Mwna69KhICnr8e2Cg/exec';
  const WHATSAPP_NUMBER = '919633710746';
  const BRAND_RED = '#d94545';

  const WA_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

  const css = `
  .ty-card{font-family:inherit;color:inherit;text-align:center;padding:40px 24px;border:2px dashed ${BRAND_RED};border-radius:18px;animation:tyIn .45s ease both}
  .ty-icon{width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:${BRAND_RED};color:#fff;display:flex;align-items:center;justify-content:center;font-size:32px}
  .ty-card h3{font-family:inherit;font-size:1.8rem;font-weight:800;margin:0 0 10px}
  .ty-card p{font-family:inherit;opacity:.85;margin:0 auto 24px;max-width:420px;line-height:1.6}
  .ty-btns{display:flex;flex-direction:column;gap:12px;align-items:center}
  .ty-wa{display:inline-flex;align-items:center;gap:10px;background:#25D366;color:#fff!important;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:999px;box-shadow:0 6px 18px rgba(37,211,102,.35);transition:transform .2s}
  .ty-wa:hover{transform:translateY(-2px)}
  .ty-again{background:none;border:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;opacity:.7}
  .ty-err{margin-top:14px;padding:14px;border:1.5px solid ${BRAND_RED};border-radius:12px;color:${BRAND_RED}}
  .ty-err a{color:inherit;font-weight:700}
  @keyframes tyIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isArabic = () => (document.documentElement.lang || '').toLowerCase().startsWith('ar') || document.documentElement.dir === 'rtl';

  function labelOf(el) {
    const l = el.closest('label');
    if (l) return l.textContent.trim();
    if (el.id) { const x = document.querySelector('label[for="' + el.id + '"]'); if (x) return x.textContent.trim(); }
    return el.value;
  }

  function collect(form) {
    const d = { name: '', email: '', phone: '', service: '', budget: '', message: '', page: location.href, lang: isArabic() ? 'AR' : 'EN', website: '' };
    const services = [];
    form.querySelectorAll('input, textarea, select').forEach(el => {
      const t = (el.type || '').toLowerCase();
      if (['submit', 'button', 'hidden', 'reset'].includes(t)) return;
      const n = ((el.name || '') + ' ' + (el.id || '')).toLowerCase();
      const v = (el.value || '').trim();
      if (t === 'checkbox' || t === 'radio') { if (el.checked) services.push(labelOf(el)); return; }
      if (/website|honeypot|bot_field|hp_/.test(n)) { d.website = v; return; }
      if (el.tagName === 'TEXTAREA') { d.message = v; return; }
      if (t === 'email' || n.includes('mail')) { d.email = v; return; }
      if (t === 'tel' || /phone|whats|mobile|number/.test(n)) { d.phone = v; return; }
      if (n.includes('budget')) { d.budget = v; return; }
      if (el.tagName === 'SELECT') { if (v) services.push(v); return; }
      if (!d.name && v) d.name = v;
    });
    d.service = services.join(', ');
    return d;
  }

  function waLink(d) {
    const msg = isArabic()
      ? `مرحباً رضال، أرسلت للتو استفساراً عبر موقعك.\nالاسم: ${d.name}\nالخدمات: ${d.service || '-'}\nالرسالة: ${d.message}`
      : `Hi Rizal, I just sent an enquiry on your website.\nName: ${d.name}\nServices: ${d.service || '-'}\nMessage: ${d.message}`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function track(evt) { try { (window.dataLayer = window.dataLayer || []).push({ event: evt }); } catch (e) {} }

  function showThanks(form, d) {
    const ar = isArabic();
    const first = esc((d.name || '').split(' ')[0]);
    const card = document.createElement('div');
    card.className = 'ty-card';
    card.setAttribute('role', 'status');
    card.innerHTML = `
      <div class="ty-icon">✓</div>
      <h3>${ar ? `شكراً${first ? '، ' + first : ''}! 🎉` : `Thank you${first ? ', ' + first : ''}! 🎉`}</h3>
      <p>${ar ? 'تم استلام استفسارك. سأتواصل معك خلال 24 ساعة. هل تريد ردّاً أسرع؟ راسلني على واتساب.' : "Your enquiry has been received. I'll get back to you within 24 hours. Want a faster reply? Message me on WhatsApp."}</p>
      <div class="ty-btns">
        <a class="ty-wa" href="${waLink(d)}" target="_blank" rel="noopener">${WA_SVG}<span>${ar ? 'تابع على واتساب' : 'Continue on WhatsApp'}</span></a>
        <button type="button" class="ty-again">${ar ? 'إرسال رسالة أخرى' : 'Send another message'}</button>
      </div>`;
    card.querySelector('.ty-wa').addEventListener('click', () => track('whatsapp_click'));
    card.querySelector('.ty-again').addEventListener('click', () => { card.remove(); form.style.display = ''; });
    form.reset();
    form.style.display = 'none';
    form.parentNode.insertBefore(card, form.nextSibling);
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    track('form_submit');
  }

  function showError(form, d) {
    let box = form.querySelector('.ty-err');
    if (!box) { box = document.createElement('div'); box.className = 'ty-err'; form.appendChild(box); }
    box.innerHTML = isArabic()
      ? `حدث خطأ. حاول مرة أخرى أو <a href="${waLink(d)}" target="_blank" rel="noopener">راسلني على واتساب</a>.`
      : `Something went wrong. Please try again or <a href="${waLink(d)}" target="_blank" rel="noopener">message me on WhatsApp</a>.`;
  }

  const isLeadForm = f => f instanceof HTMLFormElement && !!f.querySelector('textarea');

  // Stop any old code that calls form.submit() directly (that causes the redirect).
  const nativeSubmit = HTMLFormElement.prototype.submit;
  HTMLFormElement.prototype.submit = function () {
    if (isLeadForm(this)) { handle(this); return; }
    return nativeSubmit.call(this);
  };
  // Remove any redirect target on the lead form.
  function neutralize() { document.querySelectorAll('form').forEach(f => { if (isLeadForm(f)) { f.removeAttribute('action'); f.removeAttribute('target'); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', neutralize); else neutralize();

  // Capture the Send button click before any old click handler.
  document.addEventListener('click', function (e) {
    const btn = e.target.closest && e.target.closest('button, input[type="submit"]');
    if (!btn) return;
    const form = btn.form || btn.closest('form');
    if (!isLeadForm(form)) return;
    const t = (btn.getAttribute('type') || 'submit').toLowerCase();
    if (t !== 'submit') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!form.reportValidity()) return;
    handle(form);
  }, true);

  // Capture the submit event (Enter key etc.) before the old submit handler.
  document.addEventListener('submit', function (e) {
    const form = e.target;
    if (!isLeadForm(form)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    handle(form);
  }, true);

  let busy = false;
  async function handle(form) {
    if (busy) return;
    busy = true;
    const d = collect(form);
    if (d.website) { busy = false; return; } // spam bot

    form.querySelectorAll('.ty-err').forEach(x => x.remove());
    const btn = form.querySelector('[type="submit"], button:not([type="button"])');
    const oldHTML = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = isArabic() ? 'جارٍ الإرسال...' : 'Sending...'; }

    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(d)
      });
      showThanks(form, d);
    } catch (err) {
      showError(form, d);
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = oldHTML; }
      busy = false;
    }
  }
})();
