// Picture-only buttons and art for the coloring screen.

export const HOME = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 28 V50 H48 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M32 50 V38" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
  <path d="M32 34 C32 34 27 30 27 27.5 C27 25.8 28.4 24.6 30 25.2 C30.8 24.2 32 24.2 32 24.2 C32 24.2 33.2 24.2 34 25.2 C35.6 24.6 37 25.8 37 27.5 C37 30 32 34 32 34Z" fill="currentColor"/>
</svg>`;

export const UNDO = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M44 20 C28 18 16 28 18 40 C20 50 34 54 46 46" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
  <path d="M20 20 H34 V34" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-40 27 27)"/>
</svg>`;

export const FRESH = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M16 14 H40 L50 24 V52 H16 Z" fill="#F5EFE4" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
  <path d="M40 14 V24 H50" fill="#E6D5B8" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
</svg>`;

export const BUCKET = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path fill="currentColor" d="M18 30 L34 14 L52 30 L47 52 H23 Z"/>
  <path d="M34 14 L46 4" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
  <circle cx="52" cy="54" r="5" fill="currentColor"/>
</svg>`;

export const CONFIRM_ART = `
<svg viewBox="0 0 420 300" aria-hidden="true">
  <rect x="70" y="36" width="280" height="210" rx="28" fill="#fffdfb" stroke="#fff" stroke-width="8"/>
  <rect x="70" y="36" width="280" height="210" rx="28" fill="none" stroke="#5E4632" stroke-width="6"/>
  <polygon points="150,150 190,90 230,150" fill="none" stroke="#5E4632" stroke-width="6" stroke-linejoin="round"/>
  <rect x="175" y="140" width="70" height="70" rx="6" fill="none" stroke="#5E4632" stroke-width="6"/>
  <path d="M250 70 L258 90 L280 96 L258 102 L250 122 L242 102 L220 96 L242 90 Z" fill="#D4A857" stroke="#5E4632" stroke-width="3"/>
  <path d="M300 150 L330 210" stroke="#C9A77C" stroke-width="10" stroke-linecap="round"/>
  <circle cx="338" cy="222" r="16" fill="#C98A6A" stroke="#5E4632" stroke-width="4"/>
</svg>`;

export const KEEP_ART = `
<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="18" y="16" width="84" height="88" rx="12" fill="#fff" stroke="#5E4632" stroke-width="5"/>
  <polygon points="36,70 56,42 76,70" fill="#c9b0ff" stroke="#5E4632" stroke-width="4"/>
  <rect x="48" y="64" width="24" height="28" fill="#ff8ec8" stroke="#5E4632" stroke-width="4"/>
  <circle cx="60" cy="34" r="8" fill="#ffe56a" stroke="#5E4632" stroke-width="3"/>
</svg>`;

export const FRESH_ART = `
<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="18" y="16" width="84" height="88" rx="12" fill="#fffdfb" stroke="#5E4632" stroke-width="5"/>
  <polygon points="36,70 56,42 76,70" fill="none" stroke="#d7c3e4" stroke-width="4"/>
  <rect x="48" y="64" width="24" height="28" fill="none" stroke="#d7c3e4" stroke-width="4"/>
  <path d="M78 22 H92 L100 30 V48 H78 Z" fill="#F5EFE4" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

export const BOOK = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M32 18 C24 12 14 12 6 15 V52 C14 49 24 49 32 55 Z" fill="#fff" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
  <path d="M32 18 C40 12 50 12 58 15 V52 C50 49 40 49 32 55 Z" fill="#fff" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
  <path d="M19 38 C13 33 12 30 14 27.5 C16 25.5 18.5 26.5 19 28 C19.5 26.5 22 25.5 24 27.5 C26 30 25 33 19 38Z" fill="#C98A6A"/>
  <path d="M45 24 L46.8 28.6 L51.6 29 L47.9 32 L49.1 36.8 L45 34.2 L40.9 36.8 L42.1 32 L38.4 29 L43.2 28.6 Z" fill="#D4A857"/>
</svg>`;

export const CLOSE = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M18 18 L46 46 M46 18 L18 46" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
</svg>`;

export const DOTS = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M32 8 C16 8 6 19 6 32 C6 45 16 56 30 56 C36 56 36 50 33 47 C30 44 32 40 37 40 H45 C53 40 58 35 58 28 C58 16 47 8 32 8 Z" fill="#fff" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="20" cy="24" r="6" fill="#ff6ea8" stroke="#fff" stroke-width="2"/>
  <circle cx="34" cy="18" r="6" fill="#ffe56a" stroke="#fff" stroke-width="2"/>
  <circle cx="46" cy="27" r="6" fill="#7ec8ff" stroke="#fff" stroke-width="2"/>
  <circle cx="19" cy="39" r="6" fill="#7ee0b8" stroke="#fff" stroke-width="2"/>
</svg>`;

export const WAND = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M12 54 L38 28" stroke="#C9A77C" stroke-width="10" stroke-linecap="round"/>
  <path d="M12 54 L38 28" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
  <path d="M44 6 L47.6 15.4 L57.6 16 L49.8 22.4 L52.4 32 L44 26.6 L35.6 32 L38.2 22.4 L30.4 16 L40.4 15.4 Z" fill="#D4A857" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

export const MAGIC = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <ellipse cx="32" cy="52" rx="18" ry="5" fill="#5E4632" opacity="0.18"/>
  <rect x="14" y="22" width="36" height="28" rx="8" fill="#C9A77C" stroke="#5E4632" stroke-width="3"/>
  <rect x="18" y="26" width="28" height="14" rx="5" fill="#D4A857"/>
  <ellipse cx="26" cy="31" rx="6" ry="3" fill="#fff" opacity="0.4"/>
  <path d="M22 22 C22 12 42 12 42 22" fill="none" stroke="#5E4632" stroke-width="4" stroke-linecap="round"/>
</svg>`;

export const PALETTE = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="22" cy="22" r="11" fill="#ff6ea8" stroke="#fff" stroke-width="3"/>
  <circle cx="42" cy="22" r="11" fill="#ffe56a" stroke="#fff" stroke-width="3"/>
  <circle cx="22" cy="42" r="11" fill="#7ee0b8" stroke="#fff" stroke-width="3"/>
  <circle cx="42" cy="42" r="11" fill="#7ec8ff" stroke="#fff" stroke-width="3"/>
</svg>`;

export const GIFT = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <rect x="12" y="26" width="40" height="28" rx="6" fill="#fff" stroke="#e7a7cb" stroke-width="4"/>
  <rect x="8" y="18" width="48" height="12" rx="5" fill="#fff" stroke="#e7a7cb" stroke-width="4"/>
  <path d="M32 18 V54" stroke="#ff8ec8" stroke-width="7"/>
  <path d="M32 18 C24 6 14 12 22 18 Z M32 18 C40 6 50 12 42 18 Z" fill="#ff8ec8" stroke="#fff" stroke-width="2"/>
</svg>`;

export const DROP = `
<svg viewBox="0 0 40 48" aria-hidden="true">
  <path d="M20 4 C28 16 35 24 35 31 C35 40 28 45 20 45 C12 45 5 40 5 31 C5 24 12 16 20 4 Z" fill="var(--pip, #fff)" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="14" cy="30" rx="3.5" ry="6" fill="#fff" opacity="0.7"/>
</svg>`;

export const STAR = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M33 7 L40 24 L58 25 L44 37 L48 55 L33 46 L17 55 L21 37 L8 25 L26 24 Z" fill="#A8885E"/>
  <path d="M32 5 L39.4 22.6 L58 24 L43.8 36.4 L48.4 55 L32 44.8 L15.6 55 L20.2 36.4 L6 24 L24.6 22.6 Z" fill="#D4A857" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="26" cy="32" r="3" fill="#5E4632"/><circle cx="38" cy="32" r="3" fill="#5E4632"/>
  <path d="M27 39 Q32 44 37 39" fill="none" stroke="#5E4632" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;
