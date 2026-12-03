// Shared page state + tiny DOM helpers used by every module.
export const state = {
  lang: 'en',      // language currently shown ('en' | 'jp')
  anim: null,      // language switch in progress: { t0, from, to }
  navBusy: false,  // a nav banner is playing
  barOn: false,    // top bar fully slid in
  activeSec: null, // index of the section in the middle of the screen
  hov: null,       // hovered main-menu item
  hovN: 0          // hover counter (alternates the watermark animation)
};

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const raf2 = (f) => requestAnimationFrame(() => requestAnimationFrame(f));
export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
