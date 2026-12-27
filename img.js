// Thule image tools: read FITS, TIFF, JPEG and PNG files and enhance astrophotos.
// No dependencies. Exposes window.ThuleImg = { read, prepare, render, defaults, toBlob }.
(function () {
'use strict';
const MAXD = 4096;           // longest side kept in memory
const AN = 900;              // analysis size used for statistics

/* ---------- small helpers ---------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function median(arr) { const a = Float32Array.from(arr).sort(); const n = a.length; return n ? (n & 1 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0; }
function percentile(a, p) { const s = Float32Array.from(a).sort(); return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * s.length)))] || 0; }
const ext = n => (String(n || '').toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';

/* ---------- FITS ---------- */
function fitsHeader(buf) {
  const u8 = new Uint8Array(buf), td = new TextDecoder('latin1'), H = new Map();
  let off = 0;
  for (;;) {
    if (off + 2880 > u8.length) throw new Error('This FITS file is incomplete.');
    const blk = td.decode(u8.subarray(off, off + 2880)); off += 2880;
    let end = false;
    for (let i = 0; i < 36; i++) {
      const c = blk.substr(i * 80, 80), k = c.slice(0, 8).trim();
      if (k === 'END') { end = true; break; }
      if (c[8] === '=' && c[9] === ' ' && !H.has(k)) {
        let v = c.slice(10).trim();
        if (v[0] === "'") { const m = v.match(/^'((?:[^']|'')*)'/); v = m ? m[1].replace(/''/g, "'").trim() : v; }
        else { v = v.split('/')[0].trim(); if (v === 'T') v = true; else if (v === 'F') v = false; else if (v !== '' && !isNaN(+v)) v = +v; }
        H.set(k, v);
      }
    }
    if (end) break;
  }
  return { H, start: off };
}
function debayer(src, w, h, pat) {
  // Bilinear demosaic. pat is like 'RGGB', read left to right, top to bottom over a 2×2 cell.
  const col = [...pat.toUpperCase()].map(c => 'RGB'.indexOf(c));
  const out = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = [0, 0, 0], n = [0, 0, 0], me = col[(y & 1) * 2 + (x & 1)];
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue;
      for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue;
        const c = col[(yy & 1) * 2 + (xx & 1)]; if (c === me && (dx || dy)) continue; s[c] += src[yy * w + xx]; n[c]++; } }
    const o = (y * w + x) * 3;
    for (let c = 0; c < 3; c++) out[o + c] = c === me ? src[y * w + x] : n[c] ? s[c] / n[c] : 0;
  }
  return out;
}
const sexa = (v, hours) => { if (typeof v === 'number') return v; const m = String(v || '').trim().match(/^([+-]?)(\d+)[: h°d ]+(\d+)[: m′' ]+([\d.]+)/); if (!m) return null; const d = (+m[2] + +m[3] / 60 + +m[4] / 3600) * (m[1] === '-' ? -1 : 1); return hours ? d * 15 : d; };
function readFITS(buf) {
  const { H, start } = fitsHeader(buf);
  if (H.get('SIMPLE') !== true) throw new Error('This doesn’t look like a FITS image.');
  const bp = H.get('BITPIX'), na = H.get('NAXIS') | 0, w = H.get('NAXIS1') | 0, h = H.get('NAXIS2') | 0, d3 = na >= 3 ? H.get('NAXIS3') | 0 : 1;
  if (na < 2 || !w || !h) throw new Error('This FITS file holds no picture.');
  const bz = +H.get('BZERO') || 0, bs = H.has('BSCALE') ? +H.get('BSCALE') : 1, bpp = Math.abs(bp) / 8, n = w * h, planes = d3 >= 3 ? 3 : 1;
  if (start + n * planes * bpp > buf.byteLength) throw new Error('This FITS file looks cut short. Try copying it again.');
  const dv = new DataView(buf, start);
  const rd = bp === 8 ? o => dv.getUint8(o) : bp === 16 ? o => dv.getInt16(o) : bp === 32 ? o => dv.getInt32(o) : bp === -32 ? o => dv.getFloat32(o) : bp === -64 ? o => dv.getFloat64(o) : null;
  if (!rd) throw new Error('This FITS number format (BITPIX ' + bp + ') isn’t supported.');
  const raw = new Float32Array(n * planes);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0, L = n * planes; i < L; i++) { let v = rd(i * bpp) * bs + bz; if (!isFinite(v)) v = 0; raw[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
  // integer data: use the full range of the type, so a dim stack is not blown up; float data: its own range
  if (bp === 16 && bz === 32768) hi = Math.max(hi, 65535);
  if (bp === 8) hi = Math.max(hi, 255);
  lo = Math.min(lo, 0); const sc = hi > lo ? 1 / (hi - lo) : 1;
  let rgb;
  const pat = String(H.get('BAYERPAT') || H.get('COLORTYP') || '').toUpperCase().replace(/[^RGB]/g, '');
  if (planes === 3) { rgb = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = (raw[c * n + i] - lo) * sc; }
  else { for (let i = 0; i < n; i++) raw[i] = (raw[i] - lo) * sc;
    if (pat.length === 4) rgb = debayer(raw, w, h, pat);
    else { rgb = new Float32Array(n * 3); for (let i = 0; i < n; i++) rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = raw[i]; } }
  // FITS rows run bottom to top unless the file says otherwise
  const flip = String(H.get('ROWORDER') || '').toUpperCase() !== 'TOP-DOWN';
  if (flip) { const row = w * 3, t = new Float32Array(row); for (let y = 0; y < h >> 1; y++) { const a = y * row, b = (h - 1 - y) * row; t.set(rgb.subarray(a, a + row)); rgb.copyWithin(a, b, b + row); rgb.set(t, b); } }
  const g = k => H.has(k) ? H.get(k) : null;
  const meta = { object: g('OBJECT'), date: g('DATE-OBS') || g('DATE-AVG') || g('DATE'), sub: g('EXPTIME') ?? g('EXPOSURE'), count: g('STACKCNT') ?? g('NCOMBINE') ?? g('NFRAMES') ?? g('STACKED') ?? g('NSUBEXP'), total: g('LIVETIME') ?? g('TOTALEXP'),
    gain: g('GAIN'), filter: g('FILTER'), scope: g('TELESCOP'), camera: g('INSTRUME'), temp: g('CCD-TEMP') ?? g('SET-TEMP'),
    ra: sexa(g('RA') ?? g('OBJCTRA') ?? g('CRVAL1'), typeof g('RA') !== 'number' && g('OBJCTRA') != null), dec: sexa(g('DEC') ?? g('OBJCTDEC') ?? g('CRVAL2')), bayer: pat || null };
  if (meta.sub != null && meta.count != null && meta.total == null) meta.total = meta.sub * meta.count;
  return { w, h, data: rgb, linear: true, kind: 'fits', bits: Math.abs(bp), meta, header: Object.fromEntries(H) };
}

/* ---------- TIFF (uncompressed; Safari also decodes others natively) ---------- */
function readTIFF(buf) {
  const dv = new DataView(buf), le = dv.getUint16(0) === 0x4949;
  if (!le && dv.getUint16(0) !== 0x4d4d) throw new Error('Not a TIFF');
  const u16 = o => dv.getUint16(o, le), u32 = o => dv.getUint32(o, le);
  const ifd = u32(4), cnt = u16(ifd), T = {};
  const size = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };
  for (let i = 0; i < cnt; i++) {
    const e = ifd + 2 + i * 12, tag = u16(e), type = u16(e + 2), n = u32(e + 4), bytes = (size[type] || 1) * n, at = bytes > 4 ? u32(e + 8) : e + 8;
    const vals = []; for (let j = 0; j < Math.min(n, 65536); j++) vals.push(type === 3 ? u16(at + j * 2) : type === 4 ? u32(at + j * 4) : dv.getUint8(at + j));
    T[tag] = vals;
  }
  const w = T[256][0], h = T[257][0], bps = (T[258] || [8])[0], comp = (T[259] || [1])[0], spp = (T[277] || [1])[0], planar = (T[284] || [1])[0], fmt = (T[339] || [1])[0];
  if (comp !== 1 || !T[273]) throw new Error('compressed');
  const offs = T[273], rps = (T[278] || [h])[0], n = w * h, out = new Float32Array(n * 3), C = Math.min(spp, 3);
  const max = fmt === 3 ? 1 : Math.pow(2, bps) - 1, B = bps / 8;
  const rd = bps === 8 ? o => dv.getUint8(o) : bps === 16 ? o => dv.getUint16(o, le) : bps === 32 ? (fmt === 3 ? o => dv.getFloat32(o, le) : o => dv.getUint32(o, le)) : null;
  if (!rd) throw new Error('bits');
  let fmax = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    for (let c = 0; c < 3; c++) {
      const cc = Math.min(c, C - 1); let o;
      if (planar === 2) { const strips = Math.ceil(h / rps), s = cc * strips + Math.floor(y / rps); o = offs[s] + ((y % rps) * w + x) * B; }
      else { const s = Math.floor(y / rps); o = offs[s] + ((y % rps) * w + x) * spp * B + cc * B; }
      const v = rd(o); out[(y * w + x) * 3 + c] = v; if (v > fmax) fmax = v;
    }
  }
  const sc = 1 / (fmt === 3 ? (fmax || 1) : max); for (let i = 0; i < out.length; i++) out[i] *= sc;
  // a 16-bit TIFF from astro software is usually still linear if its median is very dark
  const L = []; for (let i = 0; i < n; i += Math.max(1, (n / 20000) | 0)) L.push(out[i * 3 + 1]);
  const linear = bps > 8 && median(L) < 0.06;
  return { w, h, data: out, linear, kind: 'tiff', bits: bps, meta: {} };
}

/* ---------- JPEG/PNG/HEIC via the browser ---------- */
function exif(buf) {
  const dv = new DataView(buf), m = {};
  try {
    if (dv.getUint16(0) !== 0xffd8) return m;
    let o = 2;
    while (o < dv.byteLength - 4) {
      const mk = dv.getUint16(o), len = dv.getUint16(o + 2);
      if (mk === 0xffe1 && dv.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = dv.getUint16(t) === 0x4949, u16 = a => dv.getUint16(a, le), u32 = a => dv.getUint32(a, le);
        const str = (a, n) => { let s = ''; for (let i = 0; i < n; i++) { const c = dv.getUint8(a + i); if (!c) break; s += String.fromCharCode(c); } return s.trim(); };
        const walk = (ifd, depth) => {
          const n = u16(t + ifd);
          for (let i = 0; i < n; i++) {
            const e = t + ifd + 2 + i * 12, tag = u16(e), type = u16(e + 2), cnt = u32(e + 4), at = cnt > 4 ? t + u32(e + 8) : e + 8;
            if (tag === 0x8769 && depth < 2) walk(u32(e + 8), depth + 1);
            else if (type === 2) { const v = str(at, cnt); if (tag === 0x9003 || tag === 0x9004) m.dateLocal = m.dateLocal || v; else if (tag === 0x0132) m.dateMod = v; else if (tag === 0x010e) m.object = v || m.object; else if (tag === 0x0110) m.camera = v; else if (tag === 0x010f) m.make = v; }
            else if (tag === 0x829a && type === 5) { const a = t + u32(e + 8); m.sub = u32(a) / u32(a + 4); }
          }
        };
        walk(u32(t + 4), 0);
        break;
      }
      if ((mk & 0xff00) !== 0xff00) break;
      o += 2 + len;
    }
  } catch (e) { /* EXIF is optional */ }
  if (m.dateLocal) { const d = m.dateLocal.match(/(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/); if (d) m.dateLocal = `${d[1]}-${d[2]}-${d[3]}T${d[4]}:${d[5]}`; }
  return m;
}
async function readBrowser(blob, buf) {
  let bmp;
  try { bmp = await createImageBitmap(blob); }
  catch (e) {
    bmp = await new Promise((ok, no) => { const u = URL.createObjectURL(blob), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('This browser can’t open that kind of picture.')); }; im.src = u; });
  }
  let w = bmp.width, h = bmp.height; const s = Math.min(1, MAXD / Math.max(w, h)); w = Math.round(w * s); h = Math.round(h * s);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.drawImage(bmp, 0, 0, w, h); if (bmp.close) bmp.close();
  const px = cx.getImageData(0, 0, w, h).data, n = w * h, out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { out[i * 3] = px[i * 4] / 255; out[i * 3 + 1] = px[i * 4 + 1] / 255; out[i * 3 + 2] = px[i * 4 + 2] / 255; }
  return { w, h, data: out, linear: false, kind: /png/.test(blob.type) ? 'png' : /tif/.test(blob.type) ? 'tiff' : 'jpg', bits: 8, meta: buf ? exif(buf) : {} };
}
function shrink(img) {
  const f = Math.ceil(Math.max(img.w, img.h) / MAXD); if (f <= 1) return img;
  const w = Math.floor(img.w / f), h = Math.floor(img.h / f), out = new Float32Array(w * h * 3), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) s += d[((y * f + j) * img.w + x * f + i) * 3 + c]; out[(y * w + x) * 3 + c] = s / (f * f); }
  return { ...img, w, h, data: out };
}
async function read(file) {
  const e = ext(file.name), buf = await file.arrayBuffer();
  const head = new TextDecoder('latin1').decode(new Uint8Array(buf, 0, Math.min(30, buf.byteLength)));
  let img;
  if (/^SIMPLE  =/.test(head) || /^(fits?|fts)$/.test(e)) img = readFITS(buf);
  else if (/^(tiff?)$/.test(e) || /^(II\*\0|MM\0\*)/.test(head)) { try { img = readTIFF(buf); } catch (x) { img = await readBrowser(file, null); img.kind = 'tiff'; } }
  else img = await readBrowser(file, buf);
  img = shrink(img);
  img.name = file.name;
  return img;
}

/* ---------- enhancement ---------- */
function downsample(img, maxD) {
  const f = Math.max(img.w, img.h) / maxD; if (f <= 1) return img;
  const w = Math.max(1, Math.round(img.w / f)), h = Math.max(1, Math.round(img.h / f)), out = new Float32Array(w * h * 3), d = img.data;
  for (let y = 0; y < h; y++) { const y0 = Math.floor(y * img.h / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * img.h / h));
    for (let x = 0; x < w; x++) { const x0 = Math.floor(x * img.w / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * img.w / w)); let r = 0, g = 0, b = 0, k = 0;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const o = (yy * img.w + xx) * 3; r += d[o]; g += d[o + 1]; b += d[o + 2]; k++; }
      const o = (y * w + x) * 3; out[o] = r / k; out[o + 1] = g / k; out[o + 2] = b / k; } }
  return { w, h, data: out };
}
function solve(A, b) { // Gaussian elimination with partial pivoting
  const n = b.length; A = A.map(r => r.slice()); b = b.slice();
  for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; if (Math.abs(A[i][i]) < 1e-12) return null;
    for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let k = i + 1; k < n; k++) s -= A[i][k] * x[k]; x[i] = s / A[i][i]; } return x;
}
const terms = (x, y, deg) => deg === 2 ? [1, x, y, x * x, x * y, y * y] : deg === 1 ? [1, x, y] : [1];
function fitBackground(a, deg) {
  // Median of each cell in a grid, skip cells holding the target or bright stars, fit a smooth surface per channel.
  const G = 14, gw = G, gh = Math.max(4, Math.round(G * a.h / a.w)), cells = [];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x0 = Math.floor(i * a.w / gw), x1 = Math.floor((i + 1) * a.w / gw), y0 = Math.floor(j * a.h / gh), y1 = Math.floor((j + 1) * a.h / gh);
    const ch = [[], [], []];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * a.w + x) * 3; ch[0].push(a.data[o]); ch[1].push(a.data[o + 1]); ch[2].push(a.data[o + 2]); }
    if (!ch[0].length) continue;
    const m = ch.map(median); cells.push({ x: ((x0 + x1) / 2) / a.w * 2 - 1, y: ((y0 + y1) / 2) / a.h * 2 - 1, m, L: (m[0] + m[1] + m[2]) / 3 });
  }
  const Ls = cells.map(c => c.L), mL = median(Ls), mad = median(Ls.map(v => Math.abs(v - mL))) * 1.4826 || 1e-4;
  let keep = cells.filter(c => c.L <= mL + 1.2 * mad);
  if (deg === 2 && keep.length < 15) deg = 1;
  if (deg === 1 && keep.length < 6) deg = 0;
  const fit = list => [0, 1, 2].map(c => { const nT = terms(0, 0, deg).length, A = Array.from({ length: nT }, () => new Array(nT).fill(0)), b = new Array(nT).fill(0);
    list.forEach(p => { const t = terms(p.x, p.y, deg); for (let i = 0; i < nT; i++) { b[i] += t[i] * p.m[c]; for (let k = 0; k < nT; k++) A[i][k] += t[i] * t[k]; } });
    return solve(A, b) || [median(list.map(p => p.m[c]))].concat(new Array(nT - 1).fill(0)); });
  let co = fit(keep);
  for (let it = 0; it < 2; it++) { // drop cells well above the surface (nebulosity), refit
    const ev = (p, c) => terms(p.x, p.y, deg).reduce((s, t, i) => s + t * co[c][i], 0);
    const res = keep.map(p => (p.m[0] + p.m[1] + p.m[2]) / 3 - (ev(p, 0) + ev(p, 1) + ev(p, 2)) / 3), sd = median(res.map(Math.abs)) * 1.4826 || 1e-4;
    const k2 = keep.filter((p, i) => res[i] < 2 * sd); if (k2.length >= Math.max(6, keep.length * .6)) { keep = k2; co = fit(keep); }
  }
  const evalAt = (x, y, c) => terms(x, y, deg).reduce((s, t, i) => s + t * co[c][i], 0);
  let mn = Infinity; for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) { const v = (evalAt(i / 4 - 1, j / 4 - 1, 0) + evalAt(i / 4 - 1, j / 4 - 1, 1) + evalAt(i / 4 - 1, j / 4 - 1, 2)) / 3; if (v < mn) mn = v; }
  return { deg, co, ped: Math.max(0, mn), keep: keep.length, cells: cells.length };
}
function applyBG(src, bg, wb) {
  const { w, h } = src, out = new Float32Array(src.data.length), d = src.data, deg = bg.deg, co = bg.co, P = bg.ped;
  for (let y = 0; y < h; y++) { const yy = (y + .5) / h * 2 - 1;
    for (let x = 0; x < w; x++) { const xx = (x + .5) / w * 2 - 1, t = terms(xx, yy, deg), o = (y * w + x) * 3;
      for (let c = 0; c < 3; c++) { let m = 0; for (let i = 0; i < t.length; i++) m += t[i] * co[c][i]; out[o + c] = (d[o + c] - m) * wb[c] + P; } } }
  return { w, h, data: out };
}
function prepare(img, opt) {
  opt = opt || {};
  const a = downsample(img, AN);
  const bgFull = fitBackground(a, opt.grad === false ? 0 : 2);
  // star colour: bright but unsaturated pixels, after the background is taken out, should average near white
  const noWB = [1, 1, 1], a1 = applyBG(a, bgFull, noWB), n = a1.w * a1.h, L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = (a1.data[i * 3] + a1.data[i * 3 + 1] + a1.data[i * 3 + 2]) / 3;
  // find star peaks (local maxima well above the sky) and compare each with a ring of sky around it
  const w = a1.w, h = a1.h, D = a1.data, mL = median(L), sL = median(Array.from(L, v => Math.abs(v - mL))) * 1.4826 || 1e-5, sum = [0, 0, 0];
  let k = 0; const R = 4, ring = [[R, 0], [-R, 0], [0, R], [0, -R], [3, 3], [-3, 3], [3, -3], [-3, -3]];
  for (let y = R; y < h - R; y++) for (let x = R; x < w - R; x++) {
    const i = y * w + x, v = L[i]; if (v < mL + 12 * sL) continue;
    let peak = true; for (let dy = -1; dy <= 1 && peak; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && L[i + dy * w + dx] > v) { peak = false; break; }
    if (!peak) continue; const o = i * 3; if (D[o] > .9 || D[o + 1] > .9 || D[o + 2] > .9) continue;
    const bgc = [0, 0, 0]; ring.forEach(([dx, dy]) => { const q = ((y + dy) * w + x + dx) * 3; for (let c = 0; c < 3; c++) bgc[c] += D[q + c] / ring.length; });
    const f = [0, 1, 2].map(c => D[o + c] - bgc[c]); if (f.some(v => v <= 0)) continue;
    const fl = (f[0] + f[1] + f[2]) / 3; if (fl < 6 * sL) continue; // must stand out from nebulosity around it
    for (let c = 0; c < 3; c++) sum[c] += f[c] / fl; k++;
  }
  let wb = [1, 1, 1];
  if (k >= 10) wb = sum.map(s => clamp(Math.sqrt(sum[1] / s), .7, 1.45));
  const a2 = applyBG(a, bgFull, wb); for (let i = 0; i < n; i++) L[i] = (a2.data[i * 3] + a2.data[i * 3 + 1] + a2.data[i * 3 + 2]) / 3;
  const med = median(L), mad = median(Array.from(L, v => Math.abs(v - med))) * 1.4826;
  return { img, bg: bgFull, wb, med, mad, linear: img.linear, cache: new Map() };
}
function defaults(prep) {
  // A finished JPEG keeps roughly its own background level; linear data is brought up to a gentle grey
  const cur = prep.linear ? .16 : clamp(prep.med, .07, .2);
  return { bright: +cur.toFixed(3), color: prep.linear ? 1.35 : 1.15, smooth: prep.linear ? .4 : .2, depth: 0, mono: false, grad: true, flip: false };
}
function boxBlur(src, w, h, r) {
  const out = new Float32Array(src.length), tmp = new Float32Array(src.length), d = 2 * r + 1;
  for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) { let s = 0; for (let x = -r; x <= r; x++) s += src[(y * w + clamp(x, 0, w - 1)) * 3 + c];
    for (let x = 0; x < w; x++) { tmp[(y * w + x) * 3 + c] = s / d; s += src[(y * w + Math.min(w - 1, x + r + 1)) * 3 + c] - src[(y * w + Math.max(0, x - r)) * 3 + c]; } }
  for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[(clamp(y, 0, h - 1) * w + x) * 3 + c];
    for (let y = 0; y < h; y++) { out[(y * w + x) * 3 + c] = s / d; s += tmp[(Math.min(h - 1, y + r + 1) * w + x) * 3 + c] - tmp[(Math.max(0, y - r) * w + x) * 3 + c]; } }
  return out;
}
const mtf = (x, m) => x <= 0 ? 0 : x >= 1 ? 1 : ((m - 1) * x) / ((2 * m - 1) * x - m);
function render(prep, o, maxD) {
  o = { ...defaults(prep), ...(o || {}) };
  const key = maxD || 0; let src = prep.cache.get(key); if (!src) { src = maxD ? downsample(prep.img, maxD) : prep.img; prep.cache.set(key, src); }
  const bg = o.grad === false ? (prep.bg0 || (prep.bg0 = fitBackground(downsample(prep.img, AN), 0))) : prep.bg;
  const lin = applyBG(src, bg, prep.wb), { w, h } = lin, n = w * h, d = lin.data;
  // stretch: clip shadows just below the sky, then a midtone curve that puts the sky at the chosen brightness
  const c0 = Math.max(0, prep.med - 2.8 * Math.max(prep.mad, 1e-5)), xm = clamp((prep.med - c0) / (1 - c0), 1e-6, .99), B = clamp(o.bright, .02, .5);
  const mb = xm * (B - 1) / (2 * B * xm - B - xm);
  const st = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const p = i * 3, r = Math.max(0, (d[p] - c0) / (1 - c0)), g = Math.max(0, (d[p + 1] - c0) / (1 - c0)), b = Math.max(0, (d[p + 2] - c0) / (1 - c0));
    const L = (r + g + b) / 3, Ls = mtf(L, mb), k = L > 1e-7 ? Ls / L : 0;
    let R = r * k, G = g * k, Bb = b * k; const mx = Math.max(R, G, Bb); if (mx > 1) { R /= mx; G /= mx; Bb /= mx; }
    // blend the colour-keeping stretch with a plain per-channel one so star cores stay white
    st[p] = .65 * R + .35 * mtf(r, mb); st[p + 1] = .65 * G + .35 * mtf(g, mb); st[p + 2] = .65 * Bb + .35 * mtf(b, mb);
  }
  // denoise: smooth the faint sky, keep stars and structure; smooth colour noise everywhere
  let out = st;
  if (o.smooth > 0) {
    const r = Math.max(1, Math.round(Math.max(w, h) / 900 * (1 + o.smooth * 2)));
    const bl = boxBlur(boxBlur(st, w, h, r), w, h, r); out = new Float32Array(n * 3);
    const ca = Math.min(1, o.smooth * 1.3);
    for (let i = 0; i < n; i++) { const p = i * 3, Lo = (st[p] + st[p + 1] + st[p + 2]) / 3, Lb = (bl[p] + bl[p + 1] + bl[p + 2]) / 3;
      const a = o.smooth * (1 - sstep(B * 1.1, B * 3.2, Lo)), Ln = Lo + (Lb - Lo) * a;
      for (let c = 0; c < 3; c++) { const co = st[p + c] - Lo, cb = bl[p + c] - Lb; out[p + c] = Ln + co + (cb - co) * ca; } }
  }
  // colour: more saturation in the target, little in the sky, so sky noise doesn't turn into confetti
  // depth: an S-curve pinned at black, white and a pivot just above the sky, so the sky sinks and the target lifts
  const dp = clamp(+o.depth || 0, -1, 1), ex = Math.pow(2, dp * 1.3), pv = clamp(B * 1.6, .08, .6);
  const curve = dp ? v => { v = clamp(v, 0, 1); return v < pv ? pv * Math.pow(v / pv, ex) : 1 - (1 - pv) * Math.pow((1 - v) / (1 - pv), ex); } : v => v;
  const rgba = new Uint8ClampedArray(n * 4), mono = !!o.mono;
  for (let y = 0; y < h; y++) { const yy = o.flip ? h - 1 - y : y;
    for (let x = 0; x < w; x++) { const i = yy * w + x, p = i * 3, q = (y * w + x) * 4;
      const L = .2126 * out[p] + .7152 * out[p + 1] + .0722 * out[p + 2], s = mono ? 0 : 1 + (o.color - 1) * sstep(B * .9, B * 2.6, L);
      const dz = (Math.random() - .5);
      rgba[q] = curve(L + (out[p] - L) * s) * 255 + dz; rgba[q + 1] = curve(L + (out[p + 1] - L) * s) * 255 + dz; rgba[q + 2] = curve(L + (out[p + 2] - L) * s) * 255 + dz; rgba[q + 3] = 255; } }
  return { w, h, rgba };
}
/* ---------- true colour, and trimming the ragged edges a turning frame leaves ---------- */
// how each world looks in natural light (relative R, G, B on screen)
const WORLD = { mercury: [1, .97, .94], venus: [1, .97, .88], moon: [1.045, 1, .945], mars: [1, .72, .52], jupiter: [1, .93, .82], saturn: [1, .92, .74], uranus: [.80, .97, 1], neptune: [.72, .87, 1] };
function trimBox(img) {
  // The frame turns during an alt-az session, so the outer strips are stacked from fewer frames: brighter, darker or noisier, ending in a
  // straight, slightly tilted line. Look for such a line near each side. Nebulae and glows have no straight lines, so they are left alone.
  const a = downsample(img, 480), { w, h, data: d } = a, L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (d[i * 3] + d[i * 3 + 1] + d[i * 3 + 2]) / 3;
  const N = 12, T = 2;
  const side = (len, across, at) => { // len: how deep the picture goes from this side, across: length of the side, at(depth, position)
    const seg = Math.floor(across / N), B = Math.floor(len / 2 / T), lim = Math.floor(len * .15 / T), m = [], q = [];
    for (let b = 0; b < B; b++) { m[b] = []; q[b] = [];
      for (let s = 0; s < N; s++) { const v = [], g = [];
        for (let t = 0; t < T; t++) for (let k = 0; k < seg; k++) { const z = at(b * T + t, s * seg + k); v.push(z); if (k) g.push(Math.abs(z - at(b * T + t, s * seg + k - 1))); }
        m[b][s] = median(v); q[b][s] = median(g); } }
    // how much brightness and grain change across each boundary, next to what the inside of the picture does
    const step = M => { const E = [], inn = []; for (let b = 1; b < B - 1; b++) { E[b] = []; const lo = Math.max(0, b - 2), hi = Math.min(B - 1, b + 1);
      for (let s = 0; s < N; s++) { const e = Math.abs((M[lo][s] + M[b - 1][s]) / 2 - (M[b][s] + M[hi][s]) / 2); E[b][s] = e; if (b > lim) inn.push(e); } } return { E, thr: Math.max(.006, 1.6 * percentile(inn, .97)) }; };
    const A = step(m), Q = step(q), hit = (b, s) => Math.min(4, Math.max(A.E[b][s] / A.thr, Q.E[b][s] / Q.thr));
    let cut = 0;
    for (let k = -3; k <= 3; k += .25) for (let c = -3 * N; c < lim + 3 * N; c++) { let run = 0, sum = 0, deep = 0, gap = 0;
      const done = () => { const k1 = sum / run; if (run >= 4 && k1 > (run > 4 ? 1.4 : 1.5) && (deep * T < len * .08 || k1 > 1.9)) cut = Math.max(cut, (deep + 1) * T); run = sum = deep = gap = 0; };
      for (let s = 0; s < N; s++) { const b = Math.round(c + k * s); if (b < 1 || b > lim) { done(); continue; } const e = hit(b, s); if (e > 1) { run++; sum += e; deep = Math.max(deep, b); gap = 0; } else if (++gap > 1) done(); }
      done(); }
    return cut < len * .012 ? 0 : cut / len; };
  const x0 = side(w, h, (z, k) => L[k * w + z]), x1 = side(w, h, (z, k) => L[k * w + w - 1 - z]), y0 = side(h, w, (z, k) => L[z * w + k]), y1 = side(h, w, (z, k) => L[(h - 1 - z) * w + k]);
  if (!(x0 || x1 || y0 || y1)) return null;
  // keep the picture's shape: trim the longer way to match, evenly, so the target stays near the middle
  const bw = 1 - x0 - x1, bh = 1 - y0 - y1, f = Math.min(bw, bh);
  return [x0 + (bw - f) / 2, y0 + (bh - f) / 2, f, f].map(v => +v.toFixed(4));
}
function cropImg(img, [x, y, bw, bh]) {
  const x0 = Math.round(x * img.w), y0 = Math.round(y * img.h), w = Math.min(img.w - x0, Math.round(bw * img.w)), h = Math.min(img.h - y0, Math.round(bh * img.h)), out = new Float32Array(w * h * 3);
  for (let j = 0; j < h; j++) out.set(img.data.subarray(((y0 + j) * img.w + x0) * 3, ((y0 + j) * img.w + x0 + w) * 3), j * w * 3);
  return { ...img, w, h, data: out };
}
const boxOf = prep => prep.box === undefined ? (prep.box = trimBox(prep.img)) : prep.box;
function trimmed(prep) { if (!boxOf(prep)) return prep; if (!prep.tp) { prep.tp = prepare(cropImg(prep.img, prep.box)); prep.tp.box = null; prep.tp.subj = prep.subj; } return prep.tp; }
function discMean(a) { // mean colour of a bright disc on black, leaving out burnt and edge pixels
  const n = a.w * a.h, d = a.data; let s, k;
  const run = (lo, hi) => { s = [0, 0, 0]; k = 0; for (let i = 0; i < n; i++) { const m = Math.max(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]); if (m < lo || m > hi) continue; for (let c = 0; c < 3; c++) s[c] += d[i * 3 + c]; k++; } };
  run(.25, .94); if (k < 12) run(.12, .985); return k ? s.map(v => v / k) : null;
}
function starGain(a) { // the average star in a field is a little warmer than white, like the Sun: how far off is this picture?
  const { w, h, data: D } = a, n = w * h, L = new Float32Array(n), sky = [0, 1, 2].map(c => { const v = []; for (let i = 0; i < n; i += 3) v.push(D[i * 3 + c]); return percentile(v, .3); });
  for (let i = 0; i < n; i++) L[i] = (D[i * 3] + D[i * 3 + 1] + D[i * 3 + 2]) / 3;
  const med = median(L), sd = median(Array.from(L, v => Math.abs(v - med))) * 1.4826 || .003, R = 5, rat = [[], []];
  for (let y = R; y < h - R; y++) for (let x = R; x < w - R; x++) { const i = y * w + x, v = L[i]; if (v < med + 8 * sd || v < med + .06) continue;
    let pk = true; for (let dy = -1; dy <= 1 && pk; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && L[i + dy * w + dx] > v) { pk = false; break; } if (!pk) continue;
    // add up a small box, less the ring around it, so one coloured noise pixel doesn't decide
    const f = [0, 0, 0], ring = [0, 0, 0]; let hot = false, k = 0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const q = (i + dy * w + dx) * 3, e = Math.max(Math.abs(dx), Math.abs(dy));
      if (e <= 2) { for (let c = 0; c < 3; c++) { f[c] += D[q + c]; if (D[q + c] > .93) hot = true; } } else if (e === R) { k++; for (let c = 0; c < 3; c++) ring[c] += D[q + c]; } }
    if (hot) continue; for (let c = 0; c < 3; c++) f[c] -= ring[c] / k * 25; if (Math.min(...f) <= .02) continue;
    rat[0].push(Math.log(f[1] / f[0])); rat[1].push(Math.log(f[1] / f[2])); }
  const cnt = rat[0].length; if (cnt < 12) return { sky, gain: [1, 1, 1], cnt };
  const g = [Math.exp(median(rat[0])) * 1.03, 1, Math.exp(median(rat[1])) * .93], nm = Math.cbrt(g[0] * g[2]); return { sky, gain: g.map(v => clamp(v / nm, .6, 1.7)), cnt };
}
function trueColour(prep) { // prep.subj: { k: 'SU' Sun, 'CO' comet; w: a world's name; open: nothing but sky around the target }
  if (prep.tc) return prep.tc;
  const S = prep.subj || {}, a = downsample(prep.img, AN);
  if (S.k === 'SU') {
    const n = a.w * a.h, c = [0, 1, 2].map(c => { const v = []; for (let i = 0; i < n; i++) if (Math.max(a.data[i * 3], a.data[i * 3 + 1], a.data[i * 3 + 2]) > .35) v.push(a.data[i * 3 + c]); v.sort((x, y) => x - y); return v.length ? { top: v[Math.floor(v.length * .9)], burnt: v.filter(z => z > .985).length / v.length } : { top: 1, burnt: 0 }; });
    // read the surface from the brightest channel that isn't burnt out
    const ok = [0, 1, 2].filter(i => c[i].burnt < .02), ch = (ok.length ? ok : [0, 1, 2]).sort((i, j) => c[j].top - c[i].top)[0];
    return prep.tc = { sun: true, ch, top: c[ch].top };
  }
  if (WORLD[S.w]) { const m = discMean(a), t = WORLD[S.w]; if (!m) return prep.tc = { none: true };
    const lum = v => .3 * v[0] + .59 * v[1] + .11 * v[2]; return prep.tc = { sky: [0, 1, 2].map(c => { const v = []; for (let i = 0; i < a.w * a.h; i += 3) v.push(a.data[i * 3 + c]); return Math.min(.2, percentile(v, .3)); }), gain: m.map((v, c) => clamp(t[c] / lum(t) * lum(m) / Math.max(v, .02), .5, 2.6)) }; }
  return prep.tc = { star: true, green: S.k !== 'CO', open: !!S.open };
}
function natural(prep, src, o) {
  const T = trueColour(prep); if (T.none) return src.data;
  if (T.sun) { const d = src.data, n = src.w * src.h, out = new Float32Array(n * 3); // the Sun is white; its light is read from one channel. 'orange' tints that same picture the classic way
    const k = .93 / Math.max(T.top, .05), or = o.nat === 'orange';
    for (let i = 0; i < n; i++) { const p = i * 3, m = Math.max(d[p], d[p + 1], d[p + 2]), v = m < .06 ? 0 : clamp(d[p + T.ch] * k, 0, 1);
      if (or) { out[p] = Math.min(1, v * 1.06); out[p + 1] = v * .62 * (.55 + .45 * v); out[p + 2] = v * v * .2; } else { out[p] = v; out[p + 1] = v * .995; out[p + 2] = v * .975; } }
    return out;
  }
  let sky = T.sky, gain = T.gain, bg = null;
  if (T.star) { // measured once on a small copy, after the glow fix if that is on
    const key = o.grad ? 'g1' : 'g0', a = prep[key] ? null : downsample(prep.img, AN);
    if (o.grad) bg = skyOf(prep, a);
    if (!prep[key]) prep[key] = starGain(bg ? unglow(a, bg) : a);
    sky = prep[key].sky; gain = prep[key].gain; }
  const { w, h } = src, n = w * h, s0 = Math.min(...sky), k = sky.map(v => (1 - s0) / (1 - v));
  const even = im => { const x = bg ? unglow(im, bg).data : Float32Array.from(im.data); // same dark sky in every channel, whites stay white
    for (let i = 0; i < x.length; i += 3) { const r = 1 - (1 - x[i]) * k[0], g = 1 - (1 - x[i + 1]) * k[1], b = 1 - (1 - x[i + 2]) * k[2];
      const f = T.star ? 1 - sstep(.45, 1, Math.max(r, g, b)) : 1; // the camera's own stretch has already flattened colour in the bright parts
      x[i] = s0 + (r - s0) * (1 + (gain[0] - 1) * f); x[i + 1] = s0 + (g - s0) * (1 + (gain[1] - 1) * f); x[i + 2] = s0 + (b - s0) * (1 + (gain[2] - 1) * f); }
    return x; };
  // empty sky has no colour of its own, only coloured grain: calm it there, by what the area around holds (read from a small, softened copy)
  const sm = downsample(prep.img, 600), sw = sm.w, sh = sm.h, sd = even(sm); for (let i = 0; i < sd.length; i += 3) sd[i] = sd[i + 1] = sd[i + 2] = (sd[i] + sd[i + 1] + sd[i + 2]) / 3;
  const bl = boxBlur(boxBlur(sd, sw, sh, 2), sw, sh, 2), out = even(src);
  for (let y = 0; y < h; y++) { const v = clamp((y + .5) / h * sh - .5, 0, sh - 1), j = Math.min(sh - 2, v | 0), fy = v - j;
    for (let x = 0; x < w; x++) { const u = clamp((x + .5) / w * sw - .5, 0, sw - 1), i = Math.min(sw - 2, u | 0), fx = u - i, z = (j * sw + i) * 3, p = (y * w + x) * 3;
      const near = (bl[z] * (1 - fx) + bl[z + 3] * fx) * (1 - fy) + (bl[z + sw * 3] * (1 - fx) + bl[z + sw * 3 + 3] * fx) * fy;
      let R = out[p], G = out[p + 1], U = out[p + 2]; const e = Math.max(near - s0, ((R + G + U) / 3 - s0) * .35), q = .3 + .7 * sstep(.015, .07, e);
      if (T.green && G > R && G > U) G += (Math.max(R, U) - G) * sstep(.02, .1, e); // almost nothing in deep space is plain green,
      if (T.open) G = Math.max(G, Math.min(R, U)); // or purple, away from the nebulae
      const m = (R + G + U) / 3; out[p] = m + (R - m) * q; out[p + 1] = m + (G - m) * q; out[p + 2] = m + (U - m) * q; } }
  return out;
}
// For a galaxy or a cluster everything around the target is empty sky, so any light there is glow, whatever its shape: map it cell by cell.
function glowMap(a) {
  const gw = 24, gh = Math.max(6, Math.round(gw * a.h / a.w)), n = gw * gh, m = [], L = new Float32Array(n), off = new Uint8Array(n);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const ch = [[], [], []], x1 = Math.floor((i + 1) * a.w / gw), y1 = Math.floor((j + 1) * a.h / gh);
    for (let y = Math.floor(j * a.h / gh); y < y1; y++) for (let x = Math.floor(i * a.w / gw); x < x1; x++) for (let c = 0; c < 3; c++) ch[c].push(a.data[(y * a.w + x) * 3 + c]);
    const v = ch.map(z => percentile(z, .4)), q = j * gw + i; m[q] = v; L[q] = (v[0] + v[1] + v[2]) / 3; }
  const sky = percentile(Array.from(L), .25), sd = median(Array.from(L, v => Math.abs(v - sky))) * 1.4826 || .003;
  // the target: from the brightest cell near the middle, walk outwards for as long as it keeps getting darker
  let top = -1; for (let j = Math.floor(gh * .25); j < Math.ceil(gh * .75); j++) for (let i = Math.floor(gw * .28); i < Math.ceil(gw * .72); i++) { const q = j * gw + i; if (top < 0 || L[q] > L[top]) top = q; }
  if (L[top] > sky + Math.max(.02, 3 * sd * .5)) { const thr = sky + Math.max(.008, (L[top] - sky) * .04), st = [top]; off[top] = 1;
    while (st.length) { const q = st.pop(), x = q % gw, y = (q / gw) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const X = x + dx, Y = y + dy, z = Y * gw + X; if (X < 0 || Y < 0 || X >= gw || Y >= gh || off[z]) continue; if (L[z] > thr && L[z] <= L[q] + .004) { off[z] = 1; st.push(z); } } }
    const g = off.slice(); for (let q = 0; q < n; q++) if (g[q]) { const x = q % gw, y = (q / gw) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && x + dx < gw && y + dy >= 0 && y + dy < gh) off[(y + dy) * gw + x + dx] = 1; } }
  const blur = (s, skip) => { const R = Math.ceil(s * 2.5), out = []; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const t = [0, 0, 0]; let W = 0; for (let y = Math.max(0, j - R); y <= Math.min(gh - 1, j + R); y++) for (let x = Math.max(0, i - R); x <= Math.min(gw - 1, i + R); x++) { const q = y * gw + x; if (skip[q]) continue; const w = Math.exp(-((x - i) ** 2 + (y - j) ** 2) / (2 * s * s)); W += w; for (let c = 0; c < 3; c++) t[c] += m[q][c] * w; }
    out.push(W > .02 ? t.map(v => v / W) : null); } return out; };
  // small bumps (a companion galaxy, a bright star) are not glow
  for (let it = 0; it < 2; it++) { const b = blur(2, off), res = []; for (let q = 0; q < n; q++) if (!off[q] && b[q]) res.push(Math.abs(L[q] - (b[q][0] + b[q][1] + b[q][2]) / 3)); const e = median(res) * 1.4826 || .002; const hi = new Uint8Array(n); for (let q = 0; q < n; q++) if (!off[q] && b[q] && L[q] - (b[q][0] + b[q][1] + b[q][2]) / 3 > Math.max(.006, 3.5 * e)) hi[q] = 1;
    for (let q = 0; q < n; q++) if (hi[q] === 1) { const st = [q], all = []; hi[q] = 2; let rim = false; while (st.length) { const z = st.pop(), x = z % gw, y = (z / gw) | 0; all.push(z); if (!x || !y || x === gw - 1 || y === gh - 1) rim = true; for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (X >= 0 && Y >= 0 && X < gw && Y < gh && hi[Y * gw + X] === 1) { hi[Y * gw + X] = 2; st.push(Y * gw + X); } }
      if (!(rim && all.length > 1) && all.length < 14) all.forEach(z => { off[z] = 1; }); } } // light running off the frame is glow
  let left = 0; for (let q = 0; q < n; q++) if (!off[q]) left++; if (left < n * .2) return null;
  const near = blur(1.1, off), far = blur(4, off), mid = [0, 1, 2].map(c => median(m.filter((_, q) => !off[q]).map(v => v[c])));
  const g = new Float32Array(n * 3); for (let q = 0; q < n; q++) { const v = (off[q] ? null : near[q]) || far[q] || mid; for (let c = 0; c < 3; c++) g[q * 3 + c] = v[c]; }
  // under the target, stretch the sky across like a drum skin from the measured cells around it
  for (let it = 0; it < 300; it++) for (let q = 0; q < n; q++) if (off[q]) { const x = q % gw, y = (q / gw) | 0; for (let c = 0; c < 3; c++) { let t = 0, k = 0; if (x) { t += g[(q - 1) * 3 + c]; k++; } if (x < gw - 1) { t += g[(q + 1) * 3 + c]; k++; } if (y) { t += g[(q - gw) * 3 + c]; k++; } if (y < gh - 1) { t += g[(q + gw) * 3 + c]; k++; } g[q * 3 + c] = t / k; } }
  const s2 = boxBlur(g, gw, gh, 1); let mn = 1; for (let q = 0; q < n; q++) mn = Math.min(mn, (s2[q * 3] + s2[q * 3 + 1] + s2[q * 3 + 2]) / 3);
  return { gw, gh, g: s2, ped: mn };
}
const skyOf = (prep, a) => prep.sky || (prep.sky = (prep.subj && prep.subj.open && glowMap(a || downsample(prep.img, AN))) || prep.bgp || (prep.bgp = fitBackground(a || downsample(prep.img, AN), 2)));
// take a glow out the way it was laid on: full strength in the dark sky, nothing at white
function unglow(src, bg) { const { w, h, data: d } = src, out = new Float32Array(d.length), co = bg.co, P = bg.ped;
  if (bg.g) { const { gw, gh, g } = bg; // read between the cells
    for (let y = 0; y < h; y++) { const v = clamp((y + .5) / h * gh - .5, 0, gh - 1), j = Math.min(gh - 2, v | 0), fy = v - j;
      for (let x = 0; x < w; x++) { const u = clamp((x + .5) / w * gw - .5, 0, gw - 1), i = Math.min(gw - 2, u | 0), fx = u - i, q = (j * gw + i) * 3, p = (y * w + x) * 3;
        for (let c = 0; c < 3; c++) { const m = (g[q + c] * (1 - fx) + g[q + 3 + c] * fx) * (1 - fy) + (g[q + gw * 3 + c] * (1 - fx) + g[q + gw * 3 + 3 + c] * fx) * fy; out[p + c] = 1 - (1 - d[p + c]) * (1 - P) / (1 - Math.min(.9, m)); } } }
    return { w, h, data: out }; }
  for (let y = 0; y < h; y++) { const yy = (y + .5) / h * 2 - 1; for (let x = 0; x < w; x++) { const t = terms((x + .5) / w * 2 - 1, yy, bg.deg), p = (y * w + x) * 3;
    for (let c = 0; c < 3; c++) { let m = 0; for (let i = 0; i < t.length; i++) m += t[i] * co[c][i]; out[p + c] = 1 - (1 - d[p + c]) * (1 - P) / (1 - Math.min(.9, m)); } } }
  return { w, h, data: out }; }
function renderPhoto(prep, o, maxD) {
  if (o && o.trim) prep = trimmed(prep);
  // gentle adjustments to a finished picture (a JPEG as the camera or DwarfLab made it): with every dial at its
  // starting point the picture comes out exactly as it went in
  o = { bright: 0, depth: 0, color: 1, smooth: 0, grad: false, mono: false, flip: false, ...(o || {}) };
  const key = maxD || 0; let src = prep.cache.get(key); if (!src) { src = maxD ? downsample(prep.img, maxD) : prep.img; prep.cache.set(key, src); }
  const { w, h } = src, n = w * h; let d = src.data;
  if (o.nat) d = natural(prep, src, o);
  else if (o.grad) { // take out a smooth glow, keep the sky's own level
    const bg = prep.bgp || (prep.bgp = fitBackground(downsample(prep.img, AN), 2)), a = applyBG(src, bg, [1, 1, 1]); d = a.data; }
  const lt = clamp(+o.bright || 0, -1, 1), mid = .5 - lt * .32; // light: a midtone curve, 0.5 leaves values alone
  const dp = clamp(+o.depth || 0, -1, 1), ex = Math.pow(2, dp * 1.3), pv = clamp(prep.med * 1.6 + .04, .08, .6);
  const curve = v => { v = clamp(v, 0, 1); if (lt) v = mtf(v, mid); if (dp) v = v < pv ? pv * Math.pow(v / pv, ex) : 1 - (1 - pv) * Math.pow((1 - v) / (1 - pv), ex); return v; };
  let out = d;
  if (o.smooth > 0) { // smooth the dark sky, keep stars and the target
    const r = Math.max(1, Math.round(Math.max(w, h) / 900 * (1 + o.smooth * 2))), bl = boxBlur(boxBlur(d, w, h, r), w, h, r), B = clamp(prep.med, .02, .4);
    out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const p = i * 3, Lo = (d[p] + d[p + 1] + d[p + 2]) / 3, Lb = (bl[p] + bl[p + 1] + bl[p + 2]) / 3, a = o.smooth * (1 - sstep(B * 1.4, B * 4 + .06, Lo));
      for (let c = 0; c < 3; c++) out[p + c] = d[p + c] + (bl[p + c] - d[p + c]) * a; }
  }
  const rgba = new Uint8ClampedArray(n * 4), sat = o.mono ? 0 : clamp(+o.color, 0, 3);
  for (let y = 0; y < h; y++) { const yy = o.flip ? h - 1 - y : y;
    for (let x = 0; x < w; x++) { const p = (yy * w + x) * 3, q = (y * w + x) * 4;
      const L = .2126 * out[p] + .7152 * out[p + 1] + .0722 * out[p + 2];
      rgba[q] = curve(L + (out[p] - L) * sat) * 255; rgba[q + 1] = curve(L + (out[p + 1] - L) * sat) * 255; rgba[q + 2] = curve(L + (out[p + 2] - L) * sat) * 255; rgba[q + 3] = 255; } }
  return { w, h, rgba };
}
function original(prep, maxD) { // the file as it is, for compare: linear data gets a quick plain stretch
  const src = maxD ? downsample(prep.img, maxD) : prep.img, n = src.w * src.h, rgba = new Uint8ClampedArray(n * 4);
  const lin = prep.linear, c0 = Math.max(0, prep.med - 2.8 * prep.mad), xm = clamp((prep.med - c0) / (1 - c0), 1e-6, .99), B = .2, mb = xm * (B - 1) / (2 * B * xm - B - xm);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const v = src.data[i * 3 + c]; rgba[i * 4 + c] = (lin ? mtf(Math.max(0, (v - c0) / (1 - c0)), mb) : v) * 255; }
  for (let i = 0; i < n; i++) rgba[i * 4 + 3] = 255;
  return { w: src.w, h: src.h, rgba };
}
function assess(r) { // print-quality measures of a rendered picture (0–255 scale); best on a preview about 900 px across
  const { w, h, rgba } = r, n = w * h, L = new Float32Array(n);
  let hot = 0, crush = 0;
  for (let i = 0; i < n; i++) { const R = rgba[i * 4], G = rgba[i * 4 + 1], B = rgba[i * 4 + 2]; L[i] = .2126 * R + .7152 * G + .0722 * B; if (Math.max(R, G, B) >= 253) hot++; if (L[i] <= 2) crush++; }
  const step = Math.max(1, Math.floor(n / 60000)), samp = []; for (let i = 0; i < n; i += step) samp.push(L[i]);
  const sky = percentile(samp, .3), cut = percentile(samp, .6);
  // noise: spread of (pixel minus its 3×3 mean) over the dark half
  const hp = [], cs = [0, 0, 0]; let cn = 0;
  for (let y = 1; y < h - 1; y += 2) for (let x = 1; x < w - 1; x += 2) { const i = y * w + x; if (L[i] > cut) continue;
    let m = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) m += L[i + dy * w + dx];
    hp.push(Math.abs(L[i] - m / 9)); cs[0] += rgba[i * 4]; cs[1] += rgba[i * 4 + 1]; cs[2] += rgba[i * 4 + 2]; cn++; }
  const noise = median(hp) * 1.4826 * 1.12;
  const mean = cs.map(v => cn ? v / cn : 0), cast = Math.max(...mean) - Math.min(...mean);
  // evenness: the dark level of each cell in a grid, compared across the frame
  const gw = 8, gh = Math.max(4, Math.round(8 * h / w)), cells = [];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const v = [];
    for (let y = Math.floor(j * h / gh); y < Math.floor((j + 1) * h / gh); y += 2) for (let x = Math.floor(i * w / gw); x < Math.floor((i + 1) * w / gw); x += 2) v.push(L[y * w + x]);
    if (v.length) cells.push(percentile(v, .25)); }
  const spread = percentile(cells, .55) - percentile(cells, .05); // the darker cells are sky; brighter ones hold the target
  // focus and subject: look at short 7 px runs. A real edge or star jumps most of its height in one pixel when it is in focus
  // and spreads over several when it is soft; a plain wall or ceiling has no strong run at all.
  const K = 7, rng = [], jmp = [];
  const run = (i, st) => { let mn = 1e9, mx = -1e9, g = 0, pv = 0; for (let k = 0; k < K; k++) { const v = L[i + k * st]; if (v < mn) mn = v; if (v > mx) mx = v; if (k) { const d = Math.abs(v - pv); if (d > g) g = d; } pv = v; } rng.push(mx - mn); jmp.push(g); };
  for (let y = 0; y < h; y += 2) for (let x = 0; x + K <= w; x += 2) run(y * w + x, 1);
  for (let y = 0; y + K <= h; y += 2) for (let x = 0; x < w; x += 2) run(y * w + x, w);
  const sr = Float32Array.from(rng).sort(), top = sr.length ? sr[sr.length - 1] : 0, thr = Math.max(sr.length ? sr[Math.floor(.99 * sr.length)] : 0, .35 * (sr.length ? sr[Math.floor(.9995 * sr.length)] : 0), 12 * noise, 12); // grain alone never counts as detail
  const rat = [], big = []; for (let i = 0; i < rng.length; i++) if (rng[i] >= thr) { rat.push(jmp[i] / rng[i]); big.push(rng[i]); }
  const focus = rat.length >= 12 ? median(rat) : 0, edge = rat.length >= 12 ? median(big) : 0;
  return { sky, noise, cast, spread, hot: hot / n, crush: crush / n, mean, focus, edge, s: subject(r) };
}
// what the picture holds, seen at one small size so any file is judged alike: stars taken off, then how bright, how big, how textured and how burnt the rest is
function subject(r) {
  const f = Math.max(1, Math.max(r.w, r.h) / 240), w = Math.max(8, Math.round(r.w / f)), h = Math.max(8, Math.round(r.h / f)), n = w * h, L = new Float32Array(n), M = new Float32Array(n), C = new Float32Array(n * 3), a = r.rgba;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const y0 = Math.floor(y * r.h / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * r.h / h)), x0 = Math.floor(x * r.w / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * r.w / w));
    let s = 0, m = 0, c = 0, R = 0, G = 0, U = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const q = (j * r.w + i) * 4; s += .2126 * a[q] + .7152 * a[q + 1] + .0722 * a[q + 2]; m += Math.max(a[q], a[q + 1], a[q + 2]); R += a[q]; G += a[q + 1]; U += a[q + 2]; c++; } L[y * w + x] = s / c; M[y * w + x] = m / c; C[(y * w + x) * 3] = R / c; C[(y * w + x) * 3 + 1] = G / c; C[(y * w + x) * 3 + 2] = U / c; }
  const slide = (src, k, st, len, lines, step, op) => { const out = new Float32Array(n); for (let l = 0; l < lines; l++) for (let i = 0; i < len; i++) { let v = op ? -1e9 : 1e9; for (let d = -k; d <= k; d++) { const p = src[l * step + Math.min(len - 1, Math.max(0, i + d)) * st]; v = op ? Math.max(v, p) : Math.min(v, p); } out[l * step + i * st] = v; } return out; };
  const morph = (s, k, op) => slide(slide(s, k, 1, w, h, w, op), k, w, h, w, 1, op);
  const box = (src, k) => { let s = src; for (const [st, len, lines, step] of [[1, w, h, w], [w, h, w, 1]]) { const o = new Float32Array(n); for (let l = 0; l < lines; l++) { let t = 0; for (let d = -k; d <= k; d++) t += s[l * step + Math.min(len - 1, Math.max(0, d)) * st]; for (let i = 0; i < len; i++) { o[l * step + i * st] = t / (2 * k + 1); t += s[l * step + Math.min(len - 1, i + k + 1) * st] - s[l * step + Math.max(0, i - k) * st]; } } s = o; } return s; };
  const E = box(morph(morph(L, 2, false), 2, true), 1), S = box(E, 1);
  const srt = Float32Array.from(S).sort(), q = t => srt[Math.min(n - 1, Math.floor(t * n))], sky = q(.15), top = q(.995), lift = top - sky, thr = sky + Math.max(5, .3 * lift);
  const mask = new Float32Array(n); let area = 0, burnt = 0, stars = 0; for (let i = 0; i < n; i++) { if (L[i] - E[i] > 30) stars++; if (S[i] > thr) { mask[i] = 1; area++; if (M[i] >= 243) burnt++; } }
  const core = morph(mask, 5, false), B3 = box(E, 4), G1 = box(L, 1), ma = [], na = []; let cn = 0, tr = 0, tg = 0, tb = 0;
  for (let i = 0; i < n; i++) if (core[i]) { ma.push(Math.abs(S[i] - B3[i])); cn++; tr += C[i * 3]; tg += C[i * 3 + 1]; tb += C[i * 3 + 2]; } else if (!mask[i]) na.push(Math.abs(L[i] - G1[i]));
  ma.sort((x, y) => x - y); na.sort((x, y) => x - y); const mx = Math.max(tr, tg, tb);
  return { lift, area: area / n, core: cn / n, tex: ma.length ? ma[Math.floor(ma.length * .7)] : 0, gn: na.length ? na[na.length >> 1] : 0, burnt: area ? burnt / area : 0, stars: stars / n, tint: mx ? (mx - Math.min(tr, tg, tb)) / mx : 0 };
}
function toCanvas(r, cv) { cv = cv || document.createElement('canvas'); cv.width = r.w; cv.height = r.h; cv.getContext('2d').putImageData(new ImageData(r.rgba, r.w, r.h), 0, 0); return cv; }
const toBlob = (cv, q) => new Promise(ok => cv.toBlob(ok, 'image/jpeg', q || .92));

// the photo as it came in, cut to the same frame as the edit, so the two line up
const before = (prep, o, maxD) => original(o && o.trim ? trimmed(prep) : prep, maxD);

window.ThuleImg = { boxOf, before, read, readFITS, readTIFF, exif, prepare, render, renderPhoto, original, defaults, assess, toCanvas, toBlob, downsample };
})();
