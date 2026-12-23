// Puzzle-Spiele.
import * as L from '../logic/logic.js';
import { Fusion } from '../logic/originals.js';
import { T, el, C, PAL, rr, tile, ball, txt, shade, sfx, vib, num, toast } from '../core.js';

const score = () => T('Punkte', 'Score');
const moves = () => T('Züge', 'Moves');
const errs = () => T('Fehler', 'Errors');

export const puzzle = [
  {
    id: 'blocks', cat: 'puzzle', hue: 210, name: ['Block-Puzzle', 'Block Puzzle'], score: 'high',
    desc: ['Formen legen, Reihen und Spalten räumen', 'Place shapes, clear rows and columns'],
    how: ['Ziehe die drei Formen auf das Feld. Volle Reihen und Spalten verschwinden. Räumst du mehrmals hintereinander, steigt der Combo-Faktor.', 'Drag the three shapes onto the board. Full rows and columns vanish. Clearing several times in a row raises the combo.'],
    goal: [300, 500, 800],
    play(g) {
      const b = new L.Blocks(), SH = L.Blocks.SHAPES, N = 10; let tray = [], drag = null, flash = [];
      const big = [9, 12, 15][g.diff];
      const pick = () => { const i = g.r.nextInt(SH.length), k = i > big ? g.r.nextInt(8) : i, turn = g.r.nextInt(4); let s = SH[k].map((c) => c.slice()); for (let t = 0; t < turn; t++) s = s.map(([x, y]) => [-y, x]); const mx = Math.min(...s.map((c) => c[0])), my = Math.min(...s.map((c) => c[1])); s = s.map(([x, y]) => [x - mx, y - my]); s.col = 1 + g.r.nextInt(8); return s; };
      const deal = () => { tray = [pick(), pick(), pick()]; };
      const upd = () => { g.hud(score(), num(b.score)); g.hud('Combo', '×' + Math.max(1, b.combo)); }; deal(); upd();
      const dim = (s) => [Math.max(...s.map((c) => c[0])) + 1, Math.max(...s.map((c) => c[1])) + 1];
      const slot = (i) => [1.75 + i * 3.42, 12.35];
      const spot = () => { const [w, h] = dim(drag.s); return [Math.round(drag.x - w / 2), Math.round(drag.y - h - 1.1)]; };
      const m = 0.18;
      g.step = (dt) => { for (const f of flash) f.t -= dt; flash = flash.filter((f) => f.t > 0); };
      g.canvas(N + 2 * m, 14.7, {
        draw: (c) => {
          c.save(); c.translate(m, m); c.fillStyle = C.s1; rr(c, -m, -m, N + 2 * m, N + 2 * m, 0.4); c.fill();
          for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = b.b[y][x]; if (v) tile(c, x + 0.04, y + 0.04, 0.92, 0.92, PAL[v - 1], 0.18); else { c.fillStyle = C.line; rr(c, x + 0.05, y + 0.05, 0.9, 0.9, 0.18); c.fill(); } }
          if (drag) { const [gx, gy] = spot(); if (b.canPlace(drag.s, gx, gy)) { c.globalAlpha = 0.45; for (const q of drag.s) tile(c, gx + q[0] + 0.04, gy + q[1] + 0.04, 0.92, 0.92, PAL[drag.s.col - 1], 0.18); c.globalAlpha = 1; } }
          for (const f of flash) { c.globalAlpha = f.t * 2.4; c.fillStyle = '#fff'; rr(c, f.x + 0.04, f.y + 0.04, 0.92, 0.92, 0.18); c.fill(); } c.globalAlpha = 1;
          tray.forEach((s, i) => { if (!s || drag?.i === i) return; const [w, h] = dim(s), k = Math.min(0.62, 2.9 / Math.max(w, h)), [cx, cy] = slot(i); c.globalAlpha = b.anyPlace(s) ? 1 : 0.3; for (const q of s) tile(c, cx - (w * k) / 2 + q[0] * k, cy - (h * k) / 2 + q[1] * k, k * 0.94, k * 0.94, PAL[s.col - 1], k * 0.18); c.globalAlpha = 1; });
          if (drag) { const [w, h] = dim(drag.s); for (const q of drag.s) tile(c, drag.x - w / 2 + q[0] + 0.02, drag.y - h - 1.1 + q[1] + 0.02, 0.96, 0.96, PAL[drag.s.col - 1], 0.18); }
          c.restore();
        },
        down: (x, y) => { if (y < 10.4) return; const i = Math.max(0, Math.min(2, Math.floor((x / (N + 2 * m)) * 3))); if (tray[i]) { drag = { i, s: tray[i], x: x - m, y: y - m }; vib.light(); sfx.tap(); } },
        move: (x, y) => { if (drag) { drag.x = x - m; drag.y = y - m; } },
        up: (x) => {
          if (!drag) return; const d = drag; const [gx, gy] = spot(); drag = null; if (x === -1 || !b.canPlace(d.s, gx, gy)) { sfx.bad(); return; }
          const pre = b.b.map((r) => r.slice()); for (const q of d.s) pre[gy + q[1]][gx + q[0]] = d.s.col;
          const n = b.place(d.s, gx, gy, d.s.col); tray[d.i] = null;
          if (n > 0) { for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) if (pre[yy][xx] && !b.b[yy][xx]) { flash.push({ x: xx, y: yy, t: 0.4 }); if ((xx + yy) % 2) g.burst(xx + 0.68, yy + 0.68, PAL[pre[yy][xx] - 1], 4, 5, 0.1); } sfx.combo(Math.min(7, n + b.combo - 1)); vib.medium(); if (n > 1) toast(T(`${n} Linien!`, `${n} lines!`)); } else { sfx.move(); vib.light(); }
          if (tray.every((s) => !s)) deal(); upd(); if (b.gameOver(tray)) g.end({ win: b.score >= this.goal[g.diff], score: b.score, text: T('Keine Form passt mehr.', 'No shape fits anymore.') });
        },
      });
    },
  },
  {
    id: 'fusion', cat: 'puzzle', hue: 175, name: ['Zahlen-Fusion', 'Number Fusion'], score: 'high',
    desc: ['Energie verschmelzen, Kristalle sprengen', 'Fuse energy, shatter crystals'],
    how: ['Wische, um alle Energiezellen zu schieben. Gleiche Zellen verschmelzen: 3, 6, 12, 24 … Der Joker ★ passt zu jeder Zelle. Kristalle blockieren den Weg und zerspringen, wenn daneben etwas fusioniert.', 'Swipe to slide all energy cells. Equal cells fuse: 3, 6, 12, 24 … The joker ★ matches any cell. Crystals block the way and shatter when something fuses next to them.'],
    goal: [1500, 2500, 3500],
    play(g) {
      const f = new Fusion(g.r, g.diff); let pop = []; const hue = (e) => `hsl(${(190 + e * 31) % 360} 74% ${C.dark ? 52 : 48}%)`;
      const upd = () => { g.hud(score(), num(f.score)); g.hud(T('Höchste', 'Highest'), num(Fusion.value(Math.max(...f.b.flat(), 1)))); };
      const bar = () => g.bar([{ icon: 'undo', label: `${T('Zurück', 'Undo')} (${f.undos})`, fn: () => { if (f.undo()) sfx.move(); else sfx.bad(); upd(); bar(); } }]); bar(); upd();
      g.step = (dt) => { for (const p of pop) p.t -= dt; pop = pop.filter((p) => p.t > 0); };
      const hex = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832 + 0.5236; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };
      g.canvas(5.4, 5.4, {
        draw: (c, t) => {
          c.fillStyle = C.s1; rr(c, 0, 0, 5.4, 5.4, 0.35); c.fill(); c.lineJoin = 'round';
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
            const v = f.b[y][x], X = x + 0.7, Y = y + 0.7, p = pop.find((q) => q.x === x && q.y === y), s = p ? 1 + Math.sin((p.t / 0.22) * Math.PI) * 0.14 : 1;
            c.fillStyle = C.line; hex(c, X, Y, 0.45); c.fill(); if (!v) continue;
            const col = v === -1 ? '#F3F5FF' : v === -2 ? '#5D6B8F' : hue(v); c.fillStyle = c.strokeStyle = col; c.lineWidth = 0.12; if (v > 6) { c.shadowColor = col; c.shadowBlur = 24; } hex(c, X, Y, 0.42 * s); c.fill(); c.stroke(); c.shadowBlur = 0;
            c.fillStyle = 'rgba(255,255,255,.22)'; hex(c, X, Y - 0.05, 0.33 * s); c.fill();
            if (v === -1) txt(c, '★', X, Y + 0.02, 0.44 + Math.sin(t * 4) * 0.03, '#E09A00'); else if (v === -2) txt(c, '◈', X, Y, 0.46, '#C9D5FF'); else { const n = String(Fusion.value(v)); txt(c, n, X, Y + 0.02, n.length > 3 ? 0.25 : n.length > 2 ? 0.31 : 0.38, '#fff', 800); }
          }
        },
        swipe: (dx, dy) => { const r = f.move(dx, dy); if (!r) { vib.light(); return; } for (const [x, y, e] of r.merges) { pop.push({ x, y, t: 0.22 }); g.burst(x + 0.7, y + 0.7, hue(e), 6, 3, 0.05); } if (r.spawn) pop.push({ x: r.spawn[0], y: r.spawn[1], t: 0.16 }); if (r.merges.length) { sfx.combo(Math.min(7, Math.max(...r.merges.map((m) => m[2])) - 1)); vib.medium(); } else sfx.move(); upd(); if (f.over()) g.end({ win: f.score >= this.goal[g.diff], score: f.score, text: T(`Höchste Energie: ${Fusion.value(f.best)}`, `Highest energy: ${Fusion.value(f.best)}`) }); },
      });
    },
  },
  {
    id: 'mines', cat: 'puzzle', hue: 15, name: ['Minenfeld', 'Mine Field'], score: 'time',
    desc: ['Logik statt Glück: finde alle Minen', 'Logic, not luck: find all the mines'],
    how: ['Tippe ein Feld auf. Die Zahl zeigt, wie viele Minen angrenzen. Mit dem Flaggen-Modus markierst du Minen. Tippst du auf eine erfüllte Zahl, öffnen sich die Nachbarn.', 'Tap a field to open it. The number shows adjacent mines. Use flag mode to mark mines. Tapping a satisfied number opens its neighbors.'],
    play(g) {
      const [w, h, n] = [[9, 11, 13], [9, 13, 20], [10, 15, 32]][g.diff], m = new L.Mines(w, h, n); let flag = false; g.timer(); const nc = ['', '#4DA3FF', '#35C77B', '#FF6B6B', '#B583FF', '#FFA23E', '#25CFE0', '#FF77C8', '#9AA3BF'];
      const upd = () => g.hud(T('Minen', 'Mines'), String(n - m.flags())); const bar = () => g.bar([{ icon: 'target', label: T('Öffnen', 'Open'), on: !flag, fn: () => { flag = false; bar(); } }, { icon: 'flag', label: T('Flagge', 'Flag'), on: flag, fn: () => { flag = true; bar(); } }]); bar(); upd();
      g.grid(w, h, {
        cell: (c, x, y) => { if (m.open[y][x]) { c.fillStyle = m.mine[y][x] ? PAL[0] : C.line; rr(c, x + 0.04, y + 0.04, 0.92, 0.92, 0.16); c.fill(); if (m.mine[y][x]) txt(c, '✹', x + 0.5, y + 0.53, 0.6, '#fff'); else if (m.num[y][x]) txt(c, String(m.num[y][x]), x + 0.5, y + 0.54, 0.56, nc[m.num[y][x]], 800); } else { tile(c, x + 0.04, y + 0.04, 0.92, 0.92, C.dark ? '#3D4775' : '#9FB0DD', 0.16); if (m.flag[y][x]) txt(c, '⚑', x + 0.5, y + 0.53, 0.56, '#FFD85A'); else if (m.dead && m.mine[y][x]) txt(c, '✹', x + 0.5, y + 0.53, 0.5, '#fff'); } },
        tap: (x, y) => { if (x < 0) return; if (m.open[y][x]) m.chord(x, y, g.r); else if (flag) { m.flag[y][x] = !m.flag[y][x]; vib.medium(); } else m.reveal(x, y, g.r); upd(); if (m.dead) { sfx.bad(); vib.heavy(); g.burst(x + 0.68, y + 0.68, PAL[0], 26, 9, 0.14); g.end({ text: T('Das war eine Mine.', 'That was a mine.'), delay: 1300 }); } else if (m.won) g.end({ win: true, time: g.time }); else sfx.move(); },
      });
    },
  },
  {
    id: 'nono', cat: 'puzzle', hue: 255, name: ['Nonogramm', 'Nonogram'], score: 'time',
    desc: ['Zahlen verraten das versteckte Muster', 'Numbers reveal the hidden pattern'],
    how: ['Die Zahlen am Rand nennen die Längen gefüllter Blöcke je Reihe und Spalte. Fülle Felder oder markiere leere mit ✕. Wische, um mehrere Felder zu setzen.', 'The numbers give the lengths of filled blocks per row and column. Fill fields or mark empty ones with ✕. Drag to set several fields.'],
    play(g) {
      const n = [5, 8, 10][g.diff], q = L.Nonogram.generate(n, g.r), hs = [1.7, 2.5, 3.1][g.diff]; let mode = 1, paint = null; g.timer(); g.hud(errs(), '0'); const m = 0.15;
      const bar = () => g.bar([{ icon: 'check', label: T('Füllen', 'Fill'), on: mode === 1, fn: () => { mode = 1; bar(); } }, { icon: 'close', label: T('Leer', 'Empty'), on: mode === 2, fn: () => { mode = 2; bar(); } }]); bar();
      const line = (r) => { let ok = true; for (let i = 0; i < n; i++) { const [x, y] = r < n ? [i, r] : [r - n, i]; if ((q.state[y][x] === 1) !== q.sol[y][x]) ok = false; } return ok; };
      const set = (px, py, first) => { const x = Math.floor(px - hs - m), y = Math.floor(py - hs - m); if (x < 0 || y < 0 || x >= n || y >= n) return; if (first) paint = q.state[y][x] === mode ? 0 : mode; if (paint === null || q.state[y][x] === paint || (!first && q.state[y][x] !== 0 && paint !== 0)) return; q.state[y][x] = paint; if (paint === 1 && !q.sol[y][x]) { q.mistakes++; g.hud(errs(), String(q.mistakes)); q.state[y][x] = 2; sfx.bad(); vib.no(); paint = null; return; } sfx.move(); vib.light(); if (q.check()) g.end({ win: true, time: g.time + q.mistakes * 10, text: q.mistakes ? T(`${q.mistakes} Fehler, je 10 Sekunden Aufschlag.`, `${q.mistakes} errors, 10 seconds penalty each.`) : T('Fehlerfrei gelöst!', 'Solved without errors!'), stars: q.mistakes === 0 ? 3 : q.mistakes < 3 ? 2 : 1 }); };
      const S = n + hs + 2 * m;
      g.canvas(S, S, {
        draw: (c) => { c.save(); c.translate(m, m); const fs = Math.min(0.5, 0.62 - n * 0.012);
          for (let y = 0; y < n; y++) { const h = q.rowHints(y), done = line(y); h.forEach((v, i) => txt(c, String(v), hs - 0.35 - (h.length - 1 - i) * 0.6, hs + y + 0.52, fs, done ? C.b : C.fg, 700)); }
          for (let x = 0; x < n; x++) { const h = q.colHints(x), done = line(n + x); h.forEach((v, i) => txt(c, String(v), hs + x + 0.5, hs - 0.35 - (h.length - 1 - i) * 0.6, fs, done ? C.b : C.fg, 700)); }
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = q.state[y][x], X = hs + x, Y = hs + y; if (v === 1) tile(c, X + 0.05, Y + 0.05, 0.9, 0.9, C.a, 0.16); else { c.fillStyle = C.s1; rr(c, X + 0.05, Y + 0.05, 0.9, 0.9, 0.16); c.fill(); if (v === 2) txt(c, '✕', X + 0.5, Y + 0.53, 0.44, C.mu); } }
          c.strokeStyle = C.mu; c.lineWidth = 0.05; if (n > 5) for (let k = 5; k < n; k += 5) { c.beginPath(); c.moveTo(hs + k, hs); c.lineTo(hs + k, hs + n); c.moveTo(hs, hs + k); c.lineTo(hs + n, hs + k); c.stroke(); } c.restore(); },
        down: (x, y) => set(x, y, true), move: (x, y) => set(x, y, false), up: () => { paint = null; },
      });
    },
  },
  {
    id: 'sudoku', cat: 'puzzle', hue: 40, name: ['Sudoku', 'Sudoku'], score: 'time',
    desc: ['Immer eindeutig lösbar, mit Notizen', 'Always one solution, with notes'],
    how: ['Fülle jede Reihe, Spalte und jeden 3×3-Block mit 1 bis 9. Wähle ein Feld und dann eine Zahl. Notizen helfen bei schweren Stellen. Fünf Fehler beenden das Spiel.', 'Fill every row, column and 3×3 block with 1 to 9. Pick a field, then a number. Notes help with tricky spots. Five errors end the game.'],
    play(g) {
      const s = new L.Sudoku(g.diff, g.r); let sel = [4, 4], note = false; g.timer(); const upd = () => g.hud(errs(), `${s.errors}/5`); upd(); const pad = el('div.numpad');
      const bar = () => g.bar([{ icon: 'pen', label: T('Notizen', 'Notes'), on: note, fn: () => { note = !note; bar(); } }, { icon: 'erase', label: T('Löschen', 'Erase'), fn: () => { s.erase(sel[0], sel[1]); keys(); } }]);
      const keys = () => { const cnt = Array(10).fill(0); s.puzzle.flat().forEach((v) => cnt[v]++); pad.replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => el('button.key', { disabled: cnt[v] >= 9, tap: () => put(v) }, String(v)))); };
      const put = (v) => { if (g.over || g.paused) return; const [x, y] = sel; if (note) { s.toggleNote(x, y, v); return; } const r = s.set(x, y, v); if (r === 1) { vib.light(); g.burst(x + 0.68, y + 0.68, C.b, 6, 4, 0.08); for (let i = 0; i < 9; i++) { s.notes[y][i][v] = false; s.notes[i][x][v] = false; s.notes[Math.floor(y / 3) * 3 + (i % 3)][Math.floor(x / 3) * 3 + Math.floor(i / 3)][v] = false; } } else if (r === 0) { sfx.bad(); vib.no(); } upd(); keys(); if (s.solved) g.end({ win: true, time: g.time, stars: s.errors === 0 ? 3 : s.errors < 3 ? 2 : 1 }); else if (s.errors >= 5) g.end({ text: T('Fünf Fehler. Versuch es noch einmal!', 'Five errors. Give it another try!') }); };
      g.grid(9, 9, {
        cell: (c, x, y) => { const v = s.puzzle[y][x], sv = s.puzzle[sel[1]][sel[0]], on = x === sel[0] && y === sel[1], rel = x === sel[0] || y === sel[1] || (Math.floor(x / 3) === Math.floor(sel[0] / 3) && Math.floor(y / 3) === Math.floor(sel[1] / 3)); c.fillStyle = on ? C.a : v && v === sv ? shade(C.a, C.dark ? -0.35 : 0.5) : rel ? C.line : 'transparent'; c.fillRect(x, y, 1, 1); if (v) txt(c, String(v), x + 0.5, y + 0.54, 0.6, on ? '#fff' : s.given[y][x] ? C.fg : C.dark ? C.b : shade(C.b, -0.4), s.given[y][x] ? 700 : 600); else for (let k = 1; k <= 9; k++) if (s.notes[y][x][k]) txt(c, String(k), x + 0.2 + ((k - 1) % 3) * 0.3, y + 0.22 + Math.floor((k - 1) / 3) * 0.3, 0.25, on ? '#fff' : C.mu, 600); },
        after: (c) => { for (let k = 1; k < 9; k++) { c.strokeStyle = k % 3 ? C.line : C.mu; c.lineWidth = k % 3 ? 0.025 : 0.055; c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 9); c.moveTo(0, k); c.lineTo(9, k); c.stroke(); } },
        tap: (x, y) => { if (x >= 0) { sel = [x, y]; vib.light(); } },
      });
      g.body.append(pad); keys(); bar();
    },
  },
  {
    id: 'slide', cat: 'puzzle', hue: 28, name: ['Schiebepuzzle', 'Sliding Puzzle'], score: 'time',
    desc: ['Bring die Kacheln in Reihenfolge', 'Put the tiles in order'],
    how: ['Tippe eine Kachel in derselben Reihe oder Spalte wie die Lücke. Alle Kacheln dazwischen rutschen mit. Ziel: aufsteigend sortiert, Lücke unten rechts.', 'Tap a tile in the same row or column as the gap. All tiles in between slide along. Goal: ascending order, gap at the bottom right.'],
    play(g) {
      const n = [3, 4, 5][g.diff], p = new L.Puzzle15(n, g.r), pos = p.tiles.map((_, i) => { const k = p.tiles.indexOf(i); return [k % n, Math.floor(k / n)]; }); g.timer(); g.hud(moves(), '0');
      g.step = (dt) => { p.tiles.forEach((v, i) => { const q = pos[v], k = Math.min(1, dt * 18); q[0] += ((i % n) - q[0]) * k; q[1] += (Math.floor(i / n) - q[1]) * k; }); };
      g.grid(n, n, { after: (c) => { for (let v = 1; v < n * n; v++) { const [x, y] = pos[v], ok = p.tiles[v - 1] === v; tile(c, x + 0.04, y + 0.04, 0.92, 0.92, ok ? PAL[2] : C.a, 0.16); txt(c, String(v), x + 0.5, y + 0.54, 0.44, '#fff', 800); } }, tap: (x, y) => { if (x < 0) return; if (p.tap(y * n + x)) { sfx.move(); vib.light(); g.hud(moves(), String(p.moves)); if (p.solved()) g.end({ win: true, time: g.time, text: T(`${p.moves} Züge.`, `${p.moves} moves.`) }); } } });
    },
  },
  {
    id: 'maze', cat: 'puzzle', hue: 110, name: ['Labyrinth', 'Labyrinth'], score: 'time',
    desc: ['Führ die Kugel zum Licht', 'Guide the ball to the light'],
    how: ['Ziehe mit dem Finger irgendwo auf dem Feld. Die Kugel folgt der Bewegung. Finde den Weg von oben links nach unten rechts.', 'Drag anywhere on the board. The ball follows your movement. Find the way from top left to bottom right.'],
    play(g) {
      const m = new L.Maze([1, 4, 8][g.diff], g.r), W = m.cols, H = m.rows; let last = null; const seen = new Set(['0,0']); g.timer(); g.hud(T('Größe', 'Size'), `${W}×${H}`);
      g.canvas(W + 0.4, H + 0.4, {
        draw: (c, t) => { c.fillStyle = C.s1; rr(c, 0, 0, W + 0.4, H + 0.4, 0.3); c.fill(); c.save(); c.translate(0.2, 0.2); c.fillStyle = C.b; c.globalAlpha = 0.14; for (const k of seen) { const [x, y] = k.split(','); c.fillRect(+x, +y, 1, 1); } c.globalAlpha = 1; c.shadowColor = PAL[3]; c.shadowBlur = 30; ball(c, W - 0.5, H - 0.5, 0.3 + Math.sin(t * 4) * 0.04, PAL[3]); c.shadowBlur = 0; c.strokeStyle = C.dark ? '#8C9BE8' : '#5063B8'; c.lineWidth = 0.13; c.lineCap = 'round'; c.beginPath(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const w = m.walls[y][x]; if (w & 1) { c.moveTo(x, y); c.lineTo(x + 1, y); } if (w & 8) { c.moveTo(x, y); c.lineTo(x, y + 1); } if (y === H - 1) { c.moveTo(x, H); c.lineTo(x + 1, H); } if (x === W - 1) { c.moveTo(W, y); c.lineTo(W, y + 1); } } c.stroke(); ball(c, m.ballX, m.ballY, 0.3, C.b); c.restore(); },
        down: (x, y) => { last = [x, y]; }, move: (x, y) => { if (!last) return; const cl = (v) => Math.max(-1.2, Math.min(1.2, v)); m.moveBall(cl((x - last[0]) * 1.25), cl((y - last[1]) * 1.25)); last = [x, y]; seen.add(Math.floor(m.ballX) + ',' + Math.floor(m.ballY)); if (m.solved) g.end({ win: true, time: g.time }); }, up: () => { last = null; },
      });
    },
  },
  {
    id: 'memory', cat: 'puzzle', hue: 325, name: ['Memo-Paare', 'Memo Pairs'], score: 'time',
    desc: ['Merk dir die Karten, finde alle Paare', 'Remember the cards, find every pair'],
    how: ['Decke zwei Karten auf. Passen sie zusammen, bleiben sie offen. Finde alle Paare mit möglichst wenigen Zügen.', 'Turn over two cards. If they match, they stay open. Find all pairs in as few moves as possible.'],
    play(g) {
      const n = g.diff === 2 ? 6 : 4, m = new L.MemoryPairs(n, g.r), sym = ['▲', '●', '■', '◆', '★', '✚', '♥', '♣', '☾', '☂', '✿', '♫', '⚑', '☀', '⌂', '✦', '♠', '⬟']; const fl = Array(n * n).fill(0); let busy = false; g.timer(); g.hud(moves(), '0'); const lim = g.diff === 1 ? 70 : 0; if (lim) g.note(T(`Schaffst du es in ${lim} Sekunden?`, `Can you do it in ${lim} seconds?`));
      g.step = (dt) => { for (let i = 0; i < n * n; i++) { const w = m.open[i] || m.matched[i] ? 1 : 0; fl[i] += Math.sign(w - fl[i]) * Math.min(Math.abs(w - fl[i]), dt * 5.5); } if (lim && g.time > lim) g.end({ text: T('Zeit abgelaufen.', 'Time is up.') }); };
      g.grid(n, n, { frame: false, cell: (c, x, y) => { const i = y * n + x, f = fl[i], s = Math.abs(1 - 2 * f), up = f > 0.5; c.save(); c.translate(x + 0.5, y + 0.5); c.scale(Math.max(0.02, s), 1); if (up) { const col = PAL[m.sym[i] % 8]; c.globalAlpha = m.matched[i] ? 0.55 : 1; c.fillStyle = C.dark ? '#F2F4FF' : '#fff'; rr(c, -0.45, -0.45, 0.9, 0.9, 0.16); c.fill(); txt(c, sym[m.sym[i]], 0, 0.03, 0.56, shade(col, -0.12)); } else { tile(c, -0.45, -0.45, 0.9, 0.9, C.a, 0.16); txt(c, '✦', 0, 0.03, 0.34, 'rgba(255,255,255,.55)'); } c.restore(); },
        tap: (x, y) => { if (x < 0 || busy) return; const r = m.flip(y * n + x); if (r < 0) return; sfx.move(); vib.light(); if (r > 0) g.hud(moves(), String(m.moves)); if (r === 1) { g.later(() => { sfx.good(); vib.medium(); }, 200); if (m.won) g.end({ win: true, time: g.time, text: T(`${m.moves} Züge.`, `${m.moves} moves.`), stars: m.moves < m.pairs() * 1.7 ? 3 : m.moves < m.pairs() * 2.5 ? 2 : 1, delay: 1000 }); } else if (r === 2) { busy = true; g.later(() => { m.closeUnmatched(); busy = false; }, 850); } } });
    },
  },
  {
    id: 'numbers', cat: 'puzzle', hue: 195, name: ['Zahlenjagd', 'Number Hunt'], score: 'time',
    desc: ['Finde 1 bis 36 so schnell du kannst', 'Find 1 to 36 as fast as you can'],
    how: ['Tippe die Zahlen der Reihe nach an, beginnend mit 1. Schau auf die Mitte und nutze den Randblick, das trainiert die Wahrnehmung.', 'Tap the numbers in order, starting with 1. Look at the center and use your side vision, it trains your perception.'],
    play(g) {
      const n = [4, 5, 6][g.diff], q = new L.NumberHunt(n, g.r); let bad = -1, bt = 0; g.timer(); const upd = () => { g.hud(T('Suche', 'Find'), q.won ? '✓' : String(q.next)); g.hud(errs(), String(q.errors)); }; upd(); g.step = (dt) => { bt -= dt; };
      g.grid(n, n, { frame: false, cell: (c, x, y) => { const i = y * n + x, d = q.done(i); if (d) { c.fillStyle = C.line; rr(c, x + 0.04, y + 0.04, 0.92, 0.92, 0.18); c.fill(); } else tile(c, x + 0.04, y + 0.04, 0.92, 0.92, bad === i && bt > 0 ? PAL[0] : PAL[(q.cells[i] * 7) % 8], 0.18); txt(c, String(q.cells[i]), x + 0.5, y + 0.54, 0.42, d ? C.mu : '#fff', 800); }, tap: (x, y) => { if (x < 0) return; const i = y * n + x, r = q.tap(i); if (r === 1) { sfx.combo((q.next - 2) % 8); vib.light(); g.burst(x + 0.68, y + 0.68, C.b, 6, 3, 0.06); } else if (r === -1) { bad = i; bt = 0.3; sfx.bad(); vib.no(); } upd(); if (q.won) g.end({ win: true, time: g.time, stars: q.errors === 0 ? 3 : q.errors < 4 ? 2 : 1 }); } });
    },
  },
  {
    id: 'gems', cat: 'puzzle', hue: 300, name: ['Edelstein-Tausch', 'Gem Swap'], score: 'high',
    desc: ['Tausche, kombiniere, löse Kaskaden aus', 'Swap, match, trigger cascades'],
    how: ['Tausche zwei benachbarte Steine, um drei oder mehr gleiche in eine Reihe zu bringen. Kaskaden zählen mehrfach. Erreiche das Ziel, bevor die Züge ausgehen.', 'Swap two neighboring gems to line up three or more. Cascades count multiple times. Reach the target before you run out of moves.'],
    goal: [1000, 1500, 1500],
    play(g) {
      const m = new L.Match3(g.r), N = 8, aim = this.goal[g.diff]; if (window.__demo) g.peek = m; m.movesLeft = [30, 25, 20][g.diff]; let sel = null, hint = null, from = null; const fall = Array.from({ length: N }, () => Array(N).fill(0)), fade = Array.from({ length: N }, () => Array(N).fill(1));
      const upd = () => { g.hud(score(), `${num(m.score)}/${num(aim)}`); g.hud(moves(), String(m.movesLeft)); }; upd(); g.bar([{ icon: 'bulb', label: T('Tipp', 'Hint'), fn: () => { hint = m.hint(); g.later(() => { hint = null; }, 1600); } }]);
      const gem = (c, x, y, k, s = 1) => { const R = 0.38 * s; c.save(); c.translate(x, y); c.beginPath(); if (k === 0) { for (let i = 0; i < 4; i++) c[i ? 'lineTo' : 'moveTo'](Math.cos((i * Math.PI) / 2) * R * 1.12, Math.sin((i * Math.PI) / 2) * R * 1.12); } else if (k === 1) c.roundRect(-R * 0.88, -R * 0.88, R * 1.76, R * 1.76, R * 0.3); else if (k === 2) for (let i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](Math.cos((i * Math.PI) / 3) * R, Math.sin((i * Math.PI) / 3) * R); else if (k === 3) for (let i = 0; i < 3; i++) c[i ? 'lineTo' : 'moveTo'](Math.cos((i * 2 * Math.PI) / 3 - Math.PI / 2) * R * 1.12, Math.sin((i * 2 * Math.PI) / 3 - Math.PI / 2) * R * 1.12 + R * 0.2); else if (k === 4) c.arc(0, 0, R * 0.95, 0, 7); else for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.55 : R * 1.12; c[i ? 'lineTo' : 'moveTo'](Math.cos((i * Math.PI) / 5 - Math.PI / 2) * r, Math.sin((i * Math.PI) / 5 - Math.PI / 2) * r); } c.closePath(); const gr = c.createLinearGradient(-R, -R, R, R); gr.addColorStop(0, shade(PAL[k], 0.5)); gr.addColorStop(0.5, PAL[k]); gr.addColorStop(1, shade(PAL[k], -0.35)); c.fillStyle = gr; c.lineJoin = 'round'; c.strokeStyle = shade(PAL[k], 0.3); c.lineWidth = 0.05; c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-R * 0.25, -R * 0.3, R * 0.25, R * 0.14, -0.6, 0, 7); c.fill(); c.restore(); };
      const swap = (a, b) => { sel = null; hint = null; const old = m.b.map((r) => r.slice()); const [ax, ay, bx, by] = [...a, ...b]; const r = m.trySwap(ax, ay, bx, by); if (r < 0) { sfx.bad(); vib.light(); return; } const t = old[ay][ax]; old[ay][ax] = old[by][bx]; old[by][bx] = t; for (let x = 0; x < N; x++) { let low = -1; for (let y = N - 1; y >= 0; y--) if (old[y][x] !== m.b[y][x]) { low = y; break; } for (let y = 0; y <= low; y++) { fall[y][x] = -Math.min(3, 1 + r / 90); fade[y][x] = 0; } if (low >= 0) g.burst(x + 0.68, low + 0.68, PAL[old[low][x] ?? 0], 7, 5, 0.08); } sfx.combo(Math.min(7, Math.floor(r / 30))); vib.medium(); upd(); if (r > 60) toast(`+${r}`); if (m.score >= aim || m.over) g.end({ win: m.score >= aim, score: m.score, stars: m.score >= aim ? (m.movesLeft > 6 ? 3 : 2) : 1, delay: 900 }); };
      g.step = (dt) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (fall[y][x] < 0) fall[y][x] = Math.min(0, fall[y][x] + dt * 7); fade[y][x] = Math.min(1, fade[y][x] + dt * 4); } };
      const o = 0.18, at = (x, y) => [Math.floor(x - o), Math.floor(y - o)], ok = (p) => p[0] >= 0 && p[1] >= 0 && p[0] < N && p[1] < N;
      g.canvas(N + 2 * o, N + 2 * o, { draw: (c, t) => { c.fillStyle = C.s1; rr(c, 0, 0, N + 2 * o, N + 2 * o, 0.3); c.fill(); c.save(); c.beginPath(); c.rect(0, 0, N + 2 * o, N + 2 * o); c.clip(); c.translate(o, o); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if ((x + y) % 2) { c.fillStyle = C.line; rr(c, x, y, 1, 1, 0.12); c.fill(); } const h = hint && ((hint[0] === x && hint[1] === y) || (hint[2] === x && hint[3] === y)), s = sel && sel[0] === x && sel[1] === y; if (s) { c.strokeStyle = C.fg; c.lineWidth = 0.06; rr(c, x + 0.05, y + 0.05, 0.9, 0.9, 0.18); c.stroke(); } c.globalAlpha = fade[y][x]; gem(c, x + 0.5, y + 0.5 + fall[y][x], m.b[y][x], s || h ? 1.08 + Math.sin(t * 9) * 0.08 : 1); c.globalAlpha = 1; } c.restore(); }, down: (x, y) => { const p = at(x, y); from = ok(p) ? p : null; }, swipe: (dx, dy) => { if (!from) return; const p = [from[0] + dx, from[1] + dy]; if (ok(p)) swap(from, p); }, tap: (x, y) => { const p = at(x, y); if (!ok(p)) return; if (sel && Math.abs(sel[0] - p[0]) + Math.abs(sel[1] - p[1]) === 1) swap(sel, p); else { sel = p; sfx.tap(); vib.light(); } } });
    },
  },
];
