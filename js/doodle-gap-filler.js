/* ==========================================================================
   REUSABLE DOODLE GAP-FILLER FOR /blog AND /projects GRIDS
   Usage: <div class="mp-grid-3" data-doodle-set="blog|projects">...</div>
   Automatically fills trailing empty slots in the last row:
     needed = (columns - (realCards % columns)) % columns
   Shows 0 placeholders when last row is full or on 1-column mobile.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DoodleGapFiller = factory();
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
          root.DoodleGapFiller.init();
        });
      } else {
        root.DoodleGapFiller.init();
      }
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TAPES = [
    'tape-tr tape-yellow',
    'tape-tl tape-pink',
    'tape-tr tape-blue',
    'tape-tl tape-yellow',
    'tape-tr tape-pink'
  ];

  /* Hand-drawn sketchy inline SVGs:
     - Primary strokes use currentColor (theme ink in light & dark mode)
     - Small accents use yellow (#FACC15) and red (#EF4466) */
  var SETS = {
    blog: [
      // 1. Open notebook with scribbles
      {
        note: 'more coming soon…',
        anim: 'float',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<path d="M28 31 C52 27 76 30 90 37 C104 30 128 27 152 31 L154 103 C129 99 104 101 90 108 C76 101 51 99 26 103 Z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M90 37 C89.5 61 90.5 84 90 108" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
          '<rect x="139" y="42" width="17" height="9" rx="2" fill="#FACC15" stroke="currentColor" stroke-width="1.7"/>' +
          '<path d="M39 49 Q52 45 64 49 T79 48" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M38 63 Q50 67 61 62 T78 64" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M40 78 Q54 74 72 79" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M102 51 Q115 47 126 52 T140 50" stroke="#EF4466" stroke-width="2.1" stroke-linecap="round"/>' +
          '<path d="M102 66 Q116 63 136 67" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M103 81 Q113 85 123 79 T138 82" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M95 106 L95 118 L90 113 L85 118 L85 106" fill="#EF4466" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
          '</svg>'
      },
      // 2. Sketchy pencil & loop trail
      {
        note: 'drafting new notes…',
        anim: 'wiggle',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<path d="M26 98 C45 104 58 76 44 72 C31 69 40 101 81 89" stroke="currentColor" stroke-width="1.9" stroke-dasharray="4 5" stroke-linecap="round"/>' +
          '<g transform="translate(84 87) rotate(-36)">' +
          '<polygon points="0,0 16,-7 16,7" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<polygon points="0,0 6,-2.8 6,2.8" fill="currentColor"/>' +
          '<rect x="16" y="-7" width="54" height="14" rx="1.5" fill="#FACC15" fill-opacity="0.32" stroke="currentColor" stroke-width="2.1"/>' +
          '<line x1="17" y1="-2" x2="69" y2="-2" stroke="currentColor" stroke-width="1.4"/>' +
          '<rect x="70" y="-7" width="7" height="14" stroke="currentColor" stroke-width="2"/>' +
          '<path d="M77 -7 H85 C88 -7 90 -4 90 0 C90 4 88 7 85 7 H77 Z" fill="#EF4466" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>' +
          '</g>' +
          '<path d="M142 30 L144.5 36 L151 38.5 L144.5 41 L142 47 L139.5 41 L133 38.5 L139.5 36 Z" fill="#FACC15" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
          '</svg>'
      },
      // 3. Steaming coffee cup
      {
        note: 'brewing next post…',
        anim: 'float',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<ellipse cx="86" cy="105" rx="44" ry="7.5" stroke="currentColor" stroke-width="2.1"/>' +
          '<path d="M56 54 C55 54 116 53 116 54 L111 94 C110 100 103 103 86 103 C69 103 62 100 61 94 Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<path d="M115 62 H125 C133 62 134 83 124 84 H112" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
          '<ellipse cx="86" cy="54" rx="30" ry="5.5" fill="#FACC15" fill-opacity="0.35" stroke="currentColor" stroke-width="2"/>' +
          '<path d="M74 41 C70 34 78 28 74 20" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M88 39 C84 31 93 25 88 17" stroke="#EF4466" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M101 42 C98 35 105 30 101 23" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<path d="M86 82 C81 78 79 73 82 71 C84 69.5 86 71.5 86 73 C86 71.5 88 69.5 90 71 C93 73 91 78 86 82 Z" fill="#EF4466" stroke="currentColor" stroke-width="1.6"/>' +
          '</svg>'
      },
      // 4. Idea lightbulb
      {
        note: 'fresh ideas brewing…',
        anim: 'wiggle',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<path d="M66 56 C66 37 114 37 114 56 C114 69 104 75 102 87 H78 C76 75 66 69 66 56 Z" fill="#FACC15" fill-opacity="0.34" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<path d="M83 86 L83 68 C80 63 85 59 88 64 C91 59 97 63 94 68 L94 86" stroke="#EF4466" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="78" y="87" width="24" height="7" rx="2" stroke="currentColor" stroke-width="2"/>' +
          '<rect x="80" y="94" width="20" height="6" rx="2" stroke="currentColor" stroke-width="2"/>' +
          '<path d="M85 100 C86 105 94 105 95 100" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
          '<line x1="90" y1="20" x2="90" y2="29" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/>' +
          '<line x1="56" y1="34" x2="63" y2="40" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
          '<line x1="124" y1="34" x2="117" y2="40" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
          '<line x1="48" y1="58" x2="57" y2="58" stroke="#EF4466" stroke-width="2.1" stroke-linecap="round"/>' +
          '<line x1="132" y1="58" x2="123" y2="58" stroke="#EF4466" stroke-width="2.1" stroke-linecap="round"/>' +
          '</svg>'
      },
      // 5. Paper plane
      {
        note: 'on its way soon…',
        anim: 'float',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<path d="M24 96 C54 104 72 56 50 52 C30 49 44 96 100 68" stroke="currentColor" stroke-width="1.9" stroke-dasharray="4 5" stroke-linecap="round"/>' +
          '<polygon points="94,53 152,36 124,88 113,68" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<polygon points="113,68 152,36 116,80" fill="#FACC15" fill-opacity="0.4" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>' +
          '<line x1="152" y1="36" x2="113" y2="68" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="144" cy="92" r="3.5" fill="#EF4466" stroke="currentColor" stroke-width="1.6"/>' +
          '</svg>'
      },
      // 6. Typewriter
      {
        note: 'typing the next guide…',
        anim: 'wiggle',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<rect x="62" y="24" width="56" height="38" rx="3" stroke="currentColor" stroke-width="2.1"/>' +
          '<line x1="71" y1="36" x2="106" y2="36" stroke="#EF4466" stroke-width="2" stroke-linecap="round"/>' +
          '<line x1="71" y1="46" x2="101" y2="46" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
          '<line x1="48" y1="58" x2="132" y2="58" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M48 63 H132 L140 100 C141 104 137 107 133 107 H47 C43 107 39 104 40 100 Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<rect x="58" y="70" width="64" height="10" rx="3" fill="#FACC15" fill-opacity="0.35" stroke="currentColor" stroke-width="1.8"/>' +
          '<circle cx="66" cy="91" r="4" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="82" cy="91" r="4" fill="#EF4466" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="98" cy="91" r="4" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="114" cy="91" r="4" stroke="currentColor" stroke-width="1.9"/>' +
          '<line x1="72" y1="100" x2="108" y2="100" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
          '</svg>'
      },
      // 7. Little chart going up
      {
        note: 'more case notes soon…',
        anim: 'float',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<path d="M42 28 L41 102 L142 101" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="56" y="76" width="16" height="25" rx="2" stroke="currentColor" stroke-width="2"/>' +
          '<rect x="84" y="60" width="16" height="41" rx="2" fill="#FACC15" fill-opacity="0.38" stroke="currentColor" stroke-width="2"/>' +
          '<rect x="112" y="44" width="16" height="57" rx="2" stroke="currentColor" stroke-width="2"/>' +
          '<path d="M54 62 L85 45 L122 27" stroke="#EF4466" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<polyline points="113,25 124,26 120,36" stroke="#EF4466" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>'
      }
    ],

    projects: [
      // 1. Film clapperboard
      {
        note: 'more coming soon…',
        anim: 'wiggle',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<rect x="46" y="54" width="88" height="54" rx="5" stroke="currentColor" stroke-width="2.2"/>' +
          '<line x1="54" y1="74" x2="126" y2="74" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
          '<line x1="90" y1="74" x2="90" y2="100" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
          '<circle cx="122" cy="64" r="3.5" fill="#EF4466" stroke="currentColor" stroke-width="1.6"/>' +
          '<g transform="rotate(-11 48 52)">' +
          '<rect x="46" y="39" width="88" height="13" rx="2.5" fill="#FACC15" fill-opacity="0.35" stroke="currentColor" stroke-width="2.2"/>' +
          '<line x1="62" y1="52" x2="70" y2="39" stroke="currentColor" stroke-width="2.1"/>' +
          '<line x1="84" y1="52" x2="92" y2="39" stroke="currentColor" stroke-width="2.1"/>' +
          '<line x1="106" y1="52" x2="114" y2="39" stroke="currentColor" stroke-width="2.1"/>' +
          '</g>' +
          '<line x1="140" y1="34" x2="148" y2="29" stroke="#EF4466" stroke-width="2.1" stroke-linecap="round"/>' +
          '<line x1="142" y1="43" x2="151" y2="43" stroke="#FACC15" stroke-width="2.3" stroke-linecap="round"/>' +
          '</svg>'
      },
      // 2. Film reel
      {
        note: 'next reel in edit…',
        anim: 'float',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<circle cx="80" cy="66" r="36" stroke="currentColor" stroke-width="2.3"/>' +
          '<circle cx="80" cy="66" r="8" fill="#FACC15" stroke="currentColor" stroke-width="2"/>' +
          '<circle cx="80" cy="43" r="6.5" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="80" cy="89" r="6.5" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="57" cy="66" r="6.5" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="103" cy="66" r="6.5" fill="#EF4466" fill-opacity="0.7" stroke="currentColor" stroke-width="1.9"/>' +
          '<path d="M98 97 C118 106 128 84 148 94" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M92 101 C114 112 126 91 146 101" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 4" stroke-linecap="round"/>' +
          '</svg>'
      },
      // 3. Vintage camera
      {
        note: 'new shots developing…',
        anim: 'wiggle',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<rect x="44" y="42" width="92" height="58" rx="9" stroke="currentColor" stroke-width="2.2"/>' +
          '<path d="M68 42 L74 32 H102 L108 42" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<rect x="53" y="35" width="11" height="7" rx="2" fill="#EF4466" stroke="currentColor" stroke-width="1.8"/>' +
          '<circle cx="90" cy="71" r="19" stroke="currentColor" stroke-width="2.2"/>' +
          '<circle cx="90" cy="71" r="11" fill="#FACC15" fill-opacity="0.32" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="122" cy="53" r="4" fill="#FACC15" stroke="currentColor" stroke-width="1.7"/>' +
          '<path d="M143 24 L145.5 30 L152 32.5 L145.5 35 L143 41 L140.5 35 L134 32.5 L140.5 30 Z" fill="#FACC15" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
          '</svg>'
      },
      // 4. Director's chair
      {
        note: 'on set soon…',
        anim: 'float',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<line x1="58" y1="26" x2="58" y2="70" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>' +
          '<line x1="122" y1="26" x2="122" y2="70" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>' +
          '<rect x="56" y="32" width="68" height="17" rx="2.5" fill="#FACC15" fill-opacity="0.36" stroke="currentColor" stroke-width="2.1"/>' +
          '<path d="M54 68 H126" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
          '<line x1="50" y1="60" x2="64" y2="68" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
          '<line x1="130" y1="60" x2="116" y2="68" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
          '<line x1="62" y1="68" x2="118" y2="108" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="118" y1="68" x2="62" y2="108" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M90 36 L91.8 40 L96 40.5 L92.8 43.2 L93.8 47.2 L90 45 L86.2 47.2 L87.2 43.2 L84 40.5 L88.2 40 Z" fill="#EF4466" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>' +
          '</svg>'
      },
      // 5. VFX sparkles / stars
      {
        note: 'rendering new work…',
        anim: 'wiggle',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<path d="M44 98 L98 48" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M87 58 L98 48" stroke="#EF4466" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M114 26 L118 39 L131 43 L118 47 L114 60 L110 47 L97 43 L110 39 Z" fill="#FACC15" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M68 28 L70.5 35 L77.5 37.5 L70.5 40 L68 47 L65.5 40 L58.5 37.5 L65.5 35 Z" fill="#EF4466" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M132 72 L134.5 78.5 L141 81 L134.5 83.5 L132 90 L129.5 83.5 L123 81 L129.5 78.5 Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>' +
          '<circle cx="96" cy="84" r="3" fill="#FACC15" stroke="currentColor" stroke-width="1.5"/>' +
          '</svg>'
      },
      // 6. Megaphone
      {
        note: 'next launch queued…',
        anim: 'float',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<path d="M54 58 L112 36 V92 L54 72 Z" fill="#FACC15" fill-opacity="0.32" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<rect x="42" y="57" width="12" height="16" rx="3" fill="#EF4466" stroke="currentColor" stroke-width="2"/>' +
          '<path d="M52 73 L58 96 C59 99 54 101 51 100 L47 73" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<ellipse cx="112" cy="64" rx="5.5" ry="28" stroke="currentColor" stroke-width="2.1"/>' +
          '<path d="M126 51 C133 58 133 70 126 77" stroke="#EF4466" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M137 42 C147 54 147 74 137 86" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
          '</svg>'
      },
      // 7. Storyboard frames
      {
        note: 'storyboarding next…',
        anim: 'wiggle',
        svg:
          '<svg class="doodle-gap-svg" viewBox="0 0 180 132" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
          '<rect x="30" y="32" width="120" height="72" rx="6" stroke="currentColor" stroke-width="2.2"/>' +
          '<rect x="40" y="44" width="28" height="24" rx="2" fill="#FACC15" fill-opacity="0.35" stroke="currentColor" stroke-width="1.9"/>' +
          '<rect x="76" y="44" width="28" height="24" rx="2" stroke="currentColor" stroke-width="1.9"/>' +
          '<rect x="112" y="44" width="28" height="24" rx="2" stroke="currentColor" stroke-width="1.9"/>' +
          '<circle cx="90" cy="53" r="4" fill="#EF4466" stroke="currentColor" stroke-width="1.5"/>' +
          '<path d="M116 63 L123 53 L129 60 L135 55 L138 63" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<line x1="42" y1="78" x2="64" y2="78" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
          '<line x1="78" y1="78" x2="100" y2="78" stroke="#EF4466" stroke-width="1.9" stroke-linecap="round"/>' +
          '<line x1="114" y1="78" x2="136" y2="78" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
          '<path d="M68 89 C82 94 98 94 112 89" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 3" stroke-linecap="round"/>' +
          '</svg>'
      }
    ]
  };

  function getSetItems(setName) {
    return SETS[setName] || SETS.blog;
  }

  function renderCardHtml(setName, index) {
    var list = getSetItems(setName);
    var item = list[index % list.length];
    var tape = TAPES[index % TAPES.length];
    var animClass = item.anim === 'wiggle' ? 'doodle-gap-wiggle' : 'doodle-gap-float';
    var delay = ((index % 4) * 0.45).toFixed(2);
    return (
      '<div class="paper-card doodle-gap-placeholder" aria-hidden="true" data-doodle-placeholder="true">' +
      '<div class="washi-tape ' +
      tape +
      '"></div>' +
      '<div class="doodle-gap-art ' +
      animClass +
      '" style="animation-delay:' +
      delay +
      's">' +
      item.svg +
      '</div>' +
      '<span class="doodle-gap-note">' +
      item.note +
      '</span>' +
      '</div>'
    );
  }

  /**
   * Build-time helper for 3-column desktop initial HTML so first paint has no layout jump.
   * Responsive CSS hides placeholders automatically on <=640px (1-column) and adjusts on 2-column before JS runs.
   */
  function renderInitialPlaceholders(setName, realCardCount, startOffset) {
    var count = Math.max(0, Number(realCardCount) || 0);
    if (count === 0) return '';
    var cols = 3;
    var needed = (cols - (count % cols)) % cols;
    var offset = Math.max(0, Number(startOffset) || 0);
    var out = '';
    for (var i = 0; i < needed; i++) {
      out += renderCardHtml(setName, offset + i);
    }
    return out;
  }

  function detectColumns(grid) {
    if (typeof window === 'undefined') return 3;
    var w = window.innerWidth || document.documentElement.clientWidth || 1200;
    if (w <= 640) return 1;
    try {
      var tpl = window.getComputedStyle(grid).gridTemplateColumns || '';
      if (tpl && tpl !== 'none') {
        var tracks = tpl
          .trim()
          .split(/\s+(?![^(]*\))/)
          .filter(Boolean);
        if (tracks.length >= 1 && tracks.length <= 6) {
          return tracks.length;
        }
      }
    } catch (_e) {}
    return w <= 980 ? 2 : 3;
  }

  function countVisibleRealCards(grid) {
    var children = grid.children;
    var count = 0;
    for (var i = 0; i < children.length; i++) {
      var el = children[i];
      if (el.hasAttribute('data-doodle-placeholder')) continue;
      if (el.hidden) continue;
      if (el.style && el.style.display === 'none') continue;
      if (typeof window !== 'undefined' && window.getComputedStyle(el).display === 'none') continue;
      count++;
    }
    return count;
  }

  var isUpdating = false;
  var observer = null;
  var resizeRaf = 0;

  function refresh() {
    if (typeof document === 'undefined' || isUpdating) return;
    isUpdating = true;
    try {
      var grids = document.querySelectorAll('[data-doodle-set]');
      var setOffsets = {};

      for (var g = 0; g < grids.length; g++) {
        var grid = grids[g];
        var setName = grid.getAttribute('data-doodle-set') || 'blog';
        if (typeof setOffsets[setName] !== 'number') setOffsets[setName] = 0;

        var existing = grid.querySelectorAll('[data-doodle-placeholder]');
        var cols = detectColumns(grid);
        var realCount = countVisibleRealCards(grid);
        var needed = cols <= 1 || realCount === 0 ? 0 : (cols - (realCount % cols)) % cols;

        // Rebuild placeholders only if count or starting rotation index changed
        var currentKey = grid.getAttribute('data-doodle-state') || '';
        var nextKey = setName + ':' + needed + ':' + setOffsets[setName];

        if (currentKey !== nextKey || existing.length !== needed) {
          for (var r = 0; r < existing.length; r++) {
            existing[r].remove();
          }
          if (needed > 0) {
            var fragHtml = '';
            for (var k = 0; k < needed; k++) {
              fragHtml += renderCardHtml(setName, setOffsets[setName] + k);
            }
            grid.insertAdjacentHTML('beforeend', fragHtml);
          }
          grid.setAttribute('data-doodle-state', nextKey);
        }

        setOffsets[setName] += needed;
      }
    } finally {
      isUpdating = false;
    }
  }

  function scheduleRefresh() {
    if (typeof window === 'undefined') return;
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(function () {
      resizeRaf = 0;
      refresh();
    });
  }

  function init() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    refresh();

    window.addEventListener('resize', scheduleRefresh, { passive: true });
    window.addEventListener('load', scheduleRefresh, { once: true });

    if (!observer && 'MutationObserver' in window) {
      observer = new MutationObserver(function (mutations) {
        if (isUpdating) return;
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          var t = m.target;
          if (t && t.nodeType === 1 && t.hasAttribute && t.hasAttribute('data-doodle-placeholder')) continue;
          scheduleRefresh();
          break;
        }
      });

      var grids = document.querySelectorAll('[data-doodle-set]');
      for (var i = 0; i < grids.length; i++) {
        observer.observe(grids[i], {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['hidden', 'style']
        });
      }
    }
  }

  return {
    SETS: SETS,
    renderCardHtml: renderCardHtml,
    renderInitialPlaceholders: renderInitialPlaceholders,
    refresh: refresh,
    init: init
  };
});
