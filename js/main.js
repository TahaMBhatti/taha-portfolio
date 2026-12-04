// Entry point: wires up every module once the page has loaded.
// (type="module" scripts run after the HTML is parsed, so the DOM is ready.)
import { TXT } from './data.js?v=single-language';
import { state, $$ } from './state.js';
import { setMenuLabel, setHover } from './menu.js?v=single-language';
import { switchLang, shownLang, animBoxes, recordBoxes } from './lang.js?v=single-language';
import { initScroll, jumpTo } from './nav.js?v=single-language';
import { initIntro } from './intro.js?v=name-press';

// Build the hover tiles for the menu labels.
[0, 1, 2, 3].forEach((i) => setMenuLabel(i, TXT[state.lang]['big' + i]));

// Main menu: hover/focus shows the watermark, click jumps to the section.
$$('.menu .mi').forEach((b) => {
  const i = +b.dataset.i;
  const hover = () => setHover(i, () => shownLang('bgw'));
  b.addEventListener('mouseenter', hover);
  b.addEventListener('focus', hover);
  b.addEventListener('click', () => { hover(); jumpTo(i); });
});

// Top bar, "TAHA" logo and "back to menu" buttons.
$$('[data-go]').forEach((b) => b.addEventListener('click', () => jumpTo(+b.dataset.go)));

// Both EN/日本語 toggles.
$$('.lsw').forEach((b) => b.addEventListener('click', (ev) => switchLang(state.lang === 'jp' ? 'en' : 'jp', ev)));

animBoxes();
addEventListener('resize', recordBoxes);
initScroll();
initIntro();
