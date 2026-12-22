// Main menu: hover tiles on each label, and the big watermark in the accent slant.
import { TXT, isJ } from './data.js?v=launch-polish';
import { state, $ } from './state.js';

const TILE_CLS = ['tw', 'tn', 'tw', 'ta', 'tn'];

// Set a menu label's text and rebuild its hover tiles (each letter on a
// white / navy / accent block with a fixed, slightly random tilt).
// `key` is "big" (first-screen menu) or "pm" (phone bar panel).
export function setMenuLabel(i, text, key = 'big') {
  const lab = $(`[data-k="${key}${i}"]`);
  lab.querySelector('.selN').textContent = text;
  const tiles = lab.querySelector('.selT');
  tiles.textContent = '';
  [...text].forEach((ch, j) => {
    const s = document.createElement('span');
    s.className = 'tile2 ' + TILE_CLS[(j + i) % 5];
    s.style.rotate = (((j * 37 + i * 11) % 9) - 4) + 'deg';
    s.style.translate = '0 ' + ((((j * 13 + i * 7) % 5) - 2) * 0.03).toFixed(2) + 'em';
    s.textContent = ch;
    tiles.append(s);
  });
  lab.classList.toggle('is-jp', isJ(text));
}

// Watermark text for the hovered item, in the given language.
export function renderWatermark(lang) {
  if (state.hov == null) return;
  const wm = $('#wm');
  const [big1, big2] = wm.children;
  const b = TXT[lang]['big' + state.hov];
  big1.textContent = b; big2.textContent = b;
  big1.classList.toggle('is-jp', isJ(b));
  big2.classList.toggle('is-jp', isJ(b));
}

// The hovered item stays selected (game-menu style), so one is always lit.
export function renderDesc(lang) {
  $('[data-k="menuDesc"] .vis').textContent = TXT[lang]['sub' + (state.hov ?? 0)];
}

export function setHover(i, wmLang) {
  if (state.hov === i) return;
  document.querySelectorAll('.menu .mi').forEach((b) => b.classList.toggle('sel', +b.dataset.i === i));
  state.hov = i;
  state.hovN++;
  $('#wmWrap').hidden = false;
  // Swapping bgA <-> bgB restarts the slide-in animation.
  $('#wm').className = 'wm ' + (state.hovN % 2 ? 'bgA' : 'bgB');
  renderWatermark(wmLang());
  renderDesc(wmLang());
}
