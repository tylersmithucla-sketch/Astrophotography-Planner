// Pictures of light. Exposes window.Light = { bar, SP, stack }.
// bar(f): a CSS gradient of the visible spectrum, 400 to 700 nm, with brightness f(nm) from 0 to 1.
// SP: the light of each kind of object, of the sky, of the eye's night vision, and of the planets.
// stack(o): what a camera collects from a target in a given time, drawn with the real photon noise.
(() => {
const L0 = 400, L1 = 700, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// screen colour of one wavelength
function rgb(w) {
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = (440 - w) / 60; b = 1 } else if (w < 490) { g = (w - 440) / 50; b = 1 } else if (w < 522) { g = 1; b = (522 - w) / 32 }
  else if (w < 580) { r = (w - 522) / 58; g = 1 } else if (w < 645) { r = 1; g = (645 - w) / 65 } else r = 1;
  const e = w < 420 ? .35 + .65 * (w - 380) / 40 : w > 680 ? .35 + .65 * (720 - w) / 40 : 1;
  return [r, g, b].map(v => v * e);
}
const bar = (f, grey) => { const s = [], N = 150; for (let i = 0; i <= N; i++) { const w = L0 + (L1 - L0) * i / N, v = Math.pow(clamp(f(w), 0, 1), 1 / 1.8), c = grey ? [.8, .82, .86] : rgb(w); s.push(`rgb(${c.map(k => Math.round(255 * k * v)).join(' ')})`) } return `linear-gradient(90deg,${s.join(',')})` };
const line = (w, c, s = 2.2) => Math.exp(-(((w - c) / s) ** 2) / 2);
const lines = (...a) => w => a.reduce((t, [c, h, s]) => t + h * line(w, c, s), 0);
// heat glow of a surface at T kelvin, scaled to 1 at its brightest visible colour
function heat(T) { const B = w => Math.pow(w / 550, -5) / (Math.exp(1.4388e7 / (w * T)) - 1); let m = 0; for (let w = L0; w <= L1; w += 5) m = Math.max(m, B(w)); return w => B(w) / m }
const dips = (f, ...a) => w => f(w) * a.reduce((t, [c, d, s]) => t * (1 - d * line(w, c, s)), 1);
// straight lines between [nm, share of light sent back]
const curve = (...p) => w => { let i = 1; while (i < p.length - 1 && w > p[i][0]) i++; const [a, x] = p[i - 1], [b, y] = p[i]; return clamp(x + (y - x) * (w - a) / (b - a), 0, 1) };
const gas = (o3, n2 = .3, s2 = .18) => lines([656, 1], [658.5, n2], [672, s2, 2.6], [486, .28], [501, o3], [496, o3 / 3]);
const star = T => dips(heat(T), ...(T > 7500 ? [[434, .45, 2.5], [486, .45, 2.5], [656, .35, 2.5]] : [[430, .4, 3], [517, .35, 3], [589, .4, 2.2]]));
const O3 = { M42: .9, 'NGC 2359': 1, 'NGC 6888': .7, 'NGC 2237': .5, 'NGC 7635': .45, M8: .4, 'NGC 1499': .04, 'IC 434': .04, 'IC 405': .05, 'IC 5146': .04, 'IC 1396': .1, 'NGC 7000': .13, 'IC 5070': .12, 'Sh2-129': .08, 'IC 1848': .12, M43: .05, 'Sh2-276': .06 };
const SP = {
  // what a target sends out
  of(o, old) {
    if (o.id === 'M1') { const g = gas(.8, .6, .5), h = heat(9000); return w => g(w) + .28 * h(w) }
    if (o.type === 'EN') return gas(O3[o.id] ?? .3);
    if (o.type === 'SNR') return gas(1, .6, .5);
    if (o.type === 'PN') return w => gas(2.2, .5, .08)(w) * .6;
    if (o.type === 'RN') { const s = star(14000); return w => s(w) * Math.pow(w / 400, -1.2) }
    if (o.type === 'G' || o.type === 'GG') { const s = star(old ? 4600 : 5400), k = old ? 0 : .35; return w => .72 * s(w) + k * line(w, 656) }
    return { OC: star(12000), GC: star(5400), MW: star(4600) }[o.type] || null;
  },
  star,
  // the sky behind it: LEDs, sodium lamps and, everywhere, the faint natural glow of the air
  sky(b) { const t = clamp((b - 2) / 4, 0, 1), led = w => .6 * line(w, 450, 11) + .62 * line(w, 565, 52), na = lines([589, .75, 5], [546, .4], [436, .3]), air = lines([558, .6], [589, .25], [630, .35]); return w => t * (led(w) + na(w)) + (1 - t * .7) * (air(w) + .12) },
  // rods, the part of the eye that works in the dark
  rods: w => Math.exp(-(((w - 507) / (w < 507 ? 44 : 38)) ** 2) / 2),
  sun: dips(heat(5772), [430, .3, 3], [486, .25, 2], [517, .3, 3], [589, .35, 2], [656, .3, 2]),
  // share of sunlight each world sends back, scaled to 1
  world: {
    Moon: curve([400, .6], [500, .74], [600, .88], [700, 1]), Mercury: curve([400, .52], [500, .68], [600, .85], [700, 1]),
    Venus: curve([400, .55], [450, .75], [500, .9], [560, 1], [700, 1]), Mars: curve([400, .13], [500, .2], [560, .42], [620, .82], [700, 1]),
    Jupiter: dips(curve([400, .6], [480, .85], [560, 1], [700, .95]), [619, .22, 5]), Saturn: dips(curve([400, .3], [480, .58], [560, .9], [620, 1], [700, 1]), [619, .2, 5]),
    Uranus: dips(curve([400, 1], [530, 1], [600, .7], [700, .3]), [543, .16, 4], [576, .3, 6], [619, .75, 9], [667, .6, 10], [700, .7, 9]),
    Neptune: dips(curve([400, 1], [500, 1], [600, .55], [700, .2]), [543, .22, 4], [576, .4, 6], [619, .85, 9], [667, .75, 10], [700, .8, 9])
  }
};
// normal random numbers from a fixed seed, so a picture looks the same each time
function gauss(seed) { let s = seed >>> 0 || 1; const u = () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 >>> 0, ((s ^ s >>> 13) >>> 0) / 4294967296 + 1e-10); return () => Math.sqrt(-2 * Math.log(u())) * Math.cos(6.2831853 * u()) }
// o: {img, W, H: the sky picture; a, b: target size and F: picture width in arcminutes; s, k: electrons a second in one camera pixel
//     from the target and from the sky; rn: read noise; px: pixel size in arcseconds; t, sub: total and single exposure in seconds; seed}
function stack(cv, o) {
  const n = Math.round(clamp(o.F * 60 / o.px, 24, 170)), c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(o.img, 0, 0, n, n);
  const D = x.getImageData(0, 0, n, n), d = D.data, N = n * n, lin = new Float32Array(N * 3), lum = new Float32Array(N), inn = [], out = [];
  // the survey picture is stretched to show faint light: undo that, take off its own sky, then set the target to its real brightness
  for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) lin[i * 3 + k] = Math.expm1(4 * d[i * 4 + k] / 255); lum[i] = (lin[i * 3] + lin[i * 3 + 1] + lin[i * 3 + 2]) / 3 }
  const R = o.a / o.F * n / 2, r2 = Math.max(R * .8, 2) ** 2; for (let i = 0; i < N; i++) { const X = i % n - n / 2, Y = (i / n | 0) - n / 2, q = X * X + Y * Y; if (q < r2) inn.push(i); else if (q > (n * .46) ** 2) out.push(i) }
  const pick = (a, f) => { const s = a.map(i => lum[i]).sort((p, q) => p - q); return s[Math.floor(s.length * f)] || 0 };
  const bg = [0, 1, 2].map(k => { const s = (out.length ? out : inn).map(i => lin[i * 3 + k]).sort((p, q) => p - q); return s[Math.floor(s.length * .3)] || 0 }), top = pick(inn, .97), sky = (bg[0] + bg[1] + bg[2]) / 3;
  let m = 0, q = 0; for (const i of inn) if (lum[i] <= top) { m += Math.max(0, lum[i] - sky); q++ } m = Math.max(m / Math.max(1, q) * (o.fill || 1), .02);
  const bin = (o.F * 60 / o.px / n) ** 2, rnd = gauss(o.seed || 7), ch = [.27, .46, .27], fr = o.t / o.sub, S = new Float32Array(N * 3);
  const sg = Math.sqrt(o.k * o.t * bin / 3 + o.rn * o.rn * fr * bin / 3) / (o.t * bin / 3);
  const soft = Math.max(o.s * .8, sg * 1.6), white = Math.asinh(Math.max(o.s * 14, soft * 5) / soft);
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const w = ch[k] * bin, e = Math.max(0, lin[i * 3 + k] - bg[k]) / m * o.s, var0 = (e + o.k) * o.t * w + o.rn * o.rn * fr * w; S[i * 3 + k] = e + rnd() * Math.sqrt(var0) / (o.t * w) }
  for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) d[i * 4 + k] = 255 * clamp(.09 + .91 * Math.asinh(S[i * 3 + k] / soft) / white, 0, 1); d[i * 4 + 3] = 255 }
  x.putImageData(D, 0, 0); const y = cv.getContext('2d'); y.imageSmoothingEnabled = n > 60; y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, cv.width, cv.height);
}
window.Light = { bar, SP, stack };
})();
