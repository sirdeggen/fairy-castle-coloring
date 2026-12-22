import { friendSvg } from '../../art/friends.js';

// Wooden tokens. A contact shadow sits under the piece; the picture is painted
// on a birch disc with an edge, a highlight, and a little grain. About 90 units
// across, centred on 0,0.

const WALNUT = '#5E4632';
const OCHRE = '#D4A857';
const OCHRE_DEEP = '#A8885E';
const BIRCH = '#E6D5B8';
const OAK = '#C9A77C';
const CLAY = '#C98A6A';
const SAGE = '#9DB08F';
const SKY = '#93AAB7';
const PAPER = '#F5EFE4';

function face(y = 0) {
  return `
    <ellipse cx="-11" cy="${y}" rx="3.1" ry="3.5" fill="${WALNUT}"/>
    <ellipse cx="12" cy="${y}" rx="3.1" ry="3.5" fill="${WALNUT}"/>
    <circle cx="-10" cy="${y - 1.2}" r="1.05" fill="#fff"/>
    <circle cx="13" cy="${y - 1.2}" r="1.05" fill="#fff"/>
    <path d="M-7 ${y + 8} Q0 ${y + 13} 7 ${y + 8}" fill="none" stroke="${WALNUT}" stroke-width="1.7" stroke-linecap="round"/>
    <ellipse cx="-18" cy="${y + 5}" rx="4.6" ry="2.6" fill="${CLAY}" opacity="0.45"/>
    <ellipse cx="18" cy="${y + 5}" rx="4.6" ry="2.6" fill="${CLAY}" opacity="0.45"/>
  `;
}

function grain() {
  return `
    <path d="M-26 -4 Q-4 -12 20 -2" fill="none" stroke="${WALNUT}" stroke-opacity="0.22" stroke-width="1.3"/>
    <path d="M-22 12 Q2 6 24 14" fill="none" stroke="${OAK}" stroke-opacity="0.55" stroke-width="1.6"/>
  `;
}

const STICKER_STAR = `
  <path d="M1 -40 L10 -12 L40 -11 L16 6 L26 38 L1 18 L-24 38 L-14 6 L-38 -11 L-8 -12 Z" fill="${OCHRE_DEEP}"/>
  <path d="M0 -42 L9 -14 L38 -14 L14 4 L24 36 L0 16 L-24 36 L-14 4 L-38 -14 L-9 -14 Z" fill="${OCHRE}"/>
  <path d="M0 -34 L6 -14 L24 -14 L10 1 L14 18 L0 8 L-14 18 L-10 1 L-24 -14 L-6 -14 Z" fill="#E8C56A" opacity="0.55"/>
  <ellipse cx="-8" cy="-16" rx="8" ry="4" fill="#fff" opacity="0.38"/>
  ${grain()}
  ${face(2)}
`;

const STICKER_HEART = `
  <path d="M2 38 C-26 12 -34 -6 -22 -20 C-12 -30 2 -22 2 -8 C2 -22 16 -30 26 -20 C38 -6 30 12 2 38Z" fill="#A86B58"/>
  <path d="M0 36 C-28 8 -36 -8 -24 -22 C-14 -32 0 -24 0 -10 C0 -24 14 -32 24 -22 C36 -8 28 8 0 36Z" fill="${CLAY}"/>
  <path d="M0 28 C-16 10 -20 0 -12 -8 C-6 -14 0 -10 0 -4 C0 -10 6 -14 12 -8 C20 0 16 10 0 28Z" fill="#E7B89A" opacity="0.55"/>
  <ellipse cx="-10" cy="-14" rx="8" ry="4.5" fill="#fff" opacity="0.35"/>
  ${grain()}
  ${face(-2)}
`;

const STICKER_CROWN = `
  <path d="M-40 14 L-30 -20 L-14 2 L0 -28 L14 2 L30 -20 L40 14 Z" fill="${OCHRE_DEEP}"/>
  <path d="M-38 12 L-30 -22 L-14 0 L0 -30 L14 0 L30 -22 L38 12 Z" fill="${OCHRE}"/>
  <rect x="-38" y="8" width="76" height="18" rx="7" fill="${CLAY}"/>
  <rect x="-34" y="10" width="68" height="6" rx="3" fill="#E7B89A" opacity="0.75"/>
  <circle cx="-16" cy="-2" r="6.5" fill="${SKY}"/>
  <circle cx="-18" cy="-4" r="2.1" fill="#fff" opacity="0.65"/>
  <circle cx="0" cy="-8" r="7" fill="${SAGE}"/>
  <circle cx="-2" cy="-10" r="2.2" fill="#fff" opacity="0.6"/>
  <circle cx="16" cy="-2" r="6.5" fill="${CLAY}"/>
  <circle cx="14" cy="-4" r="2" fill="#fff" opacity="0.55"/>
  <ellipse cx="-8" cy="-18" rx="8" ry="3.2" fill="#fff" opacity="0.3"/>
  ${face(20)}
`;

const OWN = { star: STICKER_STAR, heart: STICKER_HEART, crown: STICKER_CROWN };

function token(inner) {
  return `
    <circle r="48" fill="${OAK}"/>
    <circle cy="-1" r="44" fill="${BIRCH}"/>
    <circle cy="-1" r="44" fill="none" stroke="${WALNUT}" stroke-width="2.4" opacity="0.35"/>
    <circle cy="-1" r="40" fill="${PAPER}"/>
    ${grain()}
    <ellipse cx="-14" cy="-18" rx="14" ry="7" fill="#fff" opacity="0.32"/>
    <g transform="translate(-36 -38) scale(0.72)">${inner}</g>
  `;
}

export function stickerShadow() {
  return `<ellipse cx="0" cy="50" rx="34" ry="8" fill="${WALNUT}" opacity="0.2"/>`;
}

/** The piece itself, without the shadow that stays on the table. */
export function stickerBody(kind) {
  if (OWN[kind]) return OWN[kind];
  return token(friendSvg(kind));
}

export function stickerMarkup(kind) {
  return `${stickerShadow()}${stickerBody(kind)}`;
}

export function stickerIcon(kind) {
  return `<svg viewBox="-62 -58 124 124" aria-hidden="true">${stickerMarkup(kind)}</svg>`;
}
