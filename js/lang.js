// Language switch (EN <-> 日本語) with the "ripple" effect:
// a ring spreads from the toggle, and each piece of text swaps (with a short
// blur-in) when the ring reaches it.
import { TXT, isJ } from './data.js?v=mail';
import { state, $, $$, raf2, reduceMotion } from './state.js';
import { setMenuLabel, renderWatermark, renderDesc } from './menu.js?v=mail';

const RIPPLE_MS = 900;  // time for the ring to reach the farthest point
const FADE_MS = 380;    // lxIn blur-in length
const BAR_SWAP = 450;   // top-bar labels swap at this time
const RING_MS = 950;
const DONE_MS = 1300;

const el = (key) => $(`[data-k="${key}"]`);
const text = (key) => (l) => { el(key).textContent = TXT[l][key]; };
const textJ = (key) => (l) => { const n = el(key); n.textContent = TXT[l][key]; n.classList.toggle('is-jp', isJ(TXT[l][key])); };
const vis = (key) => (l) => { el(key).querySelector('.vis').textContent = TXT[l][key]; };
// Bullet lists. The strings are our own (data.js), so <strong> is allowed.
const list = (key) => (l) => { el(key).querySelector('.vis').innerHTML = TXT[l][key].map((s) => `<li>${s}</li>`).join(''); };

// Chips are sized for both languages (fix #3), so rows wrap the same way in
// EN and JP and the page doesn't jump when the section heights unfreeze.
const CHIPS = ['englishSkill', 'japaneseSkill', 'badge', 'abJapanHead', 'abSchoolHead', 'abRlHead'];
const setChip = (key) => (l) => {
  const n = el(key).querySelector('.vis');
  n.textContent = TXT[l][key];
  n.classList.toggle('is-jp', isJ(TXT[l][key]));
};
for (const key of CHIPS) {
  const span = (l, cls) => {
    const s = document.createElement('span');
    s.textContent = TXT[l][key];
    s.className = cls + (isJ(TXT[l][key]) ? ' is-jp' : '');
    if (cls === 'ghost') s.setAttribute('aria-hidden', 'true');
    return s;
  };
  el(key).classList.add('stack');
  el(key).replaceChildren(span(state.lang, 'vis'), span('en', 'ghost'), span('jp', 'ghost'));
}

// How to write each key's text into the page.
const SETTERS = {
  jwksTitle: textJ('jwksTitle'), jwksDesc: list('jwksDesc'),
  portfolioTitle: textJ('portfolioTitle'), portfolioDesc: list('portfolioDesc'),
  tag1: vis('tag1'), tag2: vis('tag2'), abJapan: list('abJapan'), abSchool: list('abSchool'), abRl: list('abRl'),
  resume: textJ('resume'), resume2: textJ('resume2'),
  resumeOpen: textJ('resumeOpen'), resumeOpen2: textJ('resumeOpen2'), resumeNav: textJ('resumeNav'),
  // By language, not isJ(): the ↗ arrow would count as Japanese.
  resumeMenu: (l) => { const n = el('resumeMenu'); n.textContent = TXT[l].resumeMenu; n.classList.toggle('is-jp', l === 'jp'); },
  naviLab: textJ('naviLab'),
  // Collapsible phone bar: same words as elsewhere, in its own elements.
  resumeBar: (l) => { const n = el('resumeBar'); n.textContent = TXT[l].resumeNav; n.classList.toggle('is-jp', isJ(TXT[l].resumeNav) && l === 'jp'); },
  copyBtn: (l) => { const n = el('copyBtn'); n.textContent = TXT[l].copy; n.classList.toggle('is-jp', l === 'jp'); },
  copiedBtn: (l) => { const n = el('copiedBtn'); n.textContent = TXT[l].copied; n.classList.toggle('is-jp', l === 'jp'); },
  // Same Copy button again, next to the email in Contact.
  copyBtn2: (l) => { const n = el('copyBtn2'); n.textContent = TXT[l].copy; n.classList.toggle('is-jp', l === 'jp'); },
  copiedBtn2: (l) => { const n = el('copiedBtn2'); n.textContent = TXT[l].copied; n.classList.toggle('is-jp', l === 'jp'); },
  hint: text('hint'), menuDesc: renderDesc, scrollCue: vis('scrollCue'),
  sub0: vis('sub0'), sub1: vis('sub1'), sub2: vis('sub2'), sub3: vis('sub3'),
  // jp-gap only adjusts the space after the arrow; the font stays the same.
  toplab: (l) => { text('toplab')(l); el('toplab').classList.toggle('jp-gap', l === 'jp'); },
  bgw: (l) => renderWatermark(l)
};
for (let i = 0; i < 4; i++) {
  SETTERS['big' + i] = (l) => setMenuLabel(i, TXT[l]['big' + i]);
  SETTERS['sbig' + i] = textJ('sbig' + i);
  SETTERS['pm' + i] = (l) => setMenuLabel(i, TXT[l]['big' + i], 'pm');
}
for (const key of [
  'languagesHeading', 'techHeading', 'emailLabel', 'sectionLabel'
]) {
  SETTERS[key] = textJ(key);
}
for (const key of CHIPS) SETTERS[key] = setChip(key);
const KEYS = Object.keys(SETTERS);

// Which elements get the blur-in class for a key.
const fxTargets = (key) => (key === 'bgw' ? [...$('#wm').children] : [el(key)]);
const fadeMs = (key) => (key === 'bgw' ? 400 : FADE_MS);

let geo = null, shown = {}, iv = null, frozen = null;

// Language each key is currently showing (the watermark asks for this on hover).
export const shownLang = (key) => shown[key] || state.lang;

// Every résumé link opens the PDF in the language being shown. The links swap
// on the click itself, so one pressed mid-ripple already gets the new file.
function setResumeLinks(lang) {
  const file = `assets/Taha-Bhatti-Resume${lang === 'jp' ? '-JA' : ''}.pdf`;
  $$('a[href^="assets/Taha-Bhatti-Resume"]').forEach((a) => a.setAttribute('href', file));
}

function setSwitches(lang) {
  setResumeLinks(lang);
  const japanese = lang === 'jp';
  // The phone menu button is an icon, so only its spoken name changes.
  $('#navToggle').setAttribute('aria-label', TXT[lang].menu);
  $$('.snd').forEach((b) => b.setAttribute('aria-label', TXT[lang].sound));
  $$('.lsw').forEach((button) => {
    button.setAttribute('aria-checked', String(japanese));
    button.setAttribute('aria-label', japanese ? '日本語' : 'Japanese');
  });
}

function setBarLabels(lang) {
  $$('.nb[data-go]').forEach((b, i) => {
    const lab = TXT[lang]['big' + i];
    const l = b.querySelector('.nbl');
    l.textContent = lab;
    l.classList.toggle('is-jp', isJ(lab));
  });
}

// Fix #4: lock every section's height during the switch so text changing
// length can't make the page jump. Old inline values are saved and restored
// (fix #2: never reset a changed inline style to '').
function freezeSecs() {
  unfreezeSecs();
  frozen = $$('#sec-top, section[id^="sec-"]').map((s) => {
    const h = s.getBoundingClientRect().height;
    const saved = [s, s.style.height, s.style.boxSizing, s.style.overflowAnchor];
    s.style.boxSizing = 'border-box'; s.style.height = h + 'px'; s.style.overflowAnchor = 'none';
    return saved;
  });
}
function unfreezeSecs() {
  (frozen || []).forEach(([s, h, b, o]) => { s.style.height = h; s.style.boxSizing = b; s.style.overflowAnchor = o; });
  frozen = null;
}

// Boxes marked data-box (section headings, tagline box) smoothly change width
// when their text changes, instead of snapping.
export function animBoxes() {
  $$('[data-box]').forEach((b) => {
    if (b._anim) return;
    const nw = b.offsetWidth, prev = b._w;
    if (prev != null && Math.abs(prev - nw) > 1) {
      b._anim = true; b.classList.add('boxAnim');
      const sv = [b.style.overflow, b.style.boxSizing, b.style.transition, b.style.width];
      b.style.overflow = 'hidden'; b.style.boxSizing = 'border-box';
      b.style.width = prev + 'px';
      void b.offsetWidth;
      b.style.transition = 'width .65s cubic-bezier(.45,0,.2,1)';
      b.style.width = nw + 'px';
      setTimeout(() => {
        b.style.transition = sv[2]; b.style.width = sv[3]; b.style.overflow = sv[0]; b.style.boxSizing = sv[1];
        b.classList.remove('boxAnim'); b._anim = false; b._w = b.offsetWidth;
      }, 690);
    } else b._w = nw;
  });
}
// Record current widths without animating (after a resize).
export function recordBoxes() { $$('[data-box]').forEach((b) => { if (!b._anim) b._w = b.offsetWidth; }); }

export function switchLang(next, ev) {
  if (state.anim || next === state.lang) return;
  // Fresh widths: ones recorded before the web fonts loaded would make a box
  // jump to the wrong size on the first switch.
  recordBoxes();
  if (reduceMotion()) {
    KEYS.forEach((key) => SETTERS[key](next));
    setSwitches(next);
    setBarLabels(next);
    state.lang = next;
    document.documentElement.lang = next === 'jp' ? 'ja' : 'en';
    recordBoxes();
    return;
  }
  const toggle = ev && ev.currentTarget ? ev.currentTarget : $('.lsw');
  const tr = toggle.getBoundingClientRect();
  const cx = tr.left + tr.width / 2, cy = tr.top + tr.height / 2;
  const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));

  // Distance from the toggle to each piece of text decides when it swaps.
  const dist = {};
  $$('[data-k]').forEach((n) => {
    const k = n.getAttribute('data-k'), r = n.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
    if (dist[k] == null || d < dist[k]) dist[k] = d;
  });
  geo = { R, dist };

  freezeSecs();
  state.anim = { t0: performance.now(), from: state.lang, to: next };
  shown = {};
  setSwitches(next);

  const ring = $('#lxRing');
  const Rr = Math.round(R);
  Object.assign(ring.style, {
    left: Math.round(cx) + 'px', top: Math.round(cy) + 'px',
    width: Rr * 2 + 'px', height: Rr * 2 + 'px', margin: `-${Rr}px 0 0 -${Rr}px`
  });
  ring.hidden = false;

  clearInterval(iv);
  iv = setInterval(tick, 30);
  tick();
}

let barLang = null;
function tick() {
  const a = state.anim;
  if (!a) return;
  const t = performance.now() - a.t0;
  for (const key of KEYS) {
    const d = Math.min(1, (geo.dist[key] != null ? geo.dist[key] : geo.R * 0.5) / geo.R);
    const at = d * RIPPLE_MS;
    const lang = t < at ? a.from : a.to;
    if ((shown[key] || a.from) !== lang) { SETTERS[key](lang); shown[key] = lang; }
    const on = t >= at && t < at + fadeMs(key);
    fxTargets(key).forEach((n) => n.classList.toggle('lxIn', on));
  }
  const bl = t >= BAR_SWAP ? a.to : a.from;
  if (bl !== barLang) { setBarLabels(bl); barLang = bl; }
  if (t >= RING_MS) $('#lxRing').hidden = true;
  animBoxes();
  if (t >= DONE_MS) finish();
}

function finish() {
  clearInterval(iv);
  const to = state.anim.to;
  state.anim = null;
  state.lang = to;
  shown = {}; barLang = null;
  document.documentElement.lang = to === 'jp' ? 'ja' : 'en';
  raf2(unfreezeSecs);
}
