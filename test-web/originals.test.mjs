import test from 'node:test';
import assert from 'node:assert/strict';
import { Random } from '../src-web/logic/runtime.js';
import { Echo, Orbit, Meteor, Gravi, Fusion, WordTrail, Cross } from '../src-web/logic/originals.js';

test('Echo: vorwaerts und in Runde 5 rueckwaerts', () => {
  const e = new Echo(new Random(1), 0);
  for (let l = 1; l <= 6; l++) { assert.equal(e.level, l); assert.equal(e.reverse, l === 5); const want = l === 5 ? [...e.seq].reverse() : [...e.seq]; want.forEach((v, i) => assert.equal(e.press(v), i === want.length - 1 ? 1 : 0)); e.next(); }
  assert.equal(e.press((e.expected() + 1) % 6), -1);
});
test('Orbit: ein vorausschauender Spieler kommt auf jeder Stufe weit', () => {
  for (const d of [0, 1, 2]) for (let s = 1; s <= 12; s++) {
    const o = new Orbit(new Random(s), d); let t = 0;
    while (!o.dead && o.hops < 40 && t < 400) {
      if (!o.flying) { const p = o.planets[o.at + 1], vx = -Math.sin(o.ang) * o.dir, vy = Math.cos(o.ang) * o.dir, dx = p.x - o.x, dy = p.y - o.y, along = dx * vx + dy * vy; if (along > 0 && Math.abs(dx * vy - dy * vx) < p.orbit * 0.5) o.leap(); }
      o.step(1 / 60); t += 1 / 60;
    }
    assert.ok(o.hops >= 40, `Stufe ${d}, Saat ${s}: nur ${o.hops}`); assert.ok(o.score >= o.hops);
  }
});
test('Gravi: jede Strecke ist mit Vorausschau spielbar', () => {
  // Zustandssuche: ueberlebt es, jetzt zu kippen oder nicht?
  const clone = (q) => Object.assign(Object.create(Gravi.prototype), q, { obs: q.obs.map((o) => ({ ...o })), sp: [], r: { nextInt: () => 99 }, nextX: 1e9 });
  const safe = (q, n) => { const c = clone(q); for (let i = 0; i < n; i++) { c.step(1 / 60); if (c.dead) return i; } return n; };
  for (const d of [0, 1, 2]) for (let s = 1; s <= 8; s++) {
    const q = new Gravi(new Random(s), d); q.flip(); let t = 0;
    while (!q.dead && q.dist < 900 && t < 100) { if (q.ground) { const stay = safe(q, 60); if (stay < 34) { const c = clone(q); c.flip(); if (safe(c, 60) > stay) q.flip(); } } q.step(1 / 60); t += 1 / 60; }
    assert.ok(q.dist >= 500, `Stufe ${d}, Saat ${s}: ${q.dist.toFixed(0)} m`);
  }
});
test('Meteor: idealer Schild ueberlebt lange, Nichtstun nicht', () => {
  const run = (play) => { const m = new Meteor(new Random(4), 1); let t = 0; while (!m.dead && t < 90) { if (play) { const n = m.items.filter((q) => !q.good && q.d > 17).sort((a, b) => a.d / a.v - b.d / b.v)[0]; if (n) m.aim(n.a); } m.step(1 / 60); t += 1 / 60; } return [t, m.score]; };
  const a = run(true), b = run(false); assert.ok(a[0] > 45, `ideal nur ${a[0]} s`); assert.ok(b[0] < 40); assert.ok(a[1] > b[1]);
});
test('Fusion: Summe bleibt erhalten, Joker, Kristall, Ende', () => {
  assert.equal(Fusion.value(1), 3); assert.equal(Fusion.value(4), 24);
  const f = new Fusion(new Random(2), 0); f.b = [[1, 1, 2, -1, 0], [-2, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; f.spawn = () => null;
  const r = f.move(-1, 0); assert.deepEqual(f.b[0].slice(0, 3), [2, 3, 0]); assert.equal(r.merges.length, 2); assert.equal(f.b[1][0], 0, 'Kristall neben Fusion zerspringt'); assert.equal(f.score, 6 + 12 + 30);
  assert.ok(f.undo()); assert.equal(f.score, 0);
  const g = new Fusion(new Random(7), 2); let n = 0; const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]]; while (!g.over() && n < 5000) { let ok = false; for (const [x, y] of dirs) if (g.move(x, y)) { ok = true; break; } if (!ok) break; n++; } assert.ok(g.over()); assert.ok(n > 20);
});
test('Wortspur: Markierung mit doppelten Buchstaben', () => {
  assert.deepEqual(WordTrail.mark('KANNE', 'NADEL'), [0, 2, 1, 0, 1]); assert.deepEqual(WordTrail.mark('SONNE', 'SONNE'), [2, 2, 2, 2, 2]);
  const q = new WordTrail(['SONNE'], new Random(1), 3); assert.ok(q.hint(new Random(1))); assert.equal(q.tries, 2); q.guess('KANNE'); assert.equal(q.over, false); q.guess('SONNE'); assert.ok(q.won);
});
for (const lang of ['de', 'en']) test(`Wortlisten und Kreuzwort (${lang})`, async () => {
  globalThis.location = { search: `?lang=${lang}` }; globalThis.document = { documentElement: {}, addEventListener() {} }; globalThis.navigator ??= { language: lang };
  const { readFileSync, writeFileSync, rmSync } = await import('node:fs'); const src = readFileSync('src-web/games/words.js', 'utf8').replace(/import \{ lang \}.*/, `const lang='${lang}';`); const tmp = new URL(`./.words-${lang}.mjs`, import.meta.url); writeFileSync(tmp, src);
  const w = await import(tmp.href); rmSync(tmp);
  assert.ok(w.FIVE.length > 200); assert.equal(new Set(w.FIVE).size, w.FIVE.length, 'doppelt: ' + w.FIVE.filter((x, i) => w.FIVE.indexOf(x) !== i)); for (const x of w.FIVE) assert.match(x, /^[A-Z]{5}$/);
  for (const [, l] of w.SEARCH) for (const x of l) assert.match(x, /^[A-Z]{3,9}$/); for (const [, l] of w.HIDDEN) for (const x of l) assert.match(x, /^[A-ZÄÖÜ]+$/);
  assert.equal(new Set(w.CLUES.map((c) => c[0])).size, w.CLUES.length); for (const [a, h] of w.CLUES) { assert.match(a, /^[A-Z]+$/); assert.ok(h && !h.toUpperCase().split(/\W+/).includes(a), a); }
  for (const [n, size, min] of [[5, 7, 5], [8, 9, 7], [11, 10, 8]]) for (let s = 1; s <= 25; s++) {
    const q = new Cross(w.CLUES, new Random(s), n, size); assert.ok(q.words.length >= min, `${n}/${size} Saat ${s}: ${q.words.length}`); assert.ok(q.W <= size && q.H <= size);
    // Jede zusammenhaengende Buchstabenfolge muss ein gelegtes Wort sein
    const runs = []; const scan = (get, a, b) => { for (let i = 0; i < a; i++) { let r = ''; for (let j = 0; j <= b; j++) { const c = j < b ? get(i, j) : ''; if (c) r += c; else { if (r.length > 1) runs.push(r); r = ''; } } } }; scan((y, x) => q.sol[y][x], q.H, q.W); scan((x, y) => q.sol[y][x], q.W, q.H);
    assert.deepEqual(runs.sort(), q.words.map((k) => k.w).sort());
  }
});
