// Wortspiele mit eigenen Wortlisten (Deutsch und Englisch).
import { WordTrail, Cross } from '../logic/originals.js';
import * as L from '../logic/logic.js';
import { T, el, C, PAL, rr, tile, ball, txt, sfx, vib, lang, toast } from '../core.js';
import { FIVE, HIDDEN, SEARCH, CLUES } from './words.js';

const ROWS = lang === 'de' ? ['QWERTZUIOP', 'ASDFGHJKL', 'YXCVBNM'] : ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
/** Bildschirmtastatur; state(ch) liefert Klasse, extra: Tasten in der letzten Reihe. */
function keyboard(g, { onKey, extra = [], umlaut = false }) {
  const kb = el('div.kb'); const rows = [...ROWS]; if (umlaut && lang === 'de') rows[2] += 'ÄÖÜ';
  const map = {};
  rows.forEach((r, i) => { const row = el('div.kr'); if (i === 2 && extra[0]) row.append(extra[0]); for (const ch of r) row.append((map[ch] = el('button.kk', { on: { click: () => { if (g.over || g.paused) return; sfx.tap(); vib.light(); onKey(ch); } } }, ch))); if (i === 2 && extra[1]) row.append(extra[1]); kb.append(row); });
  g.body.append(kb); return map;
}
const key = (g, label, aria, fn) => el('button.kk.wide', { 'aria-label': aria, on: { click: () => { if (!g.over && !g.paused) { sfx.tap(); vib.light(); fn(); } } } }, label);

export const word = [
  {
    id: 'trail', cat: 'word', hue: 265, name: ['Wortspur', 'Word Trail'], score: 'wins',
    desc: ['Folge der Spur zum geheimen Wort', 'Follow the trail to the secret word'],
    how: ['Errate das Wort mit fünf Buchstaben. Volle Kreise: Buchstabe sitzt richtig. Ringe: Buchstabe kommt vor, aber woanders. Ein Tipp verrät einen Buchstaben und kostet einen Versuch.', 'Guess the five-letter word. Full circles: letter is in the right place. Rings: letter is in the word, but elsewhere. A hint reveals a letter and costs one try.'],
    play(g) {
      const q = new WordTrail(FIVE, g.r, [8, 7, 6][g.diff]); let cur = '', shown = {}; const upd = () => g.hud(T('Versuche', 'Tries'), String(q.tries - q.rows.length)); upd(); let anim = 0; g.step = (dt) => { anim = Math.max(0, anim - dt); };
      const total = q.tries, H = total * 1.08 + 0.1;
      g.canvas(5.8, H, { draw: (c) => { c.save(); c.translate(0.2, 0.1); for (let y = 0; y < total; y++) { const row = q.rows[y], now = y === q.rows.length && !q.over; if (row || now) { c.strokeStyle = C.line; c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.54, y * 1.08 + 0.5); c.lineTo(4.86, y * 1.08 + 0.5); c.stroke(); } for (let x = 0; x < 5; x++) { const X = x * 1.08 + 0.54, Y = y * 1.08 + 0.5; let ch = '', m = -1; if (row) { ch = row.w[x]; m = row.m[x]; if (y === q.rows.length - 1 && anim > (4 - x) * 0.13) m = -1; } else if (now) ch = cur[x] || ''; c.globalAlpha = y >= q.tries ? 0.15 : 1; if (m === 2) ball(c, X, Y, 0.46, C.b); else { c.fillStyle = m === 0 ? C.s2 : C.s1; c.beginPath(); c.arc(X, Y, 0.45, 0, 7); c.fill(); if (m === 1) { c.strokeStyle = PAL[3]; c.lineWidth = 0.1; c.beginPath(); c.arc(X, Y, 0.41, 0, 7); c.stroke(); } else if (m === -1 && (now || row)) { c.strokeStyle = C.line; c.lineWidth = 0.05; c.stroke(); } } if (ch) txt(c, ch, X, Y + 0.03, 0.48, m === 2 ? '#06231F' : m === 0 ? C.mu : C.fg, 800); else if (now && shown[x]) txt(c, shown[x], X, Y + 0.03, 0.42, C.mu, 600); c.globalAlpha = 1; } } c.restore(); } });
      const paint = () => { const k = q.keys(); for (const [ch, b] of Object.entries(map)) b.className = 'kk' + (k[ch] === 2 ? ' k2' : k[ch] === 1 ? ' k1' : k[ch] === 0 ? ' k0' : ''); };
      const enter = () => { if (cur.length < 5) { toast(T('Fünf Buchstaben, bitte', 'Five letters, please')); sfx.bad(); return; } const m = q.guess(cur); cur = ''; anim = 0.7; g.later(() => { paint(); if (m.some((v) => v)) sfx.combo(m.filter((v) => v === 2).length + 1); else sfx.bad(); vib.medium(); upd(); }, 600); if (q.over) g.end({ win: q.won, text: T(`Das Wort war ${q.target}.`, `The word was ${q.target}.`), stars: q.won ? (q.rows.length < 4 ? 3 : q.rows.length < 6 ? 2 : 1) : 1, delay: 1500 }); };
      const map = keyboard(g, { onKey: (c) => { if (cur.length < 5) cur += c; }, extra: [key(g, '✓', T('Prüfen', 'Check'), enter), key(g, '⌫', T('Löschen', 'Delete'), () => { cur = cur.slice(0, -1); })] });
      g.bar([{ icon: 'bulb', label: T('Buchstabe zeigen', 'Reveal letter'), fn: () => { const h = q.hint(g.r); if (h) { shown[h[0]] = h[1]; sfx.good(); upd(); } else sfx.bad(); } }]);
    },
  },
  {
    id: 'search', cat: 'word', hue: 85, name: ['Wortsuche', 'Word Search'], score: 'time',
    desc: ['Versteckte Wörter im Buchstabenmeer', 'Hidden words in a sea of letters'],
    how: ['Wische über die Buchstaben eines gesuchten Wortes, waagerecht, senkrecht oder diagonal. Auf Pro verstecken sich Wörter auch rückwärts.', 'Swipe across the letters of a listed word, horizontally, vertically or diagonally. On Pro, words can also run backwards.'],
    play(g) {
      // Deutsche und englische Listen in den getesteten Generator einspeisen
      L.Wortsuche.THEMES = SEARCH.map((s) => s[0]); L.Wortsuche.POOLS = SEARCH.map((s) => s[1]);
      const q = new L.Wortsuche(g.diff, g.r), n = q.n; let a = null, b = null; const lines = []; g.timer(); const upd = () => g.hud(T('Gefunden', 'Found'), `${q.foundCount()}/${q.words.length}`); upd(); const list = el('div.wlist'); const show = () => list.replaceChildren(el('small', {}, q.theme), ...q.words.map((w, i) => el('span' + (q.found[i] ? '.ok' : ''), {}, w))); const m = 0.18;
      const snap = (x, y) => { if (!a) return; const dx = x - a[0], dy = y - a[1], l = Math.max(Math.abs(dx), Math.abs(dy)); if (!l) { b = a; return; } const k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), sx = Math.round(Math.cos((k * Math.PI) / 4)), sy = Math.round(Math.sin((k * Math.PI) / 4)); let e = l; while (e > 0 && (a[0] + sx * e < 0 || a[0] + sx * e >= n || a[1] + sy * e < 0 || a[1] + sy * e >= n)) e--; const nb = [a[0] + sx * e, a[1] + sy * e]; if (!b || nb[0] !== b[0] || nb[1] !== b[1]) { sfx.tap(); vib.light(); } b = nb; };
      const at = (x, y) => [Math.max(0, Math.min(n - 1, Math.floor(x - m))), Math.max(0, Math.min(n - 1, Math.floor(y - m)))]; const line = (c, p, col, al) => { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = 0.78; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0] + 0.5, p[1] + 0.5); c.lineTo(p[2] + 0.501, p[3] + 0.5); c.stroke(); c.globalAlpha = 1; };
      g.canvas(n + 2 * m, n + 2 * m, { draw: (c) => { c.fillStyle = C.s1; rr(c, 0, 0, n + 2 * m, n + 2 * m, 0.4); c.fill(); c.save(); c.translate(m, m); lines.forEach((p, i) => line(c, p, PAL[i % 8], 0.5)); if (a && b) line(c, [...a, ...b], C.a, 0.8); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) txt(c, String.fromCharCode(q.grid[y][x]), x + 0.5, y + 0.53, 0.54, C.fg, 700); c.restore(); }, down: (x, y) => { a = at(x, y); b = a; }, move: (x, y) => snap(...at(x, y)), up: (x) => { if (a && b && x !== -1) { const i = q.trySelect(a[0], a[1], b[0], b[1]); if (i >= 0) { lines.push([...a, ...b]); sfx.combo(q.foundCount()); vib.ok(); show(); upd(); if (q.won()) g.end({ win: true, time: g.time }); } } a = b = null; } }); g.body.append(list); show();
      g.bar([{ icon: 'bulb', label: T('Tipp (+15 s)', 'Hint (+15 s)'), fn: () => { const i = q.hintIndex(); if (i < 0) return; const p = q.placements[i]; g.time += 15; g.burst(p[0] + 0.68, p[1] + 0.68, PAL[3], 20, 4, 0.12); a = b = [p[0], p[1]]; g.later(() => { a = b = null; }, 900); sfx.good(); } }]);
    },
  },
  {
    id: 'balloon', cat: 'word', hue: 5, name: ['Wort-Ballon', 'Word Balloon'], score: 'wins',
    desc: ['Rate das Wort, solange die Ballons fliegen', 'Guess the word while the balloons fly'],
    how: ['Errate das Wort Buchstabe für Buchstabe. Jeder falsche Tipp lässt einen Ballon platzen. Sind alle weg, landet der Korb.', 'Guess the word letter by letter. Every wrong guess pops a balloon. When all are gone, the basket lands.'],
    play(g) {
      const cat = HIDDEN[g.r.nextInt(HIDDEN.length)]; let w; const [lo, hi] = [[4, 7], [5, 9], [7, 16]][g.diff], fit = cat[1].filter((x) => x.length >= lo && x.length <= hi); w = (fit.length ? fit : cat[1])[g.r.nextInt((fit.length ? fit : cat[1]).length)]; const q = new L.Hangman(w, 0), max = [10, 8, 6][g.diff]; let drop = 0; const left = () => max - q.errors; const upd = () => g.hud(T('Ballons', 'Balloons'), String(left())); upd(); g.hud(T('Thema', 'Topic'), cat[0]);
      const pos = (i) => { const n = Math.min(5, max), row = Math.floor(i / n), k = i % n, m = Math.min(n, max - row * n); return [50 + (k - (m - 1) / 2) * 15 + (row % 2) * 2, 17 + row * 14 + Math.abs(k - (m - 1) / 2) * 2.5]; };
      g.step = (dt) => { const want = q.errors * (26 / max); drop += (want - drop) * Math.min(1, dt * 4); }; const word = el('div.mask', { 'aria-live': 'polite' }); const show = () => word.replaceChildren(...[...q.word].map((ch) => el('b' + (q.isGuessed(ch.charCodeAt(0)) ? '.on' : q.over ? '.miss' : ''), {}, q.isGuessed(ch.charCodeAt(0)) || q.over ? ch : ' ')));
      g.canvas(100, 98, { draw: (c, t) => { c.save(); rr(c, 0, 0, 100, 98, 4); c.clip(); const s = c.createLinearGradient(0, 0, 0, 98); s.addColorStop(0, C.dark ? '#1A2458' : '#8CC8FF'); s.addColorStop(1, C.dark ? '#3A2C6B' : '#E4F3FF'); c.fillStyle = s; c.fillRect(0, 0, 100, 98); c.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 4; i++) { const x = ((i * 37 + t * 2.2) % 140) - 20, y = 14 + i * 17; c.beginPath(); c.ellipse(x, y, 12, 4, 0, 0, 7); c.ellipse(x + 7, y - 3, 8, 4.500, 0, 0, 7); c.fill(); } c.fillStyle = C.dark ? '#1D5B49' : '#6CCB8F'; c.beginPath(); c.ellipse(50, 104, 80, 14, 0, 0, 7); c.fill(); const dy = drop + Math.sin(t * 1.6) * 1.1, bx = 50, by = 60 + dy; c.strokeStyle = C.dark ? 'rgba(255,255,255,.55)' : 'rgba(40,50,90,.5)'; c.lineWidth = 0.35; for (let i = 0; i < left(); i++) { const [x, y] = pos(i); c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(x, by - 16, x, y + dy + 7); c.stroke(); } for (let i = 0; i < left(); i++) { const [x, y] = pos(i); c.save(); c.translate(x, y + dy); c.scale(1, 1.15); ball(c, 0, 0, 6.5, PAL[i % 8]); c.restore(); } tile(c, bx - 7, by, 14, 10, '#B9783F', 2); txt(c, '☺', bx, by - 3, 9, C.dark ? '#FFE3B0' : '#7A4A12'); c.restore(); } }); g.body.append(word); show();
      const map = keyboard(g, { umlaut: true, onKey: (ch) => { const r = q.guess(ch.charCodeAt(0)); if (!r) return; map[ch].classList.add(r > 0 ? 'k2' : 'k0'); map[ch].disabled = true; if (r > 0) { sfx.good(); vib.light(); } else { const [x, y] = pos(left()); g.burst(x, y + drop, PAL[left() % 8], 16, 40, 1); sfx.pop(); vib.heavy(); upd(); } if (left() <= 0) q.over = true; show(); if (q.over) g.end({ win: q.won, text: T(`Das Wort war ${q.word}.`, `The word was ${q.word}.`), stars: q.won ? (q.errors < 2 ? 3 : q.errors < 5 ? 2 : 1) : 1, delay: 1300 }); } });
    },
  },
  {
    id: 'cross', cat: 'word', hue: 185, name: ['Kreuzwort Mini', 'Mini Crossword'], score: 'time',
    desc: ['Immer neue Mini-Rätsel für zwischendurch', 'Endless fresh mini puzzles'],
    how: ['Tippe ein Feld und fülle das Wort zum Hinweis aus. Noch ein Tipp auf dasselbe Feld wechselt die Richtung. Jedes Rätsel wird frisch zusammengestellt.', 'Tap a field and fill in the word for the clue. Tap the same field again to switch direction. Every puzzle is freshly built.'],
    play(g) {
      const q = new Cross(CLUES, g.r, [5, 8, 11][g.diff], [7, 9, 10][g.diff]); let w = q.words[0], cur = [w.x, w.y]; g.timer(); const upd = () => g.hud(T('Fehler', 'Errors'), String(q.errors)); upd(); const clue = el('button.clue', { tap: () => { const i = q.words.indexOf(w); w = q.words[(i + 1) % q.words.length]; cur = q.cells(w).find(([x, y]) => q.user[y][x] !== q.sol[y][x]) || [w.x, w.y]; show(); } }); const show = () => clue.replaceChildren(el('small', {}, `${w.n} ${w.d ? T('senkrecht', 'down') : T('waagerecht', 'across')} · ${w.w.length} ${T('Buchstaben', 'letters')}`), el('span', {}, w.clue));
      const inW = (x, y) => q.cells(w).some((c) => c[0] === x && c[1] === y); const step = (d) => { const cs = q.cells(w), i = cs.findIndex((c) => c[0] === cur[0] && c[1] === cur[1]) + d; if (cs[i]) cur = cs[i]; }; const done = () => { if (q.solved()) g.end({ win: true, time: g.time, stars: q.hints === 0 && q.errors < 3 ? 3 : q.hints < 3 ? 2 : 1 }); };
      g.grid(q.W, q.H, { frame: false, cell: (c, x, y) => { if (!q.sol[y][x]) return; const on = cur[0] === x && cur[1] === y, u = q.user[y][x]; c.fillStyle = on ? C.a : inW(x, y) ? C.s2 : C.s1; rr(c, x + 0.03, y + 0.03, 0.94, 0.94, 0.12); c.fill(); c.strokeStyle = C.line; c.lineWidth = 0.03; c.stroke(); const s = q.words.find((k) => k.x === x && k.y === y); if (s) txt(c, String(s.n), x + 0.1, y + 0.2, 0.22, on ? '#fff' : C.mu, 700, 'left'); if (u) txt(c, u, x + 0.52, y + 0.57, 0.54, on ? '#fff' : u === q.sol[y][x] ? C.fg : PAL[0], 800); }, tap: (x, y) => { if (x < 0 || !q.sol[y][x]) return; const same = cur[0] === x && cur[1] === y; w = q.wordAt(x, y, same ? 1 - w.d : w.d); cur = [x, y]; sfx.tap(); vib.light(); show(); } }); g.body.append(clue); show();
      keyboard(g, { onKey: (ch) => { const ok = q.set(cur[0], cur[1], ch); if (!ok) { sfx.bad(); vib.no(); } upd(); step(1); if (q.cells(w).every(([x, y]) => q.user[y][x] === q.sol[y][x])) { sfx.good(); vib.ok(); } done(); }, extra: [null, key(g, '⌫', T('Löschen', 'Delete'), () => { if (q.user[cur[1]][cur[0]]) q.user[cur[1]][cur[0]] = ''; else { step(-1); q.user[cur[1]][cur[0]] = ''; } })] }); g.bar([{ icon: 'bulb', label: T('Buchstabe zeigen', 'Reveal letter'), fn: () => { if (q.hint(cur[0], cur[1])) sfx.good(); step(1); done(); } }]);
    },
  },
];
