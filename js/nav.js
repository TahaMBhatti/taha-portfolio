// Scrolling: progress bar, top bar slide-in, active section, and the
// "7-combo" nav banner (depth bump + floor counter + cut-in) on nav clicks.
import { TXT, isJ } from './data.js?v=mail';
import { state, $, $$, raf2, reduceMotion } from './state.js';

let rafS = null;

function onScroll() {
  if (rafS) return;
  rafS = requestAnimationFrame(() => {
    rafS = null;
    const pg = $('#page');
    const r = pg.getBoundingClientRect();
    const tot = Math.max(1, r.height - innerHeight);
    $('#progress').style.transform = 'scaleX(' + Math.min(1, Math.max(0, -r.top / tot)).toFixed(4) + ')';

    // The top bar slides down as the first menu item scrolls off the top.
    // On phones it is fully down after scrolling 20% of the screen height.
    const h = $('#sec-top').getBoundingClientRect(), w = $('.menu .mi').getBoundingClientRect();
    const phone = matchMedia('(max-width: 760px)').matches;
    const dist = Math.max(1, phone ? innerHeight * 0.2 : w.bottom - h.top);
    const p = Math.min(1, Math.max(0, -h.top / dist));
    $('#topbar').style.transform = 'translateY(' + (-130 * (1 - p)).toFixed(2) + '%)';
    const on = p >= 0.999;
    if (on !== state.barOn) {
      state.barOn = on;
      updateBarActive();
      if (!on) setNavPanel(false); // the bar is sliding away, so take the panel with it
    }
  });
}

function updateBarActive() {
  const mark = (b, i) => {
    const act = state.barOn && state.activeSec === i;
    b.classList.toggle('act', act);
    if (act) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  };
  $$('.nb[data-go]').forEach(mark);
  $$('.cb-tile').forEach(mark);
}

// Collapsible phone bar. `hidden` keeps closed tiles unfocusable; while the
// closing animation runs, `inert` does that job.
const CLOSE_MS = 440; // matches the .closing animations in style.css
let closeTimer = null;
const panelOpen = () => !$('#navPanel').hidden && !$('#navPanel').classList.contains('closing');
function setNavPanel(open, instant = false) {
  const panel = $('#navPanel'), parts = [panel, $('#navShade')];
  clearTimeout(closeTimer);
  const animate = !open && !instant && !panel.hidden && !reduceMotion();
  parts.forEach((n) => {
    n.classList.toggle('closing', animate);
    if (!animate) n.hidden = !open;
  });
  panel.inert = animate;
  if (animate) closeTimer = setTimeout(() => setNavPanel(false, true), CLOSE_MS);
  $('#navToggle').setAttribute('aria-expanded', String(open));
}

export function initNavPanel() {
  const toggle = $('#navToggle'), panel = $('#navPanel');
  toggle.addEventListener('click', () => setNavPanel(!panelOpen()));
  // Clicks outside the panel close it (the shade catches taps on the page). The
  // EN/JP switch is the exception, so the panel's text can be seen changing.
  document.addEventListener('click', (ev) => {
    const keep = panel.contains(ev.target) || toggle.contains(ev.target) || ev.target.closest('#topbar .lsw');
    if (panelOpen() && !keep) setNavPanel(false);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !panelOpen()) return;
    setNavPanel(false);
    toggle.focus({ preventScroll: true });
  });
  $$('.cb-tile').forEach((b) => b.addEventListener('click', () => {
    if (state.navBusy || state.anim) return; // jumpTo would ignore it, so stay open
    setNavPanel(false);
    toggle.focus({ preventScroll: true });
    jumpTo(+b.dataset.pm);
  }));
  initCopy('#cbCopy', '#cbAddr');   // menu panel
  initCopy('#ctCopy', '#ctAddr');   // Contact section
  matchMedia('(max-width: 760px)').addEventListener('change', (m) => { if (!m.matches) setNavPanel(false, true); });
}

// Copy the email address. navigator.clipboard only exists on https/localhost, so
// fall back to selecting the address and using the older copy command. If both
// fail, the address stays selected for a manual copy.
function initCopy(btnSel, addrSel) {
  const btn = $(btnSel), addr = $(addrSel);
  let timer = null;
  const done = () => {
    btn.classList.add('copied');
    clearTimeout(timer);
    timer = setTimeout(() => btn.classList.remove('copied'), 2000);
  };
  const fallback = () => {
    getSelection().selectAllChildren(addr);
    if (document.execCommand('copy')) { getSelection().removeAllRanges(); done(); }
  };
  btn.addEventListener('click', () => {
    if (navigator.clipboard) navigator.clipboard.writeText(addr.textContent).then(done, fallback);
    else fallback();
  });
}

export function initScroll() {
  document.addEventListener('scroll', onScroll, true);
  addEventListener('resize', onScroll);
  onScroll();
  // A section is "active" when it crosses the middle of the screen.
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { state.activeSec = +e.target.id.slice(4); updateBarActive(); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  [0, 1, 2, 3].forEach((i) => io.observe($('#sec-' + i)));
}

let timers = [];
const later = (ms, f) => timers.push(setTimeout(f, ms));

// i = section index 0..3, or -1 for the top (main menu).
export function jumpTo(i) {
  if (state.navBusy || state.anim) return;
  const target = document.getElementById(i < 0 ? 'sec-top' : 'sec-' + i);
  if (!target) return;
  if (reduceMotion()) {
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    return;
  }
  state.navBusy = true;
  timers.forEach(clearTimeout); timers = [];

  const fromIdx = state.barOn && state.activeSec != null ? state.activeSec + 1 : 0, toIdx = i + 1;
  const L = state.lang;
  const name = i < 0 ? TXT[L].menu : TXT[L]['big' + i];

  const page = $('#page'), floor = $('#navFloor'), reel = $('.nv-floor-reel'), cut = $('#navCut');

  // 1. depth bump on every section
  page.classList.add('dep');
  // 2. floor counter rolls from the current section number to the new one
  reel.style.transition = 'none';
  reel.style.transform = `translateY(${-fromIdx * 120}px)`;
  floor.style.opacity = '1';
  floor.hidden = false;
  raf2(() => {
    reel.style.transition = 'transform .5s cubic-bezier(.65,0,.25,1)';
    reel.style.transform = `translateY(${-toIdx * 120}px)`;
  });
  // 3. scroll starts right away, alongside the banner (fix #6)
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  // 4. cut-in banner with the section name
  raf2(() => {
    const n = $('.cut-name', cut);
    n.textContent = name; n.classList.toggle('is-jp', isJ(name));
    cut.hidden = false; // un-hiding restarts the CSS animation
  });
  later(650, () => { floor.style.opacity = '0'; });
  later(870, () => {
    state.navBusy = false;
    floor.hidden = true; cut.hidden = true;
    page.classList.remove('dep');
  });
}
