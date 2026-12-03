// Intro (type たは → タハ, then six holes open to reveal the page),
// the "slamdown" name entrance, and the タハ retype on hover.
import { $, raf2, reduceMotion } from './state.js';

const layer = () => $('#introLayer');

// ---------- Intro ----------

// Fix #5: wait for the real fonts (Noto Sans JP + Anton glyphs) and page
// load, capped at 3.5 s, and only start while the tab is visible.
function queueIntro() {
  let started = false;
  const go = () => {
    if (started || document.visibilityState !== 'visible') return;
    started = true;
    document.removeEventListener('visibilitychange', go);
    raf2(startIntro);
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
  const word = $('.intro-word'), caret = $('.intro-text .caret'), sub = $('.intro-sub');
  let txt = '';
  [[350, 't'], [460, 'た'], [570, 'たh'], [680, 'たは'], [1050, 'タハ']].forEach(([t, v]) => { if (it >= t) txt = v; });
  if (word.textContent !== txt) word.textContent = txt;
  word.classList.toggle('ul-solid', it >= 1050 && it < 1350);
  word.classList.toggle('ul-none', it >= 1350);
  caret.hidden = !(it < 1350);
  sub.classList.toggle('show', it >= 1350);
}

let revealDone = false;

function startIntro() {
  // The typing timeline runs on a stall-capped clock: a slow frame adds at
  // most 40 ms, so letters are never skipped.
  let prog = 0, last = performance.now(), exited = false;
  revealDone = false;
  startName(true);
  renderIntro(0);
  const iv = setInterval(() => {
    const now = performance.now();
    prog += Math.min(now - last, 40); last = now;
    if (!exited && prog >= 2050) { exited = true; startReveal(); }
    if (revealDone) { clearInterval(iv); layer().classList.add('done'); return; }
    renderIntro(prog);
  }, 30);
}

// "smooth" reveal: six circles grow one after another (staggered).
function startReveal() {
  const el = layer();
  const vmax = Math.max(innerWidth, innerHeight) / 100;
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const cl = (t) => Math.max(0, Math.min(1, t));
  const total = 1130, delays = [0, 90, 170, 240, 310, 380], dur = 750;
  let prog = 0, last = null, named = false;
  const step = (now) => {
    if (last == null) last = now;
    prog += Math.min(now - last, 34);
    last = now;
    // The name starts slamming in just as the holes open.
    if (!named && prog >= total * 0.08) { named = true; nameHold = false; }
    for (let k = 0; k < 6; k++) {
      const r = io(cl((prog - delays[k]) / dur)) * 120;
      el.style.setProperty('--r' + (k + 1), (r * vmax).toFixed(1) + 'px');
    }
    if (prog < total) requestAnimationFrame(step); else revealDone = true;
  };
  requestAnimationFrame(step);
}

// ---------- Name entrance: slamdown ----------

let nameHold = false;

function startName(hold) {
  nameHold = !!hold;
  const slate = $('#slate'), parts = [
    [slate, ['nsd-c']], [$('#shard'), ['nsd-s']], [$('#kana'), ['nsd-k']], [$('#tagbox'), ['nsd-t']],
    ...[0, 1, 2, 3].map((i) => [$('.nL' + i), ['nsd-l', 'nl' + i]])
  ];
  parts.forEach(([n, c]) => n.classList.add(...c));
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
    if (prog >= 1250) { parts.forEach(([n, c]) => n.classList.remove(...c)); return; }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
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
  // "scripted" float: letters spread apart while the name is hovered.
  name.addEventListener('mouseenter', () => slate.setAttribute('data-spread', '1'));
  name.addEventListener('mouseleave', () => {
    slate.removeAttribute('data-spread');
    slate.style.setProperty('--mx', '0'); slate.style.setProperty('--my', '0');
  });
  kana.addEventListener('mouseenter', kanaRetype);
  kana.addEventListener('click', kanaRetype);

  if (reduceMotion()) { layer().classList.add('done'); return; }
  queueIntro();
}
