// Grundlagen: Sprache, Speicher, Ton, Haptik, DOM-Helfer, Dialoge, Spielrahmen.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Random } from './logic/runtime.js';

export { Random };
export const native = Capacitor.isNativePlatform();

// ---------- Sprache ----------
const forced = new URLSearchParams(location.search).get('lang');
export const lang = (forced || navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
document.documentElement.lang = lang;
/** T('Deutsch','English') oder T(['Deutsch','English']) */
export const T = (de, en) => (Array.isArray(de) ? de[lang === 'de' ? 0 : 1] : lang === 'de' ? de : en);
export const num = (n) => Number(n).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ---------- Speicher ----------
const KEY = 'pocket_arcade';
const DEFAULTS = { theme: 0, mode: 'dark', sound: true, music: false, vib: true, name: '', avatar: 0, xp: 0, played: {}, wins: {}, best: {}, fav: {}, diff: {}, recent: [], streak: 0, bestStreak: 0, lastDay: 0, daily: {}, week: {}, seen: false, days: {} };
export const S = { ...structuredClone(DEFAULTS) };
export async function load() {
  let raw = null;
  try { raw = (await Preferences.get({ key: KEY })).value; } catch { raw = localStorage.getItem(KEY); }
  try { if (raw) Object.assign(S, JSON.parse(raw)); } catch { /* defekter Stand: Standardwerte */ }
}
export function save() { Preferences.set({ key: KEY, value: JSON.stringify(S) }).catch(() => {}); }
export function resetAll() { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, structuredClone(DEFAULTS), { seen: true }); save(); }
export const exportData = () => JSON.stringify({ format: 'pocketarcade-ios', version: 1, data: S });
export function importData(text) {
  const o = JSON.parse(text);
  if (o?.format !== 'pocketarcade-ios' || typeof o.data !== 'object' || !o.data) throw new Error('format');
  for (const [k, v] of Object.entries(DEFAULTS)) {
    const n = o.data[k];
    if (n !== undefined && typeof n === typeof v && Array.isArray(n) === Array.isArray(v)) S[k] = n;
  }
  save();
}
export const dayKey = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

// ---------- Ton (zur Laufzeit erzeugt, keine Dateien) ----------
let ac = null;
function audio() {
  if (!S.sound) return null;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { return null; }
  return ac;
}
function tone(f0, f1, ms, { type = 'triangle', vol = 0.16, at = 0 } = {}) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + ms / 1000);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + ms / 1000);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
}
const PENTA = [523, 587, 659, 784, 880, 1046, 1175, 1318];
export const sfx = {
  tap: () => tone(620, 720, 45, { vol: 0.07 }),
  move: () => tone(330, 420, 60, { vol: 0.09 }),
  good: () => { tone(660, 680, 90); tone(990, 1000, 120, { at: 0.05, vol: 0.09 }); },
  bad: () => tone(210, 110, 220, { type: 'sawtooth', vol: 0.1 }),
  pop: () => tone(480, 900, 70, { vol: 0.12 }),
  hit: () => tone(180, 90, 90, { type: 'square', vol: 0.08 }),
  shoot: () => tone(900, 300, 90, { type: 'square', vol: 0.05 }),
  combo: (n) => { const f = PENTA[Math.min(7, Math.max(0, n))]; tone(f, f, 150); tone(f * 1.5, f * 1.5, 150, { vol: 0.08 }); },
  note: (i) => tone([392, 494, 587, 698, 784, 988][i % 6], [392, 494, 587, 698, 784, 988][i % 6], 300, { vol: 0.2 }),
  win: () => [523, 659, 784, 1046].forEach((f, i) => { tone(f, f, 260, { at: i * 0.11 }); tone(f * 1.26, f * 1.26, 260, { at: i * 0.11, vol: 0.07 }); }),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 240, { at: i * 0.14, vol: 0.12 })),
};
/** Ruhige, laufend neu erzeugte Hintergrundmusik. */
export const music = {
  id: 0, n: 0,
  sync() {
    const on = S.music && !document.hidden;
    if (on && !this.id) this.id = setInterval(() => this.beat(), 420); else if (!on && this.id) { clearInterval(this.id); this.id = 0; }
  },
  beat() {
    const was = S.sound; S.sound = true;
    const roots = [220, 174.6, 261.6, 196], root = roots[Math.floor(this.n / 16) % 4], st = [1, 1.5, 2, 1.25, 1.5, 2.5, 2, 1.5];
    if (this.n % 16 === 0) tone(root / 2, root / 2, 6200, { type: 'sine', vol: 0.05 });
    if (this.n % 2 === 0 || Math.random() < 0.35) { const f = root * st[(this.n * 3 + Math.floor(Math.random() * 2)) % 8]; tone(f, f, 900, { type: 'sine', vol: 0.035 }); }
    this.n++; S.sound = was;
  },
};
// ---------- Haptik ----------
export const vib = {
  light: () => { if (S.vib && native) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); },
  medium: () => { if (S.vib && native) Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}); },
  heavy: () => { if (S.vib && native) Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}); },
  ok: () => { if (S.vib && native) Haptics.notification({ type: NotificationType.Success }).catch(() => {}); },
  no: () => { if (S.vib && native) Haptics.notification({ type: NotificationType.Error }).catch(() => {}); },
};

// ---------- DOM ----------
export function el(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.');
  const e = document.createElement(name || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f);
    else if (k === 'tap') e.addEventListener('click', (ev) => { sfx.tap(); vib.light(); v(ev); });
    else if (k === 'style') { for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x); }
    else if (k === 'html') e.innerHTML = v;
    else if (k in e && k !== 'role') e[k] = v;
    else e.setAttribute(k, v);
  }
  if (name === 'button') e.type = 'button';
  e.append(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false));
  return e;
}
const P = {
  back: '<path d="M15 5l-7 7 7 7"/>', pause: '<path d="M9 5v14M15 5v14"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9M12 16.8v.1"/>',
  restart: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4v4h4"/>', play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', games: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>', trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.3 4.6 3.7 5M16 6h3.5c0 3-1.3 4.6-3.7 5M12 14v3.5M8.5 20h7"/>',
  user: '<circle cx="12" cy="8.3" r="3.8"/><path d="M4.8 20c.8-4 3.6-5.8 7.2-5.8s6.4 1.8 7.2 5.8"/>', star: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  undo: '<path d="M8 5L4 9l4 4M4 9h9.5a5.5 5.5 0 0 1 0 11H9"/>', flag: '<path d="M6 21V4M6 5h11l-2.5 3.5L17 12H6"/>', pen: '<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/>', bulb: '<path d="M9 17h6M10 20.5h4M8.5 14.5A6 6 0 1 1 15.500 14.5c-.6.6-.5 1.500-.5 2.500H9c0-1 .1-1.900-.5-2.500z"/>',
  erase: '<path d="M9 6h11v12H9l-5.500-6zM12 9.500l5 5M17 9.500l-5 5"/>', rotate: '<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.500 4v4h-4"/>', shuffle: '<path d="M4 7h3.500l8 10H20M4 17h3.500l2.500-3M13 10l2.500-3H20M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', flame: '<path d="M12 3.500c.5 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2-4.500.3 1.500 1 2.200 1.700 2.500C10 9.500 10.500 6 12 3.500z"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', next: '<path d="M9 5l7 7-7 7"/>',
};
export const icon = (n) => el('span.ic', { 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>` });
export const iconBtn = (n, label, tap, cls = '') => el('button.ib' + (cls ? '.' + cls : ''), { 'aria-label': label, tap }, icon(n));

// ---------- Themen ----------
export const THEMES = [
  { name: ['Neon', 'Neon'], a: '#8B6CFF', b: '#19D3C5', d: ['#0B0D18', '#171A2B', '#232842'], l: ['#F1F2F8', '#FFFFFF', '#E3E6F1'] },
  { name: ['Abendrot', 'Sunset'], a: '#FF7043', b: '#FFB74D', d: ['#1D0D16', '#321B26', '#492833'], l: ['#FFF3EA', '#FFFFFF', '#FFE2D0'] },
  { name: ['Wald', 'Forest'], a: '#2FBF6B', b: '#A5D86A', d: ['#08170F', '#132B1F', '#1E3F2E'], l: ['#EDF8F0', '#FFFFFF', '#D2EDDA'] },
  { name: ['Mono', 'Mono'], a: '#8E93A3', b: '#D7DAE2', d: ['#101012', '#222327', '#34363C'], l: ['#F4F4F5', '#FFFFFF', '#E3E4E7'] },
];
export function applyTheme() {
  const t = THEMES[S.theme] || THEMES[0];
  const dark = S.mode === 'dark' || (S.mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const [bg, s1, s2] = dark ? t.d : t.l;
  const r = document.documentElement;
  const v = { '--bg': bg, '--s1': s1, '--s2': s2, '--a': t.a, '--b': t.b, '--fg': dark ? '#F0F1FF' : '#181A26', '--mu': dark ? '#B4B9D1' : '#4A4F66', '--line': dark ? 'rgba(255,255,255,.09)' : 'rgba(20,24,50,.12)' };
  for (const [k, x] of Object.entries(v)) r.style.setProperty(k, x);
  r.dataset.mode = dark ? 'dark' : 'light';
  C.bg = bg; C.s1 = s1; C.s2 = s2; C.a = t.a; C.b = t.b; C.fg = v['--fg']; C.mu = v['--mu']; C.line = v['--line']; C.dark = dark;
}
/** Farben fuer Canvas-Zeichnungen, folgen dem Thema. */
export const C = {};
/** Spielfarben: klar unterscheidbar in hell und dunkel. */
export const PAL = ['#FF5D73', '#3E9BFF', '#2ECC85', '#FFC23D', '#B076FF', '#FF8A3D', '#25CFE0', '#FF77C8'];

// ---------- Zeichnen ----------
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), t = f < 0 ? 0 : 255, p = Math.abs(f);
  const m = (v) => Math.round((t - v) * p + v);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}
export function tile(c, x, y, w, h, col, r = Math.min(w, h) * 0.2) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, shade(col, 0.22)); g.addColorStop(1, shade(col, -0.16));
  c.fillStyle = g; rr(c, x, y, w, h, r); c.fill();
  c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, x + w * 0.12, y + h * 0.08, w * 0.76, h * 0.16, h * 0.08); c.fill();
}
export function ball(c, x, y, r, col) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, shade(col, 0.55)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.3));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
export function txt(c, s, x, y, size, col = C.fg, weight = 700, align = 'center') {
  // Immer in 40 px setzen und skalieren: WebKit rundet die Masse winziger Schriften auf ganze Pixel
  const k = size / 40;
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = col; c.font = `${weight} 40px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore();
}
// ---------- Dialog ----------
export function modal({ title, text, body, buttons = [], close = null, cls = '' }) {
  const wrap = el('div.modal' + (cls ? '.' + cls : ''), { role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  const done = (fn) => { wrap.classList.add('out'); setTimeout(() => wrap.remove(), 180); fn?.(); };
  const card = el('div.mcard', {}, title && el('h2', {}, title), text && el('p', {}, text), body,
    el('div.mbtns', {}, buttons.map((b, i) => el('button.btn' + (i === 0 && !b.plain ? '.pri' : '') + (b.danger ? '.danger' : ''), { tap: () => (b.keep ? b.fn?.() : done(b.fn)) }, b.label))));
  wrap.append(card);
  if (close) wrap.addEventListener('click', (e) => { if (e.target === wrap) done(close === true ? null : close); });
  document.body.append(wrap);
  return { el: wrap, close: done };
}
export function toast(s) {
  document.querySelector('.toast')?.remove();
  const t = el('div.toast', { role: 'status' }, s); document.body.append(t); setTimeout(() => t.remove(), 1900);
}
export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = el('canvas.confetti'), w = innerWidth, h = innerHeight, d = Math.min(3, devicePixelRatio);
  cv.width = w * d; cv.height = h * d; document.body.append(cv);
  const c = cv.getContext('2d'); c.scale(d, d);
  const ps = Array.from({ length: 90 }, (_, i) => ({ x: w / 2 + (Math.random() - 0.5) * 80, y: h * 0.38, vx: (Math.random() - 0.5) * 620, vy: -Math.random() * 620 - 90, r: Math.random() * 6, s: 5 + Math.random() * 6, col: PAL[i % PAL.length] }));
  let last = performance.now(); const t0 = last;
  (function f(t) {
    const dt = Math.min(0.04, (t - last) / 1000); last = t; c.clearRect(0, 0, w, h);
    c.globalAlpha = Math.max(0, 1 - (t - t0) / 1900);
    for (const p of ps) { p.vy += 1150 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 6; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); c.restore(); }
    if (t - t0 < 1900) requestAnimationFrame(f); else cv.remove();
  })(last);
}

// ---------- Spielrahmen ----------
/**
 * Kontext, den jedes Spiel bekommt. Uhren und Schleifen haengen am Kontext:
 * bei Pause stehen sie, beim Verlassen enden sie.
 */
export class Game {
  constructor(def, diff, screen, onEnd) {
    this.def = def; this.diff = diff; this.screen = screen; this.onEnd = onEnd;
    this.body = screen.querySelector('.gbody'); this.hudEl = screen.querySelector('.hud'); this.barEl = screen.querySelector('.gbar');
    this.r = new Random(def.seed ?? undefined); this.time = 0; this.paused = false; this.over = false; this.dead = false;
    this.timers = []; this.parts = []; this.hudv = {}; this.clean = [];
    this.last = performance.now();
    const loop = (t) => {
      if (this.dead) return;
      const dt = Math.min(0.05, (t - this.last) / 1000); this.last = t;
      if (!this.paused) {
        if (!this.over) this.time += dt;
        for (const q of [...this.timers]) { q.t -= dt; if (q.t <= 0) { this.timers.splice(this.timers.indexOf(q), 1); q.fn(); if (this.dead) return; } }
        if (this.showTime) this.hud(T('Zeit', 'Time'), clock(this.time));
        if (this.step && !this.over) this.step(dt);
        for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.t <= 0) this.parts.splice(i, 1); }
      }
      this.paint?.(t / 1000);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  hud(label, value) {
    let e = this.hudv[label];
    if (!e) { const b = el('b'); e = this.hudv[label] = { b, v: null }; this.hudEl.append(el('div', {}, el('small', {}, label), b)); }
    if (e.v !== value) { e.v = value; e.b.textContent = value; }
  }
  timer() { this.showTime = true; this.hud(T('Zeit', 'Time'), '0:00'); }
  later(fn, ms) { const q = { fn, t: ms / 1000 }; this.timers.push(q); return q; }
  cancel(q) { const i = this.timers.indexOf(q); if (i >= 0) this.timers.splice(i, 1); }
  bar(items) {
    this.barEl.replaceChildren(...items.map((b) => {
      const n = el('button.tool' + (b.on ? '.on' : ''), { tap: () => { if (!this.over && !this.paused) b.fn(n); }, 'aria-label': b.label }, b.icon && icon(b.icon), el('span', {}, b.label));
      return n;
    }));
    return [...this.barEl.children];
  }
  note(s) { this.noteEl ??= this.body.appendChild(el('div.note', { 'aria-live': 'polite' })); this.noteEl.textContent = s; }
  burst(x, y, col, n = 12, sp = 60, size = 1) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = sp * (0.3 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: sp * 1.4, t: 0.35 + Math.random() * 0.35, col, s: size * (0.6 + Math.random()) }); }
  }
  /** Canvas mit festem logischem Koordinatensystem w x h, eingepasst in die Spielflaeche. */
  canvas(w, h, { draw, down, move, up, swipe, tap, label }) {
    const cv = el('canvas.stage', { role: 'img', 'aria-label': label || T(this.def.name) });
    const box = el('div.stagebox', {}, cv); this.body.prepend(box);
    const c = cv.getContext('2d'); let k = 1;
    const fit = () => {
      const bw = box.clientWidth, bh = box.clientHeight; if (!bw || !bh) return;
      const s = Math.min(bw / w, bh / h), d = Math.min(3, devicePixelRatio || 1);
      cv.style.width = w * s + 'px'; cv.style.height = h * s + 'px';
      cv.width = Math.round(w * s * d); cv.height = Math.round(h * s * d); k = (w * s * d) / w;
    };
    const ro = new ResizeObserver(fit); ro.observe(box); this.clean.push(() => ro.disconnect()); fit();
    this.paint = (t) => {
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); draw(c, t);
      for (const p of this.parts) { c.globalAlpha = Math.min(1, p.t * 3); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 7); c.fill(); } c.globalAlpha = 1;
    };
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h]; };
    const active = () => !this.paused && !this.over && !this.dead;
    let st = null;
    // Eingaben auf der ganzen Spielflaeche annehmen, damit Wischen auch neben dem Feld klappt
    box.addEventListener('pointerdown', (e) => { if (!active()) return; e.preventDefault(); const [x, y] = pt(e); st = { x, y, cx: e.clientX, cy: e.clientY, id: e.pointerId, sw: false }; try { box.setPointerCapture(e.pointerId); } catch { /* synthetische Eingabe */ } down?.(x, y, e); });
    box.addEventListener('pointermove', (e) => {
      if (!active() || !st) return; const [x, y] = pt(e); move?.(x, y, e);
      if (swipe && !st.sw) { const dx = e.clientX - st.cx, dy = e.clientY - st.cy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) { st.sw = true; if (Math.abs(dx) > Math.abs(dy)) swipe(Math.sign(dx), 0); else swipe(0, Math.sign(dy)); if (this.def.steer) st = { ...st, cx: e.clientX, cy: e.clientY, sw: false }; } }
    });
    const end = (e) => { if (!st) return; const s = st; st = null; if (!active()) return; const [x, y] = pt(e); up?.(x, y, e); if (tap && !s.sw && Math.hypot(e.clientX - s.cx, e.clientY - s.cy) < 14) tap(x, y); };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', () => { if (st) { st = null; up?.(-1, -1); } });
    return cv;
  }
  /** Brett aus Feldern: Rand m, tap(x,y) in Feldkoordinaten. */
  grid(cols, rows, { cell, tap, before, after, top = 0, bottom = 0, frame = true, label }) {
    const m = 0.18, W = cols + 2 * m, H = rows + 2 * m + top + bottom;
    this.gridOff = [m, m + top];
    return this.canvas(W, H, {
      label,
      draw: (c, t) => {
        c.save(); c.translate(m, m + top);
        if (frame) { c.fillStyle = C.s1; rr(c, -m, -m, cols + 2 * m, rows + 2 * m, 0.3); c.fill(); c.lineWidth = 0.03; c.strokeStyle = C.line; c.stroke(); }
        before?.(c, t);
        if (cell) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cell(c, x, y, t);
        after?.(c, t); c.restore();
      },
      tap: tap && ((x, y) => { const gx = Math.floor(x - m), gy = Math.floor(y - m - top); if (gx >= 0 && gy >= 0 && gx < cols && gy < rows) tap(gx, gy); else tap(-1, -1, x - m, y - m - top); }),
    });
  }
  end({ win = false, score = null, time = null, text = '', stars = null, delay = 650 } = {}) {
    if (this.over || this.dead) return;
    this.over = true;
    if (win) { sfx.win(); vib.ok(); } else { sfx.lose(); vib.no(); }
    setTimeout(() => { if (!this.dead) this.onEnd({ win, score, time, text, stars }); }, delay);
  }
  destroy() { this.dead = true; this.clean.forEach((f) => f()); this.timers.length = 0; }
}
