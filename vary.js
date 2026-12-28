/* Thule: stars that change brightness. Which are worth measuring tonight, how to shoot them, and the report for the AAVSO.
   Star details: General Catalogue of Variable Stars 5.1. Comparison stars and chart numbers: AAVSO. measure.js does the measuring. */
(() => {
let L = null, P = null;
const kindOf = t => /^E/.test(t) ? 'eclipse' : /^(RR|DSCT|SXPHE|DCEP|CEP|RV)/.test(t) ? 'pulse' : /^(M|SR)/.test(t) ? 'giant' : /^RCB/.test(t) ? 'soot' : 'burst';
const load = () => P || (P = fetch('./vary.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => { L = j.s.map(a => { const [n, v, au, t, ra, de, hi, lo, per, ep, d, sp, ch, c] = a; return { id: n, v, au, t, ra, de, hi, lo, P: per, E: ep, d, sp, ch, c, kind: kindOf(t), timed: !!(ep > 50000 && per) }; }); return true; }).catch(() => { P = null; return false; }));
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const find = s => { const k = norm(s); return k && L ? L.find(x => norm(x.id) === k || norm(x.v) === k) || null : null; };
const jd = d => +d / 864e5 + 2440587.5, date = j => new Date((j - 2440587.5) * 864e5);
const times = m => Math.pow(10, .4 * m);
/* the shape of the change: 0 at its brightest, 1 at its faintest. ph 0 is mid-eclipse for eclipsing stars and the peak for the rest */
function shape(s, ph) { ph -= Math.floor(ph); const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  if (/^EW|^EB/.test(s.t)) return .5 + .5 * Math.cos(4 * Math.PI * ph) * (Math.cos(4 * Math.PI * ph) > 0 ? 1 : .8) - .02;
  if (s.kind === 'eclipse') { const h = (s.d || 14) / 200, q = Math.min(ph, 1 - ph), q2 = Math.abs(ph - .5); return Math.max(ss(1 - q / h) ** 1.25, .06 * ss(1 - q2 / h)); }
  if (/^RV/.test(s.t)) return .5 - .32 * Math.cos(4 * Math.PI * ph) - .18 * Math.cos(2 * Math.PI * ph);
  const up = (s.kind === 'giant' ? s.d || 45 : s.d || (/^RRC/.test(s.t) ? 45 : /^RR/.test(s.t) ? 17 : 32)) / 100, k = ph > 1 - up ? (1 - ph) / up : ph / (1 - up); return .5 - .5 * Math.cos(Math.PI * Math.pow(k, ph > 1 - up ? 1 : .8)); }
const phase = (s, j) => (j - 24e5 - s.E) / s.P;
const magAt = (s, j) => s.timed ? s.hi + (s.lo - s.hi) * shape(s, phase(s, j)) : null;
/* exposure, gain and frames that keep it from burning out. A magnitude 10 star peaks near 22,000 counts in 30 s at gain 60 on a Dwarf mini; the safe peak is 28,000 */
function settings(s, V) { const m = V == null ? s.hi + .15 : V, need = 28000 / (22000 * Math.pow(10, -.4 * (m - 10))); let best = null;
  for (const t of [30, 15, 10, 1]) { const g = 60 + Math.log10(need / (t / 30)) / .01524; if (g >= 0) { best = { t, g: Math.min(60, Math.floor(g / 10) * 10) }; break; } } if (!best) return { t: 1, g: 0, n: 200, bright: true };
  best.n = best.t === 1 ? 200 : Math.round(600 / best.t); return best; }
window.Vary = { load, ready: () => !!L, all: () => L || [], find, near: (ra, de, r) => (L || []).filter(s => Math.abs(s.de - de) < r && Math.hypot(((s.ra - ra + 540) % 360 - 180) * Math.cos(de * Math.PI / 180), s.de - de) < r), jd, date, times, shape, phase, magAt, settings };
})();
