// Arcade-Spiele. Logik mit L.* stammt aus der uebersetzten, getesteten Spiellogik.
import * as L from '../logic/logic.js';
import { T, el, C, PAL, rr, tile, ball, txt, shade, sfx, vib, num } from '../core.js';
import { Orbit, Meteor, Gravi, Echo } from '../logic/originals.js';

const score = () => T('Punkte', 'Score');
const lives = () => T('Leben', 'Lives');
const hearts = (n) => (n > 0 ? '♥'.repeat(n) : '–');
function field(c, w, h) { c.fillStyle = C.s1; rr(c, 0, 0, w, h, 3); c.fill(); }
function startHint(c, w, y, on) { if (on) { c.globalAlpha = 0.65 + 0.35 * Math.sin(performance.now() / 260); txt(c, T('Tippen zum Starten', 'Tap to start'), w / 2, y, 5.6, C.fg, 700); c.globalAlpha = 1; } }

export const arcade = [
  {
    id: 'echo', cat: 'arcade', hue: 265, name: ['Echo-Töne', 'Echo Tones'], score: 'high',
    desc: ['Merk dir die Melodie der sechs Lichter', 'Remember the melody of six lights'],
    how: ['Sechs Klangsteine spielen eine Folge. Spiele sie nach. Mit jeder Runde kommt ein Ton dazu. Jede fünfte Runde läuft rückwärts!', 'Six sound stones play a sequence. Play it back. Every round adds a tone. Every fifth round runs backwards!'],
    goal: [8, 10, 12],
    play(g) {
      const e = new Echo(g.r, g.diff); let lit = -1, litT = 0, busy = true;
      const pos = (i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * 32, 50 + Math.sin(a) * 32]; };
      const upd = () => g.hud(T('Runde', 'Round'), String(e.level));
      const flash = (i) => { lit = i; litT = 0.32; sfx.note(i); };
      const show = () => {
        busy = true; g.note(e.reverse ? T('Rückwärts! Hör genau hin …', 'Backwards! Listen closely …') : T('Hör zu …', 'Listen …'));
        e.seq.forEach((p, i) => g.later(() => flash(p), 500 + i * e.tempo()));
        g.later(() => { busy = false; g.note(e.reverse ? T('Jetzt rückwärts nachspielen', 'Now play it backwards') : T('Du bist dran', 'Your turn')); }, 500 + e.seq.length * e.tempo());
      };
      g.step = (dt) => { litT -= dt; if (litT <= 0) lit = -1; };
      g.canvas(100, 100, {
        draw: (c) => {
          for (let i = 0; i < 6; i++) {
            const [x, y] = pos(i), on = lit === i;
            if (on) { c.shadowColor = PAL[i]; c.shadowBlur = 60; }
            c.globalAlpha = on ? 1 : 0.55; ball(c, x, y, on ? 14.5 : 13, PAL[i]); c.shadowBlur = 0; c.globalAlpha = 1;
            txt(c, ['▲', '●', '■', '◆', '★', '✚'][i], x, y + 0.4, 9, '#fff', 700);
          }
          txt(c, String(e.level), 50, 48, 17); txt(c, e.reverse ? '⟲' : '♪', 50, 61, 8, C.mu);
        },
        down: (x, y) => {
          if (busy) return;
          for (let i = 0; i < 6; i++) { const [px, py] = pos(i); if (Math.hypot(x - px, y - py) < 15.5) {
            const r = e.press(i); flash(i); vib.light();
            if (r < 0) { g.end({ win: e.level - 1 >= this.goal[g.diff], score: e.level - 1, text: T(`Du hast ${e.level - 1} Runden geschafft.`, `You cleared ${e.level - 1} rounds.`) }); } else if (r > 0) { busy = true; g.later(() => { sfx.good(); e.next(); upd(); show(); }, 500); }
            return;
          } }
        },
      });
      upd(); show();
    },
  },
  {
    id: 'brick', cat: 'arcade', hue: 205, name: ['Steinbrecher', 'Stone Smash'], score: 'high',
    desc: ['Lenke die Kugel und räume jede Mauer', 'Steer the ball and clear every wall'],
    how: ['Bewege den Schläger mit dem Finger. Räume alle Steine ab, ohne die Kugel zu verlieren. Fallende Kapseln bringen Extra-Kugeln, einen breiten Schläger oder ein Leben.', 'Drag to move the paddle. Clear all stones without losing the ball. Falling capsules give extra balls, a wide paddle or a life.'],
    goal: [600, 1200, 2000],
    play(g) {
      const W = 100, H = 140; let level = 1, pts = 0, life = 3, pw = 22, px = 39, wide = 0, balls = [], bricks = [], caps = [], run = false;
      const pw0 = [25, 21, 17][g.diff], sp0 = [66, 80, 94][g.diff];
      const pat = [(x, y) => true, (x, y) => (x + y) % 2 === 0 || y < 2, (x, y) => Math.abs(x - 3.5) + y > 2.4, (x, y) => x % 3 !== 1 || y === 0, (x, y) => y !== 2 && (x > 0 && x < 7 || y > 2)];
      const build = () => { bricks = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) if (pat[(level - 1) % 5](x, y)) bricks.push({ x: 2 + x * 12, y: 14 + y * 6.4, hp: y === 0 && level > 1 ? 2 : 1, col: PAL[(y + level - 1) % 8] }); };
      const serve = () => { balls = [{ x: 0, y: 0, vx: 0, vy: 0 }]; run = false; caps = []; wide = 0; };
      const upd = () => { g.hud(score(), num(pts)); g.hud('Level', String(level)); g.hud(lives(), hearts(life)); };
      build(); serve(); upd(); if (window.__demo) g.peek = () => ({ balls, px, pw, run });
      g.step = (dt) => {
        pw = wide > 0 ? pw0 * 1.55 : pw0; if (wide > 0) wide -= dt; px = Math.max(0, Math.min(W - pw, px));
        if (!run) { balls[0].x = px + pw / 2; balls[0].y = 126.6; return; }
        const n = 4;
        for (let k = 0; k < n; k++) for (const b of balls) {
          b.x += (b.vx * dt) / n; b.y += (b.vy * dt) / n;
          if (b.x < 2) { b.x = 2; b.vx = Math.abs(b.vx); } if (b.x > W - 2) { b.x = W - 2; b.vx = -Math.abs(b.vx); } if (b.y < 2) { b.y = 2; b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && L.Brick.circleRect(b.x, b.y, 2, px, 129, pw, 3.4)) { const v = L.Brick.paddleBounce(b.x, px, pw, sp0 + level * 4); b.vx = v[0]; b.vy = v[1]; b.y = 126.9; sfx.move(); vib.light(); }
          for (let i = 0; i < bricks.length; i++) { const q = bricks[i]; if (!L.Brick.circleRect(b.x, b.y, 2, q.x, q.y, 11.4, 5.8)) continue;
            const ox = Math.min(b.x + 2 - q.x, q.x + 11.4 - b.x + 2), oy = Math.min(b.y + 2 - q.y, q.y + 5.8 - b.y + 2);
            if (ox < oy) b.vx = b.x < q.x + 5.7 ? -Math.abs(b.vx) : Math.abs(b.vx); else b.vy = b.y < q.y + 2.9 ? -Math.abs(b.vy) : Math.abs(b.vy);
            if (--q.hp <= 0) { bricks.splice(i, 1); pts += 10 * level; g.burst(q.x + 5.7, q.y + 3, q.col, 9, 45, 0.9); sfx.pop(); if (g.r.nextInt(100) < 13) caps.push({ x: q.x + 5.7, y: q.y, k: g.r.nextInt(10) < 5 ? 0 : g.r.nextInt(5) < 4 ? 1 : 2 }); } else sfx.hit();
            upd(); break; }
        }
        balls = balls.filter((b) => b.y < H + 4);
        for (const c of caps) { c.y += 34 * dt; if (c.y > 127 && c.y < 134 && c.x > px - 3 && c.x < px + pw + 3) { c.y = 999; sfx.good(); vib.medium(); if (c.k === 0) { const b = balls[0]; if (b) balls.push({ ...b, vx: b.vx * 0.6 + 22, vy: -Math.abs(b.vy) }, { ...b, vx: b.vx * 0.6 - 22, vy: -Math.abs(b.vy) }); } else if (c.k === 1) wide = 14; else { life = Math.min(5, life + 1); upd(); } } }
        caps = caps.filter((c) => c.y < H);
        if (!bricks.length) { pts += 100; level++; build(); serve(); upd(); sfx.win(); vib.ok(); } else if (!balls.length) { life--; vib.heavy(); upd(); if (life <= 0) g.end({ win: pts >= this.goal[g.diff], score: pts }); else { sfx.bad(); serve(); } }
      };
      g.canvas(W, H, {
        draw: (c) => {
          field(c, W, H);
          for (const q of bricks) { tile(c, q.x, q.y, 11.4, 5.8, q.col, 1.4); if (q.hp > 1) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.6; rr(c, q.x + 0.6, q.y + 0.6, 10.2, 4.6, 1); c.stroke(); } }
          for (const k of caps) { tile(c, k.x - 4.4, k.y - 2.4, 8.8, 4.8, [PAL[1], PAL[2], PAL[0]][k.k], 2.4); txt(c, ['•••', '↔', '♥'][k.k], k.x, k.y + 0.2, 3.6, '#fff'); }
          tile(c, px, 129, pw, 3.4, C.a, 1.7); for (const b of balls) ball(c, b.x, b.y, 2, '#F4F6FF');
          startHint(c, W, 92, !run);
        },
        down: (x) => { px = x - pw / 2; }, move: (x) => { px = x - pw / 2; },
        up: () => { if (!run) { run = true; const v = L.Brick.paddleBounce(px + pw / 2 + (g.r.nextInt(9) - 4), px, pw, sp0 + level * 4); balls[0].vx = v[0]; balls[0].vy = v[1]; } },
      });
    },
  },
  {
    id: 'snake', cat: 'arcade', hue: 150, name: ['Leuchtschlange', 'Glow Snake'], score: 'high', steer: true,
    desc: ['Wisch, wachse, weiche dir selbst aus', 'Swipe, grow, avoid yourself'],
    how: ['Wische in die Richtung, in die die Schlange gleiten soll. Jede Leuchtbeere bringt 10 Punkte und macht dich länger. Wand oder eigener Körper beenden die Runde.', 'Swipe to steer. Every glowing berry gives 10 points and makes you longer. Hitting a wall or yourself ends the round.'],
    goal: [100, 200, 300],
    play(g) {
      const N = 15, R = 19, s = new L.Snake(N, R, g.r); let acc = 0, run = false; const f = [1.35, 1, 0.78][g.diff];
      const upd = () => { g.hud(score(), num(s.score)); g.hud(T('Länge', 'Length'), String(s.body.length)); };
      upd(); g.note(T('Wische, um loszugleiten', 'Swipe to start'));
      g.step = (dt) => {
        if (!run) return; acc += dt * 1000; const tick = s.tickMs() * f;
        while (acc >= tick && !s.dead && !s.won) { acc -= tick; const fx = s.foodX, fy = s.foodY, sc = s.score; s.step(g.r);
          if (s.score > sc) { sfx.combo((s.score / 10) % 8); vib.light(); g.burst(fx + 0.68, fy + 0.68, PAL[3], 12, 6, 0.12); upd(); } }
        if (s.dead || s.won) { vib.heavy(); g.end({ win: s.won || s.score >= this.goal[g.diff], score: s.score }); }
      };
      g.canvas(N + 0.36, R + 0.36, {
        draw: (c, t) => {
          c.fillStyle = C.s1; rr(c, 0, 0, N + 0.36, R + 0.36, 0.5); c.fill(); c.translate(0.18, 0.18);
          c.fillStyle = C.line; for (let y = 0; y < R; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) { rr(c, x + 0.04, y + 0.04, 0.92, 0.92, 0.2); c.fill(); }
          if (s.foodX >= 0) { c.shadowColor = PAL[3]; c.shadowBlur = 22; ball(c, s.foodX + 0.5, s.foodY + 0.5, 0.34 + 0.05 * Math.sin(t * 6), PAL[3]); c.shadowBlur = 0; }
          c.lineCap = c.lineJoin = 'round';
          for (const [w, col] of [[0.86, shade(C.b, -0.35)], [0.66, C.b]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); s.body.forEach((p, i) => (i ? c.lineTo(p[0] + 0.5, p[1] + 0.5) : c.moveTo(p[0] + 0.5, p[1] + 0.5))); c.stroke(); }
          const [hx, hy] = s.body[0]; ball(c, hx + 0.5, hy + 0.5, 0.47, C.b);
          for (const k of [-1, 1]) { const ex = hx + 0.5 + s.dx * 0.14 + s.dy * k * 0.19, ey = hy + 0.5 + s.dy * 0.14 + s.dx * k * 0.19; c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, 0.12, 0, 7); c.fill(); c.fillStyle = '#101325'; c.beginPath(); c.arc(ex + s.dx * 0.04, ey + s.dy * 0.04, 0.06, 0, 7); c.fill(); }
          c.translate(-0.18, -0.18);
        },
        swipe: (x, y) => { if (!run) { run = true; g.note(''); } s.setDir(x, y); },
      });
    },
  },
  {
    id: 'orbit', cat: 'arcade', hue: 285, name: ['Orbit-Sprung', 'Orbit Hop'], score: 'high', isNew: true,
    desc: ['Kreise, ziele, spring zum nächsten Planeten', 'Circle, aim, leap to the next planet'],
    how: ['Dein Satellit kreist um einen Planeten. Tippe im richtigen Moment, um zum nächsten zu springen. Enge Umlaufbahnen und schnelle Sprünge geben Bonus. Sterne unterwegs zählen extra.', 'Your satellite circles a planet. Tap at the right moment to leap to the next one. Quick leaps give a bonus. Stars on the way count extra.'],
    goal: [15, 25, 35],
    play(g) {
      const o = new Orbit(g.r, g.diff); if (window.__demo) g.peek = o; const trail = [];
      const upd = () => { g.hud(score(), num(o.score)); g.hud(T('Serie', 'Streak'), '×' + Math.max(1, o.combo)); }; upd();
      g.step = (dt) => {
        const ev = o.step(dt); trail.push([o.x, o.y]); if (trail.length > 26) trail.shift();
        if (ev & 1) { sfx.combo(o.combo); vib.medium(); g.burst(o.x, o.y - o.cam, C.b, 12, 34, 0.8); upd(); }
        if (ev & 2) { sfx.good(); upd(); }
        if (o.dead) { vib.heavy(); g.end({ win: o.score >= this.goal[g.diff], score: o.score, text: T(`${o.hops} Planeten erreicht.`, `${o.hops} planets reached.`) }); }
      };
      const stars = Array.from({ length: 60 }, () => [Math.random() * 100, Math.random() * 150, Math.random() * 0.5 + 0.2]);
      g.canvas(100, 150, {
        draw: (c) => {
          c.save(); rr(c, 0, 0, 100, 150, 4); c.clip(); const bg = c.createLinearGradient(0, 0, 0, 150); bg.addColorStop(0, '#160F33'); bg.addColorStop(1, '#0A1430'); c.fillStyle = bg; c.fillRect(0, 0, 100, 150);
          c.fillStyle = '#fff'; for (const s of stars) { c.globalAlpha = s[2]; c.beginPath(); c.arc(s[0], (((s[1] - o.cam * s[2] * 0.6) % 150) + 150) % 150, s[2], 0, 7); c.fill(); } c.globalAlpha = 1;
          c.translate(0, -o.cam);
          for (let i = 0; i < o.planets.length; i++) { const p = o.planets[i];
            c.setLineDash([1.6, 2]); c.strokeStyle = i === o.at + 1 ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.25)'; c.lineWidth = 0.6; c.beginPath(); c.arc(p.x, p.y, p.orbit, 0, 7); c.stroke(); c.setLineDash([]);
            c.globalAlpha = i < o.at ? 0.35 : 1; ball(c, p.x, p.y, p.r, PAL[p.c]); if (p.c % 3 === 0) { c.strokeStyle = shade(PAL[p.c], 0.5); c.lineWidth = 0.8; c.beginPath(); c.ellipse(p.x, p.y, p.r * 1.5, p.r * 0.4, -0.4, 0, 7); c.stroke(); } c.globalAlpha = 1;
            if (p.star) txt(c, '★', p.star[0], p.star[1], 6, PAL[3]); }
          trail.forEach(([x, y], i) => { c.globalAlpha = (i / trail.length) * 0.6; c.fillStyle = '#7DF9EC'; c.beginPath(); c.arc(x, y, (i / trail.length) * 1.7, 0, 7); c.fill(); }); c.globalAlpha = 1;
          ball(c, o.x, o.y, 2.2, '#E9FFFC');
          c.translate(0, o.cam); if (o.hops === 0 && !o.flying) txt(c, T('Tippen = springen', 'Tap = leap'), 50, 140, 5, '#fff'); c.restore();
        },
        down: () => { if (o.leap()) { sfx.shoot(); vib.light(); } },
      });
    },
  },
  {
    id: 'hockey', cat: 'arcade', hue: 190, name: ['Air Hockey', 'Air Hockey'], score: 'wins',
    desc: ['Schnelles Duell bis 7 Tore', 'Fast duel, first to 7'],
    how: ['Ziehe deinen Schläger in deiner Hälfte. Wer zuerst 7 Tore erzielt, gewinnt.', 'Drag your mallet in your half. First to 7 goals wins.'],
    play(g) {
      const a = new L.AirHockey(); a.start(); const W = 100, H = 160, f = [0.72, 1, 1.45][g.diff]; const trail = [];
      const move = a.moveAi.bind(a); a.moveAi = (dt) => move(dt * f);
      const upd = () => { g.hud(T('Du', 'You'), String(a.playerScore)); g.hud(T('Gegner', 'Rival'), String(a.aiScore)); }; upd();
      let pv = 0;
      g.step = (dt) => {
        const v0 = a.puckVX + a.puckVY, r = a.step(dt); trail.push([a.puckX, a.puckY]); if (trail.length > 12) trail.shift();
        if (Math.abs(a.puckVX + a.puckVY - v0) > 18 && g.time - pv > 0.07) { pv = g.time; sfx.hit(); vib.light(); }
        if (r) { trail.length = 0; upd(); if (r === 1) { sfx.good(); vib.ok(); } else if (r === 2) { sfx.bad(); vib.heavy(); } }
        if (a.winner) g.end({ win: a.winner === 1, text: `${a.playerScore} : ${a.aiScore}`, stars: a.winner === 1 ? (a.aiScore < 3 ? 3 : 2) : 1 });
      };
      g.canvas(W, H, {
        draw: (c) => {
          field(c, W, H); c.strokeStyle = C.line; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 80); c.lineTo(W, 80); c.stroke(); c.beginPath(); c.arc(50, 80, 15, 0, 7); c.stroke();
          for (const [y, col] of [[0, PAL[0]], [157.6, C.b]]) { c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 20; rr(c, 33, y, 34, 2.4, 1.2); c.fill(); c.shadowBlur = 0; }
          trail.forEach(([x, y], i) => { c.globalAlpha = i / 40; c.fillStyle = C.fg; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }); c.globalAlpha = 1;
          for (const [x, y, col] of [[a.aiX, a.aiY, PAL[0]], [a.playerX, a.playerY, C.b]]) { ball(c, x, y, 6.5, col); ball(c, x, y, 3, shade(col, 0.3)); }
          ball(c, a.puckX, a.puckY, 3.4, '#FFD85A');
        },
        down: (x, y) => a.movePlayer(x, y), move: (x, y) => a.movePlayer(x, y),
      });
    },
  },
  {
    id: 'meteor', cat: 'arcade', hue: 18, name: ['Meteorwache', 'Meteor Watch'], score: 'high', isNew: true,
    desc: ['Dreh den Schild und schütze die Station', 'Turn the shield, protect the station'],
    how: ['Ziehe den Finger um die Station, um den Schild zu drehen. Blocke Meteore und lass grüne Energiekapseln durch. Drei Treffer verkraftet die Station.', 'Drag around the station to turn the shield. Block meteors and let green energy capsules through. The station survives three hits.'],
    goal: [300, 500, 800],
    play(g) {
      const m = new Meteor(g.r, g.diff); if (window.__demo) g.peek = m; const upd = () => { g.hud(score(), num(m.score)); g.hud(T('Schild', 'Hull'), hearts(m.lives)); g.hud(T('Serie', 'Streak'), '×' + m.combo); }; upd();
      let shake = 0;
      g.step = (dt) => { shake = Math.max(0, shake - dt);
        for (const e of m.step(dt)) { if (e.type === 'block') { sfx.hit(); vib.light(); g.burst(e.x, e.y, PAL[5], 10, 40, 0.9); } else if (e.type === 'hit') { shake = 0.35; sfx.bad(); vib.heavy(); g.burst(50, 65, PAL[0], 22, 60, 1.2); } else if (e.type === 'energy') { sfx.good(); vib.medium(); g.burst(50, 65, PAL[2], 14, 40, 0.8); } else sfx.bad(); }
        upd(); if (m.dead) g.end({ win: m.score >= this.goal[g.diff], score: m.score }); };
      const aim = (x, y) => m.aim(Math.atan2(y - 65, x - 50));
      g.canvas(100, 130, {
        draw: (c, t) => {
          c.save(); field(c, 100, 130); c.clip(); if (shake > 0) c.translate((Math.random() - 0.5) * shake * 9, (Math.random() - 0.5) * shake * 9);
          c.strokeStyle = C.line; c.lineWidth = 0.4; for (const r of [28, 42, 56]) { c.beginPath(); c.arc(50, 65, r, 0, 7); c.stroke(); }
          ball(c, 50, 65, 7.5 + Math.sin(t * 3) * 0.3, C.a); txt(c, '⌂', 50, 65, 8, '#fff');
          c.lineCap = 'round'; c.shadowColor = C.b; c.shadowBlur = 26; c.strokeStyle = C.b; c.lineWidth = 3; c.beginPath(); c.arc(50, 65, 16, m.angle - m.half, m.angle + m.half); c.stroke(); c.shadowBlur = 0;
          for (const q of m.items) { const x = 50 + Math.cos(q.a) * q.d, y = 65 + Math.sin(q.a) * q.d;
            if (q.good) { c.shadowColor = PAL[2]; c.shadowBlur = 20; ball(c, x, y, 2.8, PAL[2]); c.shadowBlur = 0; txt(c, '+', x, y, 4.6, '#fff'); } else { c.strokeStyle = 'rgba(255,138,61,.45)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q.a) * 8, y + Math.sin(q.a) * 8); c.stroke(); ball(c, x, y, 3.1, '#B9643A'); } }
          c.restore();
        },
        down: aim, move: aim,
      });
    },
  },
  {
    id: 'towerdef', cat: 'arcade', hue: 95, name: ['Turmwacht', 'Tower Guard'], score: 'high',
    desc: ['Baue Türme, stoppe Welle um Welle', 'Build towers, stop wave after wave'],
    how: ['Wähle unten einen Turm und tippe auf ein freies Feld. Blaster schießen schnell, Frost bremst, Kanonen treffen Gruppen. Tippe einen Turm an, um ihn auszubauen oder zu verkaufen.', 'Pick a tower below and tap a free field. Blasters fire fast, frost slows, cannons hit groups. Tap a tower to upgrade or sell it.'],
    goal: [400, 800, 1200], unit: ['Punkte', 'points'],
    play(g) {
      const W = 10, H = 14, d = new L.TowerDefense(); d.money = [180, 140, 110][g.diff]; let type = 0, sel = -1; const cols = [PAL[0], PAL[6], PAL[5]], sym = ['✦', '❄', '●'];
      const names = [T('Blaster', 'Blaster'), T('Frost', 'Frost'), T('Kanone', 'Cannon')];
      const upd = () => { g.hud(T('Welle', 'Wave'), String(d.wave)); g.hud('◆', String(d.money)); g.hud('♥', String(d.lives)); g.hud(score(), num(d.score)); };
      const bar = () => {
        const wave = { icon: 'play', label: T('Welle', 'Wave'), fn: () => { if (d.startWave()) { sfx.good(); bar(); } } };
        if (sel >= 0) { const up = d.upgradeCost(sel); g.bar([{ icon: 'star', label: up < 0 ? 'Max' : `${T('Ausbau', 'Upgrade')} ${up}`, fn: () => { if (d.upgrade(sel)) sfx.good(); else sfx.bad(); bar(); } }, { icon: 'erase', label: `${T('Verkauf', 'Sell')} ${d.sellValue(sel)}`, fn: () => { d.sell(sel); sel = -1; bar(); } }, { icon: 'close', label: T('Zurück', 'Back'), fn: () => { sel = -1; bar(); } }]); } else g.bar([...names.map((n, i) => ({ label: `${sym[i]} ${n} ${L.TowerDefense.COST[i]}`, on: type === i, fn: () => { type = i; bar(); } })), ...(d.waveActive ? [] : [wave])]);
        upd();
      };
      bar(); let was = false; g.note(T('Bau zuerst zwei Türme, dann starte die Welle', 'Build two towers first, then start the wave'));
      g.step = (dt) => { const n = d.step(dt, g.r); if (n) { sfx.pop(); } if (d.shots.some((s) => s[5] > 0.13)) sfx.shoot(); if (was && !d.waveActive) { sfx.combo(d.wave); vib.ok(); bar(); } was = d.waveActive; upd(); if (d.gameOver) g.end({ win: d.score >= this.goal[g.diff], score: d.score, text: T(`Welle ${d.wave} erreicht.`, `Reached wave ${d.wave}.`) }); };
      g.grid(W, H, {
        before: (c) => { c.strokeStyle = C.s2; c.lineWidth = 0.92; c.lineJoin = 'round'; c.save(); c.beginPath(); c.rect(-0.18, -0.18, W + 0.36, H + 0.36); c.clip(); c.beginPath(); L.TowerDefense.PATH.forEach((p, i) => (i ? c.lineTo(p[0] + 0.5, p[1] + 0.5) : c.moveTo(p[0] + 0.5, p[1] + 0.5))); c.stroke(); c.restore(); },
        cell: (c, x, y) => { if (!d.isPath(x, y)) { c.fillStyle = C.line; c.beginPath(); c.arc(x + 0.5, y + 0.5, 0.06, 0, 7); c.fill(); } },
        after: (c) => {
          d.towers.forEach((t, i) => { if (i === sel) { c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.arc(t[0] + 0.5, t[1] + 0.5, d.towerRange(t), 0, 7); c.fill(); } tile(c, t[0] + 0.08, t[1] + 0.08, 0.84, 0.84, cols[t[2]], 0.24); txt(c, sym[t[2]], t[0] + 0.5, t[1] + 0.45, 0.46, '#fff'); for (let k = 0; k < t[3]; k++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(t[0] + 0.32 + k * 0.18, t[1] + 0.8, 0.05, 0, 7); c.fill(); } });
          for (const e of d.enemies) { const p = L.TowerDefense.posAt(e[0]), r = [0.27, 0.2, 0.38][e[6]]; ball(c, p[0] + 0.5, p[1] + 0.5, r, [PAL[4], PAL[3], '#8C93B5'][e[6]]); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(p[0] + 0.2, p[1] + 0.02, 0.6, 0.09); c.fillStyle = PAL[2]; c.fillRect(p[0] + 0.2, p[1] + 0.02, 0.6 * Math.max(0, e[1] / e[2]), 0.09); }
          c.lineCap = 'round'; for (const s of d.shots) { c.globalAlpha = Math.min(1, s[5] * 7); c.strokeStyle = cols[s[4]]; c.lineWidth = s[4] === 2 ? 0.16 : 0.08; c.beginPath(); c.moveTo(s[0] + 0.5, s[1] + 0.5); c.lineTo(s[2] + 0.5, s[3] + 0.5); c.stroke(); } c.globalAlpha = 1;
        },
        tap: (x, y) => { if (x < 0) return; const i = d.towerAt(x, y); if (i >= 0) sel = i; else { sel = -1; if (d.place(x, y, type)) { sfx.move(); vib.medium(); g.note(''); } else sfx.bad(); } bar(); },
      });
    },
  },
  {
    id: 'gravi', cat: 'arcade', hue: 230, name: ['Gravi-Lauf', 'Gravity Run'], score: 'high', isNew: true,
    desc: ['Kippe die Schwerkraft, gleite durch die Schlucht', 'Flip gravity, glide through the canyon'],
    how: ['Dein Gleiter rast durch eine Kristallschlucht. Tippe, um die Schwerkraft umzudrehen und an Decke oder Boden weiterzugleiten. Sammle Funken, meide Kristalle.', 'Your glider races through a crystal canyon. Tap to flip gravity and glide along ceiling or floor. Collect sparks, avoid crystals.'],
    goal: [300, 500, 800],
    play(g) {
      const q = new Gravi(g.r, g.diff); if (window.__demo) g.peek = q; const upd = () => { g.hud(T('Meter', 'Meters'), num(Math.floor(q.dist))); g.hud(T('Funken', 'Sparks'), String(q.sparks)); g.hud(score(), num(q.score)); }; upd(); const trail = [];
      g.step = (dt) => { const e = q.step(dt); trail.push(q.y); if (trail.length > 22) trail.shift(); if (e === 'spark') { sfx.combo(q.sparks % 8); vib.light(); g.burst(28, q.y, PAL[3], 8, 30, 0.7); } if (e === 'land') sfx.move(); upd(); if (q.dead) { g.burst(28, q.y, C.b, 26, 60, 1.2); vib.heavy(); g.end({ win: q.score >= this.goal[g.diff], score: q.score }); } };
      g.canvas(100, 130, {
        draw: (c) => {
          c.save(); rr(c, 0, 0, 100, 130, 4); c.clip(); const bg = c.createLinearGradient(0, 0, 0, 130); bg.addColorStop(0, '#0E1B3D'); bg.addColorStop(0.5, '#1B2D66'); bg.addColorStop(1, '#0E1B3D'); c.fillStyle = bg; c.fillRect(0, 0, 100, 130);
          c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) { const x = (((i * 26 - q.dist * 1.1) % 234) + 234) % 234 - 40; c.beginPath(); c.moveTo(x, 130); c.lineTo(x + 14, 48 + (i % 3) * 12); c.lineTo(x + 30, 130); c.fill(); }
          for (const [y, h] of [[0, 14], [116, 14]]) { c.fillStyle = '#31478F'; c.fillRect(0, y, 100, h); } c.fillStyle = C.b; c.fillRect(0, 13.2, 100, 0.8); c.fillRect(0, 116, 100, 0.8);
          for (const o of q.obs) { const x = o.x - q.dist * q.scale; if (x < -20 || x > 115) continue; const top = o.side < 0, y0 = top ? 14 : 116, y1 = top ? 14 + o.h : 116 - o.h; const gr = c.createLinearGradient(x, y0, x, y1); gr.addColorStop(0, '#7B4DFF'); gr.addColorStop(1, '#FF77C8'); c.fillStyle = gr; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + o.w * 0.28, y1 + (top ? -5 : 5)); c.lineTo(x + o.w * 0.5, y1); c.lineTo(x + o.w * 0.8, y1 + (top ? -8 : 8)); c.lineTo(x + o.w, y0); c.fill(); }
          for (const s of q.sp) { const x = s.x - q.dist * q.scale; if (x > -5 && x < 105) txt(c, '✦', x, s.y, 7, PAL[3]); }
          trail.forEach((y, i) => { c.globalAlpha = i / 50; c.fillStyle = '#7DF9EC'; c.beginPath(); c.arc(28 - (trail.length - i) * 1.3, y, 2.6 * (i / trail.length), 0, 7); c.fill(); }); c.globalAlpha = 1;
          if (!q.dead) { c.save(); c.translate(28, q.y); c.scale(1, q.g > 0 ? 1 : -1); c.fillStyle = '#EAFFFC'; c.beginPath(); c.moveTo(7, 0.6); c.lineTo(-6, 3.6); c.lineTo(-3.6, 0); c.lineTo(-6, -3.4); c.fill(); c.fillStyle = C.a; c.beginPath(); c.arc(0.4, -0.4, 1.5, 0, 7); c.fill(); c.restore(); }
          if (!q.run) txt(c, T('Tippen = Schwerkraft drehen', 'Tap = flip gravity'), 50, 65, 5, '#fff'); c.restore();
        },
        down: () => { q.flip(); sfx.shoot(); vib.light(); },
      });
    },
  },
  {
    id: 'bubble', cat: 'arcade', hue: 320, name: ['Blasenkanone', 'Bubble Cannon'], score: 'high',
    desc: ['Ziele über Bande, lass Farben platzen', 'Bank your shots, pop the colors'],
    how: ['Ziehe zum Zielen, loslassen zum Schießen. Drei oder mehr gleiche Blasen platzen, lose Blasen fallen. Nach sechs Schüssen rückt eine neue Reihe nach.', 'Drag to aim, release to shoot. Three or more matching bubbles pop, loose ones drop. After six shots a new row moves in.'],
    goal: [500, 1000, 1500],
    play(g) {
      const b = new L.Bubble(g.r); b.level = [1, 2, 4][g.diff]; b.newLevel(); let ang = 0, aim = false; const W = 10.7, H = 15.2, sym = ['●', '▲', '■', '◆', '★', '✚'];
      const upd = () => { g.hud(score(), num(b.score)); g.hud('Level', String(b.level)); g.hud(T('Neue Reihe', 'New row'), String(6 - (b.shots % 6))); }; upd();
      const bub = (c, x, y, k, r = 0.47) => { ball(c, x, y, r, PAL[k]); c.globalAlpha = 0.75; txt(c, sym[k], x, y + 0.02, r * 0.85, '#fff'); c.globalAlpha = 1; };
      g.step = (dt) => { if (!b.flying) return; const snap = b.b.map((r) => r.slice()), par = b.parity, r = b.step(dt); if (!r) return;
        if (r === 2 || r === 3) { let n = 0; if (b.parity === par) for (let y = 0; y < 15; y++) for (let x = 0; x < 10; x++) if (snap[y][x] >= 0 && b.b[y][x] < 0) { n++; g.burst(b.centerX(x, y) + 0.1, b.centerY(y) + 0.1, PAL[snap[y][x]], 6, 4, 0.1); } sfx.combo(Math.min(7, n)); vib.medium(); if (r === 3) sfx.win(); } else sfx.move();
        upd(); if (r === 4) g.end({ win: b.score >= this.goal[g.diff], score: b.score }); };
      const set = (x, y) => { ang = Math.max(-72, Math.min(72, (Math.atan2(x - 0.1 - b.shooterX(), b.shooterY() - (y - 0.1)) * 180) / Math.PI)); };
      g.canvas(W, H, {
        draw: (c) => {
          c.fillStyle = C.s1; rr(c, 0, 0, W, H, 0.4); c.fill(); c.save(); c.translate(0.1, 0.1);
          c.strokeStyle = PAL[0]; c.globalAlpha = 0.5; c.lineWidth = 0.05; c.setLineDash([0.25, 0.2]); c.beginPath(); c.moveTo(0, 12 * 0.866); c.lineTo(10.5, 12 * 0.866); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          for (let y = 0; y < 15; y++) for (let x = 0; x < 10; x++) if (b.b[y][x] >= 0) bub(c, b.centerX(x, y), b.centerY(y), b.b[y][x]);
          if (!b.flying) { let x = b.shooterX(), y = b.shooterY(), vx = Math.sin((ang * Math.PI) / 180) * 0.42, vy = -Math.cos((ang * Math.PI) / 180) * 0.42; c.fillStyle = C.fg; for (let i = 0; i < (aim ? 34 : 8); i++) { x += vx; y += vy; if (x < 0.5 || x > 10) { vx = -vx; x += 2 * vx; } if (y < 0.5) break; let hit = false; for (let yy = 0; yy < 15 && !hit; yy++) for (let xx = 0; xx < 10; xx++) if (b.b[yy][xx] >= 0 && Math.hypot(b.centerX(xx, yy) - x, b.centerY(yy) - y) < 0.85) { hit = true; break; } if (hit) break; c.globalAlpha = 0.7 - i * 0.017; c.beginPath(); c.arc(x, y, 0.075, 0, 7); c.fill(); } c.globalAlpha = 1; bub(c, b.shooterX(), b.shooterY(), b.current, 0.5); } else bub(c, b.bx, b.by, b.current);
          bub(c, 1.2, b.shooterY(), b.next, 0.34); txt(c, T('Nächste', 'Next'), 1.95, b.shooterY(), 0.42, C.mu, 600, 'left'); c.restore();
        },
        down: (x, y) => { aim = true; set(x, y); }, move: set, up: (x) => { aim = false; if (x >= 0 && b.shoot(ang)) { sfx.shoot(); vib.light(); } },
      });
    },
  },
  {
    id: 'pinball', cat: 'arcade', hue: 340, name: ['Flipper-Nova', 'Pinball Nova'], score: 'high',
    desc: ['Drei Bälle, zwei Flipper, ein Rekord', 'Three balls, two flippers, one record'],
    how: ['Halte gedrückt und lass los, um den Ball abzuschießen. Links tippen bewegt den linken, rechts tippen den rechten Flipper. Alle drei Ziele zusammen geben 1.000 Bonus.', 'Hold and release to launch the ball. Tap left for the left flipper, right for the right one. All three targets together give a 1,000 bonus.'],
    goal: [2000, 4000, 7000],
    play(g) {
      const p = new L.Pinball(); p.lives = [5, 3, 2][g.diff]; let ch = -1; const ptr = new Map();
      const upd = () => { g.hud(score(), num(p.score)); g.hud(T('Bälle', 'Balls'), hearts(p.lives)); }; upd(); g.note(T('Halten und loslassen = Abschuss', 'Hold and release = launch'));
      const flip = () => { const v = [...ptr.values()]; p.setFlippers(v.includes('l'), v.includes('r')); };
      g.step = (dt) => { if (ch >= 0) ch = Math.min(1, ch + dt * 0.9); p.step(dt); const e = p.lastEvent; if (e === 1) { sfx.combo(p.bumperHits % 8); vib.light(); g.burst(p.bx + 0.3, p.by + 0.3, PAL[3], 8, 4, 0.08); } else if (e === 2) { sfx.good(); vib.medium(); } else if (e === 3) sfx.hit(); else if (e === 4) { sfx.bad(); vib.heavy(); g.note(T('Halten und loslassen = Abschuss', 'Hold and release = launch')); } else if (e === 5) { sfx.win(); vib.ok(); } else if (e === 7) sfx.move(); upd(); if (p.over) g.end({ win: p.score >= this.goal[g.diff], score: p.score }); };
      const cv = g.canvas(10.6, 16.6, {
        draw: (c) => {
          c.fillStyle = C.s1; rr(c, 0, 0, 10.6, 16.6, 0.5); c.fill(); c.save(); c.translate(0.3, 0.3); c.lineCap = 'round';
          c.strokeStyle = C.mu; c.lineWidth = 0.14; L.Pinball.WALLS.forEach((w, i) => { c.strokeStyle = i >= 6 ? PAL[5] : C.mu; c.lineWidth = i >= 6 ? 0.24 : 0.13; c.beginPath(); c.moveTo(w[0], w[1]); c.lineTo(w[2], w[3]); c.stroke(); });
          L.Pinball.BUMPERS.forEach((b, i) => { const on = p.bumperFlash[i] > 0, col = PAL[[4, 1, 7][i]]; if (on) { c.shadowColor = col; c.shadowBlur = 40; } ball(c, b[0], b[1], b[2] * (on ? 1.1 : 1), col); c.shadowBlur = 0; txt(c, '100', b[0], b[1], 0.5, '#fff'); });
          L.Pinball.TARGETS.forEach((b, i) => { c.fillStyle = p.targetLit[i] ? PAL[3] : C.s2; c.strokeStyle = PAL[3]; c.lineWidth = 0.09; c.beginPath(); c.arc(b[0], b[1], 0.38, 0, 7); c.fill(); c.stroke(); txt(c, '★', b[0], b[1], 0.42, p.targetLit[i] ? '#3A2800' : PAL[3]); });
          c.lineWidth = 0.42; c.strokeStyle = C.b; for (const l of [true, false]) { const t = p.flipperTip(l); c.beginPath(); c.moveTo(l ? 2.9 : 6.1, 14.7); c.lineTo(t[0], t[1]); c.stroke(); }
          if (p.waiting && ch >= 0) { c.fillStyle = PAL[0]; rr(c, 9.25, 15.8 - ch * 4, 0.5, ch * 4, 0.2); c.fill(); }
          ball(c, p.bx, p.by, 0.28, '#F1F3FF'); c.restore();
        },
      });
      const box = cv.parentElement, side = (e) => { const r = box.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? 'l' : 'r'; };
      box.addEventListener('pointerdown', (e) => { if (g.paused || g.over) return; if (p.waiting) ch = 0; ptr.set(e.pointerId, side(e)); flip(); });
      const up = (e) => { if (p.waiting && ch >= 0 && !g.paused) { p.launch(0.25 + ch * 0.75); sfx.shoot(); vib.medium(); g.note(''); } ch = -1; ptr.delete(e.pointerId); flip(); };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', (e) => { ch = -1; ptr.delete(e.pointerId); flip(); });
    },
  },
  {
    id: 'racer', cat: 'arcade', hue: 0, name: ['Nachtfahrt', 'Night Drive'], score: 'high',
    desc: ['Drei Spuren, dichter Verkehr, volles Tempo', 'Three lanes, heavy traffic, full speed'],
    how: ['Tippe links oder rechts oder wische, um die Spur zu wechseln. Knappes Überholen gibt 25 Extrapunkte. Drei Unfälle sind das Ende.', 'Tap left or right, or swipe, to change lanes. Close overtakes give 25 extra points. Three crashes and it is over.'],
    goal: [600, 1200, 2000],
    play(g) {
      const q = new L.Racer(); q.speed = [2.6, 3.4, 4.6][g.diff]; let lx = 1, near = 0; const upd = () => { g.hud(score(), num(q.score)); g.hud(lives(), hearts(q.lives)); g.hud('km/h', String(Math.round(q.speed * 28))); }; upd();
      const car = (c, x, y, col, me) => { c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x - 0.52, y - 0.82, 1.08, 1.76, 0.3); c.fill(); tile(c, x - 0.5, y - 0.85, 1, 1.7, col, 0.28); c.fillStyle = 'rgba(12,16,36,.8)'; rr(c, x - 0.36, y - 0.42, 0.72, 0.36, 0.1); c.fill(); rr(c, x - 0.36, y + 0.3, 0.72, 0.24, 0.1); c.fill(); c.fillStyle = me ? '#FFF3B0' : '#FF4D5E'; c.fillRect(x - 0.4, me ? y - 0.86 : y + 0.76, 0.22, 0.1); c.fillRect(x + 0.18, me ? y - 0.86 : y + 0.76, 0.22, 0.1); };
      const go = (d) => { if (q.move(d)) { sfx.move(); vib.light(); } };
      g.step = (dt) => { q.step(dt, g.r); lx += (q.lane - lx) * Math.min(1, dt * 15); near = Math.max(0, near - dt); if (q.lastEvent === 1) { sfx.bad(); vib.heavy(); g.burst(1.4 + lx * 1.7, 8.2, PAL[0], 18, 5, 0.12); } else if (q.lastEvent === 2) { near = 0.7; sfx.good(); } upd(); if (q.over) g.end({ win: q.score >= this.goal[g.diff], score: q.score, text: T(`${q.nearMisses} knappe Überholmanöver.`, `${q.nearMisses} close overtakes.`) }); };
      g.canvas(6.2, 10, {
        draw: (c, t) => {
          c.save(); rr(c, 0, 0, 6.2, 10, 0.3); c.clip(); c.fillStyle = '#12182F'; c.fillRect(0, 0, 6.2, 10); c.fillStyle = '#262C47'; c.fillRect(0.5, 0, 5.2, 10);
          const o = (q.distance % 2) - 2; c.fillStyle = 'rgba(255,255,255,.75)'; for (const x of [2.22, 3.92]) for (let y = o; y < 10; y += 2) c.fillRect(x, y, 0.08, 1); for (let y = o; y < 10; y += 1) { c.fillStyle = Math.round(y - o) % 2 ? '#fff' : PAL[0]; c.fillRect(0.42, y, 0.12, 1); c.fillRect(5.66, y, 0.12, 1); }
          q.obstacles.forEach((b, i) => car(c, 1.4 + b[0] * 1.7, b[1], PAL[(Math.round(b[0] * 3 + b[1] * 0) + 1) % 8]));
          const bg = c.createLinearGradient(0, 7.4, 0, 2.5); bg.addColorStop(0, 'rgba(255,243,176,.28)'); bg.addColorStop(1, 'rgba(255,243,176,0)'); c.fillStyle = bg; const x = 1.4 + lx * 1.7; c.beginPath(); c.moveTo(x - 0.4, 7.4); c.lineTo(x - 1.1, 2.5); c.lineTo(x + 1.1, 2.5); c.lineTo(x + 0.4, 7.4); c.fill();
          if (q.invincible <= 0 || Math.floor(t * 12) % 2) car(c, x, 8.2, C.b, true); if (near > 0) { c.globalAlpha = Math.min(1, near * 2); txt(c, '+25', x, 6.6 - (0.7 - near), 0.6, PAL[3]); } c.restore();
        },
        swipe: (x) => { if (x) go(x); }, tap: (x) => go(x < 3.1 ? -1 : 1),
      });
    },
  },
  {
    id: 'tower', cat: 'arcade', hue: 45, name: ['Turm stapeln', 'Stack Tower'], score: 'high',
    desc: ['Ein Tipp, ein Block, immer höher', 'One tap, one block, ever higher'],
    how: ['Der Block gleitet hin und her. Tippe, um ihn abzusetzen. Überstand wird abgeschnitten. Genau getroffen? Dann wächst der Block wieder.', 'The block slides back and forth. Tap to drop it. Overhang is cut off. Perfect hit? The block grows back.'],
    goal: [200, 350, 500],
    play(g) {
      const q = new L.TowerStack(), f = [0.8, 1, 1.3][g.diff]; let cam = 0, cuts = [], pf = 0; const upd = () => { g.hud(score(), num(q.score)); g.hud(T('Höhe', 'Height'), String(q.height)); g.hud(T('Perfekt', 'Perfect'), String(q.perfects)); }; upd(); const bh = 8;
      const Y = (i) => 122 - i * bh + cam; const col = (i) => `hsl(${(i * 13 + 195) % 360} 78% 60%)`;
      const blk = (c, x, y, w, i) => { c.fillStyle = col(i); rr(c, x, y, w, bh - 0.5, 1.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; rr(c, x + 0.8, y + 0.7, Math.max(0, w - 1.6), 1.5, 0.7); c.fill(); };
      g.step = (dt) => { q.tick(dt * f); pf = Math.max(0, pf - dt); const want = Math.max(0, (q.height - 7) * bh); cam += (want - cam) * Math.min(1, dt * 7); for (const k of cuts) { k.vy += 220 * dt; k.y += k.vy * dt; } cuts = cuts.filter((k) => k.y < 200); };
      g.canvas(100, 135, {
        draw: (c) => { c.save(); field(c, 100, 135); c.clip(); q.blocks.forEach((b, i) => { if (Y(i) < 140) blk(c, b[0], Y(i), b[1], i); }); for (const k of cuts) blk(c, k.x, k.y, k.w, k.i); if (!q.over) blk(c, q.x, Y(q.blocks.length), q.width, q.blocks.length); if (pf > 0) { c.globalAlpha = pf * 1.6; txt(c, T('PERFEKT', 'PERFECT'), 50, 26, 9, PAL[3], 800); } c.globalAlpha = 1; c.restore(); },
        down: () => { const px = q.x, pw = q.width, pX = q.prevX, pW = q.prevW, i = q.blocks.length, r = q.place(); if (r < 0) { cuts.push({ x: px, y: Y(i), w: pw, i, vy: 0 }); vib.heavy(); upd(); g.end({ win: q.score >= this.goal[g.diff], score: q.score, text: T(`${q.height} Stockwerke hoch.`, `${q.height} floors high.`) }); return; } if (r === 1) { pf = 0.6; sfx.combo(q.perfects % 8); vib.medium(); g.burst(px + pw / 2, Y(i) + bh, PAL[3], 14, 50, 0.9); } else { sfx.move(); vib.light(); if (px < pX) cuts.push({ x: px, y: Y(i), w: pX - px, i, vy: 0 }); else cuts.push({ x: pX + pW, y: Y(i), w: px + pw - pX - pW, i, vy: 0 }); } upd(); },
      });
    },
  },
  {
    id: 'color', cat: 'arcade', hue: 60, name: ['Farb-Fang', 'Color Catch'], score: 'high',
    desc: ['Tippe die Farbe, nicht das Wort', 'Tap the color, not the word'],
    how: ['Ein Farbwort erscheint in einer anderen Farbe. Tippe die Farbe, in der es geschrieben ist, bevor die Zeit abläuft. Serien geben Bonus.', 'A color word appears in another color. Tap the color it is written in before time runs out. Streaks give a bonus.'],
    goal: [800, 1500, 2500],
    play(g) {
      const q = new L.ColorCatch(g.r), f = [1.3, 1, 0.72][g.diff], N = lang2(), cols = [PAL[0], PAL[1], PAL[2], PAL[3], PAL[4], PAL[5]]; let left = 0, lim = 1;
      const word = el('div.stroop'), prog = el('div.tbar', {}, el('i')), opts = el('div.copts'); g.body.append(prog, word, opts);
      const upd = () => { g.hud(score(), num(q.score)); g.hud(T('Serie', 'Streak'), String(q.streak)); g.hud(lives(), hearts(q.lives)); };
      const show = () => { upd(); if (q.over) { g.end({ win: q.score >= this.goal[g.diff], score: q.score, text: T(`Längste Serie: ${q.bestStreak}`, `Longest streak: ${q.bestStreak}`) }); return; } lim = left = (q.timeLimitMs() * f) / 1000; word.textContent = N[q.word]; word.style.color = cols[q.ink]; word.classList.remove('in'); void word.offsetWidth; word.classList.add('in');
        opts.replaceChildren(...q.options.map((o) => el('button.copt', { style: { '--c': cols[o] }, on: { click: () => { if (g.over || g.paused) return; const ok = q.answer(o, g.r); if (ok) { sfx.combo(q.streak); vib.light(); } else { sfx.bad(); vib.heavy(); } show(); } } }, N[o]))); };
      g.step = (dt) => { left -= dt; prog.firstChild.style.transform = `scaleX(${Math.max(0, left / lim)})`; if (left <= 0) { q.timeout(g.r); sfx.bad(); vib.heavy(); show(); } };
      show();
    },
  },
  {
    id: 'reaction', cat: 'arcade', hue: 130, name: ['Reaktionstest', 'Reaction Test'], score: 'high',
    desc: ['Fünf Ampeln, wie schnell bist du?', 'Five lights, how fast are you?'],
    how: ['Tippe, um eine Runde zu starten. Warte auf Grün und tippe dann so schnell du kannst. Zu früh getippt? Die Runde startet neu.', 'Tap to start a round. Wait for green, then tap as fast as you can. Too early? The round restarts.'],
    goal: [1200, 1500, 1700],
    play(g) {
      const q = new L.Reaction(); const pad = el('button.react', { 'aria-live': 'assertive' }); g.body.append(pad); let st = '';
      const upd = () => { g.hud(T('Runde', 'Round'), `${Math.min(5, q.round + 1)}/5`); g.hud(T('Schnitt', 'Average'), q.times.length ? q.averageMs() + ' ms' : '–'); g.hud(score(), num(q.score)); }; upd();
      const set = (cls, a, b) => { if (st === cls + a) return; st = cls + a; pad.className = 'react ' + cls; pad.replaceChildren(el('b', {}, a), el('span', {}, b)); };
      const go = () => { q.startRound(performance.now(), 1200 + g.r.nextInt(2600)); set('red', T('Warten …', 'Wait …'), T('Tippe erst bei Grün', 'Tap only on green')); };
      set('idle', T('Bereit?', 'Ready?'), T('Tippen zum Starten', 'Tap to start'));
      g.step = () => { if (q.state === 1 && q.tick(performance.now())) { set('green', T('JETZT!', 'NOW!'), ''); sfx.pop(); } };
      pad.addEventListener('pointerdown', () => { if (g.over || g.paused) return; if (q.state === 0) { go(); return; } const r = q.tap(performance.now()); if (r === -2) { set('early', T('Zu früh', 'Too early'), T('Tippen für neuen Versuch', 'Tap to try again')); sfx.bad(); vib.no(); } else if (r >= 0) { vib.medium(); sfx.good(); upd(); if (q.over()) { set('idle', r + ' ms', ''); g.end({ win: q.averageMs() < [400, 330, 280][g.diff], score: q.score, text: T(`Im Schnitt ${q.averageMs()} ms, beste Runde ${q.bestMs()} ms.`, `Average ${q.averageMs()} ms, best round ${q.bestMs()} ms.`) }); } else set('idle', r + ' ms', T('Tippen für die nächste Runde', 'Tap for the next round')); } });
    },
  },
];
function lang2() { return T([['Rot', 'Blau', 'Grün', 'Gelb', 'Lila', 'Orange'], ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange']]); }
