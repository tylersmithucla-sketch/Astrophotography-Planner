/* Thule: measures a stacked original (FITS) the way an astronomer would: how sharp and round the stars are, how bright
   the sky was, how much grain is left, and how far the target stands out of it. Works on the untouched light data. */
(function (root) {
const med = v => { const a = Float32Array.from(v).sort(), n = a.length; return n ? (n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2) : NaN; };
const pct = (v, q) => { const a = Float32Array.from(v).sort(); return a.length ? a[Math.min(a.length - 1, Math.max(0, Math.floor(q * a.length)))] : NaN; };
// grain from differences between neighbours: a mean with the outliers (stars) left out, so whole-number steps in the data don't show
const grain = d => { const m = med(d), c = 3 * m + 1; let s = 0, n = 0; for (const v of d) if (v < c) { s += v; n++; } return n ? s / n * 1.2533 / Math.SQRT2 * 1.06 : NaN; };
function parse(buf) {
  const u8 = new Uint8Array(buf), H = {}; let i = 0, end = false;
  for (; i < Math.min(buf.byteLength, 2880 * 40) && !end; i += 80) { const c = String.fromCharCode.apply(null, u8.subarray(i, i + 80)); if (/^END\s*$/.test(c.slice(0, 8))) { end = true; continue; }
    if (c[8] === '=') { const k = c.slice(0, 8).trim(), m = c.slice(10).match(/^\s*(?:'((?:[^']|'')*)'|([^\/]*))/); if (!m) continue; const s = m[1] != null ? m[1].trim() : m[2].trim(); H[k] = m[1] == null && s !== '' && isFinite(+s) ? +s : s; } }
  if (!end || H.BITPIX !== 16 || H.NAXIS !== 3 || H.NAXIS3 !== 3) return null;
  const off = Math.ceil(i / 2880) * 2880, w = H.NAXIS1, h = H.NAXIS2, n = w * h, dv = new DataView(buf), z = +H.BZERO || 0, s = H.BSCALE == null ? 1 : +H.BSCALE;
  if (off + n * 6 > buf.byteLength) return null;
  const plane = k => { const a = new Float32Array(n), o = off + k * n * 2; for (let q = 0; q < n; q++) a[q] = dv.getInt16(o + q * 2) * s + z; return a; };
  return { H, w, h, plane };
}
// the sky level of each cell of a grid, stars ignored
function grid(a, w, h, gw) { const gh = Math.max(4, Math.round(gw * h / w)), L = []; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const v = [], x1 = Math.floor((i + 1) * w / gw), y1 = Math.floor((j + 1) * h / gh); for (let y = Math.floor(j * h / gh); y < y1; y += 2) for (let x = Math.floor(i * w / gw); x < x1; x += 2) v.push(a[y * w + x]); L.push(med(v)); } return { gw, gh, L }; }
const at = (G, w, h, x, y) => { const u = Math.min(G.gw - 1, Math.max(0, (x + .5) / w * G.gw - .5)), v = Math.min(G.gh - 1, Math.max(0, (y + .5) / h * G.gh - .5)), i = Math.min(G.gw - 2, u | 0), j = Math.min(G.gh - 2, v | 0), f = u - i, g = v - j, q = j * G.gw + i; return (G.L[q] * (1 - f) + G.L[q + 1] * f) * (1 - g) + (G.L[q + G.gw] * (1 - f) + G.L[q + G.gw + 1] * f) * g; };
function stars(a, w, h, G, noise) {
  // light above the local sky, softened a touch so single hot pixels don't count
  const R = 8, out = [], m = Math.round(Math.min(w, h) * .06) + R, r = new Float32Array(w * h), s = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) r[y * w + x] = a[y * w + x] - at(G, w, h, x, y);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; s[i] = (4 * r[i] + 2 * (r[i - 1] + r[i + 1] + r[i - w] + r[i + w]) + r[i - w - 1] + r[i - w + 1] + r[i + w - 1] + r[i + w + 1]) / 16; }
  for (let y = m; y < h - m; y++) for (let x = m; x < w - m; x++) { const i = y * w + x, v = s[i]; if (v < 14 * noise) continue;
    let pk = true; for (let dy = -4; dy <= 4 && pk; dy++) for (let dx = -4; dx <= 4; dx++) if ((dx || dy) && s[i + dy * w + dx] >= v && (s[i + dy * w + dx] > v || dy < 0 || (!dy && dx < 0))) { pk = false; break; } if (!pk) continue;
    // take off what glows around the star (a galaxy, a nebula), then weigh its light
    const ring = []; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const e = dx * dx + dy * dy; if (e >= 49 && e <= 72) ring.push(r[i + dy * w + dx]); } const b = med(ring); if (v - b < 10 * noise || b > .5 * v) continue;
    let peak = 0, F = 0, X = 0, Y = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { if (dx * dx + dy * dy > 36) continue; const q = r[i + dy * w + dx] - b; if (a[i + dy * w + dx] > peak) peak = a[i + dy * w + dx]; F += q; X += q * dx; Y += q * dy; }
    if (F <= 0) continue; X /= F; Y /= F; if (Math.abs(X) > 1.5 || Math.abs(Y) > 1.5) continue;
    // width and stretch from second moments under a soft window, with the window then taken out
    const S2 = 9; let A = 0, xx = 0, yy = 0, xy = 0, rr = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const px = dx - X, py = dy - Y, q = (r[i + dy * w + dx] - b) * Math.exp(-(px * px + py * py) / (2 * S2)); A += q; xx += q * px * px; yy += q * py * py; xy += q * px * py; }
    if (A <= 0) continue; xx /= A; yy /= A; xy /= A; const t = xx + yy, d = Math.hypot(xx - yy, 2 * xy), l1 = (t + d) / 2, l2 = (t - d) / 2; if (l2 <= .05 || l1 >= S2 * .93) { out.push({ x: x + X, y: y + Y, F, peak, wide: true }); continue; }
    const v1 = 1 / (1 / l1 - 1 / S2), v2 = 1 / (1 / l2 - 1 / S2);
    out.push({ x: x + X, y: y + Y, F, peak, fw: 2.3548 * Math.pow(v1 * v2, .25), el: Math.sqrt(v1 / v2), pa: .5 * Math.atan2(2 * xy, xx - yy) }); }
  return out;
}
/* ---------- which stars are these? reference stars of known brightness (magnitude 9 to 10.2, near the Sun's colour) ---------- */
const R = Math.PI / 180;
function refStars(ab, ra, de, rad) { const u = new Uint8Array(ab), dv = new DataView(ab), o = []; let k = 720; const c = Math.cos(de * R);
  for (let B = 0; B < 180; B++) { const n = dv.getUint32(B * 4, true); if (B - 89 < de - rad || B - 90 > de + rad) { k += n * 7; continue; }
    for (let i = 0; i < n; i++, k += 7) { const r = (u[k] | u[k + 1] << 8 | u[k + 2] << 16) / 16777216 * 360, d = B - 90 + (u[k + 3] | u[k + 4] << 8) / 65535, dx = ((r - ra + 540) % 360 - 180) * c; if (dx * dx + (d - de) ** 2 < rad * rad) o.push({ ra: r, de: d, v: 9 + u[k + 5] / 200 }); } }
  return o; }
// flat map of the sky around a point, in degrees (x east, y north)
const flat = (ra, de, a0, d0) => { const a = (ra - a0) * R, d = de * R, z = d0 * R, c = Math.sin(z) * Math.sin(d) + Math.cos(z) * Math.cos(d) * Math.cos(a); return c < .5 ? null : [Math.cos(d) * Math.sin(a) / c / R, (Math.cos(z) * Math.sin(d) - Math.sin(z) * Math.cos(d) * Math.cos(a)) / c / R]; };
function brightStars(ab, ra, de, rad) { const dv = new DataView(ab), o = [], c = Math.cos(de * R); for (let i = 0; i + 6 <= ab.byteLength; i += 6) { const d = dv.getInt16(i + 2, true) / 32767 * 90; if (Math.abs(d - de) > rad) continue; const r = dv.getUint16(i, true) / 65536 * 360, dx = ((r - ra + 540) % 360 - 180) * c; if (dx * dx + (d - de) ** 2 < rad * rad) o.push({ ra: r, de: d, v: dv.getUint8(i + 4) / 25 - 2 }); } return o; }
function fromHeader(H) { // the telescope's own plate solve
  if (H.CRVAL1 == null || H.CD1_1 == null) return null; const dt = H.CD1_1 * H.CD2_2 - H.CD1_2 * H.CD2_1, P = (k, u, v) => { let s = 0; for (let p = 0; p <= 3; p++) for (let q = 0; p + q <= 3; q++) s += (+H[k + '_' + p + '_' + q] || 0) * u ** p * v ** q; return s; };
  return { px: (ra, de) => { const f = flat(ra, de, H.CRVAL1, H.CRVAL2); if (!f) return null; const u = (H.CD2_2 * f[0] - H.CD1_2 * f[1]) / dt, v = (-H.CD2_1 * f[0] + H.CD1_1 * f[1]) / dt; return [H.CRPIX1 + u + P('AP', u, v) - 1, H.CRPIX2 + v + P('BP', u, v) - 1]; }, sky: d => Math.atan2(H.CD2_1 * Math.cos(d) + H.CD2_2 * Math.sin(d), H.CD1_1 * Math.cos(d) + H.CD1_2 * Math.sin(d)) }; }
function solve(S, ref, a0, d0, scale, w, h) { // no plate solve in the file: match pairs of bright stars to the map; the scale is known, the turn and shift are not
  const D = S.slice().sort((a, b) => b.F - a.F).slice(0, 26), k = 3600 / scale, C = ref.map(s => { const f = flat(s.ra, s.de, a0, d0); return f && { x: f[0] * k, y: f[1] * k, v: s.v }; }).filter(Boolean).sort((a, b) => a.v - b.v).slice(0, 90);
  const pairs = []; for (let i = 0; i < C.length; i++) for (let j = 0; j < C.length; j++) if (i !== j) { const l = Math.hypot(C[i].x - C[j].x, C[i].y - C[j].y); if (l > 250 && l < 2000) pairs.push([l, i, j]); } pairs.sort((a, b) => a[0] - b[0]);
  const find = l => { let a = 0, b = pairs.length; while (a < b) { const m = (a + b) >> 1; if (pairs[m][0] < l) a = m + 1; else b = m; } return a; };
  let best = null, tries = 0;
  const all = S.slice().sort((a, b) => b.F - a.F).slice(0, 160), cell = new Map(); all.forEach(s => { const q = (s.x >> 3) + ',' + (s.y >> 3); (cell.get(q) || cell.set(q, []).get(q)).push(s); });
  const near = (x, y, r) => { const X = x >> 3, Y = y >> 3; let b = null, bd = r * r; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of cell.get((X + i) + ',' + (Y + j)) || []) { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < bd) { bd = d; b = s; } } return b; };
  for (let i = 0; i < Math.min(D.length, 16); i++) for (let j = i + 1; j < D.length; j++) { const l = Math.hypot(D[i].x - D[j].x, D[i].y - D[j].y); if (l < 250) continue; const tol = 2 + l * .004;
    for (let q = find(l - tol); q < pairs.length && pairs[q][0] < l + tol; q++) { const A = C[pairs[q][1]], B = C[pairs[q][2]];
      for (const fl of [-1, 1]) { if (++tries > 4e5) return best; const t = Math.atan2(D[j].y - D[i].y, D[j].x - D[i].x) - Math.atan2(B.y - A.y, fl * (B.x - A.x)), z = pairs[q][0] / l, c = Math.cos(t) / z, s = Math.sin(t) / z, tx = D[i].x - (c * fl * A.x - s * A.y), ty = D[i].y - (s * fl * A.x + c * A.y);
        let hit = 0, inn = 0; for (const p of C) { const x = c * fl * p.x - s * p.y + tx, y = s * fl * p.x + c * p.y + ty; if (x < 60 || y < 60 || x > w - 60 || y > h - 60) continue; inn++; if (near(x, y, 5)) hit++; }
        if ((hit >= 6 && hit > .55 * inn || hit >= 4 && hit >= .8 * inn) && (!best || hit > best.hit)) { best = { hit, inn, c, s, fl, tx, ty, t }; if (hit > .8 * inn && hit >= 9) return best; } } } }
  return best; }
const asMap = (b, a0, d0, scale) => ({ px: (ra, de) => { const f = flat(ra, de, a0, d0), k = 3600 / scale; if (!f) return null; const X = f[0] * k * b.fl, Y = f[1] * k; return [b.c * X - b.s * Y + b.tx, b.s * X + b.c * Y + b.ty]; }, sky: d => Math.atan2(Math.sin(d - b.t), b.fl * Math.cos(d - b.t)) });

const PED = { 'DWARF mini': 4800 }; // the level the camera adds to every pixel, checked against 1-second frames
const r2 = v => v == null || !isFinite(v) ? null : Math.round(v * 100) / 100;
/* t: { ra, dec (degrees), a, b (arcminutes), mag (galaxies), n (frames, if the file doesn't say), kind: 'body' for the Sun, Moon and planets, 'stars' for clusters and single stars, 'glow' for galaxies and nebulae } */
function measure(buf, refs, bright, t) {
  const f = parse(buf); if (!f) return null; t = t || {}; const { H, w, h } = f, g = f.plane(1), n = +H.STACKCNT || +t.n || null, tot = +H.EXPTIME || 0;
  const scale = 206.265 * (+H.XPIXSZ || 0) / (+H.FOCALLEN || Infinity), duo = /duo|dual/i.test(H.FILTER || ''), out = { v: 1, n, tot, sc: r2(scale), duo: duo ? 1 : 0, eq: H.EQMODE ? 1 : 0, end: H['DATE-OBS'] || '' };
  if (t.kind === 'body') return Object.assign(out, body(g, f, w, h, scale));
  const G = grid(g, w, h, 32), df = []; for (let y = Math.round(h * .1); y < h * .9; y += 2) for (let x = Math.round(w * .1); x < w * .9; x += 2) df.push(Math.abs(g[y * w + x] - g[y * w + x + 1])); const noise = grain(df);
  const S = stars(g, w, h, G, noise), ok = S.filter(s => s.fw && s.peak < 48000 && s.F > 0); out.ns = S.length;
  if (ok.length >= 8) { const fw = med(ok.map(s => s.fw)), el = med(ok.map(s => s.el)); out.fw = r2(fw * scale); out.fp = r2(fw); out.el = r2(el);
    // which way the stars are stretched, as an average direction (0 = along the picture's width)
    let cx = 0, cy = 0; ok.forEach(s => { const k = s.el - 1; cx += k * Math.cos(2 * s.pa); cy += k * Math.sin(2 * s.pa); }); out.same = r2(Math.hypot(cx, cy) / ok.reduce((q, s) => q + s.el - 1, 1e-6)); const dir = .5 * Math.atan2(cy, cx); out._dir = dir;
    // the average star, for a close-up: 21 × 21 pixels, brightest = 99
    const B = ok.filter(s => s.peak < 40000).sort((a, b) => b.F - a.F).slice(0, 60), P = new Float32Array(441); B.forEach(s => { for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) { const x = s.x + i - 10, y = s.y + j - 10, X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, q = Y * w + X; if (X < 0 || Y < 0 || X > w - 2 || Y > h - 2) continue; P[j * 21 + i] += ((g[q] * (1 - u) + g[q + 1] * u) * (1 - v) + (g[q + w] * (1 - u) + g[q + w + 1] * u) * v - at(G, w, h, x, y)) / s.F; } });
    let mx = 0; for (const v of P) mx = Math.max(mx, v); out.psf = Array.from(P, v => String.fromCharCode(48 + Math.max(0, Math.min(64, Math.round(Math.sqrt(Math.max(0, v) / mx) * 64))))).join(''); }
  // where the picture points
  const a0 = H.CRVAL1 != null ? H.CRVAL1 : +H.RA || t.ra, d0 = H.CRVAL2 != null ? H.CRVAL2 : +H.DEC || t.dec; let map = fromHeader(H), ref = refs && a0 != null && isFinite(a0) ? refStars(refs, a0, d0, 2.6) : [];
  if (!map && ref.length && scale) { const b = solve(S, ref.concat(bright ? brightStars(bright, a0, d0, 2.6) : []), a0, d0, scale, w, h); if (b) { map = asMap(b, a0, d0, scale); out.sol = b.hit + '/' + b.inn; } }
  if (map && out._dir != null) { const pa = ((map.sky(out._dir) / R % 180) + 180) % 180; out.ew = pa < 30 || pa > 150 ? 1 : pa > 60 && pa < 120 ? 0 : null; } delete out._dir;
  const sub = tot && n ? tot / n : null, ped = PED[H.TELESCOP], skyL = pct(G.L, .2);
  let zp = null; if (map && sub) for (const cap of [48000, 60000]) { const z = []; for (const s of ref) { const q = map.px(s.ra, s.de); if (!q || q[0] < 60 || q[1] < 60 || q[0] > w - 60 || q[1] > h - 60) continue; let b = null; for (const k of S) if (k.fw && Math.hypot(k.x - q[0], k.y - q[1]) < 4.5 && (!b || k.F > b.F)) b = k; if (b && b.peak < cap) z.push(s.v + 2.5 * Math.log10(b.F / sub)); }
    if (z.length >= 3) { zp = med(z); out.nz = z.length; out.ez = r2(1.4826 * med(z.map(v => Math.abs(v - zp)))); break; } }
  // grain, on patches about 12 arcseconds wide (3 pixels), which is what the eye judges
  const B3 = []; for (let y = Math.round(h * .08); y < h * .92 - 6; y += 6) for (let x = Math.round(w * .08); x < w * .92 - 6; x += 6) { let p = 0, q = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { p += g[(y + j) * w + x + i]; q += g[(y + j) * w + x + i + 3]; } B3.push(Math.abs(p - q) / 9); } const s3 = grain(B3); out.s3 = r2(s3);
  if (zp != null) { out.zp = r2(zp); if (ped && skyL > ped + 2) out.sky = r2(zp - 2.5 * Math.log10((skyL - ped) / sub / (scale * scale)));
    out.lim = r2(zp - 2.5 * Math.log10(5 * 3 * s3 * Math.sqrt(Math.PI) * Math.max(1.5, (out.fp || 3.3) * .85) / sub)); }
  // how far the target's faint parts stand out of that grain
  if (t.kind === 'glow' && t.a) { const c = map && t.ra != null ? map.px(t.ra, t.dec) : [w / 2, h / 2], cs = 8, rad = Math.max(10, t.a / 2 * 60 / scale), cw = Math.floor(w / cs), chh = Math.floor(h / cs), inn = [], outn = [];
    if (c && c[0] > -rad && c[0] < w + rad) { for (let j = 1; j < chh - 1; j++) for (let i = 1; i < cw - 1; i++) { const X = i * cs + 4, Y = j * cs + 4, d = Math.hypot(X - c[0], Y - c[1]); if (X < w * .05 || X > w * .95 || Y < h * .05 || Y > h * .95) continue; const inside = d < rad; if (!inside && d < rad * 1.2) continue; const v = []; for (let y = 0; y < cs; y++) for (let x = 0; x < cs; x++) v.push(g[(j * cs + y) * w + i * cs + x]); (inside ? inn : outn).push([X / w - .5, Y / h - .5, pct(v, .4)]); }
      // the sky under the target: a tilted plane through the empty sky around it, or the darkest part of the frame when the target fills it
      let sky; if (outn.length > .15 * cw * chh) { let L = outn, co = [med(L.map(q => q[2])), 0, 0]; for (let it = 0; it < 4; it++) { const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [0, 0, 0]; for (const q of L) { const e = [1, q[0], q[1]]; for (let u = 0; u < 3; u++) { B[u] += e[u] * q[2]; for (let v = 0; v < 3; v++) A[u][v] += e[u] * e[v]; } } const D = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]), d0 = D(A); if (!d0) break; co = [0, 1, 2].map(k => D(A.map((rw, u) => rw.map((v, z) => z === k ? B[u] : v))) / d0); const rs = L.map(q => q[2] - co[0] - co[1] * q[0] - co[2] * q[1]), sd = med(rs.map(Math.abs)) * 1.4826 || 1; L = L.filter((_, z) => rs[z] < 2 * sd && rs[z] > -3 * sd); if (L.length < 40) break; }
        sky = q => co[0] + co[1] * q[0] + co[2] * q[1]; } else { const k = pct(inn.concat(outn).map(q => q[2]), .08); sky = () => k; }
      const area = Math.PI / 4 * t.a * (t.b || t.a) * 3600 / (scale * cs) ** 2, k = Math.max(4, Math.min(inn.length, Math.round(area))), top = Float32Array.from(inn.map(q => q[2] - sky(q))).sort().slice(-k);
      if (inn.length) { let v = med(top) / s3;
        // glow left in a corner can pass for a big galaxy, so don't claim more light than the galaxy is known to give
        if (t.mag != null && zp != null && sub) v = Math.min(v, .6 * Math.pow(10, .4 * (zp - t.mag - 2.5 * Math.log10(Math.PI / 4 * t.a * (t.b || t.a) * 3600))) * scale * scale * sub / s3);
        out.snr = r2(v); } } }
  const lo = pct(G.L, .1), hi = pct(G.L, .9); out.un = ped ? r2((hi - lo) / Math.max(1, lo - ped)) : null;
  return out;
}
function body(g, f, w, h, scale) { // the Sun, the Moon, a planet: burnt parts, how crisp the edge is, how many pixels it covers
  const r = f.plane(0), b = f.plane(2), base = med(g.filter((_, i) => i % 11 === 0)); let mx = 0; for (const v of g) if (v > mx) mx = v;
  const lit = []; for (let i = 0; i < g.length; i++) if (g[i] > base + (mx - base) * .2) lit.push(g[i]); const top = pct(lit, .9), full = top - base, thr = base + full * .3, W = []; let disc = 0, burnt = 0;
  for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) { const i = y * w + x; if (g[i] < thr) continue; disc++; if (g[i] > 62000 || r[i] > 62000 && b[i] > 62000) burnt++;
    if (y % 2 || x < 12 || y < 12 || x > w - 13 || y > h - 13) continue; const gx = (g[i + 1] - g[i - 1]) / 2, gy = (g[i + w] - g[i - w]) / 2, m = Math.hypot(gx, gy); if (m < full * .04) continue; const ux = gx / m, uy = gy / m, inV = g[Math.round(y + uy * 6) * w + Math.round(x + ux * 6)] - base, outV = g[Math.round(y - uy * 6) * w + Math.round(x - ux * 6)] - base; if (outV > .12 * inV || inV < full * .35) continue; W.push((inV - outV) / m); }
  return { dia: r2(Math.sqrt(4 * disc / Math.PI)), burnt: disc ? Math.round(burnt / disc * 1000) / 10 : null, edge: W.length > 60 ? r2(pct(W, .2) * scale) : null };
}
/* ---------- how bright is a variable star? Its green light against comparison stars of known brightness in the same picture, the way the AAVSO asks.
   L: stars to look for, each { id, ra, de (degrees), c: [[name, ra, de, V, chart label], ...] }. Magnitudes are plain green (TG) on the V scale of the comparison stars */
function aper(a, w, h, x, y, r) { const ring = [], R = Math.ceil(r + 9), X0 = Math.round(x), Y0 = Math.round(y); if (X0 < R || Y0 < R || X0 >= w - R || Y0 >= h - R) return null;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(X0 + i - x, Y0 + j - y); if (d > r + 3 && d < r + 9) ring.push(a[(Y0 + j) * w + X0 + i]); }
  const b = med(ring), sd = 1.4826 * med(ring.map(v => Math.abs(v - b))); let F = 0, pk = 0;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const k = Math.max(0, Math.min(1, r + .5 - Math.hypot(X0 + i - x, Y0 + j - y))); if (!k) continue; const v = a[(Y0 + j) * w + X0 + i]; F += k * (v - b); if (v > pk) pk = v; }
  return { F, pk, e: sd * Math.sqrt(Math.PI) * r }; }
const FULL = 42000; // above this a star starts to burn out in a Dwarf stack, and reads too faint
function vary(buf, refs, bright, L) {
  const f = parse(buf); if (!f) return { why: 'file' }; const { H, w, h } = f; if (+H.RESTACK) return { why: 'restack' }; if (/duo|dual/i.test(H.FILTER || '')) return { why: 'duo' };
  const g = f.plane(1), scale = 206.265 * (+H.XPIXSZ || 0) / (+H.FOCALLEN || Infinity), a0 = H.CRVAL1 != null ? H.CRVAL1 : +H.RA, d0 = H.CRVAL2 != null ? H.CRVAL2 : +H.DEC; if (!scale || !isFinite(a0) || !isFinite(d0)) return { why: 'where' };
  const near = L.filter(s => { const q = flat(s.ra, s.de, a0, d0); return q && Math.hypot(q[0], q[1]) < 1.6; }), out = { v: 1, end: H['DATE-OBS'] || '', tot: +H.EXPTIME || 0, n: +H.STACKCNT || null, gain: H.GAIN == null ? null : +H.GAIN, stars: [] }; if (!near.length) return out;
  const G = grid(g, w, h, 32), df = []; for (let y = Math.round(h * .1); y < h * .9; y += 2) for (let x = Math.round(w * .1); x < w * .9; x += 2) df.push(Math.abs(g[y * w + x] - g[y * w + x + 1]));
  const S = stars(g, w, h, G, grain(df)); let map = fromHeader(H); if (!map) { const b = solve(S, refStars(refs, a0, d0, 2.6).concat(bright ? brightStars(bright, a0, d0, 2.6) : []), a0, d0, scale, w, h); if (b) map = asMap(b, a0, d0, scale); } if (!map) return { ...out, why: 'map' };
  const fw = S.filter(s => s.fw && s.peak < 40000).map(s => s.fw), r = Math.max(3.5, Math.min(7, 1.45 * (fw.length ? med(fw) : 2.8))), at2 = (ra, de) => { const q = map.px(ra, de); if (!q || q[0] < 20 || q[1] < 20 || q[0] > w - 20 || q[1] > h - 20) return null; let b = null, bd = 7; for (const s of S) { const d = Math.hypot(s.x - q[0], s.y - q[1]); if (d < bd) { bd = d; b = s; } } return { q, s: b }; };
  // light from a close neighbour that would spill into the measuring circle
  const spill = s => { let k = 0; for (const o of S) { if (o === s) continue; const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < r * 2.6) k += o.F / s.F * (d < r ? 1 : .35); } return k; };
  for (const v of near) { const p = at2(v.ra, v.de); if (!p) continue; const o = { id: v.id, x: r2(p.q[0]), y: r2(p.q[1]) }, C = [];
    for (const [nm, ra, de, V, lab] of v.c) { const q = at2(ra, de); if (!q || !q.s) continue; const m = aper(g, w, h, q.s.x, q.s.y, r); if (!m || m.F <= 0 || m.pk > FULL || spill(q.s) > .05 || m.e / m.F > .08) continue; C.push({ nm, lab, V, m: -2.5 * Math.log10(m.F), x: q.s.x, y: q.s.y }); }
    if (C.length < 3) { o.why = 'comps'; out.stars.push(o); continue; }
    const m = p.s ? aper(g, w, h, p.s.x, p.s.y, r) : aper(g, w, h, p.q[0], p.q[1], r); if (!m) continue; const im = m.F > 0 ? -2.5 * Math.log10(m.F) : null, z0 = med(C.map(c => c.V - c.m)), rough = im == null ? 99 : im + z0;
    if (m.pk > FULL) { out.stars.push({ ...o, why: 'burnt', mag: r2(rough) }); continue; }
    if (!p.s || m.F < 4 * m.e) { out.stars.push({ ...o, why: 'faint', lim: r2(z0 - 2.5 * Math.log10(4 * m.e)) }); continue; }
    // the check star: the comparison star closest in brightness, kept out of the sum and measured like the target
    const K = C.slice().sort((a, b) => Math.abs(a.V - rough) - Math.abs(b.V - rough))[0]; let E = C.filter(c => c !== K).sort((a, b) => Math.abs(a.V - rough) - Math.abs(b.V - rough)).slice(0, 10), z = med(E.map(c => c.V - c.m)); const mad = 1.4826 * med(E.map(c => Math.abs(c.V - c.m - z)));
    if (E.length > 4) { E = E.filter(c => Math.abs(c.V - c.m - z) < Math.max(.12, 3 * mad)); z = med(E.map(c => c.V - c.m)); } const sd = E.length > 1 ? Math.sqrt(E.reduce((q, c) => q + (c.V - c.m - z) ** 2, 0) / (E.length - 1)) : .1, k3 = q => Math.round(q * 1000) / 1000, sp = spill(p.s);
    out.stars.push({ ...o, x: r2(p.s.x), y: r2(p.s.y), mag: k3(im + z), err: k3(Math.hypot(sd, 1.0857 * m.e / m.F, .01)), nc: E.length, k: [K.nm, K.lab, K.V, k3(K.m + z)], near: sp > .04 ? r2(sp) : undefined, cs: E.concat(K).map(c => [Math.round(c.x), Math.round(c.y), c.lab]) }); }
  // a small picture around the first star, for the finder: 240 x 150 pixels, stretched
  const s0 = out.stars[0]; if (s0) { const W = 240, Hh = 150, x0 = Math.round(Math.max(0, Math.min(w - W * 2, s0.x - W))), y0 = Math.round(Math.max(0, Math.min(h - Hh * 2, s0.y - Hh))), sky = med(G.L), sg = grain(df), px = new Uint8Array(W * Hh); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = (y0 + y * 2) * w + x0 + x * 2, v = (Math.max(g[i], g[i + 1], g[i + w], g[i + w + 1]) - at(G, w, h, x0 + x * 2, y0 + y * 2)) / sg - 2; px[y * W + x] = Math.max(0, Math.min(255, 62 * Math.asinh(Math.max(0, v) / 6))); } out.cut = { x: x0, y: y0, w: W, h: Hh, k: 2, px }; }
  return out; }
/* ---------- star colours, for the Learn projects. The camera's blue and red become B-V using stars in the same picture whose colours are known.
   col: colour-stars.bin (ra, dec, magnitude, B-V; 8 bytes each, sorted by dec). hot: [[name, ra, de], ...] stars to look for.
   mem: a cluster's stars from Gaia, [ra*1e4, de*1e4, G*100, (BP-RP)*100, ...] */
const SLOPE = .83, SLOPEG = .66, BURNT = 50000; // SLOPE: camera colour against B-V, from 60 left-out tests on Dwarf mini stacks; SLOPEG: the same against Gaia's BP-RP
function colStars(ab, ra, de, rad) { const u = new Uint8Array(ab), n = u.length >> 3, dc = i => (u[i * 8 + 3] | u[i * 8 + 4] << 8 | u[i * 8 + 5] << 16) / 16777215 * 180 - 90, c = Math.cos(de * R), o = []; let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; if (dc(m) < de - rad) a = m + 1; else b = m; }
  for (let i = a; i < n; i++) { const d = dc(i); if (d > de + rad) break; const r = (u[i * 8] | u[i * 8 + 1] << 8 | u[i * 8 + 2] << 16) / 16777215 * 360, dx = ((r - ra + 540) % 360 - 180) * c; if (dx * dx + (d - de) ** 2 < rad * rad) o.push({ ra: r, de: d, v: 6 + u[i * 8 + 6] / 50, bv: (u[i * 8 + 7] << 24 >> 24) / 60 }); } return o; }
// geo: only where the known stars are and how wide stars look, so any filter will do
function colours(buf, refs, bright, col, hot, mem, geo) {
  const f = parse(buf); if (!f) return { why: 'file' }; const { H, w, h } = f; if (+H.RESTACK) return { why: 'restack' }; if (!geo && /duo|dual/i.test(H.FILTER || '')) return { why: 'duo' };
  const P = [0, 1, 2].map(f.plane), g = P[1], scale = 206.265 * (+H.XPIXSZ || 0) / (+H.FOCALLEN || Infinity), a0 = H.CRVAL1 != null ? H.CRVAL1 : +H.RA, d0 = H.CRVAL2 != null ? H.CRVAL2 : +H.DEC; if (!scale || !isFinite(a0) || !isFinite(d0)) return { why: 'where' };
  const G = P.map(p => grid(p, w, h, 32)), df = []; for (let y = Math.round(h * .1); y < h * .9; y += 2) for (let x = Math.round(w * .1); x < w * .9; x += 2) df.push(Math.abs(g[y * w + x] - g[y * w + x + 1])); const nz = grain(df);
  const S = stars(g, w, h, G[1], nz); let map = fromHeader(H); if (!map) { const b = solve(S, refStars(refs, a0, d0, 2.6).concat(brightStars(bright, a0, d0, 2.6)), a0, d0, scale, w, h); if (b) map = asMap(b, a0, d0, scale); } if (!map) return { why: 'map' };
  const fw = S.filter(s => s.fw && s.peak < 40000).map(s => s.fw), r = Math.max(4, Math.min(8, 1.7 * (fw.length ? med(fw) : 2.8)));
  for (const s of S) { const m = P.map(p => aper(p, w, h, s.x, s.y, r)); if (m.some(z => !z || z.F <= 0)) continue; s.burnt = Math.max(...m.map(z => z.pk)) > BURNT; s.e = 1.0857 * Math.hypot(m[0].e / m[0].F, m[2].e / m[2].F); s.c = -2.5 * Math.log10(m[2].F / m[0].F); s.g = -2.5 * Math.log10(m[1].F); }
  // two stars in one circle spoil both colours
  for (const s of S) for (const o of S) if (o !== s && Math.abs(o.x - s.x) < r * 2 && Math.hypot(o.x - s.x, o.y - s.y) < r * 1.8 && o.F > .1 * s.F) s.pair = true;
  const at2 = (ra, de, d1) => { const q = map.px(ra, de); if (!q || !(q[0] > 20 && q[1] > 20 && q[0] < w - 20 && q[1] < h - 20)) return null; let b = null, bd = d1 || 6; for (const s of S) { const d = Math.hypot(s.x - q[0], s.y - q[1]); if (d < bd) { bd = d; b = s; } } return b; };
  const good = s => s.c != null && !s.burnt && !s.pair && s.e < .06, out = { v: 1, w, h, tot: +H.EXPTIME || 0 };
  const K = colStars(col, a0, d0, 2.6), Z = []; for (const k of K) { const s = at2(k.ra, k.de); if (!s) continue; s.v = k.v; s.bv = k.bv; s.ra = k.ra; s.de = k.de; if (good(s) && k.bv > -.3 && k.bv < 1.8) Z.push(s.c - SLOPE * k.bv); }
  if (geo) { out.known = S.filter(s => s.ra != null && s.peak < 60000).map(s => ({ x: r2(s.x), y: r2(s.y), ra: s.ra, de: s.de, v: s.v })); out.fw = fw.length > 7 ? r2(med(fw)) : null; out.pxs = +H.XPIXSZ; out.fl = +H.FOCALLEN; }
  else if (Z.length > 2) { const z = med(Z), sd = 1.4826 * med(Z.map(v => Math.abs(v - z))); out.z = r2(z); out.nk = Z.length; out.sd = r2(sd / SLOPE); out.stars = S.filter(s => good(s) && (s.c - z) / SLOPE > -.5 && (s.c - z) / SLOPE < 2.2).map(s => ({ x: Math.round(s.x), y: Math.round(s.y), bv: r2((s.c - z) / SLOPE), e: r2(s.e / SLOPE), k: s.bv, v: s.v }));
    out.hot = (hot || []).map(q => { const s = at2(q[1], q[2]); return s && good(s) ? { n: q[0], x: Math.round(s.x), y: Math.round(s.y), bv: r2((s.c - z) / SLOPE) } : null; }).filter(Boolean); }
  else out.why = 'known';
  if (mem) { const M = [], all = []; for (let i = 0; i < mem.length; i += 4) { const s = at2(mem[i] / 1e4, mem[i + 1] / 1e4, 5); if (!s || s.c == null) continue; const o = { x: Math.round(s.x), y: Math.round(s.y), G: mem[i + 2] / 100, C: mem[i + 3] / 100, b: s.burnt, s }; all.push(o); if (!s.burnt && !s.pair && s.e < .1) M.push(o); }
    if (M.length > 9) { const zc = med(M.map(o => o.s.c - SLOPEG * o.C)), zg = med(M.map(o => o.G - o.s.g)); out.mem = M.map(o => ({ x: o.x, y: o.y, g: r2(o.s.g + zg), c: r2((o.s.c - zc) / SLOPEG) })); out.lost = all.filter(o => o.b).length; } }
  // the picture itself: half size, sky taken off, white balance from the known stars, faint light lifted
  const W = w >> 1, Hh = h >> 1, px = new Uint8ClampedArray(W * Hh * 4), bal = out.z != null ? Math.pow(10, .2 * (out.z + SLOPE * .6)) : 1, gain = [1 / bal, 1, bal]; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, i = y * 2 * w + x * 2; let v = P.map((p, k) => Math.max(0, ((p[i] + p[i + 1] + p[i + w] + p[i + w + 1]) / 4 - at(G[k], w, h, x * 2, y * 2)) * gain[k])); const L = (v[0] + v[1] + v[2]) / 3, q = L ? Math.asinh(L / (nz * 5)) / L / 5.2 : 0; for (let k = 0; k < 3; k++) px[o + k] = 14 + 241 * v[k] * q; px[o + 3] = 255; } out.pic = { w: W, h: Hh, px };
  return out; }
// the Moon's outline: a circle through its sunlit edge, the half circle where the light falls off hardest
const circle = Q => { const N = Q.length; let a = 0, c = 0; for (const q of Q) { a += q[0]; c += q[1]; } a /= N; c /= N; let uu = 0, vv = 0, uv = 0, uz = 0, vz = 0, sz = 0; for (const q of Q) { const u = q[0] - a, v = q[1] - c, z = u * u + v * v; uu += u * u; vv += v * v; uv += u * v; uz += u * z; vz += v * z; sz += z; } const d = uu * vv - uv * uv, p = (uz * vv - vz * uv) / 2 / d, s = (vz * uu - uz * uv) / 2 / d; return [a + p, c + s, Math.sqrt(p * p + s * s + sz / N)]; };
function moon(buf) { const f = parse(buf); if (!f) return { why: 'file' }; const { H, w, h } = f, g = f.plane(1), so = Float32Array.from(g).sort(), bg = so[w * h * .3 | 0], hi = so[w * h * .95 | 0], th = bg + (hi - bg) * .25; let X = 0, Y = 0, n = 0; for (let i = 0; i < w * h; i++) if (g[i] > th) { X += i % w; Y += i / w | 0; n++; }
  if (hi < bg + 500 || n < 2000) return { why: 'faint' }; let cx = X / n, cy = Y / n, r = Math.sqrt(n / Math.PI), best = null, arc = 0; const bl = (x, y) => { const a = Math.floor(x), c = Math.floor(y), u = x - a, v = y - c; if (a < 0 || c < 0 || a > w - 2 || c > h - 2) return NaN; const i = c * w + a; return (g[i] * (1 - u) + g[i + 1] * u) * (1 - v) + (g[i + w] * (1 - u) + g[i + w + 1] * u) * v; };
  for (let it = 0; it < 6; it++) { const P = [], lo = it ? .9 : .6, up = it ? 1.08 : 1.5; for (let k = 0; k < 720; k++) { const t = k / 720 * 6.283185, c = Math.cos(t), s = Math.sin(t), V = []; for (let q = r * lo; q < r * up; q += .5) V.push(bl(cx + c * q, cy + s * q)); let b0 = 0, bi = 0; for (let i = 6; i < V.length - 6; i++) { const d = V[i - 4] - V[i + 4]; if (d > b0) { b0 = d; bi = i; } } if (!bi) continue; const inn = V[bi - 6], out = V[bi + 6], l = (inn + out) / 2; for (let i = bi - 6; i < bi + 6; i++) if (V[i] >= l && V[i + 1] < l) { const q = r * lo + .5 * (i + (V[i] - l) / (V[i] - V[i + 1])); P.push([cx + c * q, cy + s * q, inn - out, k]); break; } }
    best = null; for (let a = 0; a < 720; a += 20) { let Q = P.filter(q => (q[3] - a + 720) % 720 < 340); if (Q.length < 300) continue; const con = Q.reduce((s, q) => s + q[2], 0); if (best && con <= best.con) continue; let c = circle(Q); for (let z = 0; z < 3; z++) { const T = Q.filter(q => Math.abs(Math.hypot(q[0] - c[0], q[1] - c[1]) - c[2]) < (it < 3 ? 4 : 1)); if (T.length < 150) break; Q = T; c = circle(Q); } best = { con, c, a: a / 2, rms: Math.sqrt(Q.reduce((s, q) => s + (Math.hypot(q[0] - c[0], q[1] - c[1]) - c[2]) ** 2, 0) / Q.length), n: Q.length }; } if (!best) return { why: 'edge' }; [cx, cy, r] = best.c; }
  if (best.rms > .8 || best.n < 200) return { why: 'edge' }; const W = w >> 1, Hh = h >> 1, px = new Uint8ClampedArray(W * Hh * 4), P = [0, 1, 2].map(k => k === 1 ? g : f.plane(k)), Z = P.map(p => { const s = Float32Array.from(p).sort(); return [s[w * h * .3 | 0], s[w * h * .95 | 0]]; }), tone = [1, .965, .91]; /* the Moon is nearly grey, a little warm: each colour is set by its own sky and its own bright ground */ for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, i = y * 2 * w + x * 2; for (let k = 0; k < 3; k++) px[o + k] = 255 * Math.pow(Math.min(1, Math.max(0, (P[k][i] - Z[k][0]) / (Z[k][1] - Z[k][0]) / 1.25)), .6) * tone[k]; px[o + 3] = 255; }
  return { w, h, cx, cy, r, rms: best.rms, arc: best.a, pxs: +H.XPIXSZ, fl: +H.FOCALLEN, end: H['DATE-OBS'] || '', pic: { w: W, h: Hh, px } }; }
// Jupiter and the bright specks beside it. Jupiter itself is burned out, so its middle comes from the outline of its glare; the glare is taken off before the moons are placed
function jupiter(buf) { const f = parse(buf); if (!f) return { why: 'file' }; const { H, w, h } = f, g = f.plane(1), so = Float32Array.from(g).sort(), bg = so[w * h >> 1], top = so[w * h - 1]; if (top < bg + 20000) return { why: 'faint' }; let sx = 0, sy = 0, n = 0; for (let i = 0; i < w * h; i++) if (g[i] > bg + .9 * (top - bg)) { sx += i % w; sy += i / w | 0; n++; } let cx = sx / n, cy = sy / n; const R0 = Math.sqrt(n / Math.PI); if (n < 60 || cx < 60 || cy < 60 || cx > w - 60 || cy > h - 60) return { why: 'edge' };
  sx = sy = n = 0; for (let y = Math.floor(cy - 2 * R0); y <= cy + 2 * R0; y++) for (let x = Math.floor(cx - 2 * R0); x <= cx + 2 * R0; x++) if (g[y * w + x] > bg + .55 * (top - bg) && Math.hypot(x - cx, y - cy) < 1.7 * R0) { sx += x; sy += y; n++; } cx = sx / n; cy = sy / n;
  const M = Math.min(330, Math.floor(Math.min(cx, w - cx, 9999)) - 6), rad = []; const each = f => { for (let y = Math.max(6, Math.floor(cy - M)); y < Math.min(h - 6, cy + M); y++) for (let x = Math.max(6, Math.floor(cx - M)); x < Math.min(w - 6, cx + M); x++) f(x, y); }; each((x, y) => { const q = Math.round(Math.hypot(x - cx, y - cy)); (rad[q] = rad[q] || []).push(g[y * w + x]); }); const md = rad.map(v => med(v)), rs = (x, y) => g[y * w + x] - (md[Math.round(Math.hypot(x - cx, y - cy))] || bg), L = [];
  each((x, y) => { if (Math.hypot(x - cx, y - cy) < 1.9 * R0 + 2) return; const v = rs(x, y); if (v < 1500) return; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { if (!a && !c) continue; const q = rs(x + c, y + a); if (q > v || q === v && (a < 0 || !a && c < 0)) return; } let F = 0, X = 0, Y = 0; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const q = Math.max(0, rs(x + c, y + a)); F += q; X += q * (x + c); Y += q * (y + a); } L.push([X / F - cx, Y / F - cy, F]); });
  L.sort((a, b) => b[2] - a[2]); const spots = L.filter(q => q[2] > .1 * L[0][2]).slice(0, 6); if (spots.length < 2) return { why: 'moons' }; const far = Math.max(...spots.map(q => Math.hypot(q[0], q[1]))), W = Math.min(w, Math.round(far * 2.7)), Hh = Math.min(h, Math.max(Math.round(W * .62), Math.round(2 * Math.max(...spots.map(q => Math.abs(q[1]))) + 60))), x0 = Math.max(0, Math.min(w - W, Math.round(cx - W / 2))), y0 = Math.max(0, Math.min(h - Hh, Math.round(cy - Hh / 2))), px = new Uint8ClampedArray(W * Hh * 4);
  // the glare around Jupiter has Jupiter's own colour, so use it to balance the picture to the cream the eye sees
  const P = [0, 1, 2].map(k => { const p = k === 1 ? g : f.plane(k), b = med(p.filter((_, i) => i % 7 === 0)); let s = 0; for (let y = -40; y <= 40; y++) for (let x = -40; x <= 40; x++) { const q = Math.hypot(x, y); if (q > 2 * R0 && q < 2.8 * R0) s += p[Math.round(cy + y) * w + Math.round(cx + x)] - b; } return { p, b, s }; });
  for (let k = 0; k < 3; k++) { const { p, b } = P[k], z = Math.min(3, Math.max(.3, [1.03, 1, .9][k] * P[1].s / Math.max(1, P[k].s))); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; px[o + k] = 255 * Math.pow(Math.min(1, Math.max(0, (p[(y + y0) * w + x + x0] - b - 120) * z / 20000)), .5); px[o + 3] = 255; } }
  return { cx: cx - x0, cy: cy - y0, spots, pxs: +H.XPIXSZ, fl: +H.FOCALLEN, end: H['DATE-OBS'] || '', w: W, h: Hh, pic: { w: W, h: Hh, px } }; }
root.Measure = { parse, measure, vary, colours, moon, jupiter };
// in the app this file runs as a background worker, so measuring never holds up the screen
if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) root.onmessage = e => { const { id, buf, refs, bright, t, vars, col } = e.data; let m = null, v = null; if (col) { try { m = col.moon ? moon(buf) : col.jup ? jupiter(buf) : colours(buf, refs, bright, col.stars, col.hot, col.mem, col.geo); } catch (x) { } return postMessage({ id, m }); } try { m = measure(buf, refs, bright, t); } catch (x) { } if (vars) try { v = vary(buf, refs, bright, vars); delete v.cut; } catch (x) { } postMessage({ id, m, v }); };
})(typeof window === 'undefined' ? globalThis : window);
