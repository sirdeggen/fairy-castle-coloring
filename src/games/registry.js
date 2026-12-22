import { meta } from './fairy-castle-coloring/meta.js';

export const games = [
  { ...meta, load: () => import('./fairy-castle-coloring/game.js') },
];
