// Laufzeit fuer die aus Java uebersetzte Spiellogik (siehe tools/J2JS.java).

/** java.util.Random: gleicher Generator, damit gleiche Seeds gleiche Spiele ergeben. */
export class Random {
  constructor(seed = Math.floor(Math.random() * 2 ** 48)) {
    const s = ((BigInt(Math.trunc(seed)) ^ 0x5DEECE66Dn) & 0xFFFFFFFFFFFFn);
    this.hi = Number(s >> 24n);
    this.lo = Number(s & 0xFFFFFFn);
  }
  next(bits) {
    // seed * 0x5DEECE66D + 0xB (mod 2^48), aufgeteilt in zwei 24-Bit-Haelften
    const lo = this.lo * 0xECE66D + 0xB;
    const hi = this.hi * 0xECE66D + this.lo * 0x5DE + Math.floor(lo / 0x1000000);
    this.lo = lo % 0x1000000;
    this.hi = hi % 0x1000000;
    return Math.floor((this.hi * 0x1000000 + this.lo) / 2 ** (48 - bits)) | 0;
  }
  nextInt(bound) {
    if (bound === undefined) return this.next(32);
    if (bound <= 0) throw new IllegalArgumentException('bound must be positive');
    let r = this.next(31);
    const m = bound - 1;
    if ((bound & m) === 0) return Math.floor((bound * r) / 2 ** 31);
    for (let u = r; u - (r = u % bound) + m > 2147483647; u = this.next(31));
    return r;
  }
  nextDouble() { return (this.next(26) * 2 ** 27 + this.next(27)) * 2 ** -53; }
  nextBoolean() { return this.next(1) !== 0; }
}

export class IllegalArgumentException extends Error { getMessage() { return this.message; } }
export class NumberFormatException extends IllegalArgumentException {}
export class AssertionError extends Error {}

export class StringBuilder {
  constructor(s = '') { this.s = s; }
  append(x) { this.s += x; return this; }
  appendCodePoint(c) { this.s += String.fromCodePoint(c); return this; }
  reverse() { this.s = [...this.s].reverse().join(''); return this; }
  toString() { return this.s; }
}

/** Kommazahl aus Text: eigener Typ, damit "1.0" nicht als Ganzzahl durchgeht. */
export class JDouble { constructor(v) { this.v = v; } }

export function arr(dims, zero, d = 0) {
  const a = new Array(dims[d]);
  if (d === dims.length - 1) return a.fill(zero);
  for (let i = 0; i < a.length; i++) a[i] = arr(dims, zero, d + 1);
  return a;
}
export function eq(a, b) {
  if (a === b) return true;
  if (a instanceof JDouble && b instanceof JDouble) return a.v === b.v;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (!eq(a[i], b[i])) return false;
  return true;
}
export function is(v, type) {
  switch (type) {
    case 'java.lang.String': return typeof v === 'string';
    case 'java.lang.Boolean': return typeof v === 'boolean';
    case 'java.lang.Integer': return Number.isInteger(v) && v >= -2147483648 && v <= 2147483647;
    case 'java.lang.Long': return Number.isInteger(v);
    case 'java.util.Map': return v instanceof Map;
    default: throw new Error('instanceof ' + type);
  }
}
export const str = (a) => '[' + a.join(', ') + ']';
export function shuffle(l, r) {
  for (let i = l.length; i > 1; i--) { const j = r.nextInt(i), t = l[i - 1]; l[i - 1] = l[j]; l[j] = t; }
}
export const sort = (l) => l.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
export function removeIf(l, f) {
  let w = 0;
  for (let i = 0; i < l.length; i++) if (!f(l[i])) l[w++] = l[i];
  const changed = w < l.length; l.length = w; return changed;
}
/** Teilansicht wie List.subList: lesbar, clear() (length = 0) wirkt auf das Original. */
export function subList(l, from, to) {
  const v = l.slice(from, to);
  return new Proxy(v, { set(t, k, x) { if (k === 'length' && x === 0) l.splice(from, to - from); t[k] = x; return true; } });
}
export function iterator(l) {
  let i = 0;
  return { hasNext: () => i < l.length, next: () => l[i++], remove: () => { l.splice(--i, 1); } };
}
export const entries = (m) => [...m].map(([k, v]) => ({ getKey: () => k, getValue: () => v }));
export function setAdd(s, v) { if (s.has(v)) return false; s.add(v); return true; }
export const chars = (s) => Array.from({ length: s.length }, (_, i) => s.charCodeAt(i));
export function split(s, re) {
  const p = s.split(new RegExp(re));
  while (p.length > 1 && p[p.length - 1] === '') p.pop();
  return p;
}
export function format(f, ...a) {
  let i = 0;
  return f.replace(/%(0?)(\d*)(?:\.(\d+))?([dsxf%])/g, (_, z, w, prec, t) => {
    if (t === '%') return '%';
    const v = a[i++];
    const s = t === 'x' ? v.toString(16) : t === 'f' ? v.toFixed(prec ?? 6) : String(v);
    return s.padStart(+w || 0, z ? '0' : ' ');
  });
}
export const toRadians = (d) => d * (Math.PI / 180);
export function rint(x) { const f = Math.floor(x), d = x - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : f % 2 === 0 ? f : f + 1; }

export const out = { println: (s) => console.log(s) };
export function System_arraycopy(a, i, b, j, n) { for (let k = 0; k < n; k++) b[j + k] = a[i + k]; }
export const Integer_compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const Integer_signum = (a) => Math.sign(a);
export const Integer_valueOf = (a) => a;
export function Integer_parseInt(s) {
  if (!/^[+-]?\d+$/.test(s)) throw new NumberFormatException(s);
  return parseInt(s, 10);
}
export function Long_valueOf(s) {
  if (typeof s === 'number') return s;
  const b = BigInt(s);
  if (b > 9223372036854775807n || b < -9223372036854775808n) throw new NumberFormatException(s);
  return Number(b);
}
export const Double_valueOf = (s) => (typeof s === 'string' ? new JDouble(Number(s)) : s);
export const Character_isDigit = (c) => c >= 48 && c <= 57;
export function Character_toUpperCase(c) { const u = String.fromCharCode(c).toUpperCase(); return u.length === 1 ? u.charCodeAt(0) : c; }
export function Character_digit(c, radix) { const v = parseInt(String.fromCharCode(c), radix); return Number.isNaN(v) ? -1 : v; }
export const Character_toCodePoint = (h, l) => (h - 0xD800) * 0x400 + (l - 0xDC00) + 0x10000;
