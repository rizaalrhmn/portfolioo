/**
 * Reusable Service Section Hand-Drawn Doodles Module
 * Renders inline SVG doodles (2px dark stroke #111, red/blue/yellow/pink fills,
 * aria-hidden="true" focusable="false", pointer-events: none) for Digital Marketing & Graphic Design tabs.
 */
(function () {
  'use strict';

  const MARKETING_DOODLES = `
    <!-- 1. Megaphone with sound lines (top-left near heading) -->
    <svg class="svc-doodle pos-tl doodle-float" viewBox="0 0 80 64" fill="none" aria-hidden="true" focusable="false">
      <path d="M14 28 L46 14 L46 50 L14 36 Z" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <rect x="8" y="27" width="6" height="10" rx="2" fill="var(--color-pink)" stroke="#111111" stroke-width="2"/>
      <path d="M18 37 L22 52 L30 50 L25 39" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M54 22 Q63 18 68 13 M56 32 L72 32 M54 42 Q63 46 68 51" stroke="var(--color-pink)" stroke-width="2.2" stroke-linecap="round"/>
    </svg>

    <!-- 2. Target / bullseye with arrow in centre (top-right) -->
    <svg class="svc-doodle pos-tr doodle-wiggle" viewBox="0 0 72 72" fill="none" aria-hidden="true" focusable="false">
      <circle cx="34" cy="38" r="23" fill="var(--color-pink-soft)" stroke="#111111" stroke-width="2"/>
      <circle cx="34" cy="38" r="14" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
      <circle cx="34" cy="38" r="6" fill="var(--color-pink)" stroke="#111111" stroke-width="2"/>
      <path d="M34 38 L59 13 M47 13 L59 13 L59 25" stroke="#111111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>

    <!-- 3. Bar chart with rising zig-zag arrow (mid-upper left) -->
    <svg class="svc-doodle pos-ml-1 doodle-tier-tablet doodle-float-slow" viewBox="0 0 76 68" fill="none" aria-hidden="true" focusable="false">
      <path d="M10 56 L66 56" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
      <rect x="16" y="38" width="10" height="18" rx="2" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="2"/>
      <rect x="32" y="28" width="10" height="28" rx="2" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2"/>
      <rect x="48" y="16" width="10" height="40" rx="2" fill="var(--color-pink)" stroke="#111111" stroke-width="2"/>
      <path d="M14 30 L28 20 L38 24 L56 8 M47 8 L56 8 L56 17" stroke="var(--color-blue)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>

    <!-- 4. Magnifying glass over "G" search bar (mid-upper right) -->
    <svg class="svc-doodle pos-mr-1 doodle-tier-tablet" viewBox="0 0 80 64" fill="none" aria-hidden="true" focusable="false">
      <rect x="6" y="16" width="52" height="22" rx="11" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
      <text x="15" y="31" font-family="var(--font-mono)" font-size="13" font-weight="700" fill="var(--color-blue)">G</text>
      <path d="M27 27 L44 27" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
      <circle cx="52" cy="34" r="12" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2"/>
      <path d="M61 43 L72 54" stroke="#111111" stroke-width="2.8" stroke-linecap="round"/>
    </svg>

    <!-- 5. Phone with floating heart, like & comment bubbles (mid-lower left) -->
    <svg class="svc-doodle pos-ml-2 doodle-tier-desktop doodle-wiggle" viewBox="0 0 76 76" fill="none" aria-hidden="true" focusable="false">
      <rect x="20" y="14" width="30" height="50" rx="6" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
      <line x1="30" y1="20" x2="40" y2="20" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
      <circle cx="35" cy="57" r="2" fill="#111111"/>
      <path d="M57 22 C55 18 49 19 49 24 C49 29 57 33 57 33 C57 33 65 29 65 24 C65 19 59 18 57 22 Z" fill="var(--color-pink)" stroke="#111111" stroke-width="1.8"/>
      <rect x="4" y="28" width="22" height="15" rx="4" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="1.8"/>
      <path d="M11 38 L11 33 L15 30 L16 33 H19 V38 Z" fill="var(--color-yellow)" stroke="#111111" stroke-width="1.4" stroke-linejoin="round"/>
    </svg>

    <!-- 6. Sales funnel with dots dropping in (mid-lower right) -->
    <svg class="svc-doodle pos-mr-2 doodle-tier-desktop" viewBox="0 0 72 72" fill="none" aria-hidden="true" focusable="false">
      <circle cx="24" cy="10" r="3.5" fill="var(--color-blue)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="36" cy="8" r="3.5" fill="var(--color-yellow)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="48" cy="11" r="3.5" fill="var(--color-pink)" stroke="#111111" stroke-width="1.8"/>
      <path d="M12 18 L60 18 L42 42 L42 58 L30 54 L30 42 Z" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="36" cy="65" r="3.5" fill="var(--color-mint)" stroke="#111111" stroke-width="1.8"/>
    </svg>

    <!-- 7. Mouse cursor clicking with click-burst lines (bottom-left) -->
    <svg class="svc-doodle pos-bl doodle-tier-desktop" viewBox="0 0 68 68" fill="none" aria-hidden="true" focusable="false">
      <path d="M22 18 L26 50 L34 40 L44 50 L49 45 L39 35 L49 29 Z" fill="#FFFFFF" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M18 10 L21 15 M28 8 L26 14 M11 19 L17 20" stroke="var(--color-pink)" stroke-width="2.2" stroke-linecap="round"/>
    </svg>

    <!-- 8. Small rocket taking off (bottom-right near CTA) -->
    <svg class="svc-doodle pos-br doodle-float" viewBox="0 0 72 72" fill="none" aria-hidden="true" focusable="false">
      <path d="M36 10 C26 20 25 36 25 46 L47 46 C47 36 46 20 36 10 Z" fill="#FFFFFF" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M30 22 C33 15 39 15 42 22 Z" fill="var(--color-pink)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="36" cy="31" r="5" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="2"/>
      <path d="M25 38 L16 48 L25 46 Z M47 38 L56 48 L47 46 Z" fill="var(--color-yellow)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M31 46 Q36 60 36 62 Q36 60 41 46 Z" fill="var(--color-pink)" stroke="#111111" stroke-width="1.8"/>
    </svg>

    <!-- 9. Scattered tiny #, @ and sparkles -->
    <svg class="svc-doodle pos-chip-l doodle-tier-tablet" viewBox="0 0 44 44" fill="none" aria-hidden="true" focusable="false">
      <text x="8" y="28" font-family="var(--font-mono)" font-size="20" font-weight="700" fill="var(--color-blue)" stroke="#111111" stroke-width="0.8">#</text>
      <path d="M32 10 L34 15 L39 17 L34 19 L32 24 L30 19 L25 17 L30 15 Z" fill="var(--color-yellow)" stroke="#111111" stroke-width="1.4"/>
    </svg>
    <svg class="svc-doodle pos-chip-r doodle-tier-desktop" viewBox="0 0 44 44" fill="none" aria-hidden="true" focusable="false">
      <text x="8" y="28" font-family="var(--font-mono)" font-size="18" font-weight="700" fill="var(--color-pink)" stroke="#111111" stroke-width="0.7">@</text>
    </svg>
  `;

  const DESIGN_DOODLES = `
    <!-- 1. Pencil drawing a squiggle line (top-left near heading) -->
    <svg class="svc-doodle pos-tl doodle-float" viewBox="0 0 84 64" fill="none" aria-hidden="true" focusable="false">
      <path d="M18 44 L48 14 L58 24 L28 54 L14 58 Z" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M48 14 L54 8 L64 18 L58 24 Z" fill="var(--color-pink-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M14 58 Q32 48 46 55 T78 50" stroke="var(--color-pink)" stroke-width="2.2" stroke-linecap="round"/>
    </svg>

    <!-- 2. Paint brush with colour splash (top-right) -->
    <svg class="svc-doodle pos-tr doodle-wiggle" viewBox="0 0 80 68" fill="none" aria-hidden="true" focusable="false">
      <path d="M48 10 L62 24 L34 48 L24 38 Z" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M24 38 C14 40 12 52 8 56 C18 58 28 54 34 48 Z" fill="var(--color-pink)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="56" cy="48" r="5" fill="var(--color-yellow)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="67" cy="38" r="3" fill="var(--color-blue)" stroke="#111111" stroke-width="1.6"/>
    </svg>

    <!-- 3. Colour palette with red, blue & yellow dots (mid-upper left) -->
    <svg class="svc-doodle pos-ml-1 doodle-tier-tablet doodle-float-slow" viewBox="0 0 76 68" fill="none" aria-hidden="true" focusable="false">
      <path d="M38 10 C18 10 8 24 10 40 C12 54 28 60 42 56 C50 54 52 46 48 42 C45 38 50 32 58 34 C66 36 68 24 58 16 C52 12 45 10 38 10 Z" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2"/>
      <circle cx="24" cy="26" r="4.5" fill="var(--color-pink)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="38" cy="22" r="4.5" fill="var(--color-blue)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="22" cy="40" r="4.5" fill="var(--color-yellow)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="37" cy="46" r="3.5" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/>
    </svg>

    <!-- 4. Pen-tool bezier curve with anchor points & handles (mid-upper right) -->
    <svg class="svc-doodle pos-mr-1 doodle-tier-tablet" viewBox="0 0 84 64" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 48 C22 14 62 14 72 48" stroke="#111111" stroke-width="2.2" stroke-dasharray="4 3"/>
      <line x1="16" y1="18" x2="68" y2="18" stroke="var(--color-blue)" stroke-width="1.8"/>
      <circle cx="16" cy="18" r="4" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="1.8"/>
      <circle cx="68" cy="18" r="4" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="1.8"/>
      <rect x="38" y="19" width="8" height="8" fill="var(--color-pink)" stroke="#111111" stroke-width="1.8"/>
      <rect x="8" y="44" width="7" height="7" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/>
      <rect x="69" y="44" width="7" height="7" fill="#FFFFFF" stroke="#111111" stroke-width="1.8"/>
    </svg>

    <!-- 5. Ruler + set-square triangle (mid-lower left) -->
    <svg class="svc-doodle pos-ml-2 doodle-tier-desktop" viewBox="0 0 76 72" fill="none" aria-hidden="true" focusable="false">
      <polygon points="12,58 12,14 58,58" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="20,50 20,32 38,50" fill="#FFFFFF" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="46" y="12" width="14" height="48" rx="2" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2"/>
      <path d="M46 22 H52 M46 32 H54 M46 42 H52 M46 52 H54" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/>
    </svg>

    <!-- 6. Stacked layers icon (mid-lower right) -->
    <svg class="svc-doodle pos-mr-2 doodle-tier-desktop doodle-float" viewBox="0 0 76 68" fill="none" aria-hidden="true" focusable="false">
      <polygon points="38,10 66,24 38,38 10,24" fill="var(--color-pink-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <polyline points="10,34 38,48 66,34" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="10,44 38,58 66,44" stroke="var(--color-blue)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>

    <!-- 7. Open packaging box with label (bottom-left) -->
    <svg class="svc-doodle pos-bl doodle-tier-desktop" viewBox="0 0 76 72" fill="none" aria-hidden="true" focusable="false">
      <polygon points="20,28 38,18 56,28 38,38" fill="var(--color-yellow-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="20,28 38,38 38,58 20,48" fill="#FFFFFF" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="56,28 38,38 38,58 56,48" fill="var(--color-pink-soft)" stroke="#111111" stroke-width="2" stroke-linejoin="round"/>
      <path d="M20 28 L10 20 L28 10 L38 18 M56 28 L66 20 L48 10 L38 18" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>

    <!-- 8. Crop marks around a poster/flyer shape (bottom-right near CTA) -->
    <svg class="svc-doodle pos-br doodle-wiggle" viewBox="0 0 76 72" fill="none" aria-hidden="true" focusable="false">
      <path d="M16 8 V20 M8 16 H20 M60 8 V20 M56 16 H68 M16 52 V64 M8 56 H20 M60 52 V64 M56 56 H68" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
      <rect x="22" y="20" width="32" height="32" rx="2" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
      <circle cx="38" cy="32" r="6" fill="var(--color-pink)" stroke="#111111" stroke-width="1.8"/>
      <path d="M28 44 H48" stroke="#111111" stroke-width="2" stroke-linecap="round"/>
    </svg>

    <!-- 9. Simple shapes doodle: circle, triangle & squiggle -->
    <svg class="svc-doodle pos-chip-l doodle-tier-tablet" viewBox="0 0 56 48" fill="none" aria-hidden="true" focusable="false">
      <circle cx="14" cy="18" r="7" fill="var(--color-yellow)" stroke="#111111" stroke-width="1.8"/>
      <polygon points="36,8 48,26 26,26" fill="var(--color-blue-soft)" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M10 38 Q22 30 32 38 T50 36" stroke="var(--color-pink)" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  function mountServiceDoodles() {
    const stage = document.getElementById('services-doodle-stage');
    if (!stage) return;

    const dmLayer = document.createElement('div');
    dmLayer.className = 'services-doodle-layer is-active';
    dmLayer.setAttribute('data-doodle-set', 'marketing');
    dmLayer.setAttribute('aria-hidden', 'true');
    dmLayer.innerHTML = MARKETING_DOODLES;

    const gdLayer = document.createElement('div');
    gdLayer.className = 'services-doodle-layer';
    gdLayer.setAttribute('data-doodle-set', 'design');
    gdLayer.setAttribute('aria-hidden', 'true');
    gdLayer.innerHTML = DESIGN_DOODLES;

    stage.prepend(gdLayer);
    stage.prepend(dmLayer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountServiceDoodles);
  } else {
    mountServiceDoodles();
  }
})();
