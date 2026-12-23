// Eigene Spielideen fuer die iOS-Version (reine Logik, ohne Oberflaeche; Tests: test/originals.test.mjs).

/** Echo-Toene: sechs Klangsteine, jede fuenfte Runde wird rueckwaerts gespielt. */
export class Echo {
  constructor(r, diff = 1) { this.r = r; this.diff = diff; this.seq = []; this.idx = 0; this.level = 0; this.next(); }
  next() { const n = this.level === 0 ? 1 + this.diff : 1; for (let i = 0; i < n; i++) this.seq.push(this.r.nextInt(6)); this.level++; this.idx = 0; }
  get reverse() { return this.level % 5 === 0; }
  tempo() { return Math.max(260, [760, 620, 500][this.diff] - this.level * 22); }
  expected() { return this.reverse ? this.seq[this.seq.length - 1 - this.idx] : this.seq[this.idx]; }
  /** -1 falsch, 0 weiter, 1 Runde geschafft */
  press(i) { if (i !== this.expected()) return -1; return ++this.idx >= this.seq.length ? 1 : 0; }
}

/** Orbit-Sprung: Satellit kreist, loest sich tangential und muss die naechste Umlaufbahn treffen. */
export class Orbit {
  constructor(r, diff = 1) {
    this.r = r; this.diff = diff; this.planets = []; this.at = 0; this.score = 0; this.combo = 0; this.hops = 0; this.dead = false; this.flying = false;
    this.ang = 0; this.dir = 1; this.cam = 0; this.laps = 0; this.stay = 0; this.fly = 0;
    this.planets.push({ x: 50, y: 118, r: 8, orbit: 16, c: 1, star: null });
    while (this.planets.length < 6) this.add();
    this.place();
  }
  add() {
    const p = this.planets[this.planets.length - 1], n = this.planets.length;
    const orbit = Math.max(9.5, [17, 15, 13][this.diff] - n * 0.12) + this.r.nextInt(3);
    let x; do { x = 20 + this.r.nextInt(61); } while (Math.abs(x - p.x) > 44);
    const y = p.y - (40 + this.r.nextInt(10));
    this.planets.push({ x, y, r: orbit * 0.5, orbit, c: this.r.nextInt(8), star: this.r.nextInt(3) === 0 ? [(x + p.x) / 2, (y + p.y) / 2] : null });
  }
  get speed() { return ([2.1, 2.6, 3.2][this.diff] + Math.min(1.6, this.hops * 0.035)); }
  place() { const p = this.planets[this.at]; this.x = p.x + Math.cos(this.ang) * p.orbit; this.y = p.y + Math.sin(this.ang) * p.orbit; }
  leap() {
    if (this.flying || this.dead) return false;
    const v = 92; this.vx = -Math.sin(this.ang) * this.dir * v; this.vy = Math.cos(this.ang) * this.dir * v; this.flying = true; this.fly = 0; return true;
  }
  /** Bitmaske: 1 = angedockt, 2 = Stern */
  step(dt) {
    if (this.dead) return 0;
    let ev = 0; const n = Math.max(1, Math.ceil(dt / 0.005)), h = dt / n;
    for (let i = 0; i < n && !this.dead; i++) {
      if (!this.flying) { this.ang += this.dir * this.speed * h; this.stay += h; this.place(); continue; }
      this.x += this.vx * h; this.y += this.vy * h; this.fly += h;
      for (let k = this.at + 1; k < Math.min(this.planets.length, this.at + 3); k++) {
        const p = this.planets[k];
        if (p.star && Math.hypot(this.x - p.star[0], this.y - p.star[1]) < 6) { p.star = null; this.score += 3; ev |= 2; }
        if (Math.hypot(this.x - p.x, this.y - p.y) <= p.orbit) { this.dock(k); ev |= 1; break; }
      }
      if (this.flying && (this.x < -4 || this.x > 104 || this.fly > 2.2 || this.y > this.planets[this.at].y + 60)) this.dead = true;
    }
    const want = this.planets[this.at].y - 112; this.cam += (want - this.cam) * Math.min(1, dt * 5);
    return ev;
  }
  dock(k) {
    const p = this.planets[k]; this.flying = false; this.ang = Math.atan2(this.y - p.y, this.x - p.x);
    this.dir = (this.x - p.x) * this.vy - (this.y - p.y) * this.vx >= 0 ? 1 : -1;
    this.combo = this.stay < 1.7 ? Math.min(5, this.combo + 1) : 1; this.score += this.combo * (k - this.at); this.hops += k - this.at; this.at = k; this.stay = 0; this.place();
    while (this.planets.length < this.at + 6) this.add();
  }
}

/** Meteorwache: drehbarer Schild, Meteore blocken, Energie durchlassen. */
export class Meteor {
  constructor(r, diff = 1) { this.r = r; this.diff = diff; this.angle = -Math.PI / 2; this.want = this.angle; this.half = [0.72, 0.6, 0.48][diff]; this.items = []; this.score = 0; this.lives = 3; this.combo = 1; this.t = 0; this.spawnIn = 0.8; this.dead = false; }
  aim(a) { this.want = a; }
  static diffAngle(a, b) { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
  step(dt) {
    const ev = []; if (this.dead) return ev; this.t += dt;
    const d = Meteor.diffAngle(this.want, this.angle), max = 11 * dt; this.angle += Math.max(-max, Math.min(max, d));
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      const last = this.items[this.items.length - 1];
      // Einschlagpunkte nie weiter auseinander, als der Schild in der Zeit drehen kann
      const a = last ? last.a + (this.r.nextDouble() - 0.5) * 4.2 : this.r.nextDouble() * 6.28;
      this.items.push({ a, d: 74, v: [21, 26, 32][this.diff] + Math.min(26, this.t * 0.32), good: this.r.nextInt(5) === 0 });
      this.spawnIn = Math.max(0.42, [1.35, 1.1, 0.9][this.diff] - this.t * 0.0085);
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const q = this.items[i], was = q.d; q.d -= q.v * dt;
      if (was > 17.5 && q.d <= 17.5 && Math.abs(Meteor.diffAngle(q.a, this.angle)) < this.half + 0.1) {
        this.items.splice(i, 1); const at = { x: 50 + Math.cos(q.a) * 17, y: 65 + Math.sin(q.a) * 17 };
        if (q.good) { this.combo = 1; ev.push({ type: 'waste', ...at }); } else { this.score += 10 * this.combo; this.combo = Math.min(5, this.combo + (this.score % 50 === 0 ? 1 : 0)); ev.push({ type: 'block', ...at }); }
      } else if (q.d <= 8) {
        this.items.splice(i, 1);
        if (q.good) { this.score += 25; this.combo = Math.min(5, this.combo + 1); ev.push({ type: 'energy' }); } else { this.lives--; this.combo = 1; ev.push({ type: 'hit' }); if (this.lives <= 0) this.dead = true; }
      }
    }
    return ev;
  }
}

/** Gravi-Lauf: Gleiter haftet an Boden oder Decke, Tippen dreht die Schwerkraft. */
export class Gravi {
  constructor(r, diff = 1) { this.r = r; this.diff = diff; this.scale = 2.4; this.dist = 0; this.y = 111; this.vy = 0; this.g = 1; this.v = [17, 21, 26][diff]; this.obs = []; this.sp = []; this.sparks = 0; this.dead = false; this.run = false; this.nextX = 170; this.side = 1; this.ground = true; this.fill(); }
  get score() { return Math.floor(this.dist) + this.sparks * 15; }
  fill() {
    while (this.nextX < this.dist * this.scale + 260) {
      if (this.r.nextInt(100) < 68) this.side = -this.side;
      const w = 12 + this.r.nextInt(14), h = 26 + this.r.nextInt(26);
      this.obs.push({ x: this.nextX, w, h, side: this.side });
      if (this.r.nextInt(2)) this.sp.push({ x: this.nextX + w / 2, y: this.side > 0 ? 24 : 106 });
      this.nextX += w + Math.max(44, 74 - this.dist * 0.02) + this.r.nextInt(30);
    }
  }
  flip() { if (this.dead) return; if (!this.run) { this.run = true; return; } this.g = -this.g; this.ground = false; }
  step(dt) {
    if (!this.run || this.dead) return ''; let ev = '';
    this.v = Math.min(48, this.v + dt * 0.42); this.dist += this.v * dt;
    this.vy += this.g * 620 * dt; this.y += this.vy * dt;
    if (this.y > 111) { this.y = 111; this.vy = 0; if (!this.ground) { this.ground = true; ev = 'land'; } } if (this.y < 19) { this.y = 19; this.vy = 0; if (!this.ground) { this.ground = true; ev = 'land'; } }
    const ox = this.dist * this.scale + 28;
    for (const o of this.obs) if (ox + 5 > o.x + o.w * 0.14 && ox - 4 < o.x + o.w * 0.86) { if (o.side > 0 ? this.y + 2.6 > 116 - o.h + 4 : this.y - 2.6 < 14 + o.h - 4) this.dead = true; }
    for (let i = this.sp.length - 1; i >= 0; i--) { const s = this.sp[i]; if (Math.abs(s.x - ox) < 6 && Math.abs(s.y - this.y) < 9) { this.sp.splice(i, 1); this.sparks++; ev = 'spark'; } }
    this.obs = this.obs.filter((o) => o.x + o.w > ox - 60); this.sp = this.sp.filter((s) => s.x > ox - 60); this.fill();
    return ev;
  }
}

/** Zahlen-Fusion: 5x5-Brett, gleiche Energie verschmilzt, Joker (-1) passt zu allem, Kristalle (-2) blockieren bis nebenan fusioniert wird. */
export class Fusion {
  constructor(r, diff = 1) { this.r = r; this.n = 5; this.diff = diff; this.b = Array.from({ length: 5 }, () => Array(5).fill(0)); this.score = 0; this.best = 0; this.moves = 0; this.prev = null; this.undos = 3; for (let i = 0; i < 3; i++) this.spawn(1); const k = [0, 1, 2][diff]; for (let i = 0; i < k; i++) this.spawn(-2); }
  static value(e) { return e > 0 ? 3 * 2 ** (e - 1) : 0; }
  free() { const o = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (!this.b[y][x]) o.push([x, y]); return o; }
  spawn(v) { const f = this.free(); if (!f.length) return null; const [x, y] = f[this.r.nextInt(f.length)]; this.b[y][x] = v ?? (this.r.nextInt(18) === 0 ? -1 : this.r.nextInt(6) === 0 ? 2 : 1); return [x, y]; }
  static match(a, b) { return a !== -2 && b !== -2 && a !== 0 && b !== 0 && (a === b || a === -1 || b === -1) && !(a === -1 && b === -1); }
  /** Richtung dx,dy. Liefert null (kein Zug) oder { merges:[[x,y,stufe]], spawn:[x,y] }. */
  move(dx, dy) {
    const old = this.b.map((r) => r.slice()), os = this.score, merges = [], done = Array.from({ length: 5 }, () => Array(5).fill(false));
    let moved = false; const ord = [0, 1, 2, 3, 4]; const xs = dx > 0 ? [...ord].reverse() : ord, ys = dy > 0 ? [...ord].reverse() : ord;
    for (const y of ys) for (const x of xs) {
      const v = this.b[y][x]; if (!v || v === -2) continue; let cx = x, cy = y;
      for (;;) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx > 4 || ny > 4) break; const t = this.b[ny][nx];
        if (!t) { this.b[ny][nx] = v; this.b[cy][cx] = 0; cx = nx; cy = ny; moved = true; continue; }
        if (Fusion.match(v, t) && !done[ny][nx]) { const e = Math.max(v, t) + 1; this.b[ny][nx] = e; this.b[cy][cx] = 0; done[ny][nx] = true; this.score += Fusion.value(e); this.best = Math.max(this.best, e); merges.push([nx, ny, e]); moved = true; }
        break; }
    }
    if (!moved) return null;
    for (const [x, y] of merges) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.b[y + ay]?.[x + ax] === -2) { this.b[y + ay][x + ax] = 0; this.score += 30; }
    this.prev = { b: old, score: os }; this.moves++; const spawn = this.spawn();
    if (this.diff > 0 && this.moves % (this.diff === 1 ? 28 : 18) === 0) this.spawn(-2);
    return { merges, spawn };
  }
  undo() { if (!this.prev || this.undos <= 0) return false; this.b = this.prev.b; this.score = this.prev.score; this.prev = null; this.undos--; return true; }
  over() { if (this.free().length) return false; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { if (x < 4 && Fusion.match(this.b[y][x], this.b[y][x + 1])) return false; if (y < 4 && Fusion.match(this.b[y][x], this.b[y + 1][x])) return false; } return true; }
}

/** Wortspur: geheimes Wort, Treffer als Formen (voll = richtige Stelle, Ring = im Wort). Tipp-Buchstabe kostet einen Versuch. */
export class WordTrail {
  constructor(words, r, tries) { this.target = words[r.nextInt(words.length)]; this.tries = tries; this.rows = []; this.won = false; this.over = false; this.hinted = new Set(); }
  static mark(g, t) { const m = Array(t.length).fill(0), rest = {}; for (let i = 0; i < t.length; i++) if (g[i] === t[i]) m[i] = 2; else rest[t[i]] = (rest[t[i]] || 0) + 1; for (let i = 0; i < t.length; i++) if (!m[i] && rest[g[i]] > 0) { m[i] = 1; rest[g[i]]--; } return m; }
  guess(w) { if (this.over || w.length !== this.target.length) return null; const m = WordTrail.mark(w, this.target); this.rows.push({ w, m }); if (w === this.target) this.won = this.over = true; else if (this.rows.length >= this.tries) this.over = true; return m; }
  keys() { const k = {}; for (const { w, m } of this.rows) [...w].forEach((c, i) => { k[c] = Math.max(k[c] ?? 0, m[i]); }); return k; }
  hint(r) { if (this.over || this.tries - this.rows.length < 2) return null; const known = new Set(this.hinted); this.rows.forEach(({ m }) => m.forEach((v, i) => v === 2 && known.add(i))); const open = [...this.target].map((_, i) => i).filter((i) => !known.has(i)); if (!open.length) return null; const i = open[r.nextInt(open.length)]; this.hinted.add(i); this.tries--; return [i, this.target[i]]; }
}

/** Kreuzwort-Generator: legt Woerter mit Hinweis so, dass sie sich regelgerecht kreuzen. */
export class Cross {
  constructor(pool, r, count, size) { let best = null; for (let t = 0; t < 60; t++) { const c = Cross.build(pool, r, count, size); if (!best || c.words.length > best.words.length) best = c; if (best.words.length >= count) break; } Object.assign(this, best); this.user = this.sol.map((row) => row.map((v) => (v ? '' : null))); this.errors = 0; this.hints = 0; }
  static build(pool, r, count, size) {
    const p = pool.filter(([w]) => w.length <= size), g = Array.from({ length: size }, () => Array(size).fill('')); const used = new Set(), words = [], left = p.slice();
    for (let i = left.length; i > 1; i--) { const j = r.nextInt(i); [left[i - 1], left[j]] = [left[j], left[i - 1]]; }
    const at = (x, y) => g[y]?.[x] || '';
    const fits = (w, x, y, d) => { const dx = d ? 0 : 1, dy = d ? 1 : 0; if (x < 0 || y < 0 || x + dx * (w.length - 1) >= size || y + dy * (w.length - 1) >= size) return -1; if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1; let cross = 0; for (let i = 0; i < w.length; i++) { const cx = x + dx * i, cy = y + dy * i, c = at(cx, cy); if (c) { if (c !== w[i] || used.has(cx + ',' + cy + ',' + d)) return -1; cross++; } else if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return -1; } return cross === w.length ? -1 : cross; };
    const put = ([w, clue], x, y, d) => { for (let i = 0; i < w.length; i++) { g[y + (d ? i : 0)][x + (d ? 0 : i)] = w[i]; used.add(x + (d ? 0 : i) + ',' + (y + (d ? i : 0)) + ',' + d); } words.push({ w, clue, x, y, d }); };
    const fi = left.findIndex(([w]) => w.length >= Math.min(size - 1, 5)), first = left.splice(Math.max(0, fi), 1)[0]; put(first, Math.floor((size - first[0].length) / 2), Math.floor(size / 2), 0);
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < left.length && words.length < count; k++) { const e = left[k]; let b = null; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (let d = 0; d < 2; d++) { const s = fits(e[0], x, y, d); if (s > 0 && (!b || s > b[0] || (s === b[0] && r.nextInt(3) === 0))) b = [s, x, y, d]; } if (b) { put(e, b[1], b[2], b[3]); left.splice(k--, 1); } }
    const x0 = Math.min(...words.map((q) => q.x)), y0 = Math.min(...words.map((q) => q.y)), x1 = Math.max(...words.map((q) => q.x + (q.d ? 0 : q.w.length - 1))), y1 = Math.max(...words.map((q) => q.y + (q.d ? q.w.length - 1 : 0)));
    for (const q of words) { q.x -= x0; q.y -= y0; }
    const sol = []; for (let y = y0; y <= y1; y++) sol.push(g[y].slice(x0, x1 + 1)); words.sort((a, c) => a.y - c.y || a.x - c.x || a.d - c.d); let n = 0, pk = ''; for (const q of words) { const key = q.x + ',' + q.y; if (key !== pk) n++; pk = key; q.n = n; }
    return { words, sol, W: x1 - x0 + 1, H: y1 - y0 + 1 };
  }
  cells(q) { return [...q.w].map((_, i) => [q.x + (q.d ? 0 : i), q.y + (q.d ? i : 0)]); }
  wordAt(x, y, d) { const m = this.words.filter((q) => this.cells(q).some((c) => c[0] === x && c[1] === y)); return m.find((q) => q.d === d) || m[0] || null; }
  set(x, y, ch) { if (this.user[y]?.[x] == null) return false; if (this.user[y][x] !== ch && ch !== this.sol[y][x]) this.errors++; this.user[y][x] = ch; return ch === this.sol[y][x]; }
  hint(x, y) { if (this.user[y]?.[x] == null || this.user[y][x] === this.sol[y][x]) return false; this.user[y][x] = this.sol[y][x]; this.hints++; return true; }
  solved() { return this.sol.every((r, y) => r.every((v, x) => !v || this.user[y][x] === v)); }
}
