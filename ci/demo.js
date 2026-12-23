// Nur fuer den Simulator (ci/sim.sh): Selbsttest und automatischer Rundgang fuer das Vorschauvideo. Nie im Store-Build.
(function () {
  const D = window.DEMO, q = new URLSearchParams({ noonb: '1', lang: D.lang, ...(D.query || {}) }); window.__demo = true;
  history.replaceState(null, '', '?' + q);
  const errs = (D.errs = []); addEventListener('error', (e) => errs.push(String(e.message))); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason?.message || e.reason)));
  const wait = (D.wait = (ms) => new Promise((r) => setTimeout(r, ms)));
  D.until = async (f, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('Zeit abgelaufen: ' + f); await wait(100); } };
  D.report = async (r) => { r.errors = errs; r.ok = r.ok && !errs.length; if (window.Capacitor?.isNativePlatform?.()) await Capacitor.nativePromise('Filesystem', 'writeFile', { path: 'selftest.json', data: JSON.stringify(r), directory: 'DOCUMENTS', encoding: 'utf8' }); window.__report = r; };
  // Farbtafeln markieren Anfang und Ende der Aufnahme, danach wird exakt darauf zugeschnitten
  D.mark = async (on, col) => { let m = document.getElementById('mark'); if (on) { m = document.createElement('div'); m.id = 'mark'; m.style.cssText = `position:fixed;inset:0;z-index:2147483647;background:${col}`; document.body.append(m); } else m?.remove(); };
  const fg = document.createElement('div'); fg.style.cssText = 'position:fixed;left:50%;top:115%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(140,140,150,.42);border:2px solid rgba(255,255,255,.85);box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:2147483000;pointer-events:none;transition:left .42s ease,top .42s ease,transform .12s';
  D.tap = async (sel, after = 700) => {
    fg.isConnected || document.body.append(fg); const el = typeof sel === 'string' ? document.querySelector(sel) : sel(); if (!el) { errs.push('nicht gefunden: ' + sel); return; }
    const r = el.getBoundingClientRect(); fg.style.left = r.left + r.width / 2 + 'px'; fg.style.top = r.top + r.height / 2 + 'px'; await wait(460); fg.style.transform = 'scale(.78)'; await wait(110); fg.style.transform = ''; el.click(); await wait(after);
  };
  D.park = () => { fg.style.top = '115%'; };
  D.text = (t, root = document) => [...root.querySelectorAll('button,a,label')].filter((b) => b.getClientRects().length && b.innerText.trim().toLowerCase().includes(t.toLowerCase())).sort((a, b) => a.innerText.length - b.innerText.length)[0];
  D.scroll = async (dy, ms = 900) => { const s = document.querySelector('.scroll'), y0 = s.scrollTop, t0 = performance.now(); await new Promise((res) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; s.scrollTop = y0 + dy * e; k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); await wait(250); };
  D.go = (self, video, prep) => addEventListener('load', async () => {
    try {
      await D.until(D.ready); await prep?.();
      if (D.mode === 'selftest') { await D.report(await self()); return; }
      if (D.mode === 'video') { await D.mark(true, '#ff00ff'); await wait(2500); D.mark(false); await video(); D.park(); await D.mark(true, '#00ff00'); D.done = true; }
    } catch (e) { errs.push(String(e?.stack || e)); await D.report({ ok: false }); }
  });
})();
// PocketArcade: Autopilot fuer einige Spiele, Selbsttest ueber alle Spiele, Rundgang.
(function () {
  const D = window.DEMO, wait = D.wait; D.ready = () => window.PA;
  const ev = (n, x, y) => { const b = document.querySelector('.stagebox'), c = b?.querySelector('canvas'); if (!c) return; const r = c.getBoundingClientRect(); b.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, clientX: r.left + x * r.width, clientY: r.top + y * r.height, pointerId: 1, isPrimary: true })); };
  const g = () => PA.active?.game;
  const start = (id, d = 1) => { document.querySelectorAll('.modal').forEach((m) => m.remove()); PA.start(PA.GAMES.find((x) => x.id === id), d); };
  D.start = start;
  const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d));
  const BOT = {
    orbit() { let ok = 0; return () => { const o = g()?.peek; if (!o || o.flying || o.dead || o.stay < 0.3) return; const n = o.planets[o.at + 1], vx = -Math.sin(o.ang) * o.dir * 92, vy = Math.cos(o.ang) * o.dir * 92; let hit = false; for (let t = 0; t < 1; t += 0.01) if (Math.hypot(o.x + vx * t - n.x, o.y + vy * t - n.y) < n.orbit * 0.62) { hit = true; break; } ok = hit ? ok + 1 : 0; if (ok >= 2) { ok = 0; ev('pointerdown', 0.5, 0.5); ev('pointerup', 0.5, 0.5); } }; },
    meteor() { ev('pointerdown', 0.5, 0.2); return () => { const m = g()?.peek; if (!m) return; const near = m.items.filter((i) => i.d > 15).sort((a, b) => a.d / a.v - b.d / b.v), bad = near.find((i) => !i.good), good = near[0]?.good && near[0].d < 30 ? near[0] : null; let a = bad?.a ?? -1.57; if (good && Math.abs(wrap(good.a - a)) < m.half + 0.2) a = good.a + Math.sign(wrap(a - good.a) || 1) * (m.half + 0.35); ev('pointermove', 0.5 + Math.cos(a) * 0.4, 0.5 + Math.sin(a) * 0.3); }; },
    brick() { ev('pointerdown', 0.42, 0.9); ev('pointerup', 0.42, 0.9); ev('pointerdown', 0.42, 0.9); let k = 0; return () => { const s = g()?.peek?.(); if (!s) return; if (!s.run) { ev('pointerup', 0.5, 0.9); ev('pointerdown', 0.5, 0.9); return; } const b = s.balls.filter((x) => x.vy > 0).sort((a, c) => c.y - a.y)[0] || s.balls[0]; k += 0.03; if (b) ev('pointermove', (b.x + Math.sin(k) * s.pw * 0.32) / 100, 0.9); }; },
    gravi() { ev('pointerdown', 0.5, 0.5); ev('pointerup', 0.5, 0.5); let cool = 0; return () => { const q = g()?.peek; if (!q || q.dead || !q.run) return; cool--; const ox = q.dist * q.scale + 28, n = q.obs.find((o) => o.x + o.w > ox - 3); if (n && n.side === q.g && n.x - ox < 46 && cool < 0 && q.ground) { cool = 6; ev('pointerdown', 0.5, 0.5); ev('pointerup', 0.5, 0.5); } }; },
    gems() { let t = 0; return () => { const m = g()?.peek; if (!m || performance.now() - t < 850) return; t = performance.now(); const h = (m.hint() || []).flat(); if (h.length < 4) return; const at = (x, y) => [(x + 0.68) / 8.36, (y + 0.68) / 8.36]; const [ax, ay] = at(h[0], h[1]), [bx, by] = at(h[2], h[3]); ev('pointerdown', ax, ay); ev('pointermove', bx, by); ev('pointerup', bx, by); }; },
    fusion() { let t = 0, i = 0; const dirs = [[0, 1], [-1, 0], [0, 1], [1, 0]]; return () => { if (performance.now() - t < 330) return; t = performance.now(); const [x, y] = dirs[i++ % 4]; ev('pointerdown', 0.5, 0.5); ev('pointermove', 0.5 + x * 0.3, 0.5 + y * 0.3); ev('pointerup', 0.5 + x * 0.3, 0.5 + y * 0.3); }; },
  };
  D.play = async (id, ms, d = 1) => { start(id, d); await wait(250); const f = BOT[id](), t0 = performance.now(); await new Promise((res) => { const l = (t) => { if (t - t0 > ms || !g() || g().over) return res(); f(); requestAnimationFrame(l); }; requestAnimationFrame(l); }); };
  const quit = () => { PA.active?.game.destroy(); document.querySelector('.game')?.remove(); document.querySelectorAll('.modal').forEach((m) => m.remove()); document.body.classList.remove('playing'); };
  D.quit = quit;
  D.seed = () => {
    const S = PA.S, day = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(); };
    Object.assign(S, { seen: true, xp: 4380, streak: 6, bestStreak: 9, lastDay: day(0), music: false, sound: false, vib: false, avatar: 0 });
    Object.assign(S.best, { 'orbit:1': 47, 'meteor:1': 860, 'brick:1': 1940, 'gems:1': 2310, 'fusion:1': 3120, 'gravi:1': 612, 'snake:1': 58, 'sudoku:1': 254, 'mines:1': 73, 'blocks:1': 940 });
    Object.assign(S.wins, { orbit: 9, meteor: 7, brick: 6, gems: 5, chess: 2, reversi: 4, trail: 6, search: 5, sudoku: 3 });
    Object.assign(S.played, { orbit: 21, meteor: 14, brick: 12, gems: 11, fusion: 9, gravi: 8, snake: 7, chess: 3, reversi: 6, trail: 8, search: 5, sudoku: 4, mines: 4, blocks: 6 });
    Object.assign(S.fav, { orbit: true, gems: true, meteor: true }); S.recent = ['orbit', 'gems', 'meteor', 'brick', 'trail', 'gravi'];
    S.days.hist = {}; [3, 5, 2, 6, 4, 7].forEach((n, i) => { S.days.hist[day(i)] = n; }); S.days.trios = 2; PA.go('games');
  };
  D.go(async () => {
    const fail = []; let frames = 0;
    for (const x of PA.GAMES) { start(x.id, 1); await wait(320); const c = document.querySelector('.game .stage'), b = document.querySelector('.game .gbody'); if (!b || b.clientHeight < 200 || !b.children.length || (c && !c.width)) fail.push(x.id); quit(); }
    start('orbit', 1); await wait(250); const bot = BOT.orbit(); let steps = 0; while (steps < 3600 && !(g()?.peek?.score > 0) && g() && !g().over) { g().step(1 / 60); bot(); if (++steps % 60 === 0) await wait(0); } const orbit = g()?.peek?.score || 0; const t0 = performance.now(); await new Promise((r) => { const l = () => (performance.now() - t0 > 1000 ? r() : (frames++, requestAnimationFrame(l))); l(); }); quit(); PA.go('profile');
    return { ok: !fail.length && PA.GAMES.length === 36 && orbit > 0, games: PA.GAMES.length, fail, orbit, steps, fps: frames, ios: PA.platform };
  }, async () => {
    await wait(900); await D.scroll(620, 1300); await D.scroll(-620, 700);
    await D.play('orbit', 5200, 1); quit();
    await D.play('meteor', 4300, 2); quit();
    await D.play('gems', 4200, 0); quit();
    await D.play('brick', 4200, 1); quit();
    PA.go('trophies'); await wait(1900); PA.go('tasks'); await wait(1800);
  }, () => { if (D.mode === 'video') D.seed(); });
})();
