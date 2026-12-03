/**
 * Secret Diary — Lumiverse Spindle Frontend
 *
 * Antique baroque parchment & celestial gold aesthetic inspired by gilded
 * slate-teal clouds, renaissance cherub etchings, antique sun/moon crests,
 * and warm handwritten manuscripts.
 *
 * Supports uploading your own JPG/PNG cloud or cherub frames right inside the
 * journal settings — using `mix-blend-mode: multiply` so white backgrounds
 * blend transparently onto the parchment paper automatically!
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

// Antique Celestial Sun & Moon Crest (inspired by your gilded sun/moon engraving)
const CELESTIAL_CREST_SVG = `
<svg viewBox="0 0 120 44" width="108" height="40" fill="none" xmlns="http://www.w3.org/2000/svg" class="sdry-crest">
  <line x1="4" y1="22" x2="36" y2="22" stroke="#b68d40" stroke-width="0.9" stroke-opacity="0.7"/>
  <line x1="84" y1="22" x2="116" y2="22" stroke="#b68d40" stroke-width="0.9" stroke-opacity="0.7"/>
  <path d="M38 22 L43 19 L48 22 L43 25 Z" fill="#b68d40" fill-opacity="0.75"/>
  <path d="M72 22 L77 19 L82 22 L77 25 Z" fill="#b68d40" fill-opacity="0.75"/>
  <g transform="translate(60 22)">
    <path d="M0 -18 L2 -11 L9 -15 L5 -8 L13 -9 L7 -3 L16 0 L7 3 L13 9 L5 8 L9 15 L2 11 L0 18 L-2 11 L-9 15 L-5 8 L-13 9 L-7 3 L-16 0 L-7 -3 L-13 -9 L-5 -8 L-9 -15 L-2 -11 Z" fill="#c9a255" fill-opacity="0.32" stroke="#9e7430" stroke-width="0.8"/>
    <circle cx="0" cy="0" r="9.5" fill="#f3e6cf" stroke="#9e7430" stroke-width="1"/>
    <path d="M2 -8 A8.2 8.2 0 1 0 2 8 A6.4 6.4 0 1 1 2 -8 Z" fill="#2f4d5c" stroke="#9e7430" stroke-width="0.6"/>
    <circle cx="3.2" cy="-2.2" r="0.9" fill="#c9a255"/>
    <circle cx="4.8" cy="2.1" r="0.7" fill="#c9a255"/>
  </g>
</svg>`;

// Gilded Baroque Cloud & Filigree Corner Flourish (slate-teal & antique gold)
const CORNER_SVG_URI =
  "data:image/svg+xml;utf8," +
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

const STYLE_CSS = `
/* ---------- Floating Parchment & Gold Mini-Pill ---------- */
#sdry_pill {
  position: fixed !important;
  z-index: 3530 !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 5px !important;
  height: 26px !important;
  padding: 0 10px 0 8px !important;
  border-radius: 999px !important;
  background: linear-gradient(135deg, rgba(244, 236, 221, 0.94), rgba(232, 220, 198, 0.94)) !important;
  backdrop-filter: blur(10px) !important;
  -webkit-backdrop-filter: blur(10px) !important;
  border: 1px solid rgba(182, 141, 64, 0.72) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.42), inset 0 0 0 1px rgba(255, 250, 240, 0.55) !important;
  color: #2f2318 !important;
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 10.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.06em !important;
  cursor: pointer !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  touch-action: none !important;
  transition: transform 0.15s ease !important;
}
#sdry_pill[hidden] { display: none !important; }
#sdry_pill:active { transform: scale(0.95) !important; }
#sdry_pill .sdry-star {
  color: #a67c32 !important;
  font-size: 11px !important;
  line-height: 1 !important;
}
#sdry_pill .sdry-cnt {
  color: #3a5d6e !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 10.5px !important;
  font-weight: 800 !important;
}

/* ---------- Baroque Parchment Journal Overlay ---------- */
#sdry_overlay {
  position: fixed !important;
  inset: 0 !important;
  z-index: 41100 !important;
  background: rgba(12, 10, 8, 0.74) !important;
  backdrop-filter: blur(10px) !important;
  -webkit-backdrop-filter: blur(10px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 16px !important;
  box-sizing: border-box !important;
  animation: sdry-fade 0.2s ease !important;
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
  background:
    radial-gradient(ellipse at 50% 0%, rgba(255, 252, 245, 0.7) 0%, transparent 65%),
    radial-gradient(ellipse at 50% 100%, rgba(182, 141, 64, 0.14) 0%, transparent 60%),
    linear-gradient(180deg, #f7f1e3 0%, #efe4cf 52%, #e9dbc1 100%) !important;
  border: 1.5px solid #b68d40 !important;
  box-shadow:
    0 24px 70px rgba(0, 0, 0, 0.72),
    inset 0 0 0 4px #f7f1e3,
    inset 0 0 0 5px rgba(182, 141, 64, 0.45) !important;
  color: #2b2017 !important;
  font-family: "Cormorant Garamond", Georgia, "Times New Roman", serif !important;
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

/* Built-in gilded baroque cloud corners */
#sdry_overlay .sdry-corner {
  position: absolute !important;
  width: 155px !important;
  height: 104px !important;
  background: url("${CORNER_SVG_URI}") no-repeat center / contain !important;
  pointer-events: none !important;
  z-index: 1 !important;
  opacity: 0.92 !important;
}
#sdry_overlay .sdry-corner.tl { top: 0 !important; left: 0 !important; }
#sdry_overlay .sdry-corner.tr { top: 0 !important; right: 0 !important; transform: scaleX(-1) !important; }
#sdry_overlay .sdry-corner.bl { bottom: 0 !important; left: 0 !important; transform: scaleY(-1) !important; }
#sdry_overlay .sdry-corner.br { bottom: 0 !important; right: 0 !important; transform: scale(-1, -1) !important; }

/* Optional user-uploaded custom frame (e.g. your cloud/cherub JPGs) blended seamlessly with multiply! */
#sdry_overlay .sdry-custom-art {
  position: absolute !important;
  inset: 0 !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  mix-blend-mode: multiply !important;
  opacity: 0.88 !important;
  pointer-events: none !important;
  z-index: 1 !important;
}

#sdry_overlay .sdry-topbar {
  position: relative !important;
  z-index: 3 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 16px 18px 8px !important;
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
  border: 1.5px solid #b68d40 !important;
  box-shadow: 0 2px 8px rgba(43, 32, 23, 0.25) !important;
}
#sdry_overlay .sdry-head-txt {
  min-width: 0 !important;
}
#sdry_overlay .sdry-kicker {
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 9.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.16em !important;
  text-transform: uppercase !important;
  color: #3a5d6e !important;
}
#sdry_overlay .sdry-char-title {
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 16px !important;
  font-weight: 700 !important;
  color: #2b2017 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}

#sdry_overlay .sdry-close {
  width: 32px !important;
  height: 32px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(182, 141, 64, 0.55) !important;
  background: rgba(247, 241, 227, 0.78) !important;
  color: #4a3727 !important;
  display: grid !important;
  place-items: center !important;
  cursor: pointer !important;
  flex: none !important;
}

#sdry_overlay .sdry-body {
  position: relative !important;
  z-index: 3 !important;
  padding: 6px 18px 22px !important;
  overflow-y: auto !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 14px !important;
  -webkit-overflow-scrolling: touch !important;
}

#sdry_overlay .sdry-crest-row {
  display: flex !important;
  justify-content: center !important;
  margin: -2px 0 -4px !important;
}

/* Composer Card */
#sdry_overlay .sdry-composer {
  background: rgba(255, 251, 243, 0.68) !important;
  border: 1px solid rgba(182, 141, 64, 0.42) !important;
  border-radius: 14px !important;
  padding: 12px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  backdrop-filter: blur(4px) !important;
}
#sdry_overlay .sdry-styles {
  display: grid !important;
  grid-template-columns: repeat(3, 1fr) !important;
  gap: 6px !important;
}
#sdry_overlay .sdry-style-btn {
  padding: 7px 6px !important;
  border-radius: 9px !important;
  border: 1px solid rgba(182, 141, 64, 0.35) !important;
  background: rgba(255, 252, 246, 0.6) !important;
  color: #5b4735 !important;
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.04em !important;
  cursor: pointer !important;
  transition: all 0.16s ease !important;
}
#sdry_overlay .sdry-style-btn.on {
  background: linear-gradient(135deg, #3a5d6e, #2b4654) !important;
  border-color: #b68d40 !important;
  color: #f7f1e3 !important;
}

#sdry_overlay .sdry-write-btn {
  width: 100% !important;
  padding: 11px 16px !important;
  border-radius: 999px !important;
  border: 1px solid #8f6926 !important;
  background: linear-gradient(135deg, #c9a255 0%, #b08438 100%) !important;
  color: #1f160e !important;
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 12px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  cursor: pointer !important;
  box-shadow: 0 4px 14px rgba(143, 105, 38, 0.28) !important;
}
#sdry_overlay .sdry-write-btn:disabled {
  opacity: 0.6 !important;
  cursor: wait !important;
}

/* Diary Page Entries */
#sdry_overlay .sdry-entry {
  position: relative !important;
  background: rgba(255, 252, 245, 0.78) !important;
  border: 1px solid rgba(182, 141, 64, 0.48) !important;
  border-radius: 14px !important;
  padding: 16px 16px 14px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 10px !important;
  box-shadow: 0 4px 18px rgba(58, 43, 28, 0.08) !important;
}
#sdry_overlay .sdry-entry-head {
  display: flex !important;
  align-items: flex-start !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding-bottom: 8px !important;
  border-bottom: 1px solid rgba(182, 141, 64, 0.28) !important;
}
#sdry_overlay .sdry-entry-title {
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 14.5px !important;
  font-weight: 700 !important;
  color: #2b2017 !important;
  line-height: 1.25 !important;
}
#sdry_overlay .sdry-entry-meta {
  font-size: 12.5px !important;
  font-style: italic !important;
  color: #6b5642 !important;
  margin-top: 2px !important;
}
#sdry_overlay .sdry-mood {
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 9.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  padding: 3px 8px !important;
  border-radius: 999px !important;
  background: rgba(58, 93, 110, 0.12) !important;
  border: 1px solid rgba(58, 93, 110, 0.32) !important;
  color: #2f4d5c !important;
  flex: none !important;
}

#sdry_overlay .sdry-prose {
  font-size: 16.5px !important;
  font-weight: 500 !important;
  line-height: 1.58 !important;
  color: #2b2017 !important;
  white-space: pre-wrap !important;
}
#sdry_overlay .sdry-unspoken {
  padding: 9px 12px !important;
  border-left: 2.5px solid #b68d40 !important;
  background: rgba(182, 141, 64, 0.09) !important;
  border-radius: 0 8px 8px 0 !important;
  font-size: 15px !important;
  font-style: italic !important;
  color: #4a3727 !important;
  line-height: 1.45 !important;
}
#sdry_overlay .sdry-unspoken small {
  display: block !important;
  font-family: "Cinzel", Georgia, serif !important;
  font-style: normal !important;
  font-size: 9px !important;
  letter-spacing: 0.12em !important;
  text-transform: uppercase !important;
  color: #8f6926 !important;
  margin-bottom: 3px !important;
}

#sdry_overlay .sdry-entry-foot {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-end !important;
  gap: 8px !important;
  padding-top: 4px !important;
}
#sdry_overlay .sdry-mini-btn {
  background: transparent !important;
  border: 1px solid rgba(182, 141, 64, 0.38) !important;
  color: #5b4735 !important;
  border-radius: 8px !important;
  padding: 4px 9px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
}
#sdry_overlay .sdry-mini-btn.del {
  color: #8f3a3a !important;
  border-color: rgba(143, 58, 58, 0.3) !important;
}

#sdry_overlay .sdry-empty {
  text-align: center !important;
  padding: 20px 12px !important;
  font-size: 16px !important;
  font-style: italic !important;
  color: #6b5642 !important;
}
#sdry_overlay .sdry-err {
  padding: 9px 12px !important;
  border-radius: 10px !important;
  background: rgba(143, 58, 58, 0.1) !important;
  border: 1px solid rgba(143, 58, 58, 0.35) !important;
  color: #7a2626 !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 12px !important;
}

/* Custom Frame Art Picker (details) */
#sdry_overlay .sdry-art-box {
  background: rgba(255, 251, 243, 0.62) !important;
  border: 1px solid rgba(182, 141, 64, 0.35) !important;
  border-radius: 12px !important;
  padding: 10px 12px !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif !important;
  font-size: 12px !important;
  color: #5b4735 !important;
}
#sdry_overlay .sdry-art-box summary {
  cursor: pointer !important;
  font-family: "Cinzel", Georgia, serif !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  color: #3a5d6e !important;
}
#sdry_overlay .sdry-art-controls {
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
  margin-top: 10px !important;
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

  // ---------- Floating Draggable Mini-Pill ----------
  document.getElementById('sdry_pill')?.remove();
  const pill = document.createElement('button');
  pill.id = 'sdry_pill';
  pill.type = 'button';
  pill.title = 'Open Secret Diary';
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
          Open the gilded parchment journal to read or write your character's private, unspoken thoughts after any scene.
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
      : `<div class="sdry-corner tl"></div><div class="sdry-corner tr"></div><div class="sdry-corner bl"></div><div class="sdry-corner br"></div>`;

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
      <div class="sdry-book">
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
          <div class="sdry-crest-row">${CELESTIAL_CREST_SVG}</div>

          ${currentChatId
            ? `
              <div class="sdry-composer">
                <div class="sdry-styles">
                  <button type="button" class="sdry-style-btn${selectedStyle === 'diary' ? ' on' : ''}" data-style="diary">Diary</button>
                  <button type="button" class="sdry-style-btn${selectedStyle === 'monologue' ? ' on' : ''}" data-style="monologue">Monologue</button>
                  <button type="button" class="sdry-style-btn${selectedStyle === 'letter' ? ' on' : ''}" data-style="letter">Unsent Letter</button>
                </div>
                <button type="button" class="sdry-write-btn" data-act="write" ${writing ? 'disabled' : ''}>
                  ${writing ? 'Dipping the Quill…' : '✦ Write Diary Entry'}
                </button>
              </div>
            `
            : ''}

          ${errorText ? `<div class="sdry-err">${esc(errorText)}</div>` : ''}
          ${entriesHtml}

          <details class="sdry-art-box">
            <summary>✦ Custom Parchment Frame (Use Your Cloud / Cherub Images)</summary>
            <div class="sdry-art-controls">
              <p>Upload your cloud frame or sepia cherub image (JPG or PNG). Pure white backgrounds automatically become transparent on the parchment!</p>
              <div class="sdry-art-row">
                <label class="sdry-mini-btn" style="cursor:pointer;">
                  Choose Image
                  <input type="file" id="sdry_art_file" accept="image/*" style="display:none;" />
                </label>
                ${customArtUrl ? `<button type="button" class="sdry-mini-btn del" data-act="clearArt">Reset to Default Clouds</button>` : ''}
              </div>
            </div>
          </details>
        </div>
      </div>
    `;
  }

  async function loadJournal() {
    if (!currentChatId) currentChatId = detectChatIdFromUrl();
    if (!currentChatId) {
      entries = [];
      chatInfo = null;
      renderJournal();
      return;
    }
    try {
      const res = await rpc('sdry_load', { chatId: currentChatId }, 15000);
      entries = Array.isArray(res?.entries) ? res.entries : [];
      chatInfo = res?.info || null;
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
          { chatId: currentChatId, style: selectedStyle },
          0, // no short timeout for thinking models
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
    const inp = e.target as HTMLInputElement;
    if (inp?.id !== 'sdry_art_file' || !inp.files?.[0]) return;
    const file = inp.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        customArtUrl = reader.result;
        try { localStorage.setItem(ART_KEY, customArtUrl); } catch {}
        renderJournal();
      }
    };
    reader.readAsDataURL(file);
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
