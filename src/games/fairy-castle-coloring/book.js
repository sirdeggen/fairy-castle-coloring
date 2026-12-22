import { bindPress } from '../../press.js';
import { featuredCast } from '../../kit/wood.js';
import { BOOKS } from './books.js';
import { CLOSE, STAR, DOTS } from './icons.js';
import { traceStroke } from './ink.js';
import { linesMarkup, regionsMarkup } from './markup.js';
import { paintDefs } from './paints.js';
import { stickerMarkup } from './stickers.js';

/**
 * The Picture Book: three books of six pages, each card a live preview of
 * the child's own coloring with a gold star once it has been finished.
 * Only the open book's six previews are ever built.
 */
export function createBook(screen, { pages, getStore, onPick, onClose, onTab, audio, play }) {
  const el = document.createElement('div');
  el.className = 'fc-book';
  el.hidden = true;
  // The still pattern copies the previews use live here, not in the picture
  // underneath: patterns inside a hidden layer paint nothing.
  el.innerHTML = `
    <svg class="fc-book-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${paintDefs(false, '-t')}</defs></svg>
    <div class="fc-book-head">
      <button class="fc-iconbtn fc-book-close" type="button" aria-label="Back to the picture">${CLOSE}</button>
      <div class="fc-tabs">
        ${BOOKS.map((book) => `
          <button class="fc-tab" type="button" data-book="${book.id}" aria-label="${book.id} book" style="--book: ${book.color}">
            ${book.icon}
            <span class="fc-tabstars">${'<i></i>'.repeat(book.pageIds.length)}</span>
          </button>
        `).join('')}
      </div>
    </div>
    <div class="fc-family" role="img" aria-label="Audrey, Mia, Daddy, Mommy, and Luke">
      ${featuredCast({ id: 'fc-book' }).map((person) => `<span class="fc-doll">${person.svg}</span>`).join('')}
    </div>
    <div class="fc-cards"></div>
  `;
  screen.appendChild(el);
  const cardsEl = el.querySelector('.fc-cards');
  const closeBtn = el.querySelector('.fc-book-close');
  let current = BOOKS[0].id;
  let highlight = '';

  bindPress(closeBtn, () => {
    audio.unlockFromGesture();
    close();
  });
  for (const tab of el.querySelectorAll('.fc-tab')) {
    bindPress(tab, () => {
      audio.unlockFromGesture();
      if (tab.dataset.book === current) return;
      current = tab.dataset.book;
      onTab(current);
      play?.('turn');
      render();
    });
  }
  el.addEventListener('pointerdown', (event) => {
    if (event.target !== el) return;
    if (event.cancelable) event.preventDefault();
    close();
  });

  function open(bookId, pageId = '') {
    current = BOOKS.some((book) => book.id === bookId) ? bookId : BOOKS[0].id;
    highlight = pageId;
    el.hidden = false;
    render();
  }

  function close() {
    if (el.hidden) return;
    el.hidden = true;
    cardsEl.replaceChildren();
    onClose();
  }

  function render() {
    const store = getStore();
    const done = new Set(store.done);
    for (const tab of el.querySelectorAll('.fc-tab')) {
      const book = BOOKS.find((item) => item.id === tab.dataset.book);
      tab.classList.toggle('is-on', book.id === current);
      tab.setAttribute('aria-pressed', book.id === current ? 'true' : 'false');
      const stars = tab.querySelectorAll('.fc-tabstars i');
      book.pageIds.forEach((id, index) => stars[index].classList.toggle('is-on', done.has(id)));
    }
    const book = BOOKS.find((item) => item.id === current);
    cardsEl.style.setProperty('--book', book.color);
    cardsEl.replaceChildren();
    const inks = [];
    for (const id of book.pageIds) {
      const page = pages.find((item) => item.id === id);
      if (!page) continue;
      const saved = store.pages[id] || { fills: {}, strokes: [], stickers: [] };
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'fc-card';
      card.dataset.page = id;
      card.setAttribute('aria-label', `${id} picture`);
      card.classList.toggle('is-here', id === highlight);
      card.classList.toggle('is-done', done.has(id));
      const stickers = saved.stickers
        .map((sticker) => `<g transform="translate(${sticker.x} ${sticker.y}) rotate(${sticker.rot}) scale(1.25)">${stickerMarkup(sticker.kind)}</g>`)
        .join('');
      // Brush paint sits under the outlines, as on the live page. Pictures
      // without brush paint keep the cheaper outlines drawn with the fills.
      const brushed = saved.strokes.length > 0;
      card.innerHTML = `
        <span class="fc-card-paper">
          <svg class="fc-card-art" viewBox="0 0 1000 750" aria-hidden="true">${regionsMarkup(page, saved.fills, { suffix: '-t', lines: !brushed })}</svg>
          ${brushed ? '<canvas class="fc-card-ink" aria-hidden="true"></canvas>' : ''}
          <svg class="fc-card-art" viewBox="0 0 1000 750" aria-hidden="true">${brushed ? linesMarkup(page, `fc-cardmask-${id}`) : ''}${page.faces}${stickers}</svg>
        </span>
        <span class="fc-card-star">${STAR}</span>
        <span class="fc-card-dots"${store.dotted.includes(id) ? '' : ' hidden'}>${DOTS}</span>
      `;
      bindPress(card, () => {
        audio.unlockFromGesture();
        onPick(id);
      });
      cardsEl.appendChild(card);
      if (brushed) inks.push([card.querySelector('.fc-card-ink'), saved.strokes]);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const [canvas, strokes] of inks) {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      const scale = Math.min(w / 1000, h / 750);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (w - 1000 * scale) / 2, dpr * (h - 750 * scale) / 2);
      for (const stroke of strokes) traceStroke(ctx, stroke);
    }
  }

  return {
    open,
    close,
    get isOpen() {
      return !el.hidden;
    },
    refresh() {
      if (!el.hidden) render();
    },
  };
}
