// Opt-in sound effects, synthesized with Web Audio (original, no audio files).
// Off by default; the choice is remembered in localStorage.
import { $$ } from './state.js';

const KEY = 'taha-sound';
let on = false, ctx = null;
try { on = localStorage.getItem(KEY) === '1'; } catch (e) { /* private mode */ }

// One short tone: start pitch, end pitch, length (s), delay (s).
function tone(from, to, len, delay = 0) {
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.08, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + len);
}

const SOUNDS = {
  move: () => tone(880, 1320, 0.07),
  select: () => { tone(660, 660, 0.08); tone(990, 1480, 0.14, 0.06); },
  lang: () => tone(330, 1320, 0.35)
};

function play(name) {
  if (!on) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  ctx = ctx || new Audio();
  // Browsers only allow audio after a click or key press.
  if (ctx.state === 'suspended') { ctx.resume(); if (name === 'move') return; }
  SOUNDS[name]();
}

export function initSound() {
  const paint = () => $$('.snd').forEach((b) => b.setAttribute('aria-pressed', String(on)));
  paint();
  $$('.snd').forEach((b) => b.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* private mode */ }
    paint();
    play('select');
  }));
  $$('.menu .mi, .nb, .cb-tile').forEach((b) => b.addEventListener('pointerenter', (ev) => {
    if (ev.pointerType === 'mouse') play('move');
  }));
  $$('.menu .mi, .nb, .cb-tile, [data-go]').forEach((b) => b.addEventListener('click', () => play('select')));
  $$('.lsw').forEach((b) => b.addEventListener('click', () => play('lang')));
}
