// Crossing the phone breakpoint swaps the whole layout at once, and CSS can't
// animate that change. So the new layout fades in instead.
import { state, $, reduceMotion } from './state.js';

const FADE_MS = 250;

export function initLayoutFade() {
  let fade = null;
  // 'change' fires only when the breakpoint is crossed: not on load, and not
  // during ordinary resizing. Same width as the phone styles in style.css.
  matchMedia('(max-width: 760px)').addEventListener('change', () => {
    if (fade) fade.cancel(); // rapid back-and-forth: start over, never stack
    // Leave the intro and the language switch alone.
    const introUp = getComputedStyle($('#introLayer')).display !== 'none';
    if (reduceMotion() || introUp || state.anim) return;
    // Web Animations API: sets no inline style, so when it ends (or is
    // cancelled) the page is simply back to fully visible.
    fade = $('#page').animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'ease-out' });
  });
}
