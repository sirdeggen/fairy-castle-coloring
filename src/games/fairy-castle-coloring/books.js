// Three picture books of six pages each. The icons are the only labels.
export const BOOKS = [
  {
    id: 'kingdom',
    color: '#C98A6A',
    pageIds: ['castle', 'palace', 'balloon', 'carriage', 'tea', 'carousel'],
    icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 54V28h8v-6h6v6h4v-10h4v10h4v-6h6v6h8v26Z" fill="url(#t-gold)" stroke="#2B1D14" stroke-width="3" stroke-linejoin="round"/><path d="M26 54V42a6 6 0 0 1 12 0v12Z" fill="#14286E" stroke="#2B1D14" stroke-width="2.6"/><path d="M30 18L36 6L42 18Z" fill="#D9381E" stroke="#2B1D14" stroke-width="2.6" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'friends',
    color: '#9DB08F',
    pageIds: ['unicorn', 'cafe', 'garden', 'bunny', 'puppy', 'owl'],
    icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="38" r="16" fill="url(#t-gold)" stroke="#2B1D14" stroke-width="3"/><path d="M24 38m-10 0a10 10 0 1 1 10 10M24 38m-5 0a5 5 0 1 1 5 5" fill="none" stroke="#1F3FA8" stroke-width="3.4"/><path d="M36 44C34 36 44 30 50 38C54 44 50 54 40 54Z" fill="#9DB39A" stroke="#2B1D14" stroke-width="2.6"/><path d="M44 24L40 10M52 28L58 14" stroke="#2B1D14" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="52" rx="8" ry="6" fill="#F2EEE8" stroke="#2B1D14" stroke-width="2.4"/></svg>`,
  },
  {
    id: 'magic',
    color: '#93AAB7',
    pageIds: ['rocket', 'snow', 'train', 'mermaid', 'mushroom', 'icecream', 'leaf', 'border'],
    icon: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 52L40 26" stroke="#2B1D14" stroke-width="9" stroke-linecap="round"/><path d="M14 52L40 26" stroke="#8B5E34" stroke-width="5" stroke-linecap="round"/><path d="M44 6L49 17L61 19L52 27L54 39L44 33L34 39L36 27L27 19L39 17Z" fill="url(#t-gold)" stroke="#2B1D14" stroke-width="3" stroke-linejoin="round"/><circle cx="16" cy="18" r="3" fill="#D6A435"/><circle cx="56" cy="50" r="3" fill="#D6A435"/></svg>`,
  },
];

export function bookOf(pageId) {
  return BOOKS.find((book) => book.pageIds.includes(pageId)) || BOOKS[0];
}
