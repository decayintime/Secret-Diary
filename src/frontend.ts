/**
 * Secret Diary — Lumiverse Spindle Frontend
 *
 * - Persistent DOM shell (zero blink / zero scroll-jump when switching themes or modes)
 * - 3 distinct entry layouts: Private Diary, Unspoken Monologue, Unsent Letter (with wax seal)
 * - 4 smooth CSS-variable themes: Baroque, Modern, Noir, Rose
 * - Auto-Write every N messages with live countdown & glowing pill indicator
 */

const QUILL_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/>' +
  '<line x1="16" y1="8" x2="2" y2="22"/>' +
  '<line x1="17.5" y1="15" x2="9" y2="15"/>' +
  '</svg>';

const CLOSE_SVG =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">' +
  '<path d="M18 6 6 18M6 6l12 12"/>' +
  '</svg>';

const CELESTIAL_CREST_SVG = `
<svg viewBox="0 0 120 44" width="104" height="38" fill="none" xmlns="http://www.w3.org/2000/svg" class="sdry-crest">
  <line x1="4" y1="22" x2="36" y2="22" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.55"/>
  <line x1="84" y1="22" x2="116" y2="22" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.55"/>
  <path d="M38 22 L43 19 L48 22 L43 25 Z" fill="currentColor" fill-opacity="0.65"/>
  <path d="M72 22 L77 19 L82 22 L77 25 Z" fill="currentColor" fill-opacity="0.65"/>
  <g transform="translate(60 22)">
    <path d="M0 -18 L2 -11 L9 -15 L5 -8 L13 -9 L7 -3 L16 0 L7 3 L13 9 L5 8 L9 15 L2 11 L0 18 L-2 11 L-9 15 L-5 8 L-13 9 L-7 3 L-16 0 L-7 -3 L-13 -9 L-5 -8 L-9 -15 L-2 -11 Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="0.8"/>
    <circle cx="0" cy="0" r="9.5" fill="var(--sdry-crest-bg, #f3e6cf)" stroke="currentColor" stroke-width="1"/>
    <path d="M2 -8 A8.2 8.2 0 1 0 2 8 A6.4 6.4 0 1 1 2 -8 Z" fill="var(--sdry-crest-moon, #2f4d5c)" stroke="currentColor" stroke-width="0.6"/>
    <circle cx="3.2" cy="-2.2" r="0.9" fill="currentColor"/>
    <circle cx="4.8" cy="2.1" r="0.7" fill="currentColor"/>
  </g>
</svg>`;

const CORNER_SVG_URI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" fill="none">
      <path d="M0 0 H170 C145 8 132 24 114 26 C106 38 88 42 74 36 C68 54 46 64 28 60 C24 84 12 102 0 116 Z" fill="#4f7486" fill-opacity="0.22"/>
      <path d="M0 0 H148 C126 10 118 22 102 22 C94 34 78 36 66 30 C58 46 40 54 24 50 C20 70 10 86 0 98 Z" fill="#3a5a6b" fill-opacity="0.26"/>
      <path d="M168 2 C142 10 132 26 114 27 C106 40 88 44 73 37 C66 56 46 66 28 61 C24 85 11 103 2 115" stroke="#b68d40" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M144 2 C122 12 116 23 101 23 C93 34 78 37 66 31 C58 47 41 55 24 51 C20 71 9 86 2 96" stroke="#d4af6a" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.9"/>
      <circle cx="92" cy="14" r="2" fill="#d4af6a"/>
      <circle cx="14" cy="40" r="2" fill="#d4af6a"/>
    </svg>`,
  );

const FONT_LINK =
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&display=swap';

type DiaryTheme = 'baroque' | 'modern' | 'noir' | 'rose';
type EntryStyle = 'diary' | 'monologue' | 'letter';

const THEMES: Array<{ id: DiaryTheme; label: string }> = [
  { id: 'baroque', label: 'Baroque' },
  { id: 'modern', label: 'Modern' },
  { id: 'noir', label: 'Noir' },
  { id: 'rose', label: 'Rose' },
];

const STYLE_META: Record<EntryStyle, { label: string; cta: string; hint: string }> = {
  diary: {
    label: 'Diary',
    cta: '✦ Write Diary Entry',
    hint: 'Late-night past-tense reflection on what just happened.',
  },
  monologue: {
    label: 'Monologue',
    cta: '✦ Capture Monologue',
    hint: 'Raw present-tense stream of consciousness happening right now.',
  },
  letter: {
    label: 'Unsent Letter',
    cta: '✦ Compose Unsent Letter',
    hint: 'A private letter addressed to you—sealed and never sent.',
  },
};

const STYLE_CSS = `
/* ---------- Floating Mini-Pill ---------- */
#sdry_pill {
  position: fixed !important;
  z-index: 3530 !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  height: 26px !important;
  padding: 0 10px 0 8px !important;
  border-radius: 999px !important;
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  font-size: 10.5px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  touch-action: none !important;
  transition: transform 0.16s ease, background 0.25s ease, border-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease !important;
}
#sdry_pill[hidden] { display: none !important; }
#sdry_pill:active { transform: scale(0.95) !important; }
#sdry_pill .sdry-star { font-size: 11px !important; line-height: 1 !important; }
#sdry_pill .sdry-cnt { font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important; font-size: 10.5px !important; font-weight: 800 !important; }
#sdry_pill .sdry-new-dot {
  width: 6px !important;
  height: 6px !important;
  border-radius: 50% !important;
  background: #f472b6 !important;
  box-shadow: 0 0 8px #f472b6 !important;
}

#sdry_pill[data-theme="baroque"] {
  background: linear-gradient(135deg, rgba(244, 236, 221, 0.94), rgba(232, 220, 198, 0.94)) !important;
  border: 1px solid rgba(182, 141, 64, 0.72) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.42) !important;
  color: #2f2318 !important;
  font-family: "Cinzel", Georgia, serif !important;
  letter-spacing: 0.05em !important;
}
#sdry_pill[data-theme="baroque"] .sdry-star { color: #a67c32 !important; }
#sdry_pill[data-theme="baroque"] .sdry-cnt { color: #3a5d6e !important; }

#sdry_pill[data-theme="modern"] {
  background: rgba(15, 15, 22, 0.86) !important;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.48) !important;
  color: #f4f4f8 !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
}
#sdry_pill[data-theme="modern"] .sdry-star { color: #a5b4fc !important; }
#sdry_pill[data-theme="modern"] .sdry-cnt { color: #f472b6 !important; }

#sdry_pill[data-theme="noir"] {
  background: rgba(13, 12, 16, 0.92) !important;
  border: 1px solid rgba(200, 169, 110, 0.55) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6) !important;
  color: #efe5d1 !important;
  font-family: "Cinzel", Georgia, serif !important;
  letter-spacing: 0.06em !important;
}
#sdry_pill[data-theme="noir"] .sdry-star { color: #c8a96e !important; }
#sdry_pill[data-theme="noir"] .sdry-cnt { color: #c8a96e !important; }

#sdry_pill[data-theme="rose"] {
  background: linear-gradient(135deg, rgba(253, 244, 246, 0.95), rgba(246, 225, 232, 0.95)) !important;
  border: 1px solid rgba(190, 114, 136, 0.65) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38) !important;
  color: #3d1f28 !important;
  font-family: "Cormorant Garamond", Georgia, serif !important;
  font-size: 12px !important;
}
#sdry_pill[data-theme="rose"] .sdry-star { color: #be5d7b !important; }
#sdry_pill[data-theme="rose"] .sdry-cnt { color: #9d4560 !important; }

/* ---------- Overlay & Smooth Sheet ---------- */
#sdry_overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 41100 !important;
  background: rgba(8, 8, 12, 0.72) !important;
  backdrop-filter: blur(11px) !important;
  -webkit-backdrop-filter: blur(11px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 16px !important;
  box-sizing: border-box !important;
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease !important;
}
#sdry_overlay.open {
  opacity: 1 !important;
  pointer-events: auto !important;
}
#sdry_overlay *, #sdry_overlay *::before, #sdry_overlay *::after {
  box-sizing: border-box !important;
  margin: 0;
  padding: 0;
}

#sdry_overlay .sdry-book {
  position: relative !important;
  width: 100% !important;
  max-width: 440px !important;
  max-height: 90dvh !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 22px !important;
  overflow: hidden !important;
  transform: translateY(18px) scale(0.98) !important;
  transition:
    transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.3s ease,
    color 0.26s ease,
    border-color 0.26s ease,
    box-shadow 0.3s ease !important;
}
#sdry_overlay.open .sdry-book {
  transform: translateY(0) scale(1) !important;
}

@media (max-width: 600px) {
  #sdry_overlay {
    align-items: flex-end !important;
    padding: 0 !important;
  }
  #sdry_overlay .sdry-book {
    max-width: 100% !important;
    max-height: 92dvh !important;
    border-radius: 24px 24px 0 0 !important;
    border-bottom: 0 !important;
    padding-bottom: env(safe-area-inset-bottom, 0px) !important;
  }
}

/* ---------- Theme Tokens ---------- */
#sdry_overlay .sdry-book[data-theme="baroque"] {
  --sdry-bg: radial-gradient(ellipse at 50% 0%, rgba(255, 252, 245, 0.72) 0%, transparent 65%), linear-gradient(180deg, #f7f1e3 0%, #efe4cf 52%, #e9dbc1 100%);
  --sdry-border: #b68d40;
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.72), inset 0 0 0 4px #f7f1e3, inset 0 0 0 5px rgba(182, 141, 64, 0.45);
  --sdry-text: #2b2017;
  --sdry-muted: #6b5642;
  --sdry-kicker: #3a5d6e;
  --sdry-card: rgba(255, 252, 245, 0.78);
  --sdry-card-border: rgba(182, 141, 64, 0.42);
  --sdry-input-bg: rgba(255, 252, 246, 0.9);
  --sdry-chip-bg: rgba(255, 252, 246, 0.68);
  --sdry-chip-on-bg: linear-gradient(135deg, #3a5d6e, #2b4654);
  --sdry-chip-on-txt: #f7f1e3;
  --sdry-cta-bg: linear-gradient(135deg, #c9a255 0%, #b08438 100%);
  --sdry-cta-txt: #1f160e;
  --sdry-cta-border: #8f6926;
  --sdry-mood-bg: rgba(58, 93, 110, 0.12);
  --sdry-mood-border: rgba(58, 93, 110, 0.34);
  --sdry-mood-txt: #2f4d5c;
  --sdry-unspoken-bg: rgba(182, 141, 64, 0.1);
  --sdry-unspoken-bar: #b68d40;
  --sdry-seal: #8f2d34;
  --sdry-crest-color: #9e7430;
  --sdry-crest-bg: #f3e6cf;
  --sdry-crest-moon: #2f4d5c;
  --sdry-font-head: "Cinzel", Georgia, serif;
  --sdry-font-body: "Cormorant Garamond", Georgia, serif;
  --sdry-prose-size: 16.5px;
}

#sdry_overlay .sdry-book[data-theme="modern"] {
  --sdry-bg: linear-gradient(180deg, #161621 0%, #0e0e15 100%);
  --sdry-border: rgba(255, 255, 255, 0.12);
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.72);
  --sdry-text: #f4f4f8;
  --sdry-muted: rgba(255, 255, 255, 0.56);
  --sdry-kicker: #a5b4fc;
  --sdry-card: rgba(255, 255, 255, 0.045);
  --sdry-card-border: rgba(255, 255, 255, 0.09);
  --sdry-input-bg: rgba(0, 0, 0, 0.38);
  --sdry-chip-bg: rgba(255, 255, 255, 0.05);
  --sdry-chip-on-bg: linear-gradient(135deg, rgba(129, 140, 248, 0.32), rgba(244, 114, 182, 0.28));
  --sdry-chip-on-txt: #ffffff;
  --sdry-cta-bg: linear-gradient(135deg, #818cf8 0%, #f472b6 100%);
  --sdry-cta-txt: #0e0e15;
  --sdry-cta-border: transparent;
  --sdry-mood-bg: rgba(129, 140, 248, 0.16);
  --sdry-mood-border: rgba(129, 140, 248, 0.35);
  --sdry-mood-txt: #c7d2fe;
  --sdry-unspoken-bg: rgba(244, 114, 182, 0.09);
  --sdry-unspoken-bar: #f472b6;
  --sdry-seal: #ec4899;
  --sdry-crest-color: #a5b4fc;
  --sdry-crest-bg: #161621;
  --sdry-crest-moon: #f472b6;
  --sdry-font-head: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
  --sdry-font-body: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
  --sdry-prose-size: 14px;
}

#sdry_overlay .sdry-book[data-theme="noir"] {
  --sdry-bg: radial-gradient(ellipse at 50% 0%, rgba(200, 169, 110, 0.07) 0%, transparent 60%), linear-gradient(180deg, #111015 0%, #09080b 100%);
  --sdry-border: rgba(200, 169, 110, 0.55);
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.84), inset 0 0 0 4px #0d0c10, inset 0 0 0 5px rgba(200, 169, 110, 0.25);
  --sdry-text: #efe5d1;
  --sdry-muted: rgba(239, 229, 209, 0.55);
  --sdry-kicker: #c8a96e;
  --sdry-card: rgba(255, 248, 232, 0.035);
  --sdry-card-border: rgba(200, 169, 110, 0.26);
  --sdry-input-bg: rgba(0, 0, 0, 0.52);
  --sdry-chip-bg: rgba(200, 169, 110, 0.06);
  --sdry-chip-on-bg: rgba(200, 169, 110, 0.24);
  --sdry-chip-on-txt: #f5e6c4;
  --sdry-cta-bg: linear-gradient(135deg, #c8a96e 0%, #9f7d41 100%);
  --sdry-cta-txt: #100e12;
  --sdry-cta-border: #d8be88;
  --sdry-mood-bg: rgba(200, 169, 110, 0.12);
  --sdry-mood-border: rgba(200, 169, 110, 0.38);
  --sdry-mood-txt: #e6cb95;
  --sdry-unspoken-bg: rgba(200, 169, 110, 0.08);
  --sdry-unspoken-bar: #c8a96e;
  --sdry-seal: #7f2930;
  --sdry-crest-color: #c8a96e;
  --sdry-crest-bg: #111015;
  --sdry-crest-moon: #c8a96e;
  --sdry-font-head: "Cinzel", Georgia, serif;
  --sdry-font-body: "Cormorant Garamond", Georgia, serif;
  --sdry-prose-size: 16.5px;
}

#sdry_overlay .sdry-book[data-theme="rose"] {
  --sdry-bg: radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.75) 0%, transparent 65%), linear-gradient(180deg, #fdf5f7 0%, #f7e7ec 55%, #f0dae1 100%);
  --sdry-border: #c9869b;
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.65), inset 0 0 0 4px #fdf5f7, inset 0 0 0 5px rgba(201, 134, 155, 0.38);
  --sdry-text: #3a1f28;
  --sdry-muted: #7c5260;
  --sdry-kicker: #a64d6b;
  --sdry-card: rgba(255, 251, 252, 0.78);
  --sdry-card-border: rgba(201, 134, 155, 0.42);
  --sdry-input-bg: rgba(255, 252, 253, 0.88);
  --sdry-chip-bg: rgba(255, 255, 255, 0.65);
  --sdry-chip-on-bg: linear-gradient(135deg, #b55877, #8f3e5a);
  --sdry-chip-on-txt: #fff7f9;
  --sdry-cta-bg: linear-gradient(135deg, #c96b89 0%, #a64d6b 100%);
  --sdry-cta-txt: #fff9fb;
  --sdry-cta-border: #943d5a;
  --sdry-mood-bg: rgba(181, 88, 119, 0.12);
  --sdry-mood-border: rgba(181, 88, 119, 0.34);
  --sdry-mood-txt: #8f3e5a;
  --sdry-unspoken-bg: rgba(181, 88, 119, 0.08);
  --sdry-unspoken-bar: #b55877;
  --sdry-seal: #9d3c5b;
  --sdry-crest-color: #b55877;
  --sdry-crest-bg: #fdf5f7;
  --sdry-crest-moon: #8f3e5a;
  --sdry-font-head: "Cinzel", Georgia, serif;
  --sdry-font-body: "Cormorant Garamond", Georgia, serif;
  --sdry-prose-size: 16.5px;
}

#sdry_overlay .sdry-book {
  background: var(--sdry-bg) !important;
  border: 1.5px solid var(--sdry-border) !important;
  box-shadow: var(--sdry-shadow) !important;
  color: var(--sdry-text) !important;
  font-family: var(--sdry-font-body) !important;
}

/* Smooth art layer visibility */
#sdry_overlay .sdry-corners {
  position: absolute !important;
  inset: 0 !important;
  pointer-events: none !important;
  z-index: 1 !important;
  opacity: 0 !important;
  transition: opacity 0.3s ease !important;
}
#sdry_overlay .sdry-book[data-theme="baroque"]:not(.has-custom-art) .sdry-corners {
  opacity: 0.9 !important;
}
#sdry_overlay .sdry-corner {
  position: absolute !important;
  width: 150px !important;
  height: 100px !important;
  background: url("${CORNER_SVG_URI}") no-repeat center / contain !important;
}
#sdry_overlay .sdry-corner.tl { top: 0 !important; left: 0 !important; }
#sdry_overlay .sdry-corner.tr { top: 0 !important; right: 0 !important; transform: scaleX(-1) !important; }
#sdry_overlay .sdry-corner.bl { bottom: 0 !important; left: 0 !important; transform: scaleY(-1) !important; }
#sdry_overlay .sdry-corner.br { bottom: 0 !important; right: 0 !important; transform: scale(-1, -1) !important; }

#sdry_overlay .sdry-custom-art {
  position: absolute !important;
  inset: 0 !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  mix-blend-mode: multiply !important;
  opacity: 0 !important;
  pointer-events: none !important;
  z-index: 1 !important;
  transition: opacity 0.3s ease !important;
}
#sdry_overlay .sdry-book.has-custom-art .sdry-custom-art { opacity: 0.85 !important; }
#sdry_overlay .sdry-book.has-custom-art[data-theme="modern"] .sdry-custom-art,
#sdry_overlay .sdry-book.has-custom-art[data-theme="noir"] .sdry-custom-art {
  mix-blend-mode: screen !important;
  opacity: 0.22 !important;
}

#sdry_overlay .sdry-topbar {
  position: relative !important;
  z-index: 3 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 16px 18px 10px !important;
}
#sdry_overlay .sdry-title-wrap {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  min-width: 0 !important;
}
#sdry_overlay .sdry-av {
  width: 36px !important;
  height: 36px !important;
  min-width: 36px !important;
  max-width: 36px !important;
  border-radius: 50% !important;
  object-fit: cover !important;
  object-position: center 15% !important;
  border: 1.5px solid var(--sdry-border) !important;
  transition: border-color 0.25s ease !important;
}
#sdry_overlay .sdry-head-txt { min-width: 0 !important; }
#sdry_overlay .sdry-kicker {
  font-family: var(--sdry-font-head) !important;
  font-size: 9.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.14em !important;
  text-transform: uppercase !important;
  color: var(--sdry-kicker) !important;
  transition: color 0.25s ease !important;
}
#sdry_overlay .sdry-char-title {
  font-family: var(--sdry-font-head) !important;
  font-size: 16px !important;
  font-weight: 700 !important;
  color: var(--sdry-text) !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  transition: color 0.25s ease !important;
}
#sdry_overlay .sdry-close {
  width: 32px !important;
  height: 32px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-card) !important;
  color: var(--sdry-text) !important;
  display: grid !important;
  place-items: center !important;
  cursor: pointer !important;
  flex: none !important;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease !important;
}

#sdry_overlay .sdry-body {
  position: relative !important;
  z-index: 3 !important;
  padding: 4px 16px 22px !important;
  overflow-y: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  -webkit-overflow-scrolling: touch !important;
}

/* Theme Switcher */
#sdry_overlay .sdry-themes {
  display: grid !important;
  grid-template-columns: repeat(4, 1fr) !important;
  gap: 5px !important;
  padding: 3px !important;
  border-radius: 11px !important;
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  transition: background 0.25s ease, border-color 0.25s ease !important;
}
#sdry_overlay .sdry-theme-btn {
  padding: 6px 4px !important;
  border-radius: 8px !important;
  border: 0 !important;
  background: transparent !important;
  color: var(--sdry-muted) !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  transition: background 0.22s ease, color 0.22s ease, transform 0.14s ease !important;
}
#sdry_overlay .sdry-theme-btn:active { transform: scale(0.96) !important; }
#sdry_overlay .sdry-theme-btn.on {
  background: var(--sdry-chip-on-bg) !important;
  color: var(--sdry-chip-on-txt) !important;
}

#sdry_overlay .sdry-crest-row {
  display: flex !important;
  justify-content: center !important;
  color: var(--sdry-crest-color) !important;
  margin: -4px 0 -4px !important;
  max-height: 40px !important;
  overflow: hidden !important;
  opacity: 1 !important;
  transition: opacity 0.25s ease, max-height 0.25s ease, color 0.25s ease !important;
}
#sdry_overlay .sdry-book[data-theme="modern"] .sdry-crest-row {
  max-height: 0 !important;
  opacity: 0 !important;
  margin: 0 !important;
}

/* Composer */
#sdry_overlay .sdry-composer {
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 14px !important;
  padding: 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 9px !important;
  transition: background 0.25s ease, border-color 0.25s ease !important;
}
#sdry_overlay .sdry-conn-wrap {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
}
#sdry_overlay .sdry-conn-lbl {
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.07em !important;
  text-transform: uppercase !important;
  color: var(--sdry-muted) !important;
}
#sdry_overlay .sdry-select,
#sdry_overlay .sdry-num-input {
  width: 100% !important;
  padding: 8px 10px !important;
  border-radius: 9px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-input-bg) !important;
  color: var(--sdry-text) !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 12.5px !important;
  font-weight: 600 !important;
  outline: none !important;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease !important;
}
#sdry_overlay .sdry-styles {
  display: grid !important;
  grid-template-columns: repeat(3, 1fr) !important;
  gap: 6px !important;
}
#sdry_overlay .sdry-style-btn {
  padding: 8px 6px !important;
  border-radius: 9px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-chip-bg) !important;
  color: var(--sdry-muted) !important;
  font-family: var(--sdry-font-head) !important;
  font-size: 10.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.03em !important;
  cursor: pointer !important;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.14s ease !important;
}
#sdry_overlay .sdry-style-btn:active { transform: scale(0.96) !important; }
#sdry_overlay .sdry-style-btn.on {
  background: var(--sdry-chip-on-bg) !important;
  border-color: var(--sdry-border) !important;
  color: var(--sdry-chip-on-txt) !important;
}
#sdry_overlay .sdry-style-hint {
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 11.5px !important;
  color: var(--sdry-muted) !important;
  text-align: center !important;
  line-height: 1.35 !important;
  transition: color 0.25s ease !important;
}
#sdry_overlay .sdry-write-btn {
  width: 100% !important;
  padding: 11px 16px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-cta-border) !important;
  background: var(--sdry-cta-bg) !important;
  color: var(--sdry-cta-txt) !important;
  font-family: var(--sdry-font-head) !important;
  font-size: 12px !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  text-transform: uppercase !important;
  cursor: pointer !important;
  transition: transform 0.14s ease, opacity 0.2s ease, background 0.25s ease, color 0.25s ease !important;
}
#sdry_overlay .sdry-write-btn:active:not(:disabled) { transform: scale(0.98) !important; }
#sdry_overlay .sdry-write-btn:disabled {
  opacity: 0.5 !important;
  cursor: not-allowed !important;
}

/* ---------- 3 Distinct Entry Cards ---------- */
#sdry_overlay .sdry-entries {
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
}
@keyframes sdry-entry-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
#sdry_overlay .sdry-entry {
  position: relative !important;
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 14px !important;
  padding: 15px 15px 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  animation: sdry-entry-in 0.24s ease !important;
  transition: background 0.25s ease, border-color 0.25s ease, color 0.25s ease !important;
}

/* Variant 1: Diary (subtle lined journal feel) */
#sdry_overlay .sdry-entry.is-diary .sdry-prose {
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent 25px,
    rgba(182, 141, 64, 0.1) 26px
  ) !important;
  line-height: 26px !important;
}

/* Variant 2: Monologue (raw present-tense stream-of-consciousness card) */
#sdry_overlay .sdry-entry.is-monologue {
  border-left: 3px solid var(--sdry-kicker) !important;
  border-radius: 6px 14px 14px 6px !important;
  padding-left: 16px !important;
}
#sdry_overlay .sdry-entry.is-monologue .sdry-quote-mark {
  font-family: "Cormorant Garamond", Georgia, serif !important;
  font-size: 40px !important;
  line-height: 0.5 !important;
  color: var(--sdry-kicker) !important;
  opacity: 0.45 !important;
  margin-top: 6px !important;
}
#sdry_overlay .sdry-entry.is-monologue .sdry-prose {
  font-style: italic !important;
  line-height: 1.62 !important;
}

/* Variant 3: Unsent Letter (stationery + wax seal + salutation + signoff) */
#sdry_overlay .sdry-entry.is-letter {
  border: 1.5px double var(--sdry-border) !important;
  padding-top: 18px !important;
}
#sdry_overlay .sdry-wax-seal {
  position: absolute !important;
  top: 12px !important;
  right: 12px !important;
  width: 28px !important;
  height: 28px !important;
  border-radius: 50% !important;
  background: radial-gradient(circle at 35% 35%, rgba(255,255,255,0.28), transparent 55%), var(--sdry-seal) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35), inset 0 0 0 2px rgba(255, 255, 255, 0.18) !important;
  color: #f9ebd2 !important;
  display: grid !important;
  place-items: center !important;
  font-size: 12px !important;
}
#sdry_overlay .sdry-salutation {
  font-size: calc(var(--sdry-prose-size) + 1px) !important;
  font-style: italic !important;
  font-weight: 600 !important;
  color: var(--sdry-text) !important;
}
#sdry_overlay .sdry-signoff {
  text-align: right !important;
  font-size: calc(var(--sdry-prose-size) + 1px) !important;
  font-style: italic !important;
  font-weight: 600 !important;
  color: var(--sdry-kicker) !important;
  padding-top: 4px !important;
}

#sdry_overlay .sdry-entry-head {
  display: flex !important;
  align-items: flex-start !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding-bottom: 8px !important;
  border-bottom: 1px solid var(--sdry-card-border) !important;
}
#sdry_overlay .sdry-entry.is-letter .sdry-entry-head {
  padding-right: 34px !important;
}
#sdry_overlay .sdry-entry-title {
  font-family: var(--sdry-font-head) !important;
  font-size: 14.5px !important;
  font-weight: 700 !important;
  color: var(--sdry-text) !important;
  line-height: 1.25 !important;
}
#sdry_overlay .sdry-entry-meta {
  font-size: 12px !important;
  font-style: italic !important;
  color: var(--sdry-muted) !important;
  margin-top: 2px !important;
}
#sdry_overlay .sdry-mood {
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  text-transform: uppercase !important;
  padding: 3px 8px !important;
  border-radius: 999px !important;
  background: var(--sdry-mood-bg) !important;
  border: 1px solid var(--sdry-mood-border) !important;
  color: var(--sdry-mood-txt) !important;
  flex: none !important;
}
#sdry_overlay .sdry-prose {
  font-size: var(--sdry-prose-size) !important;
  font-weight: 500 !important;
  line-height: 1.58 !important;
  color: var(--sdry-text) !important;
  white-space: pre-wrap !important;
}
#sdry_overlay .sdry-unspoken {
  padding: 9px 12px !important;
  border-left: 2.5px solid var(--sdry-unspoken-bar) !important;
  background: var(--sdry-unspoken-bg) !important;
  border-radius: 0 8px 8px 0 !important;
  font-size: 14.5px !important;
  font-style: italic !important;
  color: var(--sdry-text) !important;
  line-height: 1.45 !important;
}
#sdry_overlay .sdry-unspoken small {
  display: block !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-style: normal !important;
  font-size: 9.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.1em !important;
  text-transform: uppercase !important;
  color: var(--sdry-kicker) !important;
  margin-bottom: 3px !important;
}
#sdry_overlay .sdry-entry-foot {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-end !important;
  gap: 8px !important;
  padding-top: 2px !important;
}
#sdry_overlay .sdry-mini-btn {
  background: transparent !important;
  border: 1px solid var(--sdry-card-border) !important;
  color: var(--sdry-muted) !important;
  border-radius: 8px !important;
  padding: 4px 9px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  transition: background 0.18s ease, color 0.18s ease !important;
}
#sdry_overlay .sdry-mini-btn.del {
  color: #e16a76 !important;
  border-color: rgba(225, 106, 118, 0.35) !important;
}
#sdry_overlay .sdry-empty {
  text-align: center !important;
  padding: 20px 12px !important;
  font-size: 15px !important;
  font-style: italic !important;
  color: var(--sdry-muted) !important;
}
#sdry_overlay .sdry-warn,
#sdry_overlay .sdry-err {
  padding: 9px 12px !important;
  border-radius: 10px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 12px !important;
  line-height: 1.4 !important;
}
#sdry_overlay .sdry-warn {
  background: rgba(217, 165, 65, 0.12) !important;
  border: 1px solid rgba(217, 165, 65, 0.4) !important;
  color: var(--sdry-text) !important;
}
#sdry_overlay .sdry-err {
  background: rgba(225, 106, 118, 0.12) !important;
  border: 1px solid rgba(225, 106, 118, 0.4) !important;
  color: #e16a76 !important;
}

/* Collapsible Panels (Auto-Write & Custom Art) */
#sdry_overlay .sdry-panel {
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 12px !important;
  padding: 10px 12px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 12px !important;
  color: var(--sdry-muted) !important;
  transition: background 0.25s ease, border-color 0.25s ease !important;
}
#sdry_overlay .sdry-panel summary {
  cursor: pointer !important;
  font-size: 11.5px !important;
  font-weight: 700 !important;
  color: var(--sdry-kicker) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  list-style: none !important;
}
#sdry_overlay .sdry-panel summary::-webkit-details-marker { display: none !important; }
#sdry_overlay .sdry-panel-body {
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  margin-top: 10px !important;
}
#sdry_overlay .sdry-toggle-row {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 10px !important;
  color: var(--sdry-text) !important;
  font-weight: 600 !important;
}
#sdry_overlay .sdry-switch {
  width: 38px !important;
  height: 22px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-input-bg) !important;
  position: relative !important;
  cursor: pointer !important;
  transition: background 0.22s ease, border-color 0.22s ease !important;
}
#sdry_overlay .sdry-switch::after {
  content: "" !important;
  position: absolute !important;
  top: 2px !important;
  left: 2px !important;
  width: 16px !important;
  height: 16px !important;
  border-radius: 50% !important;
  background: var(--sdry-muted) !important;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background 0.22s ease !important;
}
#sdry_overlay .sdry-switch.on {
  background: var(--sdry-chip-on-bg) !important;
  border-color: var(--sdry-border) !important;
}
#sdry_overlay .sdry-switch.on::after {
  transform: translateX(16px) !important;
  background: var(--sdry-chip-on-txt) !important;
}
#sdry_overlay .sdry-presets {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
}
#sdry_overlay .sdry-preset-btn {
  padding: 6px 9px !important;
  border-radius: 8px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-chip-bg) !important;
  color: var(--sdry-muted) !important;
  font-size: 11.5px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  transition: background 0.18s ease, color 0.18s ease !important;
}
#sdry_overlay .sdry-preset-btn.on {
  background: var(--sdry-chip-on-bg) !important;
  color: var(--sdry-chip-on-txt) !important;
}
#sdry_overlay .sdry-num-input {
  width: 68px !important;
  padding: 6px 8px !important;
  text-align: center !important;
}
#sdry_overlay .sdry-auto-status {
  font-size: 11px !important;
  color: var(--sdry-kicker) !important;
  font-weight: 600 !important;
}
#sdry_overlay .sdry-art-row {
  display: flex !important;
  gap: 8px !important;
  flex-wrap: wrap !important;
}
`;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const POS_KEY = 'sdry_pill_pos_v1';
const HIDE_KEY = 'sdry_pill_hidden_v1';
const ART_KEY = 'sdry_custom_art_v1';
const THEME_KEY = 'sdry_theme_v1';

export function setup(ctx: any) {
  if (!document.getElementById('sdry_fonts')) {
    const link = document.createElement('link');
    link.id = 'sdry_fonts';
    link.rel = 'stylesheet';
    link.href = FONT_LINK;
    document.head.appendChild(link);
  }

  document.getElementById('sdry_styles')?.remove();
  const styleEl = document.createElement('style');
  styleEl.id = 'sdry_styles';
  styleEl.textContent = STYLE_CSS;
  document.head.appendChild(styleEl);

  let seq = 0;
  const pending = new Map<string, { resolve: (v: any) => void; reject: (e: Error) => void }>();

  const unsubBackend = ctx.onBackendMessage((msg: any) => {
    if (!msg || msg.type !== 'sdry_res' || !msg.reqId) return;
    const entry = pending.get(msg.reqId);
    if (!entry) return;
    pending.delete(msg.reqId);
    if (msg.ok) entry.resolve(msg.data);
    else entry.reject(new Error(msg.error || 'Request failed'));
  });

  function rpc(type: string, payload: Record<string, unknown> = {}, timeoutMs = 20000): Promise<any> {
    const reqId = `sdry_${Date.now()}_${++seq}`;
    return new Promise((resolve, reject) => {
      const timer = timeoutMs > 0
        ? setTimeout(() => {
            pending.delete(reqId);
            reject(new Error(`Timeout on ${type}`));
          }, timeoutMs)
        : null;
      pending.set(reqId, {
        resolve: (v) => { if (timer) clearTimeout(timer); resolve(v); },
        reject: (e) => { if (timer) clearTimeout(timer); reject(e); },
      });
      ctx.sendToBackend({ type, reqId, ...payload });
    });
  }

  // ---------- State ----------
  let activeTheme: DiaryTheme = 'baroque';
  try {
    const saved = localStorage.getItem(THEME_KEY) as DiaryTheme | null;
    if (saved && THEMES.some((t) => t.id === saved)) activeTheme = saved;
  } catch {}

  let customArtUrl = '';
  try { customArtUrl = localStorage.getItem(ART_KEY) || ''; } catch {}

  let currentChatId: string | null = null;
  let entries: any[] = [];
  let chatInfo: any = null;
  let connections: Array<{ id: string; name: string; provider: string; model: string; isDefault: boolean }> = [];
  let settings = { connectionId: '', autoEnabled: false, autoEvery: 15, autoStyle: 'diary' as EntryStyle };
  let lastAutoAtCount = 0;
  let selectedStyle: EntryStyle = 'diary';
  let writing = false;
  let errorText = '';
  let copiedId = '';
  let hasUnreadAuto = false;
  let isOpen = false;

  // ---------- Floating Draggable Mini-Pill ----------
  document.getElementById('sdry_pill')?.remove();
  const pill = document.createElement('button');
  pill.id = 'sdry_pill';
  pill.type = 'button';
  pill.title = 'Open Secret Diary';
  pill.dataset.theme = activeTheme;
  let pillHidden = false;
  try { pillHidden = localStorage.getItem(HIDE_KEY) === '1'; } catch {}
  pill.hidden = pillHidden;
  document.body.appendChild(pill);

  let pillPos: { x: number; y: number } | null = null;
  try {
    const raw = localStorage.getItem(POS_KEY);
    if (raw) pillPos = JSON.parse(raw);
  } catch {}

  function placePill() {
    const w = pill.offsetWidth || 78;
    const h = pill.offsetHeight || 26;
    const x = pillPos ? pillPos.x : innerWidth - w - 12;
    const y = pillPos ? pillPos.y : Math.round(innerHeight * 0.62);
    pill.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px';
    pill.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px';
  }
  placePill();
  const onResize = () => placePill();
  window.addEventListener('resize', onResize);

  let drag: { dx: number; dy: number; x: number; y: number } | null = null;
  let moved = false;
  pill.addEventListener('pointerdown', (e) => {
    drag = { dx: e.clientX - pill.offsetLeft, dy: e.clientY - pill.offsetTop, x: e.clientX, y: e.clientY };
    moved = false;
    pill.setPointerCapture(e.pointerId);
  });
  pill.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) moved = true;
    if (moved) {
      pillPos = { x: e.clientX - drag.dx, y: e.clientY - drag.dy };
      placePill();
    }
  });
  pill.addEventListener('pointerup', () => {
    if (drag && moved && pillPos) {
      try { localStorage.setItem(POS_KEY, JSON.stringify(pillPos)); } catch {}
    }
    drag = null;
  });
  pill.addEventListener('pointercancel', () => { drag = null; });
  pill.addEventListener('click', () => {
    if (!moved) openJournal();
  });

  // ---------- Persistent Modal Shell (Built ONCE — zero blink on theme/mode switches!) ----------
  document.getElementById('sdry_overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'sdry_overlay';
  overlay.innerHTML = `
    <div class="sdry-book" id="sdry_book" data-theme="${activeTheme}">
      <div class="sdry-corners">
        <div class="sdry-corner tl"></div>
        <div class="sdry-corner tr"></div>
        <div class="sdry-corner bl"></div>
        <div class="sdry-corner br"></div>
      </div>
      <div class="sdry-custom-art" id="sdry_custom_art"></div>

      <div class="sdry-topbar">
        <div class="sdry-title-wrap">
          <img class="sdry-av" id="sdry_av" alt="" style="display:none;" />
          <div class="sdry-head-txt">
            <div class="sdry-kicker">Secret Journal</div>
            <div class="sdry-char-title" id="sdry_char_title">Secret Diary</div>
          </div>
        </div>
        <button type="button" class="sdry-close" data-act="close" title="Close">${CLOSE_SVG}</button>
      </div>

      <div class="sdry-body">
        <div class="sdry-themes" id="sdry_themes">
          ${THEMES.map((t) => `<button type="button" class="sdry-theme-btn${activeTheme === t.id ? ' on' : ''}" data-theme-pick="${t.id}">${t.label}</button>`).join('')}
        </div>

        <div class="sdry-crest-row">${CELESTIAL_CREST_SVG}</div>

        <div class="sdry-composer" id="sdry_composer" style="display:none;">
          <div id="sdry_conn_slot"></div>
          <div class="sdry-styles" id="sdry_styles_row">
            ${(['diary', 'monologue', 'letter'] as EntryStyle[]).map((st) => `
              <button type="button" class="sdry-style-btn${selectedStyle === st ? ' on' : ''}" data-style="${st}">${STYLE_META[st].label}</button>
            `).join('')}
          </div>
          <div class="sdry-style-hint" id="sdry_style_hint">${esc(STYLE_META[selectedStyle].hint)}</div>
          <button type="button" class="sdry-write-btn" id="sdry_write_btn" data-act="write">${STYLE_META[selectedStyle].cta}</button>
        </div>

        <div class="sdry-err" id="sdry_err" style="display:none;"></div>

        <div class="sdry-entries" id="sdry_entries"></div>

        <details class="sdry-panel" id="sdry_auto_panel">
          <summary>
            <span>✦ Auto-Write Settings</span>
            <span id="sdry_auto_badge" style="opacity:0.75;font-weight:600;">Off</span>
          </summary>
          <div class="sdry-panel-body">
            <div class="sdry-toggle-row">
              <span>Auto-write entries</span>
              <button type="button" class="sdry-switch" id="sdry_auto_toggle" data-act="toggleAuto" aria-label="Toggle Auto-Write"></button>
            </div>
            <div class="sdry-conn-wrap">
              <span class="sdry-conn-lbl">Every how many messages</span>
              <div class="sdry-presets" id="sdry_every_presets">
                ${[5, 10, 15, 25].map((n) => `<button type="button" class="sdry-preset-btn" data-every="${n}">${n}</button>`).join('')}
                <input type="number" class="sdry-num-input" id="sdry_every_input" min="3" max="100" value="15" />
              </div>
            </div>
            <div class="sdry-conn-wrap">
              <span class="sdry-conn-lbl">Auto-write format</span>
              <select class="sdry-select" id="sdry_auto_style">
                <option value="diary">Private Diary</option>
                <option value="monologue">Unspoken Monologue</option>
                <option value="letter">Unsent Letter</option>
              </select>
            </div>
            <div class="sdry-auto-status" id="sdry_auto_status"></div>
          </div>
        </details>

        <details class="sdry-panel">
          <summary><span>✦ Custom Background Art</span></summary>
          <div class="sdry-panel-body">
            <p>Upload any JPG or PNG frame (like your cloud or cherub art). On light themes white backgrounds blend transparently automatically.</p>
            <div class="sdry-art-row">
              <label class="sdry-mini-btn" style="cursor:pointer;">
                Choose Image
                <input type="file" id="sdry_art_file" accept="image/*" style="display:none;" />
              </label>
              <button type="button" class="sdry-mini-btn del" id="sdry_clear_art" data-act="clearArt" style="display:none;">Reset to Default</button>
            </div>
          </div>
        </details>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const bookEl = overlay.querySelector('#sdry_book') as HTMLElement;
  const customArtEl = overlay.querySelector('#sdry_custom_art') as HTMLElement;
  const clearArtBtn = overlay.querySelector('#sdry_clear_art') as HTMLElement;
  const avEl = overlay.querySelector('#sdry_av') as HTMLImageElement;
  const charTitleEl = overlay.querySelector('#sdry_char_title') as HTMLElement;
  const composerEl = overlay.querySelector('#sdry_composer') as HTMLElement;
  const connSlotEl = overlay.querySelector('#sdry_conn_slot') as HTMLElement;
  const styleHintEl = overlay.querySelector('#sdry_style_hint') as HTMLElement;
  const writeBtnEl = overlay.querySelector('#sdry_write_btn') as HTMLButtonElement;
  const errEl = overlay.querySelector('#sdry_err') as HTMLElement;
  const entriesEl = overlay.querySelector('#sdry_entries') as HTMLElement;
  const autoBadgeEl = overlay.querySelector('#sdry_auto_badge') as HTMLElement;
  const autoToggleEl = overlay.querySelector('#sdry_auto_toggle') as HTMLElement;
  const everyInputEl = overlay.querySelector('#sdry_every_input') as HTMLInputElement;
  const autoStyleEl = overlay.querySelector('#sdry_auto_style') as HTMLSelectElement;
  const autoStatusEl = overlay.querySelector('#sdry_auto_status') as HTMLElement;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeJournal();
  });
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) closeJournal();
  };
  window.addEventListener('keydown', onKeyDown);

  // ---------- Companion Drawer Tab ----------
  const tab = ctx.ui.registerDrawerTab({
    id: 'secret_diary',
    title: 'Secret Diary',
    shortName: 'Diary',
    headerTitle: 'Secret Diary',
    description: "Read & generate your character's private unspoken diary entries",
    keywords: ['diary', 'journal', 'thoughts', 'secret', 'letter', 'monologue'],
    iconSvg: QUILL_ICON_SVG,
  });

  function renderTab() {
    tab.root.innerHTML = `
      <div style="padding:16px;display:flex;flex-direction:column;gap:12px;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;">
        <div style="font-size:15px;font-weight:800;">Secret Diary</div>
        <p style="margin:0;opacity:0.75;font-size:13px;line-height:1.45;">
          Open your character's private journal (Diary, Monologue, or Unsent Letter) with 4 smooth themes and Auto-Write every N messages.
        </p>
        <button type="button" data-tab-act="open" style="padding:11px 16px;border-radius:999px;border:1px solid #b68d40;font-weight:800;font-size:13px;cursor:pointer;background:linear-gradient(135deg,#f4ecdd,#d9c39e);color:#2b2017;">
          Open Secret Diary
        </button>
        <button type="button" data-tab-act="togglePill" style="padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:transparent;color:inherit;font-weight:600;font-size:12.5px;cursor:pointer;">
          ${pillHidden ? 'Show Floating Pill' : 'Hide Floating Pill'}
        </button>
      </div>
    `;
  }
  renderTab();

  tab.root.addEventListener('click', (e: MouseEvent) => {
    const btn = (e.target as HTMLElement)?.closest?.('[data-tab-act]') as HTMLElement | null;
    if (!btn) return;
    if (btn.dataset.tabAct === 'open') openJournal();
    else if (btn.dataset.tabAct === 'togglePill') {
      pillHidden = !pillHidden;
      pill.hidden = pillHidden;
      try { localStorage.setItem(HIDE_KEY, pillHidden ? '1' : '0'); } catch {}
      if (!pillHidden) placePill();
      renderTab();
    }
  });

  function detectChatIdFromUrl(): string | null {
    const m = location.pathname.match(/\/chats?\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : null;
  }

  // ---------- Fine-Grained Updaters (No Full Re-Render / No Blink!) ----------
  function syncPill() {
    pill.dataset.theme = activeTheme;
    const count = entries.length;
    tab.setBadge?.(count > 0 ? String(count) : null);
    pill.innerHTML = `
      <span class="sdry-star">✦</span>
      <span>Diary</span>
      ${count > 0 ? `<span class="sdry-cnt">· ${count}</span>` : ''}
      ${hasUnreadAuto ? `<i class="sdry-new-dot"></i>` : ''}
    `;
    placePill();
  }

  function syncThemeUI() {
    bookEl.dataset.theme = activeTheme;
    overlay.querySelectorAll('[data-theme-pick]').forEach((b) => {
      b.classList.toggle('on', (b as HTMLElement).dataset.themePick === activeTheme);
    });
    syncPill();
  }

  function syncArtUI() {
    if (customArtUrl) {
      bookEl.classList.add('has-custom-art');
      customArtEl.style.backgroundImage = `url('${customArtUrl}')`;
      clearArtBtn.style.display = 'inline-block';
    } else {
      bookEl.classList.remove('has-custom-art');
      customArtEl.style.backgroundImage = '';
      clearArtBtn.style.display = 'none';
    }
  }

  function syncStyleUI() {
    overlay.querySelectorAll('[data-style]').forEach((b) => {
      b.classList.toggle('on', (b as HTMLElement).dataset.style === selectedStyle);
    });
    styleHintEl.textContent = STYLE_META[selectedStyle].hint;
    writeBtnEl.textContent = writing ? 'Dipping the Quill…' : STYLE_META[selectedStyle].cta;
    writeBtnEl.disabled = writing || !connections.length;
  }

  function syncHeaderUI() {
    charTitleEl.textContent = chatInfo?.characterName || 'Secret Diary';
    if (chatInfo?.characterImageId) {
      avEl.src = `/api/v1/images/${encodeURIComponent(chatInfo.characterImageId)}`;
      avEl.style.display = 'block';
    } else {
      avEl.style.display = 'none';
    }
    composerEl.style.display = currentChatId ? 'flex' : 'none';
  }

  function syncConnectionsUI() {
    if (!connections.length) {
      connSlotEl.innerHTML = `<div class="sdry-warn">No Lumiverse connections found yet. Add an API connection in <b>Settings → Connections</b> to generate entries.</div>`;
    } else {
      connSlotEl.innerHTML = `
        <div class="sdry-conn-wrap">
          <span class="sdry-conn-lbl">Connection Profile</span>
          <select class="sdry-select" id="sdry_conn">
            <option value="" ${!settings.connectionId ? 'selected' : ''}>Active / Default Connection</option>
            ${connections.map((c) => {
              const sub = c.provider && c.model ? ` (${c.provider} / ${c.model})` : c.model ? ` (${c.model})` : '';
              return `<option value="${esc(c.id)}" ${settings.connectionId === c.id ? 'selected' : ''}>${esc(c.name + sub)}${c.isDefault ? ' ★' : ''}</option>`;
            }).join('')}
          </select>
        </div>
      `;
    }
    syncStyleUI();
  }

  function syncAutoUI() {
    autoToggleEl.classList.toggle('on', settings.autoEnabled);
    autoBadgeEl.textContent = settings.autoEnabled ? `Every ${settings.autoEvery} msgs` : 'Off';
    everyInputEl.value = String(settings.autoEvery);
    autoStyleEl.value = settings.autoStyle;
    overlay.querySelectorAll('[data-every]').forEach((b) => {
      b.classList.toggle('on', Number((b as HTMLElement).dataset.every) === settings.autoEvery);
    });

    if (settings.autoEnabled && currentChatId && chatInfo?.messageCount) {
      const diff = Math.max(0, chatInfo.messageCount - lastAutoAtCount);
      const remaining = Math.max(1, settings.autoEvery - diff);
      autoStatusEl.textContent = `Active · Next auto-${STYLE_META[settings.autoStyle].label.toLowerCase()} in ~${remaining} ${remaining === 1 ? 'message' : 'messages'}.`;
    } else if (settings.autoEnabled) {
      autoStatusEl.textContent = `Active · Writes a ${STYLE_META[settings.autoStyle].label.toLowerCase()} every ${settings.autoEvery} messages.`;
    } else {
      autoStatusEl.textContent = 'Disabled · Entries are only written when you tap the button.';
    }
  }

  function syncErrorUI() {
    if (errorText) {
      errEl.textContent = errorText;
      errEl.style.display = 'block';
    } else {
      errEl.style.display = 'none';
    }
  }

  function renderEntryCard(e: any): string {
    const st: EntryStyle = e.style === 'monologue' || e.style === 'letter' ? e.style : 'diary';
    const metaTag = st === 'monologue' ? 'Unspoken Monologue' : st === 'letter' ? 'Unsent Letter' : 'Private Diary';
    const autoTag = e.auto ? ' · Auto' : '';

    if (st === 'monologue') {
      return `
        <article class="sdry-entry is-monologue">
          <div class="sdry-entry-head">
            <div>
              <div class="sdry-entry-title">${esc(e.title)}</div>
              <div class="sdry-entry-meta">${metaTag}${autoTag} · ${esc(formatDate(e.createdAt))}</div>
            </div>
            <span class="sdry-mood">${esc(e.mood)}</span>
          </div>
          <div class="sdry-quote-mark">“</div>
          <div class="sdry-prose">${esc(e.body)}</div>
          ${e.unspoken ? `<div class="sdry-unspoken"><small>Held Back</small>${esc(e.unspoken)}</div>` : ''}
          <div class="sdry-entry-foot">
            <button type="button" class="sdry-mini-btn" data-copy="${esc(e.id)}">${copiedId === e.id ? 'Copied ✓' : 'Copy'}</button>
            <button type="button" class="sdry-mini-btn del" data-del="${esc(e.id)}">Erase</button>
          </div>
        </article>
      `;
    }

    if (st === 'letter') {
      return `
        <article class="sdry-entry is-letter">
          <div class="sdry-wax-seal" title="Unsent">✦</div>
          <div class="sdry-entry-head">
            <div>
              <div class="sdry-entry-title">${esc(e.title)}</div>
              <div class="sdry-entry-meta">${metaTag}${autoTag} · ${esc(formatDate(e.createdAt))}</div>
            </div>
            <span class="sdry-mood">${esc(e.mood)}</span>
          </div>
          ${e.salutation ? `<div class="sdry-salutation">${esc(e.salutation)}</div>` : ''}
          <div class="sdry-prose">${esc(e.body)}</div>
          ${e.signoff ? `<div class="sdry-signoff">— ${esc(e.signoff)}</div>` : ''}
          ${e.unspoken ? `<div class="sdry-unspoken"><small>P.S.</small>${esc(e.unspoken)}</div>` : ''}
          <div class="sdry-entry-foot">
            <button type="button" class="sdry-mini-btn" data-copy="${esc(e.id)}">${copiedId === e.id ? 'Copied ✓' : 'Copy'}</button>
            <button type="button" class="sdry-mini-btn del" data-del="${esc(e.id)}">Burn Letter</button>
          </div>
        </article>
      `;
    }

    return `
      <article class="sdry-entry is-diary">
        <div class="sdry-entry-head">
          <div>
            <div class="sdry-entry-title">${esc(e.title)}</div>
            <div class="sdry-entry-meta">${metaTag}${autoTag} · ${esc(formatDate(e.createdAt))}</div>
          </div>
          <span class="sdry-mood">${esc(e.mood)}</span>
        </div>
        <div class="sdry-prose">${esc(e.body)}</div>
        ${e.unspoken ? `<div class="sdry-unspoken"><small>Left Unsaid</small>“${esc(e.unspoken)}”</div>` : ''}
        <div class="sdry-entry-foot">
          <button type="button" class="sdry-mini-btn" data-copy="${esc(e.id)}">${copiedId === e.id ? 'Copied ✓' : 'Copy'}</button>
          <button type="button" class="sdry-mini-btn del" data-del="${esc(e.id)}">Tear Page</button>
        </div>
      </article>
    `;
  }

  function syncEntriesUI() {
    if (!currentChatId) {
      entriesEl.innerHTML = `<div class="sdry-empty">Open a roleplay chat to unlock its private journal pages.</div>`;
    } else if (!entries.length) {
      entriesEl.innerHTML = `<div class="sdry-empty">No pages written yet. Tap <b>${esc(STYLE_META[selectedStyle].cta)}</b> above to capture what ${esc(chatInfo?.characterName || 'they')} kept hidden.</div>`;
    } else {
      entriesEl.innerHTML = entries.map(renderEntryCard).join('');
    }
    syncPill();
  }

  function syncAll() {
    syncThemeUI();
    syncArtUI();
    syncHeaderUI();
    syncConnectionsUI();
    syncAutoUI();
    syncErrorUI();
    syncEntriesUI();
  }

  async function saveSettingsPatch(patch: Partial<typeof settings>) {
    settings = { ...settings, ...patch };
    syncAutoUI();
    try {
      const res = await rpc('sdry_save_settings', { settings: patch, chatId: currentChatId || '' }, 12000);
      if (res?.settings) settings = res.settings;
      if (patch.autoEnabled && chatInfo?.messageCount) {
        lastAutoAtCount = chatInfo.messageCount;
      }
      syncAutoUI();
    } catch (err: any) {
      errorText = err?.message || String(err);
      syncErrorUI();
    }
  }

  async function loadJournal() {
    if (!currentChatId) currentChatId = detectChatIdFromUrl();
    try {
      const res = await rpc('sdry_load', { chatId: currentChatId || '' }, 15000);
      entries = Array.isArray(res?.entries) ? res.entries : [];
      chatInfo = res?.info || null;
      connections = Array.isArray(res?.connections) ? res.connections : [];
      if (res?.settings) settings = { ...settings, ...res.settings };
      if (typeof res?.lastAutoAtCount === 'number') lastAutoAtCount = res.lastAutoAtCount;
      errorText = '';
    } catch (err: any) {
      errorText = err?.message || String(err);
    }
    syncAll();
  }

  function openJournal() {
    isOpen = true;
    hasUnreadAuto = false;
    overlay.classList.add('open');
    syncAll();
    void loadJournal();
  }

  function closeJournal() {
    isOpen = false;
    overlay.classList.remove('open');
  }

  // ---------- Events ----------
  overlay.addEventListener('click', async (e) => {
    const themeBtn = (e.target as HTMLElement)?.closest?.('[data-theme-pick]') as HTMLElement | null;
    if (themeBtn) {
      activeTheme = themeBtn.dataset.themePick as DiaryTheme;
      try { localStorage.setItem(THEME_KEY, activeTheme); } catch {}
      syncThemeUI();
      return;
    }

    const styleBtn = (e.target as HTMLElement)?.closest?.('[data-style]') as HTMLElement | null;
    if (styleBtn) {
      selectedStyle = styleBtn.dataset.style as EntryStyle;
      syncStyleUI();
      if (!entries.length) syncEntriesUI();
      return;
    }

    const everyBtn = (e.target as HTMLElement)?.closest?.('[data-every]') as HTMLElement | null;
    if (everyBtn) {
      const n = Number(everyBtn.dataset.every);
      if (Number.isFinite(n)) void saveSettingsPatch({ autoEvery: n });
      return;
    }

    const copyBtn = (e.target as HTMLElement)?.closest?.('[data-copy]') as HTMLElement | null;
    if (copyBtn) {
      const target = entries.find((x) => x.id === copyBtn.dataset.copy);
      if (target) {
        const parts = [
          `${target.title} (${target.mood})`,
          target.salutation || '',
          target.body,
          target.signoff ? `— ${target.signoff}` : '',
          target.unspoken ? `“${target.unspoken}”` : '',
        ].filter(Boolean);
        try { await navigator.clipboard.writeText(parts.join('\n\n')); } catch {}
        copiedId = target.id;
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => { copiedId = ''; copyBtn.textContent = 'Copy'; }, 1800);
      }
      return;
    }

    const delBtn = (e.target as HTMLElement)?.closest?.('[data-del]') as HTMLElement | null;
    if (delBtn && currentChatId) {
      const entryId = delBtn.dataset.del!;
      try {
        const res = await rpc('sdry_delete', { chatId: currentChatId, entryId }, 15000);
        entries = Array.isArray(res?.entries) ? res.entries : entries.filter((x) => x.id !== entryId);
        syncEntriesUI();
      } catch (err: any) {
        errorText = err?.message || String(err);
        syncErrorUI();
      }
      return;
    }

    const actBtn = (e.target as HTMLElement)?.closest?.('[data-act]') as HTMLElement | null;
    if (!actBtn) return;

    if (actBtn.dataset.act === 'close') {
      closeJournal();
      return;
    }

    if (actBtn.dataset.act === 'toggleAuto') {
      void saveSettingsPatch({ autoEnabled: !settings.autoEnabled });
      return;
    }

    if (actBtn.dataset.act === 'clearArt') {
      customArtUrl = '';
      try { localStorage.removeItem(ART_KEY); } catch {}
      syncArtUI();
      return;
    }

    if (actBtn.dataset.act === 'write' && currentChatId && !writing) {
      writing = true;
      errorText = '';
      syncErrorUI();
      syncStyleUI();
      try {
        const res = await rpc(
          'sdry_write',
          { chatId: currentChatId, style: selectedStyle, connectionId: settings.connectionId },
          0,
        );
        if (Array.isArray(res?.entries)) entries = res.entries;
        if (typeof res?.lastAutoAtCount === 'number') lastAutoAtCount = res.lastAutoAtCount;
        syncEntriesUI();
        syncAutoUI();
      } catch (err: any) {
        errorText = err?.message || String(err);
        syncErrorUI();
      } finally {
        writing = false;
        syncStyleUI();
      }
    }
  });

  overlay.addEventListener('change', (e) => {
    const target = e.target as HTMLElement;
    if (target?.id === 'sdry_conn') {
      void saveSettingsPatch({ connectionId: (target as HTMLSelectElement).value });
      return;
    }
    if (target?.id === 'sdry_every_input') {
      const n = Math.max(3, Math.min(100, Math.round(Number((target as HTMLInputElement).value) || 15)));
      void saveSettingsPatch({ autoEvery: n });
      return;
    }
    if (target?.id === 'sdry_auto_style') {
      void saveSettingsPatch({ autoStyle: (target as HTMLSelectElement).value as EntryStyle });
      return;
    }
    if (target?.id === 'sdry_art_file') {
      const inp = target as HTMLInputElement;
      if (!inp.files?.[0]) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          customArtUrl = reader.result;
          try { localStorage.setItem(ART_KEY, customArtUrl); } catch {}
          syncArtUI();
        }
      };
      reader.readAsDataURL(inp.files[0]);
    }
  });

  // Listen to Lumiverse chat switches and finished generations (for Auto-Write)
  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const u1 = ctx.events.on('CHAT_SWITCHED', (p: any) => {
      currentChatId = p?.chatId || null;
      entries = [];
      chatInfo = null;
      hasUnreadAuto = false;
      if (currentChatId) void loadJournal();
      else syncAll();
    });
    if (typeof u1 === 'function') unsubs.push(u1);

    const u2 = ctx.events.on('GENERATION_ENDED', (p: any) => {
      const cid = p?.chatId || currentChatId || detectChatIdFromUrl();
      if (!cid) return;
      currentChatId = cid;
      if (!settings.autoEnabled) return;

      void rpc('sdry_check_auto', { chatId: cid }, 0)
        .then((res) => {
          if (typeof res?.messageCount === 'number' && chatInfo) {
            chatInfo.messageCount = res.messageCount;
          }
          if (typeof res?.lastAutoAtCount === 'number') {
            lastAutoAtCount = res.lastAutoAtCount;
          }
          if (res?.triggered && Array.isArray(res.entries)) {
            entries = res.entries;
            if (!isOpen) hasUnreadAuto = true;
            syncEntriesUI();
          }
          syncAutoUI();
        })
        .catch(() => {});
    });
    if (typeof u2 === 'function') unsubs.push(u2);
  }

  currentChatId = detectChatIdFromUrl();
  syncAll();
  if (currentChatId) void loadJournal();

  return () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    unsubBackend?.();
    for (const u of unsubs) u();
    for (const [, entry] of pending) entry.reject(new Error('Extension unloaded'));
    pending.clear();
    pill.remove();
    overlay.remove();
    styleEl.remove();
    tab.destroy?.();
  };
}
