/* ==========================================================================
   SECTION-THEMED ANIMATED "COMING SOON" DOODLE CARDS
   Single shared module for Node static builder (scripts/build-seo.mjs)
   and browser runtime (IntersectionObserver pause + dynamic blog updates).
   Palette: stroke #1a1a1a (2.2-2.5px), pink #f0476a, blue #2563eb,
   yellow #facc15, mint #9ee3c8, purple #7c6cf0, orange #f59e0b.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SectionDoodles = factory();
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
          root.SectionDoodles.initObservers();
        });
      } else {
        root.SectionDoodles.initObservers();
      }
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var WA_NUMBER = '919633710746';
  var BLOG_TOPIC_WA_MSG =
    "Hi Rizal, I'd love to suggest a topic for an upcoming blog post on rizalrhmn.com: ";

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function blogTopicWaUrl(waNum) {
    var num = String(waNum || WA_NUMBER).replace(/\D/g, '') || WA_NUMBER;
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(BLOG_TOPIC_WA_MSG).replace(/'/g, '%27');
  }

  /* ------------------------------------------------------------------------
     INLINE SVG DOODLES BY SECTION (unique per slot, 2.2-2.5px #1a1a1a stroke)
     ------------------------------------------------------------------------ */
  var DOODLES = {
    // BLOG B1: Notebook — pencil moves across a ruled page & draws a squiggle (stroke-dashoffset, 3s loop)
    'blog-notebook': function () {
      return (
        '<svg class="sd-svg sd-svg-b1" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <g transform="rotate(-2 118 82)">' +
        '    <rect x="46" y="22" width="136" height="120" rx="10" fill="#1a1a1a" opacity="0.1"/>' +
        '    <rect x="42" y="18" width="136" height="120" rx="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '    <path d="M42 36 H178 V28 C178 22.5 173.5 18 168 18 H52 C46.5 18 42 22.5 42 28 Z" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2.4" stroke-linejoin="round"/>' +
        '    <line x1="64" y1="37" x2="64" y2="137" stroke="#f0476a" stroke-width="1.8" opacity="0.55"/>' +
        '    <line x1="44" y1="58" x2="176" y2="58" stroke="#2563eb" stroke-width="1.5" opacity="0.24"/>' +
        '    <line x1="44" y1="78" x2="176" y2="78" stroke="#2563eb" stroke-width="1.5" opacity="0.24"/>' +
        '    <line x1="44" y1="98" x2="176" y2="98" stroke="#2563eb" stroke-width="1.5" opacity="0.24"/>' +
        '    <line x1="44" y1="118" x2="176" y2="118" stroke="#2563eb" stroke-width="1.5" opacity="0.24"/>' +
        '    <path d="M35 46 C41 43 47 46 47 50 C47 54 40 55 36 52" stroke="#1a1a1a" stroke-width="2.3" stroke-linecap="round"/>' +
        '    <path d="M35 72 C41 69 47 72 47 76 C47 80 40 81 36 78" stroke="#1a1a1a" stroke-width="2.3" stroke-linecap="round"/>' +
        '    <path d="M35 98 C41 95 47 98 47 102 C47 106 40 107 36 104" stroke="#1a1a1a" stroke-width="2.3" stroke-linecap="round"/>' +
        '    <path d="M35 122 C41 119 47 122 47 126 C47 130 40 131 36 128" stroke="#1a1a1a" stroke-width="2.3" stroke-linecap="round"/>' +
        '    <path d="M72 53 Q86 49 100 53 T132 53 T158 52" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '    <path d="M72 73 Q88 69 104 73 T140 72" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '    <path class="sd-b1-squiggle" pathLength="100" d="M72 95 C80 88, 88 101, 96 94 C104 87, 112 101, 120 94 C128 87, 136 101, 144 94 C150 89, 156 96, 162 93" stroke="#f0476a" stroke-width="2.5" stroke-linecap="round"/>' +
        '    <rect x="146" y="114" width="22" height="12" rx="4" fill="#facc15" stroke="#1a1a1a" stroke-width="2"/>' +
        '  </g>' +
        '  <g class="sd-b1-pencil">' +
        '    <g transform="translate(160 91) rotate(32)">' +
        '      <polygon points="0,0 -6,-15 6,-15" fill="#fde68a" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '      <polygon points="0,0 -2.6,-6.5 2.6,-6.5" fill="#1a1a1a"/>' +
        '      <rect x="-6" y="-57" width="12" height="42" fill="#facc15" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '      <line x1="-1.5" y1="-57" x2="-1.5" y2="-15" stroke="#1a1a1a" stroke-width="1.6"/>' +
        '      <rect x="-6" y="-63" width="12" height="6" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '      <rect x="-6" y="-73" width="12" height="10" rx="3" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '    </g>' +
        '  </g>' +
        '  <path class="sd-b1-spark" d="M196 34 L199 41 L206 44 L199 47 L196 54 L193 47 L186 44 L193 41 Z" fill="#facc15" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>' +
        '</svg>'
      );
    },

    // BLOG B2: Typewriter — keys press one by one, letters appear, carriage slides back with "ding" burst
    'blog-typewriter': function () {
      return (
        '<svg class="sd-svg sd-svg-b2" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <g class="sd-b2-carriage">' +
        '    <rect x="64" y="62" width="112" height="12" rx="5" fill="#1a1a1a"/>' +
        '    <line x1="52" y1="68" x2="64" y2="68" class="sd-stroke-adapt" stroke="#1a1a1a" stroke-width="2.5" stroke-linecap="round"/>' +
        '    <circle cx="50" cy="68" r="4.5" fill="#f59e0b" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '    <path d="M176 68 H188 L193 58" class="sd-stroke-adapt" stroke="#1a1a1a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '    <rect x="76" y="18" width="88" height="54" rx="5" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '    <line class="sd-b2-line sd-b2-line-1" x1="88" y1="33" x2="144" y2="33" stroke="#1a1a1a" stroke-width="2.4" stroke-linecap="round"/>' +
        '    <line class="sd-b2-line sd-b2-line-2" x1="88" y1="44" x2="150" y2="44" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round"/>' +
        '    <line class="sd-b2-line sd-b2-line-3" x1="88" y1="55" x2="132" y2="55" stroke="#f0476a" stroke-width="2.4" stroke-linecap="round"/>' +
        '  </g>' +
        '  <g class="sd-b2-ding">' +
        '    <path d="M196 24 L199 30 L205 33 L199 36 L196 42 L193 36 L187 33 L193 30 Z" fill="#facc15" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>' +
        '    <line x1="208" y1="22" x2="215" y2="17" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>' +
        '    <line x1="211" y1="33" x2="219" y2="33" stroke="#f0476a" stroke-width="2.4" stroke-linecap="round"/>' +
        '    <line x1="208" y1="44" x2="215" y2="49" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>' +
        '  </g>' +
        '  <ellipse cx="120" cy="144" rx="76" ry="6" fill="#1a1a1a" opacity="0.1"/>' +
        '  <path d="M54 74 H186 L196 126 C197 132 192 138 185 138 H55 C48 138 43 132 44 126 Z" fill="#2563eb" stroke="#1a1a1a" stroke-width="2.4" stroke-linejoin="round"/>' +
        '  <rect x="64" y="80" width="112" height="16" rx="5" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <circle cx="120" cy="88" r="3.5" fill="#facc15" stroke="#1a1a1a" stroke-width="1.8"/>' +
        '  <rect x="58" y="102" width="124" height="28" rx="7" fill="#fbfaf6" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <g class="sd-b2-key sd-b2-key-1"><circle cx="76" cy="112" r="5.5" fill="#facc15" stroke="#1a1a1a" stroke-width="2.2"/></g>' +
        '  <g class="sd-b2-key sd-b2-key-2"><circle cx="98" cy="112" r="5.5" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.2"/></g>' +
        '  <g class="sd-b2-key sd-b2-key-3"><circle cx="120" cy="112" r="5.5" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.2"/></g>' +
        '  <g class="sd-b2-key sd-b2-key-4"><circle cx="142" cy="112" r="5.5" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.2"/></g>' +
        '  <g class="sd-b2-key sd-b2-key-2"><circle cx="164" cy="112" r="5.5" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2.2"/></g>' +
        '  <g class="sd-b2-key sd-b2-key-3"><rect x="88" y="121" width="64" height="5.5" rx="2.75" fill="#7c6cf0" stroke="#1a1a1a" stroke-width="2"/></g>' +
        '</svg>'
      );
    },

    // BLOG B3 (Extra): Open book with flipping page
    'blog-open-book': function () {
      return (
        '<svg class="sd-svg sd-svg-b3" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <rect x="34" y="38" width="172" height="96" rx="8" fill="#7c6cf0" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <path d="M42 34 C72 30 104 34 120 42 V128 C104 120 72 118 42 122 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.3" stroke-linejoin="round"/>' +
        '  <path d="M198 34 C168 30 136 34 120 42 V128 C136 120 168 118 198 122 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.3" stroke-linejoin="round"/>' +
        '  <line x1="56" y1="54" x2="104" y2="56" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <line x1="56" y1="70" x2="102" y2="72" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <line x1="56" y1="86" x2="96" y2="88" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <line x1="136" y1="56" x2="184" y2="54" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <line x1="136" y1="72" x2="182" y2="70" stroke="#f0476a" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <line x1="136" y1="88" x2="176" y2="86" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <g class="sd-b3-leaf">' +
        '    <path d="M196 34 C166 28 136 33 120 42 V126 C136 118 166 116 196 120 Z" fill="#fbfaf6" stroke="#1a1a1a" stroke-width="2.3" stroke-linejoin="round"/>' +
        '    <line x1="136" y1="60" x2="180" y2="58" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>' +
        '    <line x1="136" y1="76" x2="174" y2="74" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '  </g>' +
        '  <path d="M116 42 H124 V142 L120 136 L116 142 Z" fill="#f0476a" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>' +
        '</svg>'
      );
    },

    // BLOG B4 (Extra): Highlighter marking a line
    'blog-highlighter': function () {
      return (
        '<svg class="sd-svg sd-svg-b4" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <rect x="38" y="28" width="156" height="106" rx="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <line x1="58" y1="54" x2="164" y2="54" stroke="#1a1a1a" stroke-width="2.3" stroke-linecap="round"/>' +
        '  <rect class="sd-b4-mark" x="54" y="72" width="114" height="16" rx="4" fill="#facc15"/>' +
        '  <line x1="58" y1="80" x2="160" y2="80" stroke="#1a1a1a" stroke-width="2.4" stroke-linecap="round"/>' +
        '  <line x1="58" y1="106" x2="138" y2="106" stroke="#1a1a1a" stroke-width="2.3" stroke-linecap="round" opacity="0.6"/>' +
        '  <g class="sd-b4-pen">' +
        '    <g transform="translate(164 78) rotate(30)">' +
        '      <polygon points="-5,0 5,0 3,10 -5,12" fill="#facc15" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '      <rect x="-8" y="-46" width="16" height="46" rx="4" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '      <rect x="-8" y="-54" width="16" height="10" rx="3" fill="#1a1a1a"/>' +
        '    </g>' +
        '  </g>' +
        '</svg>'
      );
    },

    // PROJECTS P1: Camera — flash burst, polaroid slides out & develops from grey to colour
    'projects-camera': function () {
      return (
        '<svg class="sd-svg sd-svg-p1" viewBox="0 0 240 164" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <g class="sd-p1-polaroid">' +
        '    <rect x="84" y="88" width="72" height="66" rx="5" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '    <rect x="91" y="94" width="58" height="44" rx="2" fill="#d4d4d8" stroke="#1a1a1a" stroke-width="2"/>' +
        '    <g class="sd-p1-color-photo">' +
        '      <rect x="92" y="95" width="56" height="42" rx="1.5" fill="#9ee3c8"/>' +
        '      <circle cx="134" cy="108" r="7" fill="#facc15" stroke="#1a1a1a" stroke-width="1.8"/>' +
        '      <polygon points="93,136 112,113 128,136" fill="#7c6cf0" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>' +
        '      <polygon points="116,136 132,118 147,136" fill="#f0476a" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>' +
        '    </g>' +
        '  </g>' +
        '  <rect x="66" y="20" width="22" height="10" rx="3" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <rect x="52" y="28" width="136" height="72" rx="14" fill="#2563eb" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <path d="M52 44 C52 35.2 59.2 28 68 28 H172 C180.8 28 188 35.2 188 44 V52 H52 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <rect x="150" y="34" width="24" height="12" rx="3" fill="#facc15" stroke="#1a1a1a" stroke-width="2"/>' +
        '  <rect x="66" y="35" width="16" height="10" rx="3" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2"/>' +
        '  <circle cx="120" cy="66" r="21" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <circle cx="120" cy="66" r="14" fill="#1a1a1a"/>' +
        '  <circle cx="115" cy="61" r="4" fill="#9ee3c8"/>' +
        '  <rect x="74" y="92" width="92" height="6" rx="3" fill="#1a1a1a"/>' +
        '  <g class="sd-p1-flash">' +
        '    <path d="M162 12 L166 24 L178 20 L170 30 L182 36 L169 38 L172 50 L162 41 L152 50 L155 38 L142 36 L154 30 L146 20 L158 24 Z" fill="#facc15" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>' +
        '  </g>' +
        '</svg>'
      );
    },

    // PROJECTS P2: Clapperboard — clapper snaps shut & "SCENE NEXT / TAKE 01" blinks
    'projects-clapperboard': function () {
      return (
        '<svg class="sd-svg sd-svg-p2" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <rect x="52" y="56" width="136" height="84" rx="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <rect x="58" y="62" width="124" height="72" rx="6" fill="#1a1a1a"/>' +
        '  <line x1="64" y1="96" x2="176" y2="96" stroke="#9ee3c8" stroke-width="1.6" opacity="0.45"/>' +
        '  <g class="sd-p2-blink">' +
        '    <circle cx="168" cy="76" r="4.5" fill="#f0476a"/>' +
        '    <text x="68" y="82" font-family="\'Space Mono\', monospace" font-size="11" font-weight="700" fill="#facc15">SCENE NEXT</text>' +
        '    <text x="68" y="118" font-family="\'Space Mono\', monospace" font-size="12" font-weight="700" fill="#9ee3c8">TAKE 01</text>' +
        '  </g>' +
        '  <rect x="52" y="42" width="136" height="16" rx="3" fill="#1a1a1a" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '  <polygon points="68,42 86,42 76,58 58,58" fill="#ffffff"/>' +
        '  <polygon points="104,42 122,42 112,58 94,58" fill="#facc15"/>' +
        '  <polygon points="140,42 158,42 148,58 130,58" fill="#ffffff"/>' +
        '  <g class="sd-p2-arm">' +
        '    <rect x="52" y="26" width="136" height="16" rx="3" fill="#1a1a1a" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '    <polygon points="58,26 76,26 86,42 68,42" fill="#f0476a"/>' +
        '    <polygon points="94,26 112,26 122,42 104,42" fill="#ffffff"/>' +
        '    <polygon points="130,26 148,26 158,42 140,42" fill="#facc15"/>' +
        '    <circle cx="60" cy="40" r="4.5" fill="#ffffff" stroke="#1a1a1a" stroke-width="2"/>' +
        '  </g>' +
        '  <g class="sd-p2-spark">' +
        '    <line x1="194" y1="36" x2="205" y2="30" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>' +
        '    <line x1="196" y1="44" x2="208" y2="44" stroke="#f0476a" stroke-width="2.4" stroke-linecap="round"/>' +
        '  </g>' +
        '</svg>'
      );
    },

    // PROJECTS P3: Design Canvas — pen tool draws bezier curve with anchor points & swatch fills in
    'projects-artboard': function () {
      return (
        '<svg class="sd-svg sd-svg-p3" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <rect x="38" y="22" width="164" height="116" rx="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <path d="M38 38 H202 V32 C202 26.5 197.5 22 192 22 H48 C42.5 22 38 26.5 38 32 Z" fill="#7c6cf0" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <circle cx="50" cy="30" r="3" fill="#f0476a" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '  <circle cx="60" cy="30" r="3" fill="#facc15" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '  <circle cx="70" cy="30" r="3" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '  <line x1="58" y1="108" x2="88" y2="62" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="3 3"/>' +
        '  <line x1="146" y1="68" x2="122" y2="110" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="3 3"/>' +
        '  <circle cx="88" cy="62" r="3.5" fill="#facc15" stroke="#1a1a1a" stroke-width="1.8"/>' +
        '  <circle cx="122" cy="110" r="3.5" fill="#facc15" stroke="#1a1a1a" stroke-width="1.8"/>' +
        '  <path class="sd-p3-curve" d="M58 108 C88 62, 122 110, 146 68" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round"/>' +
        '  <rect x="53" y="103" width="10" height="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <rect x="141" y="63" width="10" height="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <rect x="164" y="92" width="24" height="24" rx="5" fill="#fbfaf6" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <rect class="sd-p3-swatch" x="167" y="95" width="18" height="18" rx="3" fill="#f0476a"/>' +
        '  <g class="sd-p3-pen">' +
        '    <g transform="translate(146 68) rotate(25)">' +
        '      <polygon points="0,0 -8,-18 0,-24 8,-18" fill="#facc15" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '      <circle cx="0" cy="-12" r="2.2" fill="#1a1a1a"/>' +
        '      <rect x="-5" y="-36" width="10" height="12" rx="2" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '    </g>' +
        '  </g>' +
        '</svg>'
      );
    },

    // PROJECTS P4 (Extra): Browser window with loading bar filling up
    'projects-browser': function () {
      return (
        '<svg class="sd-svg sd-svg-p4" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <rect x="34" y="24" width="172" height="112" rx="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <path d="M34 46 H206 V34 C206 28.5 201.5 24 196 24 H44 C38.5 24 34 28.5 34 34 Z" fill="#facc15" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <circle cx="48" cy="35" r="3.2" fill="#f0476a" stroke="#1a1a1a" stroke-width="1.6"/>' +
        '  <circle cx="59" cy="35" r="3.2" fill="#f59e0b" stroke="#1a1a1a" stroke-width="1.6"/>' +
        '  <circle cx="70" cy="35" r="3.2" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="1.6"/>' +
        '  <rect x="84" y="30" width="106" height="10" rx="5" fill="#ffffff" stroke="#1a1a1a" stroke-width="1.8"/>' +
        '  <rect x="62" y="84" width="116" height="16" rx="8" fill="#fbfaf6" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '  <g class="sd-p4-bar">' +
        '    <rect x="65" y="87" width="110" height="10" rx="5" fill="#2563eb"/>' +
        '  </g>' +
        '  <rect x="62" y="62" width="54" height="10" rx="4" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="1.8"/>' +
        '</svg>'
      );
    },

    // SERVICES S1: Megaphone with pulsing sound waves
    'services-megaphone': function () {
      return (
        '<svg class="sd-svg sd-svg-s1" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <g class="sd-s1-horn">' +
        '    <rect x="52" y="76" width="22" height="18" rx="4" fill="#7c6cf0" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '    <path d="M64 94 L72 122 C73 126 69 129 65 129 H59 C55 129 52 126 53 122 L57 94 Z" fill="#facc15" stroke="#1a1a1a" stroke-width="2.3" stroke-linejoin="round"/>' +
        '    <polygon points="74,72 146,44 146,118 74,96" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.4" stroke-linejoin="round"/>' +
        '    <ellipse cx="146" cy="81" rx="8" ry="37" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  </g>' +
        '  <path class="sd-s1-wave sd-s1-wave-1 sd-stroke-adapt" d="M166 64 C174 72 174 90 166 98" stroke="#1a1a1a" stroke-width="2.5" stroke-linecap="round"/>' +
        '  <path class="sd-s1-wave sd-s1-wave-2" d="M180 52 C192 66 192 96 180 110" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round"/>' +
        '  <path class="sd-s1-wave sd-s1-wave-3" d="M194 40 C210 60 210 102 194 122" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>' +
        '</svg>'
      );
    },

    // SERVICES S2: Target with arrow flying in and hitting the centre
    'services-target': function () {
      return (
        '<svg class="sd-svg sd-svg-s2" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <circle cx="136" cy="84" r="46" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <circle cx="136" cy="84" r="32" fill="#2563eb" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '  <circle cx="136" cy="84" r="19" fill="#facc15" stroke="#1a1a1a" stroke-width="2.3"/>' +
        '  <circle cx="136" cy="84" r="8" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <circle class="sd-s2-ring" cx="136" cy="84" r="14" stroke="#f0476a" stroke-width="2.4"/>' +
        '  <g class="sd-s2-arrow">' +
        '    <line x1="56" y1="44" x2="134" y2="83" class="sd-stroke-adapt" stroke="#1a1a1a" stroke-width="2.5" stroke-linecap="round"/>' +
        '    <polygon points="136,84 122,84 127,73" fill="#1a1a1a"/>' +
        '    <polygon points="54,43 66,41 62,48 50,50" fill="#7c6cf0" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>' +
        '    <polygon points="62,47 74,45 70,52 58,54" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>' +
        '  </g>' +
        '</svg>'
      );
    },

    // SERVICES S3: Bar chart with bars growing and a rising arrow
    'services-chart': function () {
      return (
        '<svg class="sd-svg sd-svg-s3" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <rect x="38" y="22" width="164" height="116" rx="10" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <line x1="58" y1="120" x2="184" y2="120" stroke="#1a1a1a" stroke-width="2.4" stroke-linecap="round"/>' +
        '  <g class="sd-s3-bar sd-s3-bar-1"><rect x="68" y="86" width="24" height="34" rx="4" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2.3"/></g>' +
        '  <g class="sd-s3-bar sd-s3-bar-2"><rect x="108" y="66" width="24" height="54" rx="4" fill="#2563eb" stroke="#1a1a1a" stroke-width="2.3"/></g>' +
        '  <g class="sd-s3-bar sd-s3-bar-3"><rect x="148" y="44" width="24" height="76" rx="4" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.3"/></g>' +
        '  <g class="sd-s3-trend">' +
        '    <path d="M68 70 L114 48 L158 32" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '    <polyline points="148,29 160,31 155,42" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '  </g>' +
        '</svg>'
      );
    },

    // SERVICES S4: Phone with hearts and likes floating up
    'services-social-phone': function () {
      return (
        '<svg class="sd-svg sd-svg-s4" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <rect x="84" y="20" width="72" height="122" rx="14" fill="#7c6cf0" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '  <rect x="91" y="32" width="58" height="94" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <line x1="112" y1="26" x2="128" y2="26" stroke="#1a1a1a" stroke-width="2.3" stroke-linecap="round"/>' +
        '  <rect x="98" y="42" width="44" height="44" rx="6" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2"/>' +
        '  <line x1="98" y1="98" x2="136" y2="98" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <line x1="98" y1="108" x2="124" y2="108" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round"/>' +
        '  <g class="sd-s4-float sd-s4-float-1">' +
        '    <circle cx="170" cy="82" r="13" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '    <path d="M170 88 C164 84 163 79 166 77 C168 75.5 170 77 170 78.5 C170 77 172 75.5 174 77 C177 79 176 84 170 88 Z" fill="#ffffff"/>' +
        '  </g>' +
        '  <g class="sd-s4-float sd-s4-float-2">' +
        '    <circle cx="68" cy="70" r="12" fill="#facc15" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '    <path d="M68 63 L70 68 L75 68.5 L71 72 L72.2 77 L68 74.2 L63.8 77 L65 72 L61 68.5 L66 68 Z" fill="#1a1a1a"/>' +
        '  </g>' +
        '</svg>'
      );
    },

    // CONTACT C1: Paper plane flying a dashed loop into an envelope (animateMotion, rotate="auto")
    'contact-plane': function () {
      return (
        '<svg class="sd-svg sd-svg-c1" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <path id="sd-c1-flight" class="sd-stroke-adapt" d="M24 114 C68 122, 102 42, 68 40 C34 38, 56 122, 168 88" stroke="#1a1a1a" stroke-width="2.2" stroke-dasharray="5 5" stroke-linecap="round" opacity="0.55"/>' +
        '  <g transform="translate(148 56)">' +
        '    <polygon points="0,24 34,0 68,24" fill="#facc15" stroke="#1a1a1a" stroke-width="2.3" stroke-linejoin="round"/>' +
        '    <rect x="0" y="24" width="68" height="46" rx="6" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4"/>' +
        '    <polyline points="2,26 34,50 66,26" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '    <circle cx="34" cy="48" r="6" fill="#f0476a" stroke="#1a1a1a" stroke-width="2"/>' +
        '  </g>' +
        '  <g class="sd-c1-plane">' +
        '    <polygon points="-14,-8 14,0 -14,8 -8,0" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '    <polygon points="-8,0 14,0 -14,8" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>' +
        '    <animateMotion dur="3.4s" repeatCount="indefinite" rotate="auto" path="M24 114 C68 122, 102 42, 68 40 C34 38, 56 122, 168 88"/>' +
        '  </g>' +
        '</svg>'
      );
    },

    // CONTACT C2: Chat bubble with typing dots
    'contact-chat': function () {
      return (
        '<svg class="sd-svg sd-svg-c2" viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '  <path d="M52 40 H138 C146 40 152 46 152 54 V86 C152 94 146 100 138 100 H80 L58 116 L62 100 H52 C44 100 38 94 38 86 V54 C38 46 44 40 52 40 Z" fill="#9ee3c8" stroke="#1a1a1a" stroke-width="2.4" stroke-linejoin="round"/>' +
        '  <path d="M98 62 H188 C196 62 202 68 202 76 V110 C202 118 196 124 188 124 H178 L182 140 L160 124 H98 C90 124 84 118 84 110 V76 C84 68 90 62 98 62 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="2.4" stroke-linejoin="round"/>' +
        '  <circle class="sd-c2-dot sd-c2-dot-1" cx="122" cy="93" r="6" fill="#2563eb" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <circle class="sd-c2-dot sd-c2-dot-2" cx="143" cy="93" r="6" fill="#facc15" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '  <circle class="sd-c2-dot sd-c2-dot-3" cx="164" cy="93" r="6" fill="#f0476a" stroke="#1a1a1a" stroke-width="2.2"/>' +
        '</svg>'
      );
    }
  };

  function getDoodleSvg(key) {
    var fn = DOODLES[key];
    return fn ? fn() : '';
  }

  /**
   * Build a consistent scrapbook "coming soon" doodle card.
   * @param {Object} opts
   * @param {string} opts.doodle - key in DOODLES
   * @param {string} opts.labelLead - e.g. 'UP NEXT'
   * @param {string} [opts.labelSub] - e.g. 'Entry #02'
   * @param {string} [opts.accent] - 'pink' | 'blue' | 'yellow' | 'mint' | 'purple' | 'orange'
   * @param {string} opts.title - Fredoka card title
   * @param {string} [opts.tapeClass] - e.g. 'tape-tl tape-pink'
   * @param {string} [opts.footerText] - plain footer status text
   * @param {string} [opts.footerLinkText] - optional anchor text
   * @param {string} [opts.footerHref] - optional anchor href
   * @param {boolean} [opts.external] - target="_blank" rel="noopener noreferrer"
   * @param {string} [opts.extraClass] - extra classes on <aside>
   */
  function renderCard(opts) {
    var o = opts || {};
    var tape = o.tapeClass || 'tape-tl tape-pink';
    var accent = o.accent || 'pink';
    var svg = getDoodleSvg(o.doodle);
    var extraClass = o.extraClass ? ' ' + o.extraClass : '';

    var labelHtml =
      '<div class="sd-card-label">' +
      '<span class="sd-label-lead sd-accent-' +
      escHtml(accent) +
      '">' +
      escHtml(o.labelLead || 'UP NEXT') +
      '</span>' +
      '<span class="sd-label-star" aria-hidden="true">✦</span>' +
      (o.labelSub ? '<span class="sd-label-sub">' + escHtml(o.labelSub) + '</span>' : '') +
      '</div>';

    var footerInner = '';
    if (o.footerHref && o.footerLinkText) {
      var extAttrs = o.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      footerInner =
        '<a class="sd-card-footer-link" href="' +
        escHtml(o.footerHref) +
        '"' +
        extAttrs +
        '>' +
        escHtml(o.footerLinkText) +
        '</a>';
    } else if (o.footerText) {
      footerInner = '<span class="sd-card-footer-note">' + escHtml(o.footerText) + '</span>';
    }

    var footerHtml = footerInner ? '<div class="sd-card-footer">' + footerInner + '</div>' : '';

    return (
      '<aside class="sd-card' +
      extraClass +
      '" data-sd-doodle="' +
      escHtml(o.doodle) +
      '">' +
      '<div class="washi-tape ' +
      escHtml(tape) +
      '" aria-hidden="true"></div>' +
      '<div class="sd-card-inner">' +
      '<div class="sd-card-header">' +
      labelHtml +
      '<h3 class="sd-card-title">' +
      escHtml(o.title || '') +
      '</h3>' +
      '</div>' +
      '<div class="sd-doodle-stage" aria-hidden="true">' +
      svg +
      '</div>' +
      footerHtml +
      '</div>' +
      '</aside>'
    );
  }

  /**
   * STEP 1 — Home -> Blog section upcoming cards.
   * Renders upcoming doodle cards ONLY while realPostCount < 3;
   * real posts automatically take their place as new articles are published.
   */
  function renderHomeBlogUpcomingCards(realPostCount, waNum) {
    var count = Math.max(0, Number(realPostCount) || 0);
    if (count >= 3) return '';

    var cards = [];
    var waHref = blogTopicWaUrl(waNum);

    if (count === 0) {
      cards.push(
        renderCard({
          doodle: 'blog-notebook',
          tapeClass: 'tape-tl tape-yellow',
          accent: 'pink',
          labelLead: 'UP NEXT',
          labelSub: 'Entry #01',
          title: 'A new field guide is being written…',
          footerText: 'Drops soon ✎',
          extraClass: 'blog-card sd-blog-card'
        }),
        renderCard({
          doodle: 'blog-typewriter',
          tapeClass: 'tape-tr tape-pink',
          accent: 'blue',
          labelLead: 'IN DRAFT',
          labelSub: 'Entry #02',
          title: 'More notes on the way',
          footerLinkText: 'Want a topic covered? Ask on WhatsApp →',
          footerHref: waHref,
          external: true,
          extraClass: 'blog-card sd-blog-card'
        }),
        renderCard({
          doodle: 'blog-open-book',
          tapeClass: 'tape-tl tape-blue',
          accent: 'purple',
          labelLead: 'QUEUED',
          labelSub: 'Entry #03',
          title: 'Campaign breakdowns in the notebook',
          footerText: 'In progress ✦',
          extraClass: 'blog-card sd-blog-card'
        })
      );
    } else if (count === 1) {
      // Slot 2 -> B1 Notebook, Slot 3 -> B2 Typewriter
      cards.push(
        renderCard({
          doodle: 'blog-notebook',
          tapeClass: 'tape-tl tape-pink',
          accent: 'pink',
          labelLead: 'UP NEXT',
          labelSub: 'Entry #02',
          title: 'A new field guide is being written…',
          footerText: 'Drops soon ✎',
          extraClass: 'blog-card sd-blog-card'
        }),
        renderCard({
          doodle: 'blog-typewriter',
          tapeClass: 'tape-tr tape-blue',
          accent: 'blue',
          labelLead: 'IN DRAFT',
          labelSub: 'Entry #03',
          title: 'More notes on the way',
          footerLinkText: 'Want a topic covered? Ask on WhatsApp →',
          footerHref: waHref,
          external: true,
          extraClass: 'blog-card sd-blog-card'
        })
      );
    } else if (count === 2) {
      // Real posts occupy #01 (yellow) and #02 (pink); Slot 3 -> B2 Typewriter (#03, blue tape)
      cards.push(
        renderCard({
          doodle: 'blog-typewriter',
          tapeClass: 'tape-tr tape-blue',
          accent: 'blue',
          labelLead: 'IN DRAFT',
          labelSub: 'Entry #03',
          title: 'More notes on the way',
          footerLinkText: 'Want a topic covered? Ask on WhatsApp →',
          footerHref: waHref,
          external: true,
          extraClass: 'blog-card sd-blog-card'
        })
      );
    }

    return cards.join('');
  }

  /* ------------------------------------------------------------------------
     INTERSECTION OBSERVER + PREFERS-REDUCED-MOTION CONTROLLER
     Pauses CSS animations & SMIL (<animateMotion>) when off-screen or reduced.
     ------------------------------------------------------------------------ */
  var io = null;
  var reducedMql = null;

  function setCardPaused(card, paused) {
    if (!card) return;
    card.classList.toggle('is-paused', Boolean(paused));
    var svgs = card.querySelectorAll('svg');
    for (var i = 0; i < svgs.length; i++) {
      var svg = svgs[i];
      try {
        if (paused && typeof svg.pauseAnimations === 'function') {
          svg.pauseAnimations();
        } else if (!paused && typeof svg.unpauseAnimations === 'function') {
          svg.unpauseAnimations();
        }
      } catch (_e) {}
    }
  }

  function initObservers(scope) {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    if (!reducedMql && typeof window.matchMedia === 'function') {
      reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onMotionChange = function () {
        var allCards = document.querySelectorAll('.sd-card');
        for (var i = 0; i < allCards.length; i++) {
          if (reducedMql.matches) {
            setCardPaused(allCards[i], true);
          } else if (allCards[i].getAttribute('data-sd-inview') === '1') {
            setCardPaused(allCards[i], false);
          }
        }
      };
      if (typeof reducedMql.addEventListener === 'function') {
        reducedMql.addEventListener('change', onMotionChange);
      } else if (typeof reducedMql.addListener === 'function') {
        reducedMql.addListener(onMotionChange);
      }
    }

    var isReduced = Boolean(reducedMql && reducedMql.matches);

    if (!io && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        function (entries) {
          var reduceNow = Boolean(reducedMql && reducedMql.matches);
          for (var i = 0; i < entries.length; i++) {
            var entry = entries[i];
            var inView = entry.isIntersecting && entry.intersectionRatio > 0;
            entry.target.setAttribute('data-sd-inview', inView ? '1' : '0');
            setCardPaused(entry.target, reduceNow || !inView);
          }
        },
        { rootMargin: '60px 0px', threshold: 0.05 }
      );
    }

    var rootEl = scope || document;
    var cards = rootEl.querySelectorAll ? rootEl.querySelectorAll('.sd-card') : [];
    for (var j = 0; j < cards.length; j++) {
      var c = cards[j];
      if (c.getAttribute('data-sd-observed') !== '1') {
        c.setAttribute('data-sd-observed', '1');
        setCardPaused(c, true);
        if (io) {
          io.observe(c);
        } else {
          setCardPaused(c, isReduced);
        }
      } else if (isReduced) {
        setCardPaused(c, true);
      }
    }
  }

  return {
    DOODLES: DOODLES,
    getDoodleSvg: getDoodleSvg,
    renderCard: renderCard,
    renderHomeBlogUpcomingCards: renderHomeBlogUpcomingCards,
    blogTopicWaUrl: blogTopicWaUrl,
    initObservers: initObservers
  };
});
