// Three picture books of six pages each. The icons are the only labels.
export const BOOKS = [
  {
    id: 'kingdom',
    color: '#C98A6A',
    pageIds: ['castle', 'palace', 'balloon', 'carriage', 'tea', 'carousel'],
    icon: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="32" cy="56" rx="20" ry="4" fill="#5E4632" opacity="0.2"/>
        <path d="M12 46 L16 20 L26 34 L32 14 L38 34 L48 20 L52 46 Z" fill="#A8885E"/>
        <path d="M10 44 L14 18 L25 32 L32 12 L39 32 L50 18 L54 44 Z" fill="#D4A857" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
        <rect x="10" y="42" width="44" height="12" rx="5" fill="#C98A6A" stroke="#5E4632" stroke-width="3"/>
        <circle cx="32" cy="28" r="5" fill="#9DB08F" stroke="#5E4632" stroke-width="2"/>
      </svg>`,
  },
  {
    id: 'friends',
    color: '#9DB08F',
    pageIds: ['unicorn', 'cafe', 'garden', 'bunny', 'puppy', 'owl'],
    icon: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="32" cy="42" rx="14" ry="12" fill="#ff8ec8" stroke="#fff" stroke-width="3"/>
        <ellipse cx="14" cy="28" rx="7" ry="9" fill="#ffb3d9" stroke="#fff" stroke-width="3"/>
        <ellipse cx="25" cy="17" rx="7" ry="9" fill="#ffb3d9" stroke="#fff" stroke-width="3"/>
        <ellipse cx="39" cy="17" rx="7" ry="9" fill="#ffb3d9" stroke="#fff" stroke-width="3"/>
        <ellipse cx="50" cy="28" rx="7" ry="9" fill="#ffb3d9" stroke="#fff" stroke-width="3"/>
        <path d="M32 50 C24 44 22 40 25 37 C28 34 31 36 32 38 C33 36 36 34 39 37 C42 40 40 44 32 50 Z" fill="#fff"/>
      </svg>`,
  },
  {
    id: 'magic',
    color: '#93AAB7',
    pageIds: ['rocket', 'snow', 'train', 'mermaid', 'mushroom', 'icecream'],
    icon: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 52 L40 26" stroke="#c9b0ff" stroke-width="8" stroke-linecap="round"/>
        <path d="M14 52 L40 26" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 6"/>
        <polygon points="44,6 49,17 61,19 52,27 54,39 44,33 34,39 36,27 27,19 39,17" fill="#ffd056" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="16" cy="18" r="3" fill="#fff"/><circle cx="56" cy="50" r="3" fill="#fff"/>
      </svg>`,
  },
];

export function bookOf(pageId) {
  return BOOKS.find((book) => book.pageIds.includes(pageId)) || BOOKS[0];
}
