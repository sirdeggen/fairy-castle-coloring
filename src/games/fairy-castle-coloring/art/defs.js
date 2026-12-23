// One hidden <svg> with the shared patterns and gradients, so every inline figure and icon can say fill="url(#t-gold)".
import { defsSvg } from './textures.js';
export function installDefs(doc = document) {
  if (doc.getElementById('fc-defs')) return;
  const host = doc.createElement('div'); host.id = 'fc-defs'; host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  host.innerHTML = `<svg width="0" height="0" xmlns="http://www.w3.org/2000/svg">${defsSvg('')}</svg>`;
  doc.body.prepend(host);
}
