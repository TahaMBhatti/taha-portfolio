// Intro (type たは → タハ, then six holes open to reveal the page),
// the "slamdown" name entrance, and the タハ retype on hover.
//
// Three intro modes. The head script in index.html picks one before first paint:
//   full  - first visit ever, or ?intro=1: the whole typing timeline below.
//   short - seen before, new tab session (<html class="short-intro">):
//           タハ + subtitle already settled, hold INTRO_T.shortHold, then reveal.
//   none  - seen this session, or prefers-reduced-motion (<html class="no-intro">).
import { $, raf2, reduceMotion } from './state.js';

// Intro timeline, in ms of the intro clock. Tune by hand here.
export const INTRO_T = {
  typeStart: 150,  // blank navy screen before the first key
  keyGap: 110,     // between typed keys: t, た, たh, たは
  convertAt: 850,  // たは → タハ; underline turns solid accent
  subAt: 1150,     // caret + underline off, subtitle fades in
  exitAt: 1550,    // holes start opening (the reveal itself takes 1130 ms)
  shortHold: 350   // short intro: how long the settled タハ shows before the reveal
};
const TYPED = ['t', 'た', 'たh', 'たは'];

// Set when any intro starts. index.html's head script reads both to pick the mode.
const SEEN_KEY = 'taha-intro-seen';        // localStorage: ever seen
const SESSION_KEY = 'taha-intro-session';  // sessionStorage: seen in this tab session

const layer = () => $('#introLayer');

// ---------- Intro ----------

// The intro that is waiting or playing: { alive, iv, rafR }. null once over.
let intro = null;

const SKIP_EVENTS = ['pointerdown', 'keydown'];
function onSkip(ev) {
  // The key that skips shouldn't also act on the page (Space would scroll it).
  // Browser shortcuts (Ctrl/Cmd/Alt combos, F-keys) still work as normal.
  if (ev.type === 'keydown' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !/^F\d+$/.test(ev.key)) ev.preventDefault();
  skipIntro();
}
function stopListening() { SKIP_EVENTS.forEach((t) => removeEventListener(t, onSkip, true)); }

// Click, tap or key during the intro: jump straight to the end state.
function skipIntro() {
  if (!intro) return;
  intro.alive = false;
  clearInterval(intro.iv);
  cancelAnimationFrame(intro.rafR);
  intro = null;
  stopListening();
  finishName();
  layer().classList.add('done');
}

// Natural end: the holes are fully open. The name may still be landing.
function endIntro() {
  intro = null;
  stopListening();
  layer().classList.add('done');
}

// Fix #5: wait for the real fonts (Noto Sans JP + Anton glyphs) and page
// load, capped at 3.5 s, and only start while the tab is visible.
// The navy intro layer is already on screen during this wait (CSS), in both
// the full and the short version.
function queueIntro() {
  intro = { alive: true, iv: null, rafR: null };
  const run = intro;
  SKIP_EVENTS.forEach((t) => addEventListener(t, onSkip, true));
  let started = false;
  const go = () => {
    if (!run.alive || started || document.visibilityState !== 'visible') return;
    started = true;
    document.removeEventListener('visibilitychange', go);
    raf2(() => { if (run.alive) startIntro(run); });
  };
  document.addEventListener('visibilitychange', go);
  const t0 = performance.now();
  const need = () => {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load("900 120px 'Noto Sans JP'", 'たはタハ'),
      document.fonts.load("400 22px 'Anton'", 'TAHA BHATTI')
    ]).then((r) => (r[0].length && r[1].length) || performance.now() - t0 > 3000
      ? null
      : new Promise((ok) => setTimeout(ok, 100)).then(need));
  };
  const loaded = document.readyState === 'complete' ? Promise.resolve()
    : new Promise((ok) => addEventListener('load', ok, { once: true }));
  Promise.race([
    Promise.all([need(), loaded]).catch(() => {}),
    new Promise((r) => setTimeout(r, 3500))
  ]).then(() => setTimeout(go, 120));
}

function renderIntro(it) {
  const T = INTRO_T;
  const word = $('.intro-word'), caret = $('.intro-text .caret'), sub = $('.intro-sub');
  let txt = '';
  TYPED.forEach((v, n) => { if (it >= T.typeStart + n * T.keyGap) txt = v; });
  if (it >= T.convertAt) txt = 'タハ';
  if (word.textContent !== txt) word.textContent = txt;
  word.classList.toggle('ul-solid', it >= T.convertAt && it < T.subAt);
  word.classList.toggle('ul-none', it >= T.subAt);
  caret.hidden = !(it < T.subAt);
  sub.classList.toggle('show', it >= T.subAt);
}

function startIntro(run) {
  try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* private mode */ }
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) { /* private mode */ }
  // The short intro starts the clock at subAt, where renderIntro already shows
  // the settled タハ + subtitle, then holds shortHold before the reveal.
  const short = document.documentElement.classList.contains('short-intro');
  const start = short ? INTRO_T.subAt : 0;
  const exitAt = short ? INTRO_T.subAt + INTRO_T.shortHold : INTRO_T.exitAt;
  // The timeline runs on a stall-capped clock: a slow frame adds at most
  // 40 ms, so letters are never skipped.
  let prog = start, last = performance.now(), exited = false;
  run.revealDone = false;
  startName(true);
  renderIntro(prog);
  run.iv = setInterval(() => {
    const now = performance.now();
    prog += Math.min(now - last, 40); last = now;
    if (!exited && prog >= exitAt) { exited = true; startReveal(run); }
    if (run.revealDone) { clearInterval(run.iv); endIntro(); return; }
    renderIntro(prog);
  }, 30);
}

// "smooth" reveal: six circles grow one after another (staggered).
function startReveal(run) {
  const el = layer();
  const vmax = Math.max(innerWidth, innerHeight) / 100;
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const cl = (t) => Math.max(0, Math.min(1, t));
  const total = 1130, delays = [0, 90, 170, 240, 310, 380], dur = 750;
  let prog = 0, last = null, named = false;
  const step = (now) => {
    if (!run.alive) return;
    if (last == null) last = now;
    prog += Math.min(now - last, 34);
    last = now;
    // The name starts slamming in just as the holes open.
    if (!named && prog >= total * 0.08) { named = true; nameHold = false; }
    for (let k = 0; k < 6; k++) {
      const r = io(cl((prog - delays[k]) / dur)) * 120;
      el.style.setProperty('--r' + (k + 1), (r * vmax).toFixed(1) + 'px');
    }
    if (prog < total) run.rafR = requestAnimationFrame(step); else run.revealDone = true;
  };
  run.rafR = requestAnimationFrame(step);
}

// ---------- Name entrance: slamdown ----------

let nameHold = false;
let nameRun = null; // { raf, parts } while the name animation is running

// Stop the name animation and leave everything in its final, settled place.
function finishName() {
  if (!nameRun) return;
  cancelAnimationFrame(nameRun.raf);
  nameRun.parts.forEach(([n, c]) => n.classList.remove(...c));
  nameRun = null;
}

function startName(hold) {
  finishName();
  nameHold = !!hold;
  const slate = $('#slate'), parts = [
    [slate, ['nsd-c']], [$('#shard'), ['nsd-s']], [$('#kana'), ['nsd-k']], [$('#tagbox'), ['nsd-t']],
    ...[0, 1, 2, 3].map((i) => [$('.nL' + i), ['nsd-l', 'nl' + i]])
  ];
  parts.forEach(([n, c]) => n.classList.add(...c));
  const run = nameRun = { raf: null, parts };
  let prog = 0, last = null;
  // Each CSS animation is paused and scrubbed to our own clock, so it waits
  // (frame 0, off-screen) while the intro holds, then plays without skipping.
  const step = (now) => {
    if (last == null) last = now;
    if (!nameHold) prog += Math.min(now - last, 34);
    last = now;
    slate.getAnimations({ subtree: true }).forEach((a) => {
      if (!a.animationName || !/ni[A-Z]/.test(a.animationName)) return;
      try { a.pause(); a.currentTime = prog; } catch (e) { /* ignore */ }
    });
    if (prog >= 1250) { finishName(); return; }
    run.raf = requestAnimationFrame(step);
  };
  run.raf = requestAnimationFrame(step);
}

// ---------- タハ retype on hover / tap ----------

let kHover = null, ivK = null;
const KSEQ = [[0, 'タハ', 'none'], [90, 'タ', 'none'], [180, '', 'none'], [260, 't', 'dotted'], [360, 'た', 'dotted'], [460, 'たh', 'dotted'], [560, 'たは', 'dotted'], [800, 'タハ', 'solid']];

function renderKana(kh) {
  const t = $('.kana-t'), caret = $('#kana .caret');
  let txt = 'タハ', ul = 'none';
  const typing = kh != null && kh < 1050;
  if (typing) KSEQ.forEach(([at, v, u]) => { if (kh >= at) { txt = v; ul = u; } });
  if (t.textContent !== txt) t.textContent = txt;
  t.classList.toggle('ul-dotted', ul === 'dotted');
  t.classList.toggle('ul-solid', ul === 'solid');
  caret.hidden = !typing;
}

function kanaRetype() {
  if (kHover != null) return;
  kHover = performance.now();
  clearInterval(ivK);
  ivK = setInterval(() => {
    const kh = performance.now() - kHover;
    if (kh > 1150) { clearInterval(ivK); kHover = null; renderKana(null); return; }
    renderKana(kh);
  }, 30);
  renderKana(0);
}

// ---------- Setup ----------

export function initIntro() {
  const slate = $('#slate'), name = $('#name'), kana = $('#kana');
  const minimumPressMs = 280;
  let pointer = null, pressedAt = 0, returnTimer;
  function resetName() {
    clearTimeout(returnTimer);
    pointer = null;
    slate.removeAttribute('data-spread');
    slate.style.setProperty('--mx', '0');
    slate.style.setProperty('--my', '0');
  }
  function trackPress(event) {
    if (pointer !== event.pointerId) return;
    const rect = name.getBoundingClientRect();
    const offset = (position, start, size) => Math.max(-1, Math.min(1, 2 * (position - start) / size - 1));
    slate.style.setProperty('--mx', offset(event.clientX, rect.left, rect.width));
    slate.style.setProperty('--my', offset(event.clientY, rect.top, rect.height));
  }
  name.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' || !event.isPrimary || reduceMotion()) return;
    clearTimeout(returnTimer);
    pointer = event.pointerId;
    pressedAt = performance.now();
    name.setPointerCapture(pointer);
    slate.setAttribute('data-spread', '1');
    trackPress(event);
  });
  name.addEventListener('pointermove', trackPress);
  name.addEventListener('pointerup', (event) => {
    if (pointer !== event.pointerId) return;
    pointer = null;
    returnTimer = setTimeout(resetName, Math.max(0, minimumPressMs - (performance.now() - pressedAt)));
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    name.addEventListener(type, (event) => { if (event.pointerId === pointer) resetName(); });
  }
  window.addEventListener('blur', resetName);
  name.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && !reduceMotion()) {
      clearTimeout(returnTimer);
      slate.setAttribute('data-spread', '1');
    }
  });
  name.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && pointer === null) resetName();
  });
  kana.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && !reduceMotion()) kanaRetype();
  });
  kana.addEventListener('pointerdown', (event) => {
    if (event.isPrimary && event.button === 0 && !reduceMotion()) kanaRetype();
  });

  // "none" mode: reduced motion, or already seen this session. The head script
  // in index.html decided this before first paint. Full and short both queue
  // here, so both wait for the fonts first (タハ is on screen in both).
  if (reduceMotion() || document.documentElement.classList.contains('no-intro')) {
    layer().classList.add('done');
    return;
  }
  queueIntro();
}
