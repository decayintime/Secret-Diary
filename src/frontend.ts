/**
 * Secret Diary — Lumiverse Spindle Frontend (v1.2.0)
 *
 * - Lives directly in the Chat Composer bar via `ctx.ui.registerInputBarAction` (zero sidebar tabs!)
 * - Optional floating mini-pill (default Off, toggleable inside Diary Settings)
 * - Pure, uncluttered journal view with a clean gear (⚙) button in the header to flip into Settings
 * - 4 themes (Baroque, Modern, Noir, Rose) + true-black (#000000) AMOLED mode for every theme
 * - Book Page-Turn mode (with swipe gestures & chapter pills) + Scroll mode + Roman-numeral Chapters
 * - Prompt Injection toggle (Found the Diary / Private Continuity) + 1-tap 📌 Pin to Prompt per entry
 */

const QUILL_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/>' +
  '<line x1="16" y1="8" x2="2" y2="22"/>' +
  '<line x1="17.5" y1="15" x2="9" y2="15"/>' +
  '</svg>';

const CLOSE_SVG =
  '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">' +
  '<path d="M18 6 6 18M6 6l12 12"/>' +
  '</svg>';

const GEAR_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="12" cy="12" r="3"/>' +
  '<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' +
  '</svg>';

const BOOK_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5z"/>' +
  '<path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5A2.5 2.5 0 0 1 22 22V5.5z"/>' +
  '</svg>';

const SCROLL_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<line x1="4" y1="6" x2="20" y2="6"/>' +
  '<line x1="4" y1="12" x2="20" y2="12"/>' +
  '<line x1="4" y1="18" x2="20" y2="18"/>' +
  '</svg>';

const CELESTIAL_CREST_SVG = `
<svg viewBox="0 0 120 44" width="96" height="34" fill="none" xmlns="http://www.w3.org/2000/svg" class="sdry-crest">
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
type ViewMode = 'pages' | 'scroll';
type InjectMode = 'found' | 'memory';

const THEMES: Array<{ id: DiaryTheme; label: string }> = [
  { id: 'baroque', label: 'Baroque' },
  { id: 'modern', label: 'Modern' },
  { id: 'noir', label: 'Noir' },
  { id: 'rose', label: 'Rose' },
];

const STYLE_META: Record<EntryStyle, { label: string; cta: string }> = {
  diary: { label: 'Diary', cta: '✦ Write Diary Entry' },
  monologue: { label: 'Monologue', cta: '✦ Capture Monologue' },
  letter: { label: 'Unsent Letter', cta: '✦ Compose Unsent Letter' },
};

const STYLE_CSS = `
/* ---------- Optional Floating Mini-Pill ---------- */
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
  transition: transform 0.16s ease, background 0.25s ease, border-color 0.25s ease, color 0.25s ease !important;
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
#sdry_pill[data-theme="noir"] .sdry-star,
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

/* AMOLED True-Black Pill Overrides (all 4 themes) */
#sdry_pill[data-amoled="1"] {
  background: #000000 !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.85) !important;
}
#sdry_pill[data-theme="baroque"][data-amoled="1"] {
  border-color: rgba(212, 175, 106, 0.62) !important;
  color: #f3ead8 !important;
}
#sdry_pill[data-theme="baroque"][data-amoled="1"] .sdry-star { color: #d4af6a !important; }
#sdry_pill[data-theme="baroque"][data-amoled="1"] .sdry-cnt { color: #7bb3c9 !important; }
#sdry_pill[data-theme="modern"][data-amoled="1"] {
  border-color: rgba(255, 255, 255, 0.18) !important;
  color: #ffffff !important;
}
#sdry_pill[data-theme="noir"][data-amoled="1"] {
  border-color: rgba(200, 169, 110, 0.58) !important;
  color: #f4ebd9 !important;
}
#sdry_pill[data-theme="rose"][data-amoled="1"] {
  border-color: rgba(226, 141, 168, 0.6) !important;
  color: #faeef2 !important;
}
#sdry_pill[data-theme="rose"][data-amoled="1"] .sdry-star { color: #e28da8 !important; }
#sdry_pill[data-theme="rose"][data-amoled="1"] .sdry-cnt { color: #f4a9c0 !important; }

/* ---------- Pure Diary Overlay ---------- */
#sdry_overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 41100 !important;
  background: rgba(8, 8, 12, 0.74) !important;
  backdrop-filter: blur(11px) !important;
  -webkit-backdrop-filter: blur(11px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 16px !important;
  box-sizing: border-box !important;
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.22s ease, background 0.25s ease !important;
}
#sdry_overlay[data-amoled="1"] {
  background: rgba(0, 0, 0, 0.86) !important;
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
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), background 0.3s ease, color 0.26s ease, border-color 0.26s ease !important;
}
#sdry_overlay.open .sdry-book {
  transform: translateY(0) scale(1) !important;
}
@media (max-width: 600px) {
  #sdry_overlay { align-items: flex-end !important; padding: 0 !important; }
  #sdry_overlay .sdry-book {
    max-width: 100% !important;
    max-height: 92dvh !important;
    border-radius: 24px 24px 0 0 !important;
    border-bottom: 0 !important;
    padding-bottom: env(safe-area-inset-bottom, 0px) !important;
  }
}

/* ---------- 4 Theme Palettes (Standard) ---------- */
#sdry_overlay .sdry-book[data-theme="baroque"] {
  --sdry-bg: radial-gradient(ellipse at 50% 0%, rgba(255, 252, 245, 0.72) 0%, transparent 65%), linear-gradient(180deg, #f7f1e3 0%, #efe4cf 52%, #e9dbc1 100%);
  --sdry-border: #b68d40;
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.72), inset 0 0 0 4px #f7f1e3, inset 0 0 0 5px rgba(182, 141, 64, 0.45);
  --sdry-text: #2b2017;
  --sdry-muted: #6b5642;
  --sdry-kicker: #3a5d6e;
  --sdry-card: rgba(255, 252, 245, 0.78);
  --sdry-card-border: rgba(182, 141, 64, 0.42);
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
  --sdry-input-bg: rgba(255, 252, 246, 0.88);
  --sdry-rule-line: rgba(182, 141, 64, 0.12);
  --sdry-seal: #8f2d34;
  --sdry-crest-color: #9e7430;
  --sdry-crest-bg: #f3e6cf;
  --sdry-crest-moon: #2f4d5c;
  --sdry-font-head: "Cinzel", Georgia, serif;
  --sdry-font-body: "Cormorant Garamond", Georgia, serif;
  --sdry-prose-size: 17px;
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
  --sdry-input-bg: rgba(0, 0, 0, 0.35);
  --sdry-rule-line: rgba(165, 180, 252, 0.09);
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
  --sdry-input-bg: rgba(0, 0, 0, 0.45);
  --sdry-rule-line: rgba(200, 169, 110, 0.1);
  --sdry-seal: #7f2930;
  --sdry-crest-color: #c8a96e;
  --sdry-crest-bg: #111015;
  --sdry-crest-moon: #c8a96e;
  --sdry-font-head: "Cinzel", Georgia, serif;
  --sdry-font-body: "Cormorant Garamond", Georgia, serif;
  --sdry-prose-size: 17px;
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
  --sdry-input-bg: rgba(255, 255, 255, 0.88);
  --sdry-rule-line: rgba(181, 88, 119, 0.12);
  --sdry-seal: #9d3c5b;
  --sdry-crest-color: #b55877;
  --sdry-crest-bg: #fdf5f7;
  --sdry-crest-moon: #8f3e5a;
  --sdry-font-head: "Cinzel", Georgia, serif;
  --sdry-font-body: "Cormorant Garamond", Georgia, serif;
  --sdry-prose-size: 17px;
}

/* ---------- AMOLED True-Black (#000000) Variants for Every Theme ---------- */
#sdry_overlay .sdry-book[data-theme="baroque"][data-amoled="1"] {
  --sdry-bg: #000000;
  --sdry-border: rgba(212, 175, 106, 0.56);
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.96), inset 0 0 0 4px #000000, inset 0 0 0 5px rgba(212, 175, 106, 0.24);
  --sdry-text: #f3ead8;
  --sdry-muted: rgba(243, 234, 216, 0.58);
  --sdry-kicker: #7bb3c9;
  --sdry-card: #050505;
  --sdry-card-border: rgba(212, 175, 106, 0.28);
  --sdry-chip-bg: #080808;
  --sdry-chip-on-bg: linear-gradient(135deg, #2d4e5e, #1d3642);
  --sdry-chip-on-txt: #f7f1e3;
  --sdry-cta-bg: linear-gradient(135deg, #d4af6a 0%, #b08438 100%);
  --sdry-cta-txt: #000000;
  --sdry-cta-border: #e5c687;
  --sdry-mood-bg: rgba(123, 179, 201, 0.12);
  --sdry-mood-border: rgba(123, 179, 201, 0.36);
  --sdry-mood-txt: #a6d3e6;
  --sdry-unspoken-bg: rgba(212, 175, 106, 0.08);
  --sdry-unspoken-bar: #d4af6a;
  --sdry-input-bg: #000000;
  --sdry-rule-line: rgba(212, 175, 106, 0.11);
  --sdry-seal: #992d35;
  --sdry-crest-color: #d4af6a;
  --sdry-crest-bg: #000000;
  --sdry-crest-moon: #7bb3c9;
}
#sdry_overlay .sdry-book[data-theme="modern"][data-amoled="1"] {
  --sdry-bg: #000000;
  --sdry-border: rgba(255, 255, 255, 0.16);
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.96);
  --sdry-text: #ffffff;
  --sdry-muted: rgba(255, 255, 255, 0.54);
  --sdry-kicker: #a5b4fc;
  --sdry-card: #060608;
  --sdry-card-border: rgba(255, 255, 255, 0.11);
  --sdry-chip-bg: #0a0a0e;
  --sdry-chip-on-bg: linear-gradient(135deg, rgba(129, 140, 248, 0.34), rgba(244, 114, 182, 0.3));
  --sdry-chip-on-txt: #ffffff;
  --sdry-cta-bg: linear-gradient(135deg, #818cf8 0%, #f472b6 100%);
  --sdry-cta-txt: #000000;
  --sdry-cta-border: transparent;
  --sdry-mood-bg: rgba(129, 140, 248, 0.14);
  --sdry-mood-border: rgba(129, 140, 248, 0.36);
  --sdry-mood-txt: #c7d2fe;
  --sdry-unspoken-bg: rgba(244, 114, 182, 0.08);
  --sdry-unspoken-bar: #f472b6;
  --sdry-input-bg: #000000;
  --sdry-rule-line: rgba(255, 255, 255, 0.07);
  --sdry-seal: #ec4899;
  --sdry-crest-color: #a5b4fc;
  --sdry-crest-bg: #000000;
  --sdry-crest-moon: #f472b6;
}
#sdry_overlay .sdry-book[data-theme="noir"][data-amoled="1"] {
  --sdry-bg: #000000;
  --sdry-border: rgba(200, 169, 110, 0.52);
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.98), inset 0 0 0 4px #000000, inset 0 0 0 5px rgba(200, 169, 110, 0.22);
  --sdry-text: #f4ebd9;
  --sdry-muted: rgba(244, 235, 217, 0.52);
  --sdry-kicker: #c8a96e;
  --sdry-card: #040404;
  --sdry-card-border: rgba(200, 169, 110, 0.24);
  --sdry-chip-bg: #080808;
  --sdry-chip-on-bg: rgba(200, 169, 110, 0.24);
  --sdry-chip-on-txt: #faeed5;
  --sdry-cta-bg: linear-gradient(135deg, #c8a96e 0%, #9f7d41 100%);
  --sdry-cta-txt: #000000;
  --sdry-cta-border: #d8be88;
  --sdry-mood-bg: rgba(200, 169, 110, 0.11);
  --sdry-mood-border: rgba(200, 169, 110, 0.36);
  --sdry-mood-txt: #e6cb95;
  --sdry-unspoken-bg: rgba(200, 169, 110, 0.07);
  --sdry-unspoken-bar: #c8a96e;
  --sdry-input-bg: #000000;
  --sdry-rule-line: rgba(200, 169, 110, 0.09);
  --sdry-seal: #7f2930;
  --sdry-crest-color: #c8a96e;
  --sdry-crest-bg: #000000;
  --sdry-crest-moon: #c8a96e;
}
#sdry_overlay .sdry-book[data-theme="rose"][data-amoled="1"] {
  --sdry-bg: #000000;
  --sdry-border: rgba(226, 141, 168, 0.52);
  --sdry-shadow: 0 24px 70px rgba(0, 0, 0, 0.96), inset 0 0 0 4px #000000, inset 0 0 0 5px rgba(226, 141, 168, 0.22);
  --sdry-text: #faeef2;
  --sdry-muted: rgba(250, 238, 242, 0.56);
  --sdry-kicker: #e28da8;
  --sdry-card: #060405;
  --sdry-card-border: rgba(226, 141, 168, 0.26);
  --sdry-chip-bg: #0a0608;
  --sdry-chip-on-bg: linear-gradient(135deg, #c25e7f, #943d5a);
  --sdry-chip-on-txt: #fff7f9;
  --sdry-cta-bg: linear-gradient(135deg, #e28da8 0%, #bf6280 100%);
  --sdry-cta-txt: #000000;
  --sdry-cta-border: #f0adc2;
  --sdry-mood-bg: rgba(226, 141, 168, 0.13);
  --sdry-mood-border: rgba(226, 141, 168, 0.36);
  --sdry-mood-txt: #f5b6cb;
  --sdry-unspoken-bg: rgba(226, 141, 168, 0.08);
  --sdry-unspoken-bar: #e28da8;
  --sdry-input-bg: #000000;
  --sdry-rule-line: rgba(226, 141, 168, 0.1);
  --sdry-seal: #b53b60;
  --sdry-crest-color: #e28da8;
  --sdry-crest-bg: #000000;
  --sdry-crest-moon: #e28da8;
}

#sdry_overlay .sdry-book {
  background: var(--sdry-bg) !important;
  border: 1.5px solid var(--sdry-border) !important;
  box-shadow: var(--sdry-shadow) !important;
  color: var(--sdry-text) !important;
  font-family: var(--sdry-font-body) !important;
}

#sdry_overlay .sdry-corners {
  position: absolute !important;
  inset: 0 !important;
  pointer-events: none !important;
  z-index: 1 !important;
  opacity: 0 !important;
  transition: opacity 0.3s ease !important;
}
#sdry_overlay .sdry-book[data-theme="baroque"]:not(.has-custom-art) .sdry-corners { opacity: 0.9 !important; }
#sdry_overlay .sdry-book[data-theme="baroque"][data-amoled="1"]:not(.has-custom-art) .sdry-corners { opacity: 0.42 !important; }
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
#sdry_overlay .sdry-book.has-custom-art[data-theme="noir"] .sdry-custom-art,
#sdry_overlay .sdry-book.has-custom-art[data-amoled="1"] .sdry-custom-art {
  mix-blend-mode: screen !important;
  opacity: 0.22 !important;
}

#sdry_overlay .sdry-topbar {
  position: relative !important;
  z-index: 3 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 16px 18px 8px !important;
  gap: 8px !important;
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
}
#sdry_overlay .sdry-head-txt { min-width: 0 !important; }
#sdry_overlay .sdry-kicker {
  font-family: var(--sdry-font-head) !important;
  font-size: 9.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.14em !important;
  text-transform: uppercase !important;
  color: var(--sdry-kicker) !important;
}
#sdry_overlay .sdry-char-title {
  font-family: var(--sdry-font-head) !important;
  font-size: 16.5px !important;
  font-weight: 700 !important;
  color: var(--sdry-text) !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
#sdry_overlay .sdry-top-btns {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
  flex: none !important;
}
#sdry_overlay .sdry-icon-btn {
  width: 32px !important;
  height: 32px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-card) !important;
  color: var(--sdry-text) !important;
  display: grid !important;
  place-items: center !important;
  cursor: pointer !important;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.14s ease !important;
}
#sdry_overlay .sdry-icon-btn:active { transform: scale(0.93) !important; }
#sdry_overlay .sdry-icon-btn.on {
  background: var(--sdry-chip-on-bg) !important;
  color: var(--sdry-chip-on-txt) !important;
  border-color: var(--sdry-border) !important;
}

#sdry_overlay .sdry-body {
  position: relative !important;
  z-index: 3 !important;
  padding: 2px 16px 20px !important;
  overflow-y: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 11px !important;
  -webkit-overflow-scrolling: touch !important;
}
#sdry_overlay .sdry-pane {
  display: none !important;
  flex-direction: column !important;
  gap: 11px !important;
}
#sdry_overlay .sdry-pane.on {
  display: flex !important;
}

/* Active Prompt Injection Banner */
#sdry_overlay .sdry-inject-bar {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 7px 11px !important;
  border-radius: 11px !important;
  background: var(--sdry-mood-bg) !important;
  border: 1px solid var(--sdry-mood-border) !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 11.5px !important;
  font-weight: 600 !important;
  color: var(--sdry-mood-txt) !important;
}
#sdry_overlay .sdry-inject-off {
  padding: 3px 8px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-mood-border) !important;
  background: transparent !important;
  color: inherit !important;
  font-size: 10.5px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  flex: none !important;
}

#sdry_overlay .sdry-crest-row {
  display: flex !important;
  justify-content: center !important;
  color: var(--sdry-crest-color) !important;
  margin: -2px 0 -4px !important;
  max-height: 36px !important;
  overflow: hidden !important;
  transition: opacity 0.25s ease, max-height 0.25s ease !important;
}
#sdry_overlay .sdry-book[data-theme="modern"] .sdry-crest-row {
  max-height: 0 !important;
  opacity: 0 !important;
  margin: 0 !important;
}

/* Pure Composer Bar */
#sdry_overlay .sdry-composer {
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 14px !important;
  padding: 10px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}
#sdry_overlay .sdry-styles {
  display: grid !important;
  grid-template-columns: repeat(3, 1fr) !important;
  gap: 6px !important;
}
#sdry_overlay .sdry-style-btn {
  padding: 7px 6px !important;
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
#sdry_overlay .sdry-write-btn {
  width: 100% !important;
  padding: 10px 14px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-cta-border) !important;
  background: var(--sdry-cta-bg) !important;
  color: var(--sdry-cta-txt) !important;
  font-family: var(--sdry-font-head) !important;
  font-size: 11.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  text-transform: uppercase !important;
  cursor: pointer !important;
  transition: transform 0.14s ease, opacity 0.2s ease !important;
}
#sdry_overlay .sdry-write-btn:active:not(:disabled) { transform: scale(0.98) !important; }
#sdry_overlay .sdry-write-btn:disabled { opacity: 0.5 !important; cursor: not-allowed !important; }

/* ---------- In-Modal Settings Pane (Hidden Until ⚙ Tapped) ---------- */
#sdry_overlay .sdry-set-card {
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 14px !important;
  padding: 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
}
#sdry_overlay .sdry-set-kicker {
  font-size: 10px !important;
  font-weight: 800 !important;
  letter-spacing: 0.1em !important;
  text-transform: uppercase !important;
  color: var(--sdry-kicker) !important;
}
#sdry_overlay .sdry-set-field {
  display: flex !important;
  flex-direction: column !important;
  gap: 5px !important;
}
#sdry_overlay .sdry-set-lbl {
  font-size: 11.5px !important;
  font-weight: 600 !important;
  color: var(--sdry-text) !important;
}
#sdry_overlay .sdry-set-note {
  font-size: 11px !important;
  color: var(--sdry-muted) !important;
  line-height: 1.38 !important;
}
#sdry_overlay .sdry-set-row {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
}
#sdry_overlay .sdry-seg4 {
  display: grid !important;
  grid-template-columns: repeat(4, 1fr) !important;
  gap: 4px !important;
}
#sdry_overlay .sdry-seg2 {
  display: grid !important;
  grid-template-columns: 1fr 1fr !important;
  gap: 6px !important;
}
#sdry_overlay .sdry-presets {
  display: flex !important;
  align-items: center !important;
  gap: 5px !important;
}
#sdry_overlay .sdry-set-chip {
  flex: 1 !important;
  padding: 6px 6px !important;
  border-radius: 8px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-chip-bg) !important;
  color: var(--sdry-muted) !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  cursor: pointer !important;
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease !important;
}
#sdry_overlay .sdry-set-chip.on {
  background: var(--sdry-chip-on-bg) !important;
  color: var(--sdry-chip-on-txt) !important;
  border-color: var(--sdry-border) !important;
}
#sdry_overlay .sdry-select,
#sdry_overlay .sdry-num {
  width: 100% !important;
  padding: 8px 10px !important;
  border-radius: 9px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-input-bg) !important;
  color: var(--sdry-text) !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  outline: none !important;
}
#sdry_overlay .sdry-num {
  width: 60px !important;
  text-align: center !important;
  padding: 6px !important;
}
#sdry_overlay .sdry-switch {
  width: 40px !important;
  height: 22px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-chip-bg) !important;
  position: relative !important;
  cursor: pointer !important;
  flex: none !important;
  transition: background 0.2s ease, border-color 0.2s ease !important;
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
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease !important;
}
#sdry_overlay .sdry-switch.on {
  background: var(--sdry-chip-on-bg) !important;
  border-color: var(--sdry-border) !important;
}
#sdry_overlay .sdry-switch.on::after {
  transform: translateX(18px) !important;
  background: var(--sdry-chip-on-txt) !important;
}

/* ---------- Chapters & Book Page-Turn Controls ---------- */
#sdry_overlay .sdry-chapter-div {
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 2px !important;
  padding: 10px 6px 4px !important;
  text-align: center !important;
}
#sdry_overlay .sdry-chapter-line {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  width: 100% !important;
  font-family: var(--sdry-font-head) !important;
  font-size: 12px !important;
  font-weight: 700 !important;
  letter-spacing: 0.16em !important;
  text-transform: uppercase !important;
  color: var(--sdry-kicker) !important;
}
#sdry_overlay .sdry-chapter-line::before,
#sdry_overlay .sdry-chapter-line::after {
  content: "" !important;
  flex: 1 !important;
  height: 1px !important;
  background: linear-gradient(90deg, transparent, var(--sdry-card-border), transparent) !important;
}
#sdry_overlay .sdry-chapter-sub {
  font-size: 12px !important;
  font-style: italic !important;
  color: var(--sdry-muted) !important;
}

#sdry_overlay .sdry-ch-pills {
  display: flex !important;
  gap: 6px !important;
  overflow-x: auto !important;
  padding-bottom: 2px !important;
  scrollbar-width: none !important;
}
#sdry_overlay .sdry-ch-pills::-webkit-scrollbar { display: none !important; }
#sdry_overlay .sdry-ch-pill {
  flex: none !important;
  padding: 4px 10px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-chip-bg) !important;
  color: var(--sdry-muted) !important;
  font-family: var(--sdry-font-head) !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  cursor: pointer !important;
  transition: background 0.2s ease, color 0.2s ease !important;
}
#sdry_overlay .sdry-ch-pill.on {
  background: var(--sdry-chip-on-bg) !important;
  color: var(--sdry-chip-on-txt) !important;
  border-color: var(--sdry-border) !important;
}

#sdry_overlay .sdry-page-stage {
  perspective: 1200px !important;
  touch-action: pan-y !important;
}
@keyframes sdry-turn-next {
  from { opacity: 0; transform: translateX(22px) rotateY(-8deg); }
  to   { opacity: 1; transform: none; }
}
@keyframes sdry-turn-prev {
  from { opacity: 0; transform: translateX(-22px) rotateY(8deg); }
  to   { opacity: 1; transform: none; }
}
#sdry_overlay .sdry-page-frame.turn-next { animation: sdry-turn-next 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important; }
#sdry_overlay .sdry-page-frame.turn-prev { animation: sdry-turn-prev 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important; }

#sdry_overlay .sdry-pager {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding-top: 6px !important;
}
#sdry_overlay .sdry-page-btn {
  padding: 7px 14px !important;
  border-radius: 999px !important;
  border: 1px solid var(--sdry-card-border) !important;
  background: var(--sdry-card) !important;
  color: var(--sdry-text) !important;
  font-family: var(--sdry-font-head) !important;
  font-size: 10.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  cursor: pointer !important;
}
#sdry_overlay .sdry-page-btn:disabled { opacity: 0.3 !important; cursor: default !important; }
#sdry_overlay .sdry-page-num {
  font-family: var(--sdry-font-head) !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  color: var(--sdry-muted) !important;
  text-align: center !important;
}

/* ---------- 3 Distinct Entry Cards ---------- */
#sdry_overlay .sdry-entries {
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
}
#sdry_overlay .sdry-entry {
  position: relative !important;
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 14px !important;
  padding: 16px 15px 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
}
#sdry_overlay .sdry-entry.is-diary .sdry-prose {
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent 26px,
    var(--sdry-rule-line, rgba(182, 141, 64, 0.1)) 27px
  ) !important;
  line-height: 27px !important;
}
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
#sdry_overlay .sdry-entry.is-letter .sdry-entry-head { padding-right: 34px !important; }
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
  justify-content: space-between !important;
  gap: 8px !important;
  padding-top: 2px !important;
}
#sdry_overlay .sdry-foot-right {
  display: flex !important;
  align-items: center !important;
  gap: 6px !important;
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
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease !important;
}
#sdry_overlay .sdry-mini-btn.pin.on {
  background: var(--sdry-chip-on-bg) !important;
  border-color: var(--sdry-border) !important;
  color: var(--sdry-chip-on-txt) !important;
}
#sdry_overlay .sdry-mini-btn.del {
  color: #e16a76 !important;
  border-color: rgba(225, 106, 118, 0.35) !important;
}
#sdry_overlay .sdry-empty {
  text-align: center !important;
  padding: 24px 12px !important;
  font-size: 15.5px !important;
  font-style: italic !important;
  color: var(--sdry-muted) !important;
}
#sdry_overlay .sdry-err {
  padding: 9px 12px !important;
  border-radius: 10px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 12px !important;
  background: rgba(225, 106, 118, 0.12) !important;
  border: 1px solid rgba(225, 106, 118, 0.4) !important;
  color: #e16a76 !important;
}
`;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatShortDay(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function toRoman(num: number): string {
  const map: Array<[number, string]> = [
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let n = Math.max(1, Math.floor(num));
  let out = '';
  for (const [val, sym] of map) {
    while (n >= val) { out += sym; n -= val; }
  }
  return out;
}

const POS_KEY = 'sdry_pill_pos_v1';
const HIDE_KEY = 'sdry_pill_hidden_v2';
const ART_KEY = 'sdry_custom_art_v1';
const THEME_KEY = 'sdry_theme_v1';
const AMOLED_KEY = 'sdry_amoled_v1';
const VIEW_KEY = 'sdry_view_mode_v1';
const CHAPTER_KEY = 'sdry_chapter_size_v1';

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

  // ---------- Local UI Preferences ----------
  let activeTheme: DiaryTheme = 'baroque';
  try {
    const saved = localStorage.getItem(THEME_KEY) as DiaryTheme | null;
    if (saved && THEMES.some((t) => t.id === saved)) activeTheme = saved;
  } catch {}

  let amoledMode = false;
  try {
    amoledMode = localStorage.getItem(AMOLED_KEY) === '1';
  } catch {}

  let viewMode: ViewMode = 'pages';
  try {
    const v = localStorage.getItem(VIEW_KEY);
    if (v === 'scroll' || v === 'pages') viewMode = v;
  } catch {}

  let chapterSize = 5;
  try {
    const c = Number(localStorage.getItem(CHAPTER_KEY));
    if (Number.isFinite(c) && c >= 2 && c <= 20) chapterSize = Math.round(c);
  } catch {}

  let customArtUrl = '';
  try { customArtUrl = localStorage.getItem(ART_KEY) || ''; } catch {}

  // Default hidden since Secret Diary now lives cleanly in the Chat Composer
  let pillHidden = true;
  try {
    if (localStorage.getItem(HIDE_KEY) === '0') pillHidden = false;
  } catch {}

  // ---------- App State ----------
  let currentChatId: string | null = null;
  let entries: any[] = [];
  let chatInfo: any = null;
  let connections: Array<{ id: string; name: string; provider: string; model: string; isDefault: boolean }> = [];
  let settings = { connectionId: '', autoEnabled: false, autoEvery: 15, autoStyle: 'diary' as EntryStyle };
  let meta = { lastAutoAtCount: 0, injectEnabled: false, injectMode: 'found' as InjectMode, pinnedIds: [] as string[] };
  let selectedStyle: EntryStyle = 'diary';
  let writing = false;
  let errorText = '';
  let copiedId = '';
  let hasUnreadAuto = false;
  let isOpen = false;
  let showSettings = false;
  let currentPageIdx = 0;
  let turnDir: 'next' | 'prev' | '' = '';

  // ---------- Register Native Composer / Input Bar Action (Zero Sidebar Tabs!) ----------
  let composerAction: any = null;
  let unsubActionClick: (() => void) | null = null;
  if (typeof ctx.ui?.registerInputBarAction === 'function') {
    composerAction = ctx.ui.registerInputBarAction({
      id: 'secret_diary',
      label: 'Secret Diary',
      iconSvg: QUILL_ICON_SVG,
      enabled: true,
    });
    const u = composerAction.onClick?.(() => openJournal());
    if (typeof u === 'function') unsubActionClick = u;
  }

  // ---------- Optional Floating Mini-Pill ----------
  document.getElementById('sdry_pill')?.remove();
  const pill = document.createElement('button');
  pill.id = 'sdry_pill';
  pill.type = 'button';
  pill.title = 'Open Secret Diary';
  pill.dataset.theme = activeTheme;
  pill.dataset.amoled = amoledMode ? '1' : '0';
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

  // ---------- Pure Diary Modal Shell ----------
  document.getElementById('sdry_overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'sdry_overlay';
  overlay.dataset.amoled = amoledMode ? '1' : '0';
  overlay.innerHTML = `
    <div class="sdry-book" id="sdry_book" data-theme="${activeTheme}" data-amoled="${amoledMode ? '1' : '0'}">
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
            <div class="sdry-kicker" id="sdry_kicker">Secret Journal</div>
            <div class="sdry-char-title" id="sdry_char_title">Secret Diary</div>
          </div>
        </div>
        <div class="sdry-top-btns">
          <button type="button" class="sdry-icon-btn" id="sdry_view_toggle" data-act="toggleView" title="Switch Reading Mode"></button>
          <button type="button" class="sdry-icon-btn" id="sdry_gear_btn" data-act="toggleSettings" title="Diary Settings">${GEAR_SVG}</button>
          <button type="button" class="sdry-icon-btn" data-act="close" title="Close">${CLOSE_SVG}</button>
        </div>
      </div>

      <div class="sdry-body">
        <!-- Pane 1: Pure Journal View -->
        <div class="sdry-pane on" id="sdry_pane_read">
          <div class="sdry-crest-row">${CELESTIAL_CREST_SVG}</div>
          <div class="sdry-inject-bar" id="sdry_inject_bar" style="display:none;"></div>

          <div class="sdry-composer" id="sdry_composer" style="display:none;">
            <div class="sdry-styles">
              ${(['diary', 'monologue', 'letter'] as EntryStyle[]).map((st) => `
                <button type="button" class="sdry-style-btn${selectedStyle === st ? ' on' : ''}" data-style="${st}">${STYLE_META[st].label}</button>
              `).join('')}
            </div>
            <button type="button" class="sdry-write-btn" id="sdry_write_btn" data-act="write">${STYLE_META[selectedStyle].cta}</button>
          </div>

          <div class="sdry-err" id="sdry_err" style="display:none;"></div>
          <div class="sdry-entries" id="sdry_entries"></div>
        </div>

        <!-- Pane 2: Settings View (Opens only when ⚙ is tapped) -->
        <div class="sdry-pane" id="sdry_pane_settings"></div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const bookEl = overlay.querySelector('#sdry_book') as HTMLElement;
  const customArtEl = overlay.querySelector('#sdry_custom_art') as HTMLElement;
  const avEl = overlay.querySelector('#sdry_av') as HTMLImageElement;
  const kickerEl = overlay.querySelector('#sdry_kicker') as HTMLElement;
  const charTitleEl = overlay.querySelector('#sdry_char_title') as HTMLElement;
  const viewToggleBtn = overlay.querySelector('#sdry_view_toggle') as HTMLButtonElement;
  const gearBtn = overlay.querySelector('#sdry_gear_btn') as HTMLButtonElement;
  const readPaneEl = overlay.querySelector('#sdry_pane_read') as HTMLElement;
  const settingsPaneEl = overlay.querySelector('#sdry_pane_settings') as HTMLElement;
  const injectBarEl = overlay.querySelector('#sdry_inject_bar') as HTMLElement;
  const composerEl = overlay.querySelector('#sdry_composer') as HTMLElement;
  const writeBtnEl = overlay.querySelector('#sdry_write_btn') as HTMLButtonElement;
  const errEl = overlay.querySelector('#sdry_err') as HTMLElement;
  const entriesEl = overlay.querySelector('#sdry_entries') as HTMLElement;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeJournal();
  });
  const onKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      if (showSettings) { showSettings = false; syncPaneUI(); }
      else closeJournal();
      return;
    }
    if (!showSettings && viewMode === 'pages' && entries.length > 1) {
      if (e.key === 'ArrowLeft') turnPage(-1);
      else if (e.key === 'ArrowRight') turnPage(1);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Touch swipe left/right inside Book Page-Turn mode
  let swipeStartX = 0;
  let swipeStartY = 0;
  entriesEl.addEventListener('touchstart', (e) => {
    if (showSettings || viewMode !== 'pages' || e.touches.length !== 1) return;
    swipeStartX = e.touches[0].clientX;
    swipeStartY = e.touches[0].clientY;
  }, { passive: true });
  entriesEl.addEventListener('touchend', (e) => {
    if (showSettings || viewMode !== 'pages' || !swipeStartX || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    const dy = e.changedTouches[0].clientY - swipeStartY;
    swipeStartX = 0;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      turnPage(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  function detectChatIdFromUrl(): string | null {
    const m = location.pathname.match(/\/chats?\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : null;
  }

  // ---------- Fine-Grained UI Sync ----------
  function syncPillAndComposer() {
    pill.dataset.theme = activeTheme;
    pill.dataset.amoled = amoledMode ? '1' : '0';
    const count = entries.length;
    if (composerAction?.setLabel) {
      const tags: string[] = [];
      if (count > 0) tags.push(`${count}`);
      if (meta.injectEnabled) tags.push('Injected');
      composerAction.setLabel(tags.length ? `Secret Diary (${tags.join(' · ')})` : 'Secret Diary');
    }
    pill.innerHTML = `
      <span class="sdry-star">✦</span>
      <span>Diary</span>
      ${count > 0 ? `<span class="sdry-cnt">· ${count}</span>` : ''}
      ${hasUnreadAuto ? `<i class="sdry-new-dot"></i>` : ''}
    `;
    if (!pillHidden) placePill();
  }

  function syncThemeUI() {
    const amoledFlag = amoledMode ? '1' : '0';
    bookEl.dataset.theme = activeTheme;
    bookEl.dataset.amoled = amoledFlag;
    overlay.dataset.amoled = amoledFlag;
    syncPillAndComposer();
  }

  function syncArtUI() {
    if (customArtUrl) {
      bookEl.classList.add('has-custom-art');
      customArtEl.style.backgroundImage = `url('${customArtUrl}')`;
    } else {
      bookEl.classList.remove('has-custom-art');
      customArtEl.style.backgroundImage = '';
    }
  }

  function syncPaneUI() {
    readPaneEl.classList.toggle('on', !showSettings);
    settingsPaneEl.classList.toggle('on', showSettings);
    gearBtn.classList.toggle('on', showSettings);
    kickerEl.textContent = showSettings ? 'Journal Settings' : 'Secret Journal';
    if (showSettings) renderSettingsPane();
  }

  function syncViewUI() {
    viewToggleBtn.innerHTML = viewMode === 'pages' ? SCROLL_ICON_SVG : BOOK_ICON_SVG;
    viewToggleBtn.title = viewMode === 'pages' ? 'Switch to Scroll Mode' : 'Switch to Book Page-Turn Mode';
  }

  function syncStyleUI() {
    overlay.querySelectorAll('[data-style]').forEach((b) => {
      b.classList.toggle('on', (b as HTMLElement).dataset.style === selectedStyle);
    });
    writeBtnEl.textContent = writing ? 'Dipping the Quill…' : STYLE_META[selectedStyle].cta;
    writeBtnEl.disabled = writing || !connections.length;
  }

  function syncInjectBar() {
    if (currentChatId && meta.injectEnabled) {
      const modeLbl = meta.injectMode === 'found' ? 'Found Diary' : 'Private Memory';
      const countLbl = meta.pinnedIds.length > 0
        ? `${meta.pinnedIds.length} pinned`
        : `latest ${Math.min(3, entries.length || 3)}`;
      injectBarEl.innerHTML = `
        <span>✦ Injecting into chat · <b>${modeLbl}</b> (${countLbl})</span>
        <button type="button" class="sdry-inject-off" data-act="injectOff">Turn Off</button>
      `;
      injectBarEl.style.display = 'flex';
    } else {
      injectBarEl.style.display = 'none';
    }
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
    syncViewUI();
    syncStyleUI();
    syncInjectBar();
  }

  function syncErrorUI() {
    if (errorText) {
      errEl.textContent = errorText;
      errEl.style.display = 'block';
    } else if (!connections.length && currentChatId) {
      errEl.textContent = 'No connection profile set. Tap ⚙ above to check your Lumiverse connections.';
      errEl.style.display = 'block';
    } else {
      errEl.style.display = 'none';
    }
  }

  function renderSettingsPane() {
    const connBlock = !connections.length
      ? `<p class="sdry-set-note" style="color:#e16a76;">No Lumiverse connections found yet. Add an API connection in <b>Settings → Connections</b> first.</p>`
      : `
        <select class="sdry-select" id="sdry_set_conn">
          <option value="" ${!settings.connectionId ? 'selected' : ''}>Active / Default Connection</option>
          ${connections.map((c) => {
            const sub = c.provider && c.model ? ` (${c.provider} / ${c.model})` : c.model ? ` (${c.model})` : '';
            return `<option value="${esc(c.id)}" ${settings.connectionId === c.id ? 'selected' : ''}>${esc(c.name + sub)}${c.isDefault ? ' ★' : ''}</option>`;
          }).join('')}
        </select>
      `;

    let autoStatusText = 'Disabled · Entries are written only when you tap Write.';
    if (settings.autoEnabled && currentChatId && chatInfo?.messageCount) {
      const diff = Math.max(0, chatInfo.messageCount - meta.lastAutoAtCount);
      const remaining = Math.max(1, settings.autoEvery - diff);
      autoStatusText = `Active · Next auto-${STYLE_META[settings.autoStyle].label.toLowerCase()} in ~${remaining} ${remaining === 1 ? 'message' : 'messages'}.`;
    } else if (settings.autoEnabled) {
      autoStatusText = `Active · Auto-writes a ${STYLE_META[settings.autoStyle].label.toLowerCase()} every ${settings.autoEvery} messages.`;
    }

    settingsPaneEl.innerHTML = `
      <div class="sdry-set-card">
        <span class="sdry-set-kicker">Prompt Injection (This Chat)</span>
        <div class="sdry-set-row">
          <span class="sdry-set-lbl">Inject diary into chat prompt</span>
          <button type="button" class="sdry-switch${meta.injectEnabled ? ' on' : ''}" data-set-act="toggleInject" aria-label="Toggle Prompt Injection"></button>
        </div>
        <div class="sdry-set-field">
          <span class="sdry-set-lbl">Injection Mode</span>
          <div class="sdry-seg2">
            <button type="button" class="sdry-set-chip${meta.injectMode === 'found' ? ' on' : ''}" data-inject-mode="found">🔎 Found the Diary</button>
            <button type="button" class="sdry-set-chip${meta.injectMode === 'memory' ? ' on' : ''}" data-inject-mode="memory">💭 Private Memory</button>
          </div>
        </div>
        <p class="sdry-set-note">
          ${meta.injectMode === 'found'
            ? 'Lets you roleplay finding or confronting the character about these exact pages. Pin specific pages with 📌 Inject, or it uses the latest 3.'
            : 'Subtly feeds the character their own private thoughts as inner continuity without announcing them.'}
        </p>
        ${meta.pinnedIds.length > 0
          ? `<div class="sdry-set-row"><span class="sdry-set-note">${meta.pinnedIds.length} specific ${meta.pinnedIds.length === 1 ? 'page' : 'pages'} pinned.</span><button type="button" class="sdry-mini-btn" data-set-act="clearPins">Clear Pins</button></div>`
          : ''}
      </div>

      <div class="sdry-set-card">
        <span class="sdry-set-kicker">Appearance & Reading</span>
        <div class="sdry-set-field">
          <span class="sdry-set-lbl">Journal Theme</span>
          <div class="sdry-seg4">
            ${THEMES.map((t) => `<button type="button" class="sdry-set-chip${activeTheme === t.id ? ' on' : ''}" data-set-theme="${t.id}">${t.label}</button>`).join('')}
          </div>
        </div>
        <div class="sdry-set-row">
          <span class="sdry-set-lbl">AMOLED True Black</span>
          <button type="button" class="sdry-switch${amoledMode ? ' on' : ''}" data-set-act="toggleAmoled" aria-label="Toggle AMOLED True Black"></button>
        </div>
        <p class="sdry-set-note">Pure #000000 canvas tailored to your active theme — saves OLED battery and cuts night glare.</p>
        <div class="sdry-set-field">
          <span class="sdry-set-lbl">Reading Mode</span>
          <div class="sdry-seg2">
            <button type="button" class="sdry-set-chip${viewMode === 'pages' ? ' on' : ''}" data-set-view="pages">📖 Book Pages</button>
            <button type="button" class="sdry-set-chip${viewMode === 'scroll' ? ' on' : ''}" data-set-view="scroll">📜 Scroll</button>
          </div>
        </div>
        <div class="sdry-set-field">
          <span class="sdry-set-lbl">Entries Per Chapter</span>
          <div class="sdry-presets">
            ${[3, 5, 7, 10].map((n) => `<button type="button" class="sdry-set-chip${chapterSize === n ? ' on' : ''}" data-set-chap="${n}">${n}</button>`).join('')}
          </div>
        </div>
        <div class="sdry-set-row">
          <span class="sdry-set-lbl">Show Floating Mini-Pill</span>
          <button type="button" class="sdry-switch${!pillHidden ? ' on' : ''}" data-set-act="togglePill" aria-label="Toggle Floating Pill"></button>
        </div>
      </div>

      <div class="sdry-set-card">
        <span class="sdry-set-kicker">Connection Profile</span>
        ${connBlock}
      </div>

      <div class="sdry-set-card">
        <span class="sdry-set-kicker">Auto-Write</span>
        <div class="sdry-set-row">
          <span class="sdry-set-lbl">Auto-write every N messages</span>
          <button type="button" class="sdry-switch${settings.autoEnabled ? ' on' : ''}" data-set-act="toggleAuto" aria-label="Toggle Auto-Write"></button>
        </div>
        <div class="sdry-set-field">
          <span class="sdry-set-lbl">Message Interval</span>
          <div class="sdry-presets">
            ${[5, 10, 15, 25].map((n) => `<button type="button" class="sdry-set-chip${settings.autoEvery === n ? ' on' : ''}" data-set-every="${n}">${n}</button>`).join('')}
            <input type="number" class="sdry-num" id="sdry_set_every" min="3" max="100" value="${settings.autoEvery}" />
          </div>
        </div>
        <div class="sdry-set-field">
          <span class="sdry-set-lbl">Auto-Write Format</span>
          <select class="sdry-select" id="sdry_set_autostyle">
            <option value="diary" ${settings.autoStyle === 'diary' ? 'selected' : ''}>Private Diary</option>
            <option value="monologue" ${settings.autoStyle === 'monologue' ? 'selected' : ''}>Unspoken Monologue</option>
            <option value="letter" ${settings.autoStyle === 'letter' ? 'selected' : ''}>Unsent Letter</option>
          </select>
        </div>
        <p class="sdry-set-note">${esc(autoStatusText)}</p>
      </div>

      <div class="sdry-set-card">
        <span class="sdry-set-kicker">Custom Page Art</span>
        <p class="sdry-set-note">Upload any cloud or cherub frame image. White backgrounds blend transparently on light themes.</p>
        <div class="sdry-set-row" style="justify-content:flex-start;">
          <label class="sdry-mini-btn" style="cursor:pointer;">
            Choose Image
            <input type="file" id="sdry_set_art" accept="image/*" style="display:none;" />
          </label>
          ${customArtUrl ? `<button type="button" class="sdry-mini-btn del" data-set-act="clearArt">Reset</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderEntryCard(e: any, pageNum: number): string {
    const st: EntryStyle = e.style === 'monologue' || e.style === 'letter' ? e.style : 'diary';
    const metaTag = st === 'monologue' ? 'Unspoken Monologue' : st === 'letter' ? 'Unsent Letter' : 'Private Diary';
    const autoTag = e.auto ? ' · Auto' : '';
    const isPinned = meta.injectEnabled && meta.pinnedIds.includes(e.id);
    const pinBtn = `<button type="button" class="sdry-mini-btn pin${isPinned ? ' on' : ''}" data-pin="${esc(e.id)}" title="Pin this page into the chat prompt">${isPinned ? '📌 Injected' : '📌 Inject'}</button>`;

    if (st === 'monologue') {
      return `
        <article class="sdry-entry is-monologue">
          <div class="sdry-entry-head">
            <div>
              <div class="sdry-entry-title">${esc(e.title)}</div>
              <div class="sdry-entry-meta">Page ${pageNum} · ${metaTag}${autoTag} · ${esc(formatDate(e.createdAt))}</div>
            </div>
            <span class="sdry-mood">${esc(e.mood)}</span>
          </div>
          <div class="sdry-quote-mark">“</div>
          <div class="sdry-prose">${esc(e.body)}</div>
          ${e.unspoken ? `<div class="sdry-unspoken"><small>Held Back</small>${esc(e.unspoken)}</div>` : ''}
          <div class="sdry-entry-foot">
            ${pinBtn}
            <div class="sdry-foot-right">
              <button type="button" class="sdry-mini-btn" data-copy="${esc(e.id)}">${copiedId === e.id ? 'Copied ✓' : 'Copy'}</button>
              <button type="button" class="sdry-mini-btn del" data-del="${esc(e.id)}">Erase</button>
            </div>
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
              <div class="sdry-entry-meta">Page ${pageNum} · ${metaTag}${autoTag} · ${esc(formatDate(e.createdAt))}</div>
            </div>
            <span class="sdry-mood">${esc(e.mood)}</span>
          </div>
          ${e.salutation ? `<div class="sdry-salutation">${esc(e.salutation)}</div>` : ''}
          <div class="sdry-prose">${esc(e.body)}</div>
          ${e.signoff ? `<div class="sdry-signoff">— ${esc(e.signoff)}</div>` : ''}
          ${e.unspoken ? `<div class="sdry-unspoken"><small>P.S.</small>${esc(e.unspoken)}</div>` : ''}
          <div class="sdry-entry-foot">
            ${pinBtn}
            <div class="sdry-foot-right">
              <button type="button" class="sdry-mini-btn" data-copy="${esc(e.id)}">${copiedId === e.id ? 'Copied ✓' : 'Copy'}</button>
              <button type="button" class="sdry-mini-btn del" data-del="${esc(e.id)}">Burn Letter</button>
            </div>
          </div>
        </article>
      `;
    }

    return `
      <article class="sdry-entry is-diary">
        <div class="sdry-entry-head">
          <div>
            <div class="sdry-entry-title">${esc(e.title)}</div>
            <div class="sdry-entry-meta">Page ${pageNum} · ${metaTag}${autoTag} · ${esc(formatDate(e.createdAt))}</div>
          </div>
          <span class="sdry-mood">${esc(e.mood)}</span>
        </div>
        <div class="sdry-prose">${esc(e.body)}</div>
        ${e.unspoken ? `<div class="sdry-unspoken"><small>Left Unsaid</small>“${esc(e.unspoken)}”</div>` : ''}
        <div class="sdry-entry-foot">
          ${pinBtn}
          <div class="sdry-foot-right">
            <button type="button" class="sdry-mini-btn" data-copy="${esc(e.id)}">${copiedId === e.id ? 'Copied ✓' : 'Copy'}</button>
            <button type="button" class="sdry-mini-btn del" data-del="${esc(e.id)}">Tear Page</button>
          </div>
        </div>
      </article>
    `;
  }

  function buildChapters(chrono: any[]) {
    const chapters: Array<{ index: number; roman: string; startPage: number; endPage: number; items: Array<{ entry: any; pageNum: number }> }> = [];
    for (let i = 0; i < chrono.length; i += chapterSize) {
      const chIdx = Math.floor(i / chapterSize) + 1;
      const slice = chrono.slice(i, i + chapterSize).map((entry, k) => ({ entry, pageNum: i + k + 1 }));
      chapters.push({
        index: chIdx,
        roman: toRoman(chIdx),
        startPage: i + 1,
        endPage: i + slice.length,
        items: slice,
      });
    }
    return chapters;
  }

  function turnPage(delta: number) {
    if (!entries.length) return;
    const next = Math.max(0, Math.min(entries.length - 1, currentPageIdx + delta));
    if (next === currentPageIdx) return;
    turnDir = delta > 0 ? 'next' : 'prev';
    currentPageIdx = next;
    syncEntriesUI();
  }

  function syncEntriesUI() {
    if (!currentChatId) {
      entriesEl.innerHTML = `<div class="sdry-empty">Open a roleplay chat to unlock its private journal pages.</div>`;
      syncPillAndComposer();
      return;
    }

    if (!entries.length) {
      entriesEl.innerHTML = `<div class="sdry-empty">No pages written yet. Tap <b>${esc(STYLE_META[selectedStyle].cta)}</b> above to capture what ${esc(chatInfo?.characterName || 'they')} kept hidden.</div>`;
      syncPillAndComposer();
      return;
    }

    const chrono = [...entries].reverse();
    const chapters = buildChapters(chrono);
    currentPageIdx = Math.max(0, Math.min(chrono.length - 1, currentPageIdx));

    if (viewMode === 'pages') {
      const activeEntry = chrono[currentPageIdx];
      const pageNum = currentPageIdx + 1;
      const chIndex = Math.floor(currentPageIdx / chapterSize) + 1;
      const chRoman = toRoman(chIndex);
      const isChapterOpener = currentPageIdx % chapterSize === 0;
      const chObj = chapters[chIndex - 1];
      const spanTxt = chObj
        ? chObj.startPage === chObj.endPage ? `Page ${chObj.startPage}` : `Pages ${chObj.startPage}–${chObj.endPage}`
        : '';

      const chBar = chapters.length > 1
        ? `<div class="sdry-ch-pills">${chapters.map((c) => `
            <button type="button" class="sdry-ch-pill${c.index === chIndex ? ' on' : ''}" data-jump-ch="${c.startPage - 1}">Ch. ${c.roman}</button>
          `).join('')}</div>`
        : '';

      const openerHtml = isChapterOpener
        ? `<div class="sdry-chapter-div"><div class="sdry-chapter-line">Chapter ${chRoman}</div><div class="sdry-chapter-sub">${spanTxt}</div></div>`
        : '';

      const animClass = turnDir === 'next' ? ' turn-next' : turnDir === 'prev' ? ' turn-prev' : '';
      turnDir = '';

      entriesEl.innerHTML = `
        ${chBar}
        <div class="sdry-page-stage">
          <div class="sdry-page-frame${animClass}">
            ${openerHtml}
            ${renderEntryCard(activeEntry, pageNum)}
          </div>
        </div>
        <div class="sdry-pager">
          <button type="button" class="sdry-page-btn" data-page="-1" ${currentPageIdx === 0 ? 'disabled' : ''}>‹ Prev</button>
          <span class="sdry-page-num">Ch. ${chRoman} · Page ${pageNum} of ${chrono.length}</span>
          <button type="button" class="sdry-page-btn" data-page="1" ${currentPageIdx >= chrono.length - 1 ? 'disabled' : ''}>Next ›</button>
        </div>
      `;
    } else {
      const html = [...chapters]
        .reverse()
        .map((ch) => {
          const firstTs = ch.items[0]?.entry?.createdAt;
          const lastTs = ch.items[ch.items.length - 1]?.entry?.createdAt;
          const dateSpan = firstTs && lastTs
            ? formatShortDay(firstTs) === formatShortDay(lastTs)
              ? formatShortDay(firstTs)
              : `${formatShortDay(firstTs)} – ${formatShortDay(lastTs)}`
            : '';
          const pageSpan = ch.startPage === ch.endPage ? `Page ${ch.startPage}` : `Pages ${ch.startPage}–${ch.endPage}`;
          const cards = [...ch.items].reverse().map(({ entry, pageNum }) => renderEntryCard(entry, pageNum)).join('');
          return `
            <div class="sdry-chapter-div">
              <div class="sdry-chapter-line">Chapter ${ch.roman}</div>
              <div class="sdry-chapter-sub">${pageSpan}${dateSpan ? ` · ${dateSpan}` : ''}</div>
            </div>
            ${cards}
          `;
        })
        .join('');
      entriesEl.innerHTML = html;
    }

    syncPillAndComposer();
  }

  function syncAll() {
    syncThemeUI();
    syncArtUI();
    syncHeaderUI();
    syncErrorUI();
    syncEntriesUI();
    if (showSettings) renderSettingsPane();
  }

  async function saveSettingsPatch(patch: Partial<typeof settings>) {
    settings = { ...settings, ...patch };
    if (showSettings) renderSettingsPane();
    try {
      const res = await rpc('sdry_save_settings', { settings: patch, chatId: currentChatId || '' }, 12000);
      if (res?.settings) settings = res.settings;
      if (res?.meta) meta = { ...meta, ...res.meta };
      if (showSettings) renderSettingsPane();
    } catch (err: any) {
      errorText = err?.message || String(err);
      syncErrorUI();
    }
  }

  async function saveInjectPatch(patch: Partial<typeof meta>) {
    if (!currentChatId) return;
    meta = { ...meta, ...patch };
    syncInjectBar();
    syncPillAndComposer();
    syncEntriesUI();
    if (showSettings) renderSettingsPane();
    try {
      const res = await rpc('sdry_set_inject', { chatId: currentChatId, ...patch }, 12000);
      if (res?.meta) meta = { ...meta, ...res.meta };
      syncAll();
    } catch (err: any) {
      errorText = err?.message || String(err);
      syncErrorUI();
    }
  }

  async function loadJournal(jumpToLatest = true) {
    if (!currentChatId) currentChatId = detectChatIdFromUrl();
    try {
      const res = await rpc('sdry_load', { chatId: currentChatId || '' }, 15000);
      entries = Array.isArray(res?.entries) ? res.entries : [];
      chatInfo = res?.info || null;
      connections = Array.isArray(res?.connections) ? res.connections : [];
      if (res?.settings) settings = { ...settings, ...res.settings };
      if (res?.meta) meta = { ...meta, ...res.meta };
      if (jumpToLatest && entries.length) currentPageIdx = entries.length - 1;
      errorText = '';
    } catch (err: any) {
      errorText = err?.message || String(err);
    }
    syncAll();
  }

  function openJournal() {
    isOpen = true;
    showSettings = false;
    hasUnreadAuto = false;
    if (entries.length) currentPageIdx = entries.length - 1;
    turnDir = '';
    overlay.classList.add('open');
    syncPaneUI();
    syncAll();
    void loadJournal(true);
  }

  function closeJournal() {
    isOpen = false;
    overlay.classList.remove('open');
  }

  // ---------- Modal Click & Change Delegation ----------
  overlay.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;

    // Settings pane buttons
    const themeBtn = target?.closest?.('[data-set-theme]') as HTMLElement | null;
    if (themeBtn) {
      activeTheme = themeBtn.dataset.setTheme as DiaryTheme;
      try { localStorage.setItem(THEME_KEY, activeTheme); } catch {}
      syncThemeUI();
      renderSettingsPane();
      return;
    }

    const viewBtn = target?.closest?.('[data-set-view]') as HTMLElement | null;
    if (viewBtn) {
      viewMode = viewBtn.dataset.setView as ViewMode;
      try { localStorage.setItem(VIEW_KEY, viewMode); } catch {}
      turnDir = '';
      syncViewUI();
      syncEntriesUI();
      renderSettingsPane();
      return;
    }

    const chapBtn = target?.closest?.('[data-set-chap]') as HTMLElement | null;
    if (chapBtn) {
      chapterSize = Number(chapBtn.dataset.setChap) || 5;
      try { localStorage.setItem(CHAPTER_KEY, String(chapterSize)); } catch {}
      syncEntriesUI();
      renderSettingsPane();
      return;
    }

    const everyBtn = target?.closest?.('[data-set-every]') as HTMLElement | null;
    if (everyBtn) {
      const n = Number(everyBtn.dataset.setEvery);
      if (Number.isFinite(n)) void saveSettingsPatch({ autoEvery: n });
      return;
    }

    const injModeBtn = target?.closest?.('[data-inject-mode]') as HTMLElement | null;
    if (injModeBtn) {
      const mode = injModeBtn.dataset.injectMode === 'memory' ? 'memory' : 'found';
      void saveInjectPatch({ injectMode: mode, injectEnabled: true });
      return;
    }

    const setActBtn = target?.closest?.('[data-set-act]') as HTMLElement | null;
    if (setActBtn) {
      const a = setActBtn.dataset.setAct;
      if (a === 'toggleInject') {
        void saveInjectPatch({ injectEnabled: !meta.injectEnabled });
      } else if (a === 'clearPins') {
        void saveInjectPatch({ pinnedIds: [] });
      } else if (a === 'toggleAuto') {
        void saveSettingsPatch({ autoEnabled: !settings.autoEnabled });
      } else if (a === 'toggleAmoled') {
        amoledMode = !amoledMode;
        try { localStorage.setItem(AMOLED_KEY, amoledMode ? '1' : '0'); } catch {}
        syncThemeUI();
        renderSettingsPane();
      } else if (a === 'togglePill') {
        pillHidden = !pillHidden;
        pill.hidden = pillHidden;
        try { localStorage.setItem(HIDE_KEY, pillHidden ? '1' : '0'); } catch {}
        syncPillAndComposer();
        renderSettingsPane();
      } else if (a === 'clearArt') {
        customArtUrl = '';
        try { localStorage.removeItem(ART_KEY); } catch {}
        syncArtUI();
        renderSettingsPane();
      }
      return;
    }

    // Pure Journal view buttons
    const styleBtn = target?.closest?.('[data-style]') as HTMLElement | null;
    if (styleBtn) {
      selectedStyle = styleBtn.dataset.style as EntryStyle;
      syncStyleUI();
      if (!entries.length) syncEntriesUI();
      return;
    }

    const pageBtn = target?.closest?.('[data-page]') as HTMLElement | null;
    if (pageBtn) {
      turnPage(Number(pageBtn.dataset.page) || 0);
      return;
    }

    const jumpBtn = target?.closest?.('[data-jump-ch]') as HTMLElement | null;
    if (jumpBtn) {
      const idx = Number(jumpBtn.dataset.jumpCh);
      if (Number.isFinite(idx) && idx !== currentPageIdx) {
        turnDir = idx > currentPageIdx ? 'next' : 'prev';
        currentPageIdx = idx;
        syncEntriesUI();
      }
      return;
    }

    const pinBtn = target?.closest?.('[data-pin]') as HTMLElement | null;
    if (pinBtn && currentChatId) {
      const entryId = pinBtn.dataset.pin!;
      try {
        const res = await rpc('sdry_toggle_pin', { chatId: currentChatId, entryId }, 12000);
        if (res?.meta) meta = { ...meta, ...res.meta };
        syncAll();
      } catch (err: any) {
        errorText = err?.message || String(err);
        syncErrorUI();
      }
      return;
    }

    const copyBtn = target?.closest?.('[data-copy]') as HTMLElement | null;
    if (copyBtn) {
      const item = entries.find((x) => x.id === copyBtn.dataset.copy);
      if (item) {
        const parts = [
          `${item.title} (${item.mood})`,
          item.salutation || '',
          item.body,
          item.signoff ? `— ${item.signoff}` : '',
          item.unspoken ? `“${item.unspoken}”` : '',
        ].filter(Boolean);
        try { await navigator.clipboard.writeText(parts.join('\n\n')); } catch {}
        copiedId = item.id;
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => { copiedId = ''; copyBtn.textContent = 'Copy'; }, 1800);
      }
      return;
    }

    const delBtn = target?.closest?.('[data-del]') as HTMLElement | null;
    if (delBtn && currentChatId) {
      const entryId = delBtn.dataset.del!;
      try {
        const res = await rpc('sdry_delete', { chatId: currentChatId, entryId }, 15000);
        entries = Array.isArray(res?.entries) ? res.entries : entries.filter((x) => x.id !== entryId);
        if (res?.meta) meta = { ...meta, ...res.meta };
        currentPageIdx = Math.max(0, Math.min(entries.length - 1, currentPageIdx));
        syncAll();
      } catch (err: any) {
        errorText = err?.message || String(err);
        syncErrorUI();
      }
      return;
    }

    const actBtn = target?.closest?.('[data-act]') as HTMLElement | null;
    if (!actBtn) return;

    if (actBtn.dataset.act === 'close') {
      closeJournal();
    } else if (actBtn.dataset.act === 'toggleSettings') {
      showSettings = !showSettings;
      syncPaneUI();
    } else if (actBtn.dataset.act === 'toggleView') {
      showSettings = false;
      viewMode = viewMode === 'pages' ? 'scroll' : 'pages';
      try { localStorage.setItem(VIEW_KEY, viewMode); } catch {}
      turnDir = '';
      syncPaneUI();
      syncViewUI();
      syncEntriesUI();
    } else if (actBtn.dataset.act === 'injectOff') {
      void saveInjectPatch({ injectEnabled: false });
    } else if (actBtn.dataset.act === 'write' && currentChatId && !writing) {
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
        if (Array.isArray(res?.entries)) {
          entries = res.entries;
          currentPageIdx = Math.max(0, entries.length - 1);
          turnDir = 'next';
        }
        if (res?.meta) meta = { ...meta, ...res.meta };
        syncAll();
      } catch (err: any) {
        errorText = err?.message || String(err);
        syncErrorUI();
      } finally {
        writing = false;
        syncStyleUI();
      }
    }
  });

  overlay.addEventListener('change', (e: Event) => {
    const target = e.target as HTMLElement;
    if (target?.id === 'sdry_set_conn') {
      void saveSettingsPatch({ connectionId: (target as HTMLSelectElement).value });
    } else if (target?.id === 'sdry_set_every') {
      const n = Math.max(3, Math.min(100, Math.round(Number((target as HTMLInputElement).value) || 15)));
      void saveSettingsPatch({ autoEvery: n });
    } else if (target?.id === 'sdry_set_autostyle') {
      void saveSettingsPatch({ autoStyle: (target as HTMLSelectElement).value as EntryStyle });
    } else if (target?.id === 'sdry_set_art') {
      const inp = target as HTMLInputElement;
      if (!inp.files?.[0]) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          customArtUrl = reader.result;
          try { localStorage.setItem(ART_KEY, customArtUrl); } catch {}
          syncArtUI();
          renderSettingsPane();
        }
      };
      reader.readAsDataURL(inp.files[0]);
    }
  });

  // Subscribe to Lumiverse chat switches and finished generations (Auto-Write)
  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const u1 = ctx.events.on('CHAT_SWITCHED', (p: any) => {
      currentChatId = p?.chatId || null;
      entries = [];
      chatInfo = null;
      meta = { lastAutoAtCount: 0, injectEnabled: false, injectMode: 'found', pinnedIds: [] };
      hasUnreadAuto = false;
      currentPageIdx = 0;
      if (currentChatId) void loadJournal(true);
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
          if (res?.meta) meta = { ...meta, ...res.meta };
          if (res?.triggered && Array.isArray(res.entries)) {
            entries = res.entries;
            currentPageIdx = Math.max(0, entries.length - 1);
            if (!isOpen) hasUnreadAuto = true;
            syncAll();
          }
        })
        .catch(() => {});
    });
    if (typeof u2 === 'function') unsubs.push(u2);
  }

  currentChatId = detectChatIdFromUrl();
  syncAll();
  if (currentChatId) void loadJournal(true);

  return () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    unsubBackend?.();
    unsubActionClick?.();
    composerAction?.destroy?.();
    for (const [, entry] of pending) entry.reject(new Error('Extension unloaded'));
    pending.clear();
    pill.remove();
    overlay.remove();
    styleEl.remove();
  };
}
