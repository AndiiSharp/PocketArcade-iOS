// Hub: Spieleliste, Tages- und Wochenaufgaben, Trophaeen, Profil, Spielablauf.
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { S, T, C, load, save, resetAll, exportData, importData, dayKey, num, clock, el, icon, iconBtn, modal, toast, confetti, applyTheme, THEMES, Game, sfx, vib, lang, native, music } from './core.js';
import { arcade } from './games/arcade.js';
import { puzzle } from './games/puzzle.js';
import { board } from './games/board.js';
import { word } from './games/word.js';
import { cover } from './covers.js';

const REFLEX = new Set(['echo', 'orbit', 'meteor', 'tower', 'color', 'reaction', 'numbers', 'memory']);
export const GAMES = [...arcade, ...puzzle, ...board, ...word].map((g) => ({ ...g, kind: REFLEX.has(g.id) ? 'reflex' : g.cat === 'arcade' ? 'action' : g.cat === 'board' ? 'classic' : g.cat }));
const byId = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const KINDS = [['all', 'Alle', 'All'], ['fav', 'Favoriten', 'Favorites'], ['action', 'Action', 'Action'], ['reflex', 'Reflex', 'Reflex'], ['puzzle', 'Puzzle', 'Puzzle'], ['classic', 'Klassiker', 'Classics'], ['word', 'Wörter', 'Words']];
const DIFF = [['Easy', 'Easy'], ['Arcade', 'Arcade'], ['Pro', 'Pro']];
const AVATARS = ['🚀', '🦊', '🐼', '🐙', '🦉', '🐯', '🤖', '👾', '🐸', '🦄', '🐝', '🌵'];
const PAGES = 'https://andiisharp.github.io/PocketArcade-iOS/';
const root = document.getElementById('app');
let tab = 'games', kind = 'all', query = '', active = null;

// ---------- Fortschritt ----------
const level = (xp = S.xp) => Math.floor(Math.sqrt(xp / 60)) + 1;
const levelXp = (l) => 60 * (l - 1) ** 2;
const totalPlayed = () => Object.values(S.played).reduce((a, b) => a + b, 0);
const totalWins = () => Object.values(S.wins).reduce((a, b) => a + b, 0);
const bestOf = (id, d) => S.best[`${id}:${d}`];
const fmtBest = (g, v) => (v === undefined ? '–' : g.score === 'time' ? clock(v) : num(v));
const anyBest = (g) => { const v = [0, 1, 2].map((d) => bestOf(g.id, d)).filter((x) => x !== undefined); return v.length ? (g.score === 'time' ? Math.min(...v) : Math.max(...v)) : undefined; };
function weekKey(d = new Date()) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return dayKey(t); }
function dailyIds(k = dayKey()) { let s = k * 7919; const pool = GAMES.map((g) => g.id), out = []; while (out.length < 3) { s = (s * 1103515245 + 12345) % 2147483648; const [id] = pool.splice(s % pool.length, 1); if (!out.some((o) => byId[o].kind === byId[id].kind)) out.push(id); } return out; }
const daily = () => (S.daily.key === dayKey() ? S.daily : (S.daily = { key: dayKey(), done: [] }));
const week = () => (S.week.key === weekKey() ? S.week : (S.week = { key: weekKey(), games: [], wins: 0, paid: false }));
/** Serie zaehlt Kalendertage; nach einem ausgelassenen Tag beginnt sie neu. */
function currentStreak() { const y = new Date(); y.setDate(y.getDate() - 1); return S.lastDay === dayKey() || S.lastDay === dayKey(y) ? S.streak : 0; }

const TROPHIES = [
  ['first', '🎮', 'Erster Start', 'First Launch', 'Spiele eine Runde', 'Play one round', () => [totalPlayed(), 1]],
  ['p25', '🕹️', 'Warmgespielt', 'Warmed Up', '25 Runden gespielt', 'Play 25 rounds', () => [totalPlayed(), 25]],
  ['p100', '🏟️', 'Stammgast', 'Regular', '100 Runden gespielt', 'Play 100 rounds', () => [totalPlayed(), 100]],
  ['w1', '🥉', 'Erster Sieg', 'First Win', 'Gewinne eine Runde', 'Win one round', () => [totalWins(), 1]],
  ['w20', '🥈', 'Siegertyp', 'Winner', '20 Siege', '20 wins', () => [totalWins(), 20]],
  ['w75', '🥇', 'Champion', 'Champion', '75 Siege', '75 wins', () => [totalWins(), 75]],
  ['v10', '🧭', 'Neugierig', 'Curious', '10 verschiedene Spiele', '10 different games', () => [Object.keys(S.played).length, 10]],
  ['vall', '🌍', 'Alles gesehen', 'Seen It All', 'Jedes Spiel einmal gespielt', 'Play every game once', () => [Object.keys(S.played).length, GAMES.length]],
  ['s3', '🔥', 'Drangeblieben', 'On a Roll', '3 Tage in Folge', '3 days in a row', () => [S.bestStreak, 3]],
  ['s7', '☄️', 'Wochenserie', 'Full Week', '7 Tage in Folge', '7 days in a row', () => [S.bestStreak, 7]],
  ['s30', '🌋', 'Eiserner Wille', 'Iron Will', '30 Tage in Folge', '30 days in a row', () => [S.bestStreak, 30]],
  ['pro', '💎', 'Profi', 'Professional', 'Sieg auf Pro', 'Win on Pro', () => [S.days.proWins || 0, 1]],
  ['pro10', '👑', 'Meisterklasse', 'Master Class', '10 Siege auf Pro', '10 wins on Pro', () => [S.days.proWins || 0, 10]],
  ['d1', '🎯', 'Tagesziel', 'Daily Goal', 'Ein Tagestrio komplett', 'Finish one daily trio', () => [S.days.trios || 0, 1]],
  ['d10', '📅', 'Pflichtbewusst', 'Dedicated', '10 Tagestrios komplett', 'Finish 10 daily trios', () => [S.days.trios || 0, 10]],
  ['wk', '🗓️', 'Wochenheld', 'Week Hero', 'Eine Wochenaufgabe geschafft', 'Finish one weekly task', () => [S.days.weeks || 0, 1]],
  ['chess', '♟️', 'Großmeisterlich', 'Grandmaster', 'Gewinne eine Partie Schach', 'Win a game of chess', () => [S.wins.chess || 0, 1]],
  ['orbit', '🪐', 'Raumfahrer', 'Astronaut', '30 Punkte in Orbit-Sprung', '30 points in Orbit Hop', () => [anyBest(byId.orbit) || 0, 30]],
  ['words', '📚', 'Wortkünstler', 'Wordsmith', '10 Siege in Wortspielen', '10 wins in word games', () => [word.reduce((a, g) => a + (S.wins[g.id] || 0), 0), 10]],
  ['lv10', '⭐', 'Level 10', 'Level 10', 'Erreiche Level 10', 'Reach level 10', () => [level(), 10]],
];
const unlocked = () => TROPHIES.filter((t) => { const [a, b] = t[6](); return a >= b; }).map((t) => t[0]);

// ---------- Ansichten ----------
function gameCard(g) {
  const best = anyBest(g), fav = !!S.fav[g.id], label = T(g.name);
  const star = el('button.fav' + (fav ? '.on' : ''), { 'aria-label': T('Favorit', 'Favorite') + ': ' + label, 'aria-pressed': String(fav), on: { click: (e) => { e.stopPropagation(); S.fav[g.id] ? delete S.fav[g.id] : (S.fav[g.id] = true); save(); sfx.pop(); vib.light(); star.classList.toggle('on', !!S.fav[g.id]); star.setAttribute('aria-pressed', String(!!S.fav[g.id])); if (kind === 'fav') list(); } } }, icon('star'));
  return el('div.card', {}, el('button.cbtn', { 'aria-label': label, tap: () => sheet(g) }, el('span.cv', { html: cover(g) }), g.isNew && el('span.new', {}, T('Nur hier', 'Only here')), el('span.ct', {}, el('b', {}, label), el('small', {}, best === undefined ? T('Neu für dich', 'New to you') : g.score === 'wins' ? `${num(S.wins[g.id] || 0)} ${T('Siege', 'wins')}` : `${T('Rekord', 'Best')} ${fmtBest(g, best)}`))), star);
}
let listEl;
function list() {
  const q = query.trim().toLowerCase();
  const l = GAMES.filter((g) => (kind === 'all' || (kind === 'fav' ? S.fav[g.id] : g.kind === kind)) && (!q || (g.name.join(' ') + ' ' + T(g.desc)).toLowerCase().includes(q)));
  listEl.replaceChildren(...(l.length ? l.map(gameCard) : [el('p.empty', {}, kind === 'fav' && !q ? T('Tippe auf den Stern eines Spiels, um es hier zu sammeln.', 'Tap the star on a game to collect it here.') : T('Kein Spiel gefunden.', 'No game found.'))]));
}
function viewGames() {
  const d = daily(), st = currentStreak(), ids = dailyIds(), next = byId[ids.find((i) => !d.done.includes(i)) || ids[0]], all = d.done.length >= 3;
  const chips = el('div.chips', { role: 'group' }, KINDS.map(([k, a, b]) => el('button.chip' + (k === kind ? '.on' : ''), { 'aria-pressed': String(k === kind), tap: (e) => { kind = k; for (const c of chips.children) { const on = c === e.currentTarget; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); } list(); } }, T(a, b))));
  listEl = el('div.grid');
  const recent = S.recent.map((i) => byId[i]).filter(Boolean).slice(0, 8);
  const v = el('div.view', {},
    el('header.top', {}, el('div', {}, el('h1', {}, 'PocketArcade'), el('p', {}, `Level ${level()} · ${num(S.xp)} XP`)), el('div.streak' + (st ? '.on' : ''), { 'aria-label': T(`Serie: ${st} Tage`, `Streak: ${st} days`) }, icon('flame'), el('b', {}, String(st)))),
    el('button.hero', { tap: () => (all ? go('tasks') : sheet(next, true)) }, el('span.hcv', { html: cover(next) }), el('span.ht', {}, el('small', {}, T('Tagestrio', 'Daily trio') + ` · ${d.done.length}/3`), el('b', {}, all ? T('Für heute geschafft!', 'Done for today!') : T(next.name)), el('span', {}, all ? T('Morgen warten drei neue Aufgaben.', 'Three new tasks await tomorrow.') : T(next.desc)))),
    recent.length ? [el('h2', {}, T('Zuletzt gespielt', 'Recently played')), el('div.rail', {}, recent.map((g) => el('button.mini', { 'aria-label': T(g.name), tap: () => sheet(g) }, el('span.cv', { html: cover(g) }), el('small', {}, T(g.name)))))] : null,
    el('div.search', {}, icon('search'), el('input', { type: 'search', value: query, placeholder: T('Spiel suchen', 'Search games'), 'aria-label': T('Spiel suchen', 'Search games'), on: { input: (e) => { query = e.target.value; list(); } } })),
    chips, listEl);
  list(); return v;
}
const bar = (a, b) => el('div.prog', { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(b), 'aria-valuenow': String(Math.min(a, b)) }, el('i', { style: { width: Math.min(100, (a / b) * 100) + '%' } }));
function viewTasks() {
  const d = daily(), w = week(), days = [...'MDMDFSS'], today = (new Date().getDay() + 6) % 7, hist = S.days.hist || {};
  const en = [...'MTWTFSS'];
  return el('div.view', {}, el('header.top', {}, el('div', {}, el('h1', {}, T('Aufgaben', 'Challenges')), el('p', {}, T('Jeden Tag drei Spiele, für alle gleich', 'Three games a day, the same for everyone')))),
    el('section.panel', {}, el('h2', {}, T('Tagestrio', 'Daily trio')), el('p.mut', {}, T('Gewinne alle drei auf beliebiger Stufe. Bonus: 100 XP.', 'Win all three on any level. Bonus: 100 XP.')), dailyIds().map((id) => { const g = byId[id], ok = d.done.includes(id); return el('button.task' + (ok ? '.ok' : ''), { tap: () => sheet(g, true) }, el('span.cv', { html: cover(g) }), el('span', {}, el('b', {}, T(g.name)), el('small', {}, goalText(g, 1))), icon(ok ? 'check' : 'next')); })),
    el('section.panel', {}, el('h2', {}, T('Wochenaufgabe', 'Weekly task')), el('p.mut', {}, T('Gewinne in 7 verschiedenen Spielen. Bonus: 250 XP.', 'Win in 7 different games. Bonus: 250 XP.')), bar(w.games.length, 7), el('p.mut', {}, `${Math.min(7, w.games.length)} / 7`)),
    el('section.panel', {}, el('h2', {}, T('Deine Woche', 'Your week')), el('div.weekrow', {}, days.map((x, i) => { const dt = new Date(); dt.setDate(dt.getDate() - today + i); const n = hist[dayKey(dt)] || 0; return el('div' + (n ? '.on' : '') + (i === today ? '.now' : ''), {}, el('b', {}, n ? String(n) : '·'), el('small', {}, lang === 'de' ? x : en[i])); })), el('p.mut', {}, T(`Serie: ${currentStreak()} Tage · Rekord: ${S.bestStreak}`, `Streak: ${currentStreak()} days · Best: ${S.bestStreak}`))));
}
function viewTrophies() {
  const have = unlocked();
  return el('div.view', {}, el('header.top', {}, el('div', {}, el('h1', {}, T('Trophäen', 'Trophies')), el('p', {}, T(`${have.length} von ${TROPHIES.length} freigeschaltet`, `${have.length} of ${TROPHIES.length} unlocked`)))),
    el('div.tgrid', {}, TROPHIES.map(([id, ic, a, b, c, d, f]) => { const [x, y] = f(), ok = x >= y; return el('div.trophy' + (ok ? '.ok' : ''), {}, el('span.tic', {}, ic), el('div', {}, el('b', {}, T(a, b)), el('small', {}, T(c, d)), ok ? null : bar(x, y), ok ? null : el('small', {}, `${num(Math.min(x, y))} / ${num(y)}`))); })));
}
function toggle(label, k, fn) { const i = el('input', { type: 'checkbox', checked: S[k], role: 'switch', on: { change: () => { S[k] = i.checked; save(); fn?.(); sfx.tap(); vib.light(); } } }); return el('label.set', {}, el('span', {}, label), i); }
function viewProfile() {
  const l = level(), a = levelXp(l), b = levelXp(l + 1), fav = Object.entries(S.played).sort((x, y) => y[1] - x[1])[0];
  const seg = (opts, cur, fn) => el('div.seg', {}, opts.map(([v, t]) => el('button' + (v === cur ? '.on' : ''), { 'aria-pressed': String(v === cur), tap: () => { fn(v); save(); applyTheme(); bars(); render(); } }, t)));
  const stat = (v, t) => el('div', {}, el('b', {}, v), el('small', {}, t));
  const name = el('input.name', { value: S.name, maxLength: 16, placeholder: T('Dein Name', 'Your name'), 'aria-label': T('Dein Name', 'Your name'), on: { change: () => { S.name = name.value.trim(); save(); } } });
  return el('div.view', {}, el('header.top', {}, el('div', {}, el('h1', {}, T('Profil', 'Profile')))),
    el('section.panel.prof', {}, el('button.ava', { 'aria-label': T('Figur wechseln', 'Change figure'), tap: () => { S.avatar = (S.avatar + 1) % AVATARS.length; save(); render(); } }, AVATARS[S.avatar]), el('div', {}, name, el('p.mut', {}, `Level ${l} · ${num(b - S.xp)} XP ${T('bis Level', 'to level')} ${l + 1}`), bar(S.xp - a, b - a))),
    el('div.stats', {}, stat(num(totalPlayed()), T('Runden', 'Rounds')), stat(num(totalWins()), T('Siege', 'Wins')), stat(String(S.bestStreak), T('Beste Serie', 'Best streak')), stat(fav ? T(byId[fav[0]]?.name || ['–', '–']) : '–', T('Lieblingsspiel', 'Most played'))),
    el('section.panel', {}, el('h2', {}, T('Aussehen', 'Appearance')), el('div.themes', {}, THEMES.map((t, i) => el('button.theme' + (i === S.theme ? '.on' : ''), { 'aria-pressed': String(i === S.theme), tap: () => { S.theme = i; save(); applyTheme(); render(); } }, el('i', { style: { background: `linear-gradient(135deg,${t.a},${t.b})` } }), T(t.name)))), seg([['dark', T('Dunkel', 'Dark')], ['light', T('Hell', 'Light')], ['auto', 'Auto']], S.mode, (v) => { S.mode = v; })),
    el('section.panel', {}, el('h2', {}, T('Ton und Gefühl', 'Sound and feel')), toggle(T('Effekte', 'Effects'), 'sound'), toggle(T('Musik', 'Music'), 'music', () => music.sync()), toggle(T('Vibration', 'Vibration'), 'vib')),
    el('section.panel', {}, el('h2', {}, T('Spielstand', 'Progress')), el('button.line', { tap: backup }, T('Sicherung erstellen', 'Create backup'), icon('next')), el('button.line', { tap: restore }, T('Sicherung laden', 'Restore backup'), icon('next')), el('button.line.danger', { tap: () => modal({ title: T('Alles zurücksetzen?', 'Reset everything?'), text: T('Rekorde, Trophäen und Serie werden gelöscht. Das lässt sich nicht rückgängig machen.', 'Records, trophies and streak will be deleted. This cannot be undone.'), buttons: [{ label: T('Abbrechen', 'Cancel') }, { label: T('Zurücksetzen', 'Reset'), danger: true, fn: () => { resetAll(); applyTheme(); render(); } }], close: true }) }, T('Fortschritt zurücksetzen', 'Reset progress'))),
    el('section.panel', {}, el('h2', {}, T('Info', 'About')), el('button.line', { tap: privacy }, T('Datenschutz', 'Privacy'), icon('next')), el('button.line', { tap: () => window.open(PAGES + 'support.html', '_blank') }, T('Hilfe und Kontakt', 'Help and contact'), icon('next')), el('p.mut', {}, 'PocketArcade 1.0')));
}
const privacy = () => modal({ title: T('Datenschutz', 'Privacy'), text: T('PocketArcade sammelt keine Daten. Rekorde, Name und Einstellungen liegen nur auf deinem Gerät. Es gibt keine Konten, keine Werbung, kein Tracking und keine Verbindung ins Internet. Eine Sicherung verlässt dein Gerät nur, wenn du sie selbst teilst.', 'PocketArcade collects no data. Records, name and settings stay on your device. There are no accounts, no ads, no tracking and no internet connection. A backup only leaves your device if you share it yourself.'), buttons: [{ label: 'OK' }, { label: T('Online lesen', 'Read online'), plain: true, fn: () => window.open(PAGES + 'privacy.html', '_blank') }], close: true });
async function backup() {
  try {
    const path = `PocketArcade-${dayKey()}.json`;
    if (native) { const { uri } = await Filesystem.writeFile({ path, data: exportData(), directory: Directory.Cache, encoding: Encoding.UTF8 }); await Share.share({ files: [uri] }); } else { const a = el('a', { href: URL.createObjectURL(new Blob([exportData()], { type: 'application/json' })), download: path }); a.click(); }
  } catch (e) { if (!/cancel/i.test(String(e?.message))) toast(T('Sicherung fehlgeschlagen', 'Backup failed')); }
}
function restore() {
  const f = el('input', { type: 'file', accept: '.json,application/json', on: { change: async () => { try { importData(await f.files[0].text()); applyTheme(); music.sync(); render(); toast(T('Spielstand geladen', 'Progress restored')); } catch { toast(T('Diese Datei passt nicht', 'This file does not fit')); } } } }); f.click();
}
const VIEWS = { games: viewGames, tasks: viewTasks, trophies: viewTrophies, profile: viewProfile };
const TABS = [['games', 'games', 'Spiele', 'Games'], ['tasks', 'target', 'Aufgaben', 'Challenges'], ['trophies', 'trophy', 'Trophäen', 'Trophies'], ['profile', 'user', 'Profil', 'Profile']];
function render() {
  const y = root.querySelector('.scroll')?.scrollTop ?? 0, same = root.dataset.tab === tab; root.dataset.tab = tab;
  const sc = el('main.scroll', {}, VIEWS[tab]());
  root.replaceChildren(sc, el('nav.tabs', {}, TABS.map(([k, ic, a, b]) => el('button' + (k === tab ? '.on' : ''), { 'aria-current': k === tab ? 'page' : null, tap: () => go(k) }, icon(ic), el('span', {}, T(a, b))))));
  if (same) sc.scrollTop = y;
}
export function go(k) { tab = k; render(); }
function bars() { if (native) StatusBar.setStyle({ style: C.dark ? Style.Dark : Style.Light }).catch(() => {}); }

// ---------- Startblatt ----------
const goalText = (g, d) => (g.goal ? T(`Ziel: ${num(g.goal[d])} ${g.id === 'echo' ? 'Runden' : 'Punkte'}`, `Goal: ${num(g.goal[d])} ${g.id === 'echo' ? 'rounds' : 'points'}`) : g.score === 'time' ? T('Ziel: lösen, so schnell es geht', 'Goal: solve it as fast as you can') : T('Ziel: gewinnen', 'Goal: win'));
function sheet(g, isDaily = false) {
  let d = S.diff[g.id] ?? 1; const goal = el('p.goal'), seg = el('div.seg');
  const paint = () => { seg.replaceChildren(...DIFF.map((n, i) => el('button' + (i === d ? '.on' : ''), { 'aria-pressed': String(i === d), tap: () => { d = i; S.diff[g.id] = i; save(); paint(); } }, T(n)))); const b = bestOf(g.id, d); goal.textContent = goalText(g, d) + (b === undefined ? '' : ` · ${g.score === 'wins' ? T('Siege', 'Wins') : T('Rekord', 'Best')}: ${fmtBest(g, b)}`); };
  paint();
  modal({ cls: 'sheet', title: T(g.name), body: [el('span.scv', { html: cover(g) }), el('p.mut', {}, T(g.desc)), seg, goal, el('details', {}, el('summary', {}, T('So geht’s', 'How to play')), el('p', {}, T(g.how)))], buttons: [{ label: T('Spielen', 'Play'), fn: () => start(g, d, isDaily) }], close: true });
}

// ---------- Spielablauf ----------
export function start(g, d, isDaily = false) {
  active?.game.destroy();
  document.querySelector('.game')?.remove();
  const scr = el('div.game', {}, el('header.ghead', {}, iconBtn('back', T('Zurück', 'Back'), () => pause()), el('b', {}, T(g.name)), el('span.dtag', {}, isDaily ? T('Tagestrio', 'Daily') : T(DIFF[d])), iconBtn('pause', 'Pause', () => pause())), el('div.hud'), el('div.gbody'), el('div.gbar'));
  document.body.append(scr); document.body.classList.add('playing');
  const def = isDaily ? { ...g, seed: dayKey() * 31 + d } : g;
  const game = new Game(def, d, scr, (r) => finish(g, d, isDaily, r)); active = { g, d, isDaily, game };
  def.play(game);
  S.played[g.id] = (S.played[g.id] || 0) + 1; S.recent = [g.id, ...S.recent.filter((x) => x !== g.id)].slice(0, 10); save();
  if (S.played[g.id] === 1 && !window.__demo) { game.paused = true; modal({ title: T('So geht’s', 'How to play'), text: T(g.how), buttons: [{ label: T('Los', 'Go'), fn: () => { game.paused = false; } }] }); }
}
function leave() { active?.game.destroy(); active = null; const s = document.querySelector('.game'); s?.classList.add('out'); setTimeout(() => s?.remove(), 200); document.body.classList.remove('playing'); render(); }
function pause() {
  if (!active || active.game.paused || active.game.over) return; const { game, g, d, isDaily } = active; game.paused = true;
  modal({ title: 'Pause', text: T(g.how), buttons: [{ label: T('Weiter', 'Resume'), fn: () => { game.paused = false; } }, { label: T('Neu starten', 'Restart'), fn: () => start(g, d, isDaily) }, { label: T('Beenden', 'Quit'), plain: true, fn: leave }] });
}
function touchDay() {
  const k = dayKey(); if (S.lastDay !== k) { S.streak = currentStreak() + 1; S.lastDay = k; S.bestStreak = Math.max(S.bestStreak, S.streak); }
  const h = (S.days.hist ??= {}); h[k] = (h[k] || 0) + 1; for (const x of Object.keys(h).sort().slice(0, -40)) delete h[x];
}
function finish(g, d, isDaily, r) {
  const before = unlocked(), lv = level(), key = `${g.id}:${d}`, old = S.best[key]; let rec = false, val = null;
  if (r.win) S.wins[g.id] = (S.wins[g.id] || 0) + 1;
  if (g.score === 'high' && r.score > 0) { val = r.score; rec = old === undefined || val > old; } else if (g.score === 'time' && r.win) { val = Math.max(1, Math.floor(r.time)); rec = old === undefined || val < old; } else if (g.score === 'wins' && r.win) S.best[key] = (old || 0) + 1;
  if (rec) S.best[key] = val;
  const stars = r.stars ?? (g.goal ? (r.score >= g.goal[d] ? 3 : r.score >= g.goal[d] / 2 ? 2 : 1) : r.win ? 3 : 1);
  let xp = 5 + stars * 5 * (d + 1) + (r.win ? 10 : 0); const extra = [];
  touchDay();
  if (r.win) {
    if (d === 2) S.days.proWins = (S.days.proWins || 0) + 1;
    const q = daily(); if (isDaily && dailyIds().includes(g.id) && !q.done.includes(g.id)) { q.done.push(g.id); if (q.done.length === 3) { xp += 100; S.days.trios = (S.days.trios || 0) + 1; extra.push(T('Tagestrio komplett: +100 XP', 'Daily trio complete: +100 XP')); } else extra.push(T(`Tagestrio ${q.done.length}/3`, `Daily trio ${q.done.length}/3`)); }
    const w = week(); if (!w.games.includes(g.id)) w.games.push(g.id); if (w.games.length >= 7 && !w.paid) { w.paid = true; xp += 250; S.days.weeks = (S.days.weeks || 0) + 1; extra.push(T('Wochenaufgabe geschafft: +250 XP', 'Weekly task done: +250 XP')); }
  }
  S.xp += xp; if (level() > lv) extra.push(`Level ${level()}!`);
  for (const t of unlocked()) if (!before.includes(t)) { const q = TROPHIES.find((x) => x[0] === t); extra.push(`${q[1]} ${T(q[2], q[3])}`); }
  save(); if (r.win || rec) confetti();
  modal({
    cls: 'result', title: r.win ? T('Gewonnen!', 'You win!') : rec ? T('Neuer Rekord!', 'New record!') : T('Runde vorbei', 'Round over'),
    body: [el('div.stars', { role: 'img', 'aria-label': `${stars}/3` }, [1, 2, 3].map((i) => el('span' + (i <= stars ? '.on' : ''), { style: { '--i': i } }, icon('star')))), val !== null ? el('div.final', {}, g.score === 'time' ? clock(val) : num(val)) : null, r.text ? el('p', {}, r.text) : null, val !== null ? el('p.mut', {}, rec && old !== undefined ? T(`Bisher: ${fmtBest(g, old)}`, `Before: ${fmtBest(g, old)}`) : `${T('Rekord', 'Best')}: ${fmtBest(g, S.best[key])}`) : null, el('div.xp', {}, `+${xp} XP`), extra.map((x) => el('div.extra', {}, x))],
    buttons: [{ label: T('Nochmal', 'Again'), fn: () => start(g, d, isDaily && !daily().done.includes(g.id)) }, { label: T('Übersicht', 'Overview'), fn: leave }],
  });
}

// ---------- Start ----------
function onboarding() {
  const pages = [['🎮', T('Willkommen!', 'Welcome!'), T(`${GAMES.length} Spiele in einer App. Ohne Werbung, ohne Konto, ohne Internet.`, `${GAMES.length} games in one app. No ads, no account, no internet.`)], ['🎚️', T('Dein Tempo', 'Your pace'), T('Jedes Spiel gibt es in drei Stufen: Easy zum Entspannen, Arcade für zwischendurch, Pro für Rekorde.', 'Every game has three levels: Easy to relax, Arcade for in between, Pro for records.')], ['🔥', T('Bleib dran', 'Keep going'), T('Drei Tagesaufgaben, eine Wochenaufgabe und 20 Trophäen warten auf dich.', 'Three daily tasks, a weekly task and 20 trophies are waiting for you.')]];
  let i = 0; const show = () => modal({ cls: 'onb', title: pages[i][1], text: pages[i][2], body: [el('div.oic', {}, pages[i][0]), el('div.dots', {}, pages.map((_, k) => el('i' + (k === i ? '.on' : ''))))], buttons: [{ label: i < 2 ? T('Weiter', 'Next') : T('Loslegen', 'Start'), fn: () => { if (++i < 3) show(); else { S.seen = true; save(); } } }] });
  show();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); music.sync(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); bars(); });
document.addEventListener('gesturestart', (e) => e.preventDefault());
await load(); applyTheme(); render(); bars(); music.sync();
if (native) SplashScreen.hide().catch(() => {});
window.PA = { GAMES, start, go, S, save, applyTheme, render, sheet, get active() { return active; }, platform: Capacitor.getPlatform() };
if (!S.seen && !new URLSearchParams(location.search).has('noonb')) onboarding();
