/**
 * Secret Diary — Lumiverse Spindle Frontend
 *
 * Features:
 * - Connection Profile selector (pick any Lumiverse model/profile for diary entries)
 * - 4 built-in themes: Baroque (gilded parchment & clouds), Modern (dark glass),
 *   Noir (obsidian & champagne gold Tarot vibe), and Rose (blush stationery)
 * - Optional Custom Frame upload with `mix-blend-mode: multiply` for white-bg art
 * - Draggable 26px floating mini-pill that adapts to your chosen theme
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
      <path d="M22 16 C32 10 44 14 40 24 C36 32 24 28 28 21" stroke="#b68d40" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M58 10 C68 6 78 11 73 19 C69 25 60 22 63 16" stroke="#c9a255" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="92" cy="14" r="2" fill="#d4af6a"/>
      <circle cx="14" cy="40" r="2" fill="#d4af6a"/>
    </svg>`,
  );

const FONT_LINK =
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&display=swap';

type DiaryTheme = 'baroque' | 'modern' | 'noir' | 'rose';
const THEMES: Array<{ id: DiaryTheme; label: string }> = [
  { id: 'baroque', label: 'Baroque' },
  { id: 'modern', label: 'Modern' },
  { id: 'noir', label: 'Noir' },
  { id: 'rose', label: 'Rose' },
];

const STYLE_CSS = `
/* ---------- Floating Mini-Pill (Theme-Adaptive) ---------- */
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
  transition: transform 0.15s ease !important;
}
#sdry_pill[hidden] { display: none !important; }
#sdry_pill:active { transform: scale(0.95) !important; }
#sdry_pill .sdry-star { font-size: 11px !important; line-height: 1 !important; }
#sdry_pill .sdry-cnt { font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important; font-size: 10.5px !important; font-weight: 800 !important; }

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

/* ---------- Base Overlay & Sheet ---------- */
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
  animation: sdry-fade 0.18s ease !important;
}
#sdry_overlay[hidden] { display: none !important; }
#sdry_overlay *, #sdry_overlay *::before, #sdry_overlay *::after {
  box-sizing: border-box !important;
  margin: 0;
  padding: 0;
}
@keyframes sdry-fade { from { opacity: 0; } to { opacity: 1; } }

#sdry_overlay .sdry-book {
  position: relative !important;
  width: 100% !important;
  max-width: 440px !important;
  max-height: 90dvh !important;
  display: flex !important;
  flex-direction: column !important;
  border-radius: 22px !important;
  overflow: hidden !important;
  animation: sdry-rise 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
@keyframes sdry-rise {
  from { opacity: 0; transform: translateY(18px) scale(0.97); }
  to { opacity: 1; transform: none; }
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
  --sdry-card: rgba(255, 252, 245, 0.76);
  --sdry-card-border: rgba(182, 141, 64, 0.45);
  --sdry-input-bg: rgba(255, 252, 246, 0.85);
  --sdry-chip-bg: rgba(255, 252, 246, 0.65);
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

/* Baroque cloud corners (shown on Baroque theme when no custom image is set) */
#sdry_overlay .sdry-corner {
  position: absolute !important;
  width: 150px !important;
  height: 100px !important;
  background: url("${CORNER_SVG_URI}") no-repeat center / contain !important;
  pointer-events: none !important;
  z-index: 1 !important;
  opacity: 0.9 !important;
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
  opacity: 0.85 !important;
  pointer-events: none !important;
  z-index: 1 !important;
}
#sdry_overlay .sdry-book[data-theme="modern"] .sdry-custom-art,
#sdry_overlay .sdry-book[data-theme="noir"] .sdry-custom-art {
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
  font-size: 16px !important;
  font-weight: 700 !important;
  color: var(--sdry-text) !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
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

/* Theme Switcher Strip */
#sdry_overlay .sdry-themes {
  display: grid !important;
  grid-template-columns: repeat(4, 1fr) !important;
  gap: 5px !important;
  padding: 3px !important;
  border-radius: 11px !important;
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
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
  transition: all 0.15s ease !important;
}
#sdry_overlay .sdry-theme-btn.on {
  background: var(--sdry-chip-on-bg) !important;
  color: var(--sdry-chip-on-txt) !important;
}

#sdry_overlay .sdry-crest-row {
  display: flex !important;
  justify-content: center !important;
  color: var(--sdry-crest-color) !important;
  margin: -4px 0 -4px !important;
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
}
#sdry_overlay .sdry-conn-wrap {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
}
#sdry_overlay .sdry-conn-lbl {
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 10.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  text-transform: uppercase !important;
  color: var(--sdry-muted) !important;
}
#sdry_overlay .sdry-select {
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
}
#sdry_overlay .sdry-style-btn.on {
  background: var(--sdry-chip-on-bg) !important;
  border-color: var(--sdry-border) !important;
  color: var(--sdry-chip-on-txt) !important;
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
}
#sdry_overlay .sdry-write-btn:disabled {
  opacity: 0.5 !important;
  cursor: not-allowed !important;
}

/* Entries */
#sdry_overlay .sdry-entry {
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 14px !important;
  padding: 15px 15px 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
}
#sdry_overlay .sdry-entry-head {
  display: flex !important;
  align-items: flex-start !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding-bottom: 8px !important;
  border-bottom: 1px solid var(--sdry-card-border) !important;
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

/* Custom Frame Art Picker */
#sdry_overlay .sdry-art-box {
  background: var(--sdry-card) !important;
  border: 1px solid var(--sdry-card-border) !important;
  border-radius: 12px !important;
  padding: 10px 12px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 12px !important;
  color: var(--sdry-muted) !important;
}
#sdry_overlay .sdry-art-box summary {
  cursor: pointer !important;
  font-size: 11.5px !important;
  font-weight: 700 !important;
  color: var(--sdry-kicker) !important;
}
#sdry_overlay .sdry-art-controls {
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
  margin-top: 8px !important;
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

  // ---------- Theme State ----------
  let activeTheme: DiaryTheme = 'baroque';
  try {
    const saved = localStorage.getItem(THEME_KEY) as DiaryTheme | null;
    if (saved && THEMES.some((t) => t.id === saved)) activeTheme = saved;
  } catch {}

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

  // ---------- Journal Overlay ----------
  document.getElementById('sdry_overlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'sdry_overlay';
  overlay.hidden = true;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeJournal();
  });
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !overlay.hidden) closeJournal();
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
          Open your character's private journal (Baroque, Modern, Noir, or Rose) and choose any Lumiverse connection profile to write entries.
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
    if (btn.dataset.tabAct === 'open') {
      openJournal();
    } else if (btn.dataset.tabAct === 'togglePill') {
      pillHidden = !pillHidden;
      pill.hidden = pillHidden;
      try { localStorage.setItem(HIDE_KEY, pillHidden ? '1' : '0'); } catch {}
      if (!pillHidden) placePill();
      renderTab();
    }
  });

  // ---------- State ----------
  let currentChatId: string | null = null;
  let entries: any[] = [];
  let chatInfo: any = null;
  let connections: Array<{ id: string; name: string; provider: string; model: string; isDefault: boolean }> = [];
  let selectedConnectionId = '';
  let selectedStyle: 'diary' | 'monologue' | 'letter' = 'diary';
  let writing = false;
  let errorText = '';
  let copiedId = '';
  let customArtUrl = '';
  try { customArtUrl = localStorage.getItem(ART_KEY) || ''; } catch {}

  function detectChatIdFromUrl(): string | null {
    const m = location.pathname.match(/\/chats?\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : null;
  }

  function updatePill() {
    pill.dataset.theme = activeTheme;
    const count = entries.length;
    tab.setBadge?.(count > 0 ? String(count) : null);
    pill.innerHTML = count > 0
      ? `<span class="sdry-star">✦</span><span>Diary</span><span class="sdry-cnt">· ${count}</span>`
      : `<span class="sdry-star">✦</span><span>Diary</span>`;
    placePill();
  }

  function renderJournal() {
    updatePill();
    if (overlay.hidden) return;

    const charName = chatInfo?.characterName || 'Secret Diary';
    const avHtml = chatInfo?.characterImageId
      ? `<img class="sdry-av" src="/api/v1/images/${encodeURIComponent(chatInfo.characterImageId)}" alt="" />`
      : '';

    const artLayer = customArtUrl
      ? `<div class="sdry-custom-art" style="background-image:url('${esc(customArtUrl)}')"></div>`
      : activeTheme === 'baroque'
        ? `<div class="sdry-corner tl"></div><div class="sdry-corner tr"></div><div class="sdry-corner bl"></div><div class="sdry-corner br"></div>`
        : '';

    const themeBarHtml = `
      <div class="sdry-themes">
        ${THEMES.map((t) => `<button type="button" class="sdry-theme-btn${activeTheme === t.id ? ' on' : ''}" data-theme-pick="${t.id}">${t.label}</button>`).join('')}
      </div>
    `;

    const connOptionsHtml = connections.length
      ? `
        <div class="sdry-conn-wrap">
          <span class="sdry-conn-lbl">Connection Profile</span>
          <select class="sdry-select" id="sdry_conn">
            <option value="" ${!selectedConnectionId ? 'selected' : ''}>Active / Default Connection</option>
            ${connections.map((c) => {
              const sub = c.provider && c.model ? ` (${c.provider} / ${c.model})` : c.model ? ` (${c.model})` : '';
              return `<option value="${esc(c.id)}" ${selectedConnectionId === c.id ? 'selected' : ''}>${esc(c.name + sub)}${c.isDefault ? ' ★' : ''}</option>`;
            }).join('')}
          </select>
        </div>
      `
      : `<div class="sdry-warn">No Lumiverse connections found yet. Add an API connection in <b>Settings → Connections</b> to generate entries.</div>`;

    const entriesHtml = !currentChatId
      ? `<div class="sdry-empty">Open a roleplay chat to unlock its private journal pages.</div>`
      : entries.length
        ? entries
            .map((e) => {
              const styleLabel = e.style === 'monologue' ? 'Unspoken Monologue' : e.style === 'letter' ? 'Unsent Letter' : 'Private Entry';
              return `
                <article class="sdry-entry">
                  <div class="sdry-entry-head">
                    <div>
                      <div class="sdry-entry-title">${esc(e.title)}</div>
                      <div class="sdry-entry-meta">${esc(styleLabel)} · ${esc(formatDate(e.createdAt))}</div>
                    </div>
                    <span class="sdry-mood">${esc(e.mood)}</span>
                  </div>
                  <div class="sdry-prose">${esc(e.body)}</div>
                  ${e.unspoken
                    ? `<div class="sdry-unspoken"><small>Left Unsaid</small>“${esc(e.unspoken)}”</div>`
                    : ''}
                  <div class="sdry-entry-foot">
                    <button type="button" class="sdry-mini-btn" data-copy="${esc(e.id)}">${copiedId === e.id ? 'Copied ✓' : 'Copy'}</button>
                    <button type="button" class="sdry-mini-btn del" data-del="${esc(e.id)}">Tear Page</button>
                  </div>
                </article>
              `;
            })
            .join('')
        : `<div class="sdry-empty">No pages written yet. After an intense scene, tap <b>Write Diary Entry</b> above to capture what ${esc(charName)} kept hidden.</div>`;

    overlay.innerHTML = `
      <div class="sdry-book" data-theme="${activeTheme}">
        ${artLayer}
        <div class="sdry-topbar">
          <div class="sdry-title-wrap">
            ${avHtml}
            <div class="sdry-head-txt">
              <div class="sdry-kicker">Secret Journal</div>
              <div class="sdry-char-title">${esc(charName)}</div>
            </div>
          </div>
          <button type="button" class="sdry-close" data-act="close" title="Close">${CLOSE_SVG}</button>
        </div>

        <div class="sdry-body">
          ${themeBarHtml}
          ${activeTheme !== 'modern' ? `<div class="sdry-crest-row">${CELESTIAL_CREST_SVG}</div>` : ''}

          ${currentChatId
            ? `
              <div class="sdry-composer">
                ${connOptionsHtml}
                <div class="sdry-styles">
                  <button type="button" class="sdry-style-btn${selectedStyle === 'diary' ? ' on' : ''}" data-style="diary">Diary</button>
                  <button type="button" class="sdry-style-btn${selectedStyle === 'monologue' ? ' on' : ''}" data-style="monologue">Monologue</button>
                  <button type="button" class="sdry-style-btn${selectedStyle === 'letter' ? ' on' : ''}" data-style="letter">Unsent Letter</button>
                </div>
                <button type="button" class="sdry-write-btn" data-act="write" ${writing || !connections.length ? 'disabled' : ''}>
                  ${writing ? 'Dipping the Quill…' : '✦ Write Diary Entry'}
                </button>
              </div>
            `
            : ''}

          ${errorText ? `<div class="sdry-err">${esc(errorText)}</div>` : ''}
          ${entriesHtml}

          <details class="sdry-art-box">
            <summary>✦ Custom Background Art (Cloud / Cherub Overlay)</summary>
            <div class="sdry-art-controls">
              <p>Upload any JPG or PNG frame (like your cloud or cherub art). On light themes white backgrounds blend transparently automatically.</p>
              <div class="sdry-art-row">
                <label class="sdry-mini-btn" style="cursor:pointer;">
                  Choose Image
                  <input type="file" id="sdry_art_file" accept="image/*" style="display:none;" />
                </label>
                ${customArtUrl ? `<button type="button" class="sdry-mini-btn del" data-act="clearArt">Reset to Default</button>` : ''}
              </div>
            </div>
          </details>
        </div>
      </div>
    `;
  }

  async function loadJournal() {
    if (!currentChatId) currentChatId = detectChatIdFromUrl();
    try {
      const res = await rpc('sdry_load', { chatId: currentChatId || '' }, 15000);
      entries = Array.isArray(res?.entries) ? res.entries : [];
      chatInfo = res?.info || null;
      connections = Array.isArray(res?.connections) ? res.connections : [];
      if (typeof res?.connectionId === 'string') selectedConnectionId = res.connectionId;
      errorText = '';
    } catch (err: any) {
      errorText = err?.message || String(err);
    }
    renderJournal();
  }

  function openJournal() {
    overlay.hidden = false;
    renderJournal();
    void loadJournal();
  }

  function closeJournal() {
    overlay.hidden = true;
  }

  overlay.addEventListener('click', async (e) => {
    const themeBtn = (e.target as HTMLElement)?.closest?.('[data-theme-pick]') as HTMLElement | null;
    if (themeBtn) {
      activeTheme = themeBtn.dataset.themePick as DiaryTheme;
      try { localStorage.setItem(THEME_KEY, activeTheme); } catch {}
      renderJournal();
      return;
    }

    const styleBtn = (e.target as HTMLElement)?.closest?.('[data-style]') as HTMLElement | null;
    if (styleBtn) {
      selectedStyle = styleBtn.dataset.style as any;
      renderJournal();
      return;
    }

    const copyBtn = (e.target as HTMLElement)?.closest?.('[data-copy]') as HTMLElement | null;
    if (copyBtn) {
      const target = entries.find((x) => x.id === copyBtn.dataset.copy);
      if (target) {
        const text = `${target.title} (${target.mood})\n\n${target.body}${target.unspoken ? `\n\n“${target.unspoken}”` : ''}`;
        try { await navigator.clipboard.writeText(text); } catch {}
        copiedId = target.id;
        renderJournal();
        setTimeout(() => { copiedId = ''; if (!overlay.hidden) renderJournal(); }, 1800);
      }
      return;
    }

    const delBtn = (e.target as HTMLElement)?.closest?.('[data-del]') as HTMLElement | null;
    if (delBtn && currentChatId) {
      const entryId = delBtn.dataset.del!;
      try {
        const res = await rpc('sdry_delete', { chatId: currentChatId, entryId }, 15000);
        entries = Array.isArray(res?.entries) ? res.entries : entries.filter((x) => x.id !== entryId);
        renderJournal();
      } catch (err: any) {
        errorText = err?.message || String(err);
        renderJournal();
      }
      return;
    }

    const actBtn = (e.target as HTMLElement)?.closest?.('[data-act]') as HTMLElement | null;
    if (!actBtn) return;

    if (actBtn.dataset.act === 'close') {
      closeJournal();
      return;
    }

    if (actBtn.dataset.act === 'clearArt') {
      customArtUrl = '';
      try { localStorage.removeItem(ART_KEY); } catch {}
      renderJournal();
      return;
    }

    if (actBtn.dataset.act === 'write' && currentChatId && !writing) {
      writing = true;
      errorText = '';
      renderJournal();
      try {
        const res = await rpc(
          'sdry_write',
          { chatId: currentChatId, style: selectedStyle, connectionId: selectedConnectionId },
          0,
        );
        if (Array.isArray(res?.entries)) entries = res.entries;
      } catch (err: any) {
        errorText = err?.message || String(err);
      } finally {
        writing = false;
        renderJournal();
      }
    }
  });

  overlay.addEventListener('change', (e) => {
    const target = e.target as HTMLElement;
    if (target?.id === 'sdry_conn') {
      selectedConnectionId = (target as HTMLSelectElement).value;
      void rpc('sdry_set_connection', { connectionId: selectedConnectionId }, 10000).catch(() => {});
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
          renderJournal();
        }
      };
      reader.readAsDataURL(inp.files[0]);
    }
  });

  const unsubs: Array<() => void> = [];
  if (typeof ctx.events?.on === 'function') {
    const u = ctx.events.on('CHAT_SWITCHED', (p: any) => {
      currentChatId = p?.chatId || null;
      entries = [];
      chatInfo = null;
      if (currentChatId) void loadJournal();
      else renderJournal();
    });
    if (typeof u === 'function') unsubs.push(u);
  }

  currentChatId = detectChatIdFromUrl();
  updatePill();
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
