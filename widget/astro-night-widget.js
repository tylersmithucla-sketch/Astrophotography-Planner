// ANP_WIDGET: Thule home-screen widget for Scriptable (iOS).
// Loaded by the short loader script; see widget/index.html for setup.
// Widget parameter (optional, long-press the widget > Edit Widget > Parameter):
//   "visual"            rank targets for viewing instead of photography
//   "33.12,-117.09"     fixed latitude,longitude instead of the phone's location
//   "top"               always show tonight's single best target (no rotation)
//   any of these, separated by semicolons: "visual;33.12,-117.09"

const SITE = 'https://tylersmithucla-sketch.github.io/Astrophotography-Planner/';
const fm = FileManager.local();
const dir = fm.joinPath(fm.cacheDirectory(), 'astro-night');
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
const cpath = n => fm.joinPath(dir, n);
// how far the last home-screen run got: iOS gives a widget only seconds, and keeps the old picture if it runs over
const INWIDGET = !!(config.runsInWidget || config.runsInAccessoryWidget);
const RUN = { at: Date.now(), widget: INWIDGET, steps: [] };
const mark = s => { RUN.steps.push(`${s} ${((Date.now() - RUN.at) / 1000).toFixed(1)}s`); if (INWIDGET) try { fm.writeString(cpath('lastrun.json'), JSON.stringify(RUN)); } catch (e) {} };
const H = 3600000, R = Math.PI / 180;
const COL = { bg1: '#05070d', bg2: '#0d1430', ink: '#eef2ff', mute: '#8a93a8', acc: '#ff5d6c', line: '#1c2440' };
const LVL = [['Poor night', '#8a93a8'], ['Fair night', '#f2c94c'], ['Good night', '#46d9cf'], ['Great night', '#5ef0a0'], ['Moon night', '#cfd8f2']];
const PAL = ['#ff5d6c', '#46d9cf', '#a5b4fc', '#f9a8d4', '#d9f99d'];

const param = (args.widgetParameter || '').trim();
const VISUAL = /visual|observe|view/i.test(param);
const TOP_ONLY = /\btop\b|\bbest\b/i.test(param);
const fixed = param.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);

// ---------- cached downloads ----------
async function cached(name, url, maxAgeH, kind) {
  const p = cpath(name);
  const fresh = fm.fileExists(p) && (Date.now() - fm.modificationDate(p).getTime()) < maxAgeH * H;
  if (!fresh) {
    try {
      const r = new Request(url); r.timeoutInterval = 12;
      const s = await r.loadString();
      if (s && s.length > 50) { fm.writeString(p, s); return s; }
    } catch (e) { }
  }
  return fm.fileExists(p) ? fm.readString(p) : null;
}

async function loadAstronomy() {
  const code = await cached('astronomy.js', SITE + 'astronomy.browser.min.js', 24 * 30);
  if (!code) throw new Error('Needs a connection the first time it runs.');
  const module = { exports: {} };
  new Function('module', 'exports', code)(module, module.exports);
  return module.exports;
}

async function loadCatalog() {
  let cat = null;
  const html = await cached('index.html', SITE + 'index.html', 24 * 7);
  if (html) {
    const m = html.match(/const RAW=`([\s\S]*?)`/);
    if (m) cat = m[1].trim().split('\n').map(l => {
      const [id, name, type, ra, dec, mag, size] = l.split('|');
      const [rh, rm] = ra.split(' ').map(Number);
      const sg = dec[0] === '-' ? -1 : 1, [dd, dm] = dec.slice(1).split(' ').map(Number);
      const [a, b] = (size || '1').split('x').map(Number);
      return { id, name, type, ra: rh + rm / 60, dec: sg * (dd + dm / 60), mag: mag === '' ? null : +mag, a: a || 1, b: b || a || 1 };
    }).filter(o => o.type !== 'DS' || VISUAL);
  }
  return cat || [];
}

async function where() {
  if (fixed) return { lat: +fixed[1], lon: +fixed[2] };
  const p = cpath('loc.json');
  try {
    Location.setAccuracyToThreeKilometers();
    const l = await Location.current();
    const v = { lat: +l.latitude.toFixed(3), lon: +l.longitude.toFixed(3) };
    fm.writeString(p, JSON.stringify(v)); return v;
  } catch (e) {
    if (fm.fileExists(p)) return JSON.parse(fm.readString(p));
    throw new Error('Allow location for Scriptable, or set the widget parameter to "lat,lon".');
  }
}

async function clouds(loc) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&hourly=cloud_cover&forecast_days=8&timeformat=unixtime&timezone=auto`;
  const s = await cached(`wx_${loc.lat}_${loc.lon}.json`, url, 1);
  const m = new Map();
  try { const h = JSON.parse(s).hourly; h.time.forEach((u, i) => m.set(Math.floor(u / 3600), h.cloud_cover[i])); } catch (e) { }
  // smoke and haze (aerosol optical depth), as in the app; optional, about 5 days ahead
  m.aod = new Map();
  try {
    const a = await cached(`aq_${loc.lat}_${loc.lon}.json`, `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.lat}&longitude=${loc.lon}&hourly=aerosol_optical_depth&forecast_days=5&timeformat=unixtime`, 3);
    const h = JSON.parse(a).hourly; h.time.forEach((u, i) => { if (h.aerosol_optical_depth[i] != null) m.aod.set(Math.floor(u / 3600), h.aerosol_optical_depth[i]); });
  } catch (e) { }
  return m;
}
const hazeOf = N => N.aod == null ? null : N.aod >= .4 ? 'smoky' : N.aod >= .22 ? 'hazy' : null;
const hazeF = (o, N) => { const h = hazeOf(N); if (!h) return 1; const faint = { G: 1, GG: 1, RN: 1, SNR: 1, EN: .5, PN: .5, MW: .5 }[o.type] ?? .15; return 1 - (h === 'smoky' ? .35 : .15) * faint; };

// ---------- sky maths ----------
function night(A, loc, noon, wx, step) {
  const o = new A.Observer(loc.lat, loc.lon, 0), S = [];
  const hz = (b, d) => { const e = A.Equator(b, d, o, true, true); return A.Horizon(d, o, e.ra, e.dec, 'normal').altitude; };
  for (let t = noon.getTime(); t <= noon.getTime() + 24 * H; t += step) {
    const d = new Date(t), sun = hz('Sun', d);
    if (sun > 0 && S.length && S[S.length - 1].sun <= 0) break; // sunrise: night over
    if (sun > 0) continue;
    const c = wx.get(Math.floor(t / H));
    const aod = wx.aod ? wx.aod.get(Math.floor(t / H)) : null;
    S.push({ d, sun, moon: hz('Moon', d), lst: (A.SiderealTime(d) + loc.lon / 15 + 48) % 24, cloud: c == null ? null : c, aod: aod == null ? null : aod });
  }
  let lim = -18; if (!S.some(s => s.sun < -18)) lim = -12;
  S.forEach(s => s.dark = s.sun < lim);
  const dk = S.filter(s => s.dark), ml = dk.filter(s => s.moon < 0), hpS = step / H;
  const mid = dk.length ? dk[dk.length >> 1].d : new Date(noon.getTime() + 12 * H);
  const ill = A.Illumination('Moon', mid).phase_fraction, phase = A.MoonPhase(mid);
  const cl = dk.map(s => s.cloud).filter(c => c != null), ad = dk.map(s => s.aod).filter(a => a != null);
  const N = { S, step, darkH: dk.length * hpS, moonlessH: ml.length * hpS, ill, phase, dusk: dk.length ? dk[0].d : null, dawn: dk.length ? new Date(dk[dk.length - 1].d.getTime() + step) : null, cloud: cl.length ? cl.reduce((a, b) => a + b, 0) / cl.length : null, aod: ad.length ? ad.reduce((a, b) => a + b, 0) / ad.length : null, astro: lim === -18, noon };
  const mh = N.moonlessH, c = N.cloud; let lvl = mh >= 5 ? 3 : mh >= 3 ? 2 : mh >= 1.5 ? 1 : 0;
  if (c != null) { if (c >= 70) lvl = 0; else if (c >= 45) lvl = Math.min(lvl, 1); else if (c >= 25) lvl = Math.min(lvl, 2); }
  // smoke drops the night a step, haze caps it at good: the same rule as the app
  const haze = c == null || c < 70 ? hazeOf(N) : null;
  if (haze === 'smoky') lvl = Math.max(0, lvl - 1); else if (haze === 'hazy') lvl = Math.min(lvl, 2);
  if (VISUAL && lvl < 2 && (c == null || c < 45)) lvl = Math.max(lvl, 1);
  // clear but moonlit: the same name as the app gives it
  if (lvl === 0 && mh < 1.5 && mh < N.darkH && ill >= .4 && (c == null || c < 45) && haze !== 'smoky') lvl = 4;
  N.lvl = lvl; return N;
}

function picks(cat, N, lat) {
  const NB = { EN: 1, SNR: 1, PN: 1 }, CL = { OC: 1, GC: 1, AST: 1 };
  const out = [];
  for (const o of cat) {
    let good = 0, mUp = 0, first = null, last = null, maxAlt = -90;
    for (const s of N.S) {
      if (!s.dark) continue;
      const ha = (s.lst - o.ra) * 15 * R, sa = Math.sin(lat * R) * Math.sin(o.dec * R) + Math.cos(lat * R) * Math.cos(o.dec * R) * Math.cos(ha);
      const a = Math.asin(Math.max(-1, Math.min(1, sa))) / R;
      if (a > maxAlt) maxAlt = a;
      if (a >= 30) { good++; if (!first) first = s.d; last = s.d; if (s.moon > 0) mUp++; }
    }
    if (!good) continue;
    const hours = good * N.step / H, sens = CL[o.type] ? .45 : NB[o.type] && !VISUAL ? .6 : 1;
    const pen = N.ill * sens * (mUp / good);
    const bright = o.mag == null ? .8 : o.mag <= 6 ? 1 : o.mag <= 8 ? .9 : o.mag <= 10 ? .7 : .5;
    const famous = o.name ? 1 : .8;
    const score = Math.min(hours, 4) / 4 * (1 - .75 * pen) * bright * famous * hazeF(o, N) * (.6 + .4 * Math.min(1, Math.max(0, (maxAlt - 20) / 50)));
    out.push({ o, hours, first, last: new Date(last.getTime() + N.step), score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 12);
}

// Rotate through tonight's well-placed targets, so the widget teaches you the sky over time instead of showing
// the same favourite every day. Each hour it moves on to the good target you've seen least recently; every one
// shown is still worth pointing at tonight. Parameter "top" keeps it on the single best.
function rotate(top) {
  if (!top.length || TOP_ONLY) return top[0] || null;
  const pool = top.filter(p => p.score >= top[0].score * .5);
  const p = cpath('rotation.json'); let r = null;
  try { r = JSON.parse(fm.readString(p)); } catch (e) {}
  r = r && typeof r === 'object' ? r : {}; r.seen = r.seen || {};
  const now = Date.now(), cur = pool.find(x => x.o.id === r.cur);
  if (cur && now - (r.at || 0) < H) return cur;
  // least recently shown first; never-shown ones by tonight's score
  const next = [...pool].sort((a, b) => (r.seen[a.o.id] || 0) - (r.seen[b.o.id] || 0) || b.score - a.score)
    .find(x => x.o.id !== r.cur || pool.length === 1);
  r.cur = next.o.id; r.at = now; r.seen[next.o.id] = now;
  try { fm.writeString(p, JSON.stringify(r)); } catch (e) {}
  return next;
}

// ---------- formatting ----------
const fmtT = d => { if (!d) return '—'; const df = new DateFormatter(); df.dateFormat = 'h:mm'; return df.string(d); };
const fmtH = h => { const m = Math.round(h * 60); return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') + 'm' : ''}`; };
const fmtDay = d => { const df = new DateFormatter(); df.dateFormat = 'EEE'; return df.string(d); };
const label = o => o.name ? (/^M\d/.test(o.id) ? `${o.id} ${o.name}` : o.name) : o.id;
const moonGlyph = ph => ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][Math.round(ph / 45) % 8];

function txt(st, s, size, color, weight) {
  const t = st.addText(s); t.textColor = new Color(color || COL.ink);
  t.font = weight === 'b' ? Font.boldSystemFont(size) : weight === 'm' ? Font.mediumSystemFont(size) : Font.systemFont(size);
  t.lineLimit = 1; t.minimumScaleFactor = .7; return t;
}

function cloudBar(N, w, h) {
  const dc = new DrawContext(); dc.size = new Size(w, h); dc.opaque = false; dc.respectScreenScale = true;
  const S = N.S; if (!S.length) return dc.getImage();
  const t0 = S[0].d.getTime(), t1 = S[S.length - 1].d.getTime() + N.step, x = t => (t - t0) / (t1 - t0) * w, bw = N.step / (t1 - t0) * w + .5;
  dc.setFillColor(new Color(COL.line)); dc.fillRect(new Rect(0, 0, w, h));
  for (const s of S) {
    const c = s.dark ? (s.moon > 0 ? '#2a3358' : '#3b4a8a') : '#141a30';
    dc.setFillColor(new Color(c)); dc.fillRect(new Rect(x(s.d.getTime()), 0, bw, h));
    if (s.cloud != null && s.cloud > 5) { dc.setFillColor(new Color('#c7cde0', Math.min(.85, .1 + s.cloud / 100 * .75))); dc.fillRect(new Rect(x(s.d.getTime()), 0, bw, h)); }
  }
  const now = Date.now(); if (now > t0 && now < t1) { dc.setFillColor(new Color(COL.acc)); dc.fillRect(new Rect(x(now) - 1, 0, 2, h)); }
  return dc.getImage();
}

// ---------- photos (DSS2 colour survey via CDS hips2fits; cached on the phone) ----------
function photoURL(o, px) {
  const fov = Math.min(25, Math.max(.05, o.type === 'DS' ? .25 : Math.max(o.a, (o.b || o.a) * 1.4, 4) * 1.9 / 60));
  return `https://alasky.cds.unistra.fr/hips-image-services/hips2fits?hips=CDS%2FP%2FDSS2%2Fcolor&width=${px}&height=${px}&fov=${+fov.toPrecision(3)}&projection=TAN&coordsys=icrs&ra=${(o.ra * 15).toFixed(4)}&dec=${o.dec.toFixed(4)}&format=jpg`;
}
async function photo(o, px) {
  const p = cpath(`photo_${o.id.replace(/[^\w]/g, '_')}_${px}.jpg`);
  if (fm.fileExists(p)) { try { return fm.readImage(p); } catch (e) { } }
  try { const r = new Request(photoURL(o, px)); r.timeoutInterval = INWIDGET ? 6 : 15; const im = await r.loadImage(); fm.writeImage(p, im); return im; } catch (e) { return null; }
}

// ---------- look ----------
const DOT = ['#8E8E93', '#FFD60A', '#64D2FF', '#30D158', '#CFD8F2'];   // poor, fair, good, great, moon
const PHASES = [['moonphase.new.moon', 'New moon'], ['moonphase.waxing.crescent', 'Waxing crescent'], ['moonphase.first.quarter', 'First quarter'], ['moonphase.waxing.gibbous', 'Waxing gibbous'], ['moonphase.full.moon', 'Full moon'], ['moonphase.waning.gibbous', 'Waning gibbous'], ['moonphase.last.quarter', 'Last quarter'], ['moonphase.waning.crescent', 'Waning crescent']];
const fmtClock = d => { if (!d) return '—'; const df = new DateFormatter(); df.dateFormat = 'h:mm a'; return df.string(d); };
const title = o => o.name || o.id, subId = o => o.name ? o.id : '';
const KIND = { G: 'Galaxy', GG: 'Galaxy group', EN: 'Emission nebula', SNR: 'Supernova remnant', PN: 'Planetary nebula', RN: 'Reflection nebula', OC: 'Open cluster', GC: 'Globular cluster', MW: 'Milky Way field', AST: 'Asterism', DS: 'Double star' };
// "Galaxy in Andromeda": what it is and where it sits, to learn the sky as the widget rotates
function kindLine(A, o) {
  let con = ''; try { con = A.Constellation(o.ra, o.dec).name; } catch (e) {}
  const k = KIND[o.type] || '';
  return k && con ? `${k} in ${con}` : k || con;
}
function T(st, s, size, weight, alpha, lines) {
  const t = st.addText(s); t.textColor = new Color('#ffffff', alpha == null ? 1 : alpha);
  const F = { b: Font.boldRoundedSystemFont, s: Font.semiboldRoundedSystemFont, m: Font.mediumRoundedSystemFont };
  t.font = (F[weight] || Font.regularRoundedSystemFont)(size);
  t.lineLimit = lines || 1; t.minimumScaleFactor = .75;
  t.shadowColor = new Color('#000000', .55); t.shadowRadius = 3; t.shadowOffset = new Point(0, 1);
  return t;
}
function sym(st, name, size, alpha, color) {
  let s = SFSymbol.named(name); if (!s) s = SFSymbol.named('moon.fill');
  s.applyFont(Font.mediumSystemFont(size));
  const i = st.addImage(s.image); i.imageSize = new Size(size, size); i.tintColor = new Color(color || '#ffffff', alpha == null ? 1 : alpha); return i;
}
function moonInfo(N) {
  // Same names and percentage as the app, so the two always agree
  const p = N.phase, pct = Math.round(N.ill * 100);
  const name = p < 10 || p > 350 ? 'New moon' : p < 80 ? 'Waxing crescent' : p < 100 ? 'First quarter' : p < 170 ? 'Waxing gibbous' : p < 190 ? 'Full moon' : p < 260 ? 'Waning gibbous' : p < 280 ? 'Last quarter' : 'Waning crescent';
  const s = PHASES[p < 10 || p > 350 ? 0 : p < 80 ? 1 : p < 100 ? 2 : p < 170 ? 3 : p < 190 ? 4 : p < 260 ? 5 : p < 280 ? 6 : 7][0];
  return { sym: s, text: `${name} · ${pct}%` };
}
// Background: the photo in its own area (top, or right on medium), then plain black where the text sits.
const PH = { small: .74, large: .54 };
function backdrop(img, W, H, mode) {
  const dc = new DrawContext(); dc.size = new Size(W, H); dc.opaque = true; dc.respectScreenScale = true;
  const BG = '#05060c';
  dc.setFillColor(new Color(BG)); dc.fillRect(new Rect(0, 0, W, H));
  const strip = (x, y, w, h, a) => { dc.setFillColor(new Color(BG, a)); dc.fillRect(new Rect(x, y, w, h)); };
  const n = 30;
  if (mode === 'medium') {
    const ps = H, px = W - ps;
    if (img) dc.drawImageInRect(img, new Rect(px, 0, ps, ps));
    const f = ps * .22; for (let i = 0; i < n; i++) strip(px + i * f / n, 0, f / n + .5, H, Math.pow(1 - i / n, 1.5));
  } else {
    const hp = H * (PH[mode] || PH.small), ps = mode === 'small' ? W * 1.3 : W, px = (W - ps) / 2, py = hp / 2 - ps / 2;
    if (img) dc.drawImageInRect(img, new Rect(px, py, ps, ps));
    const f = hp * (mode === 'small' ? .14 : .2); for (let i = 0; i < n; i++) strip(0, hp - f + i * f / n, W, f / n + .5, Math.pow(i / n, 1.3));
    strip(0, hp, W, H - hp, 1);
  }
  return dc.getImage();
}

// ---------- build ----------
async function build() {
  const fam = PREVIEW || config.widgetFamily || 'small';
  mark('start');
  const A = await loadAstronomy(); mark('astronomy');
  const loc = await where(); mark('location');
  const [cat, wx] = await Promise.all([loadCatalog(), clouds(loc)]); mark('catalog+clouds');
  const now = new Date(), noon = new Date(now); noon.setHours(12, 0, 0, 0);
  // still last night until sunrise; once the sun is up, plan tonight
  let up = false;
  try { const mid = new Date(now); mid.setHours(0, 0, 0, 0); const sr = A.SearchRiseSet(A.Body.Sun, new A.Observer(loc.lat, loc.lon, loc.elev || 0), +1, mid, 1); up = !!sr && now >= sr.date; } catch (e) {}
  if (now.getHours() < 12 && !up) noon.setTime(noon.getTime() - 24 * H);
  const N = night(A, loc, noon, wx, 10 * 60000);
  const top = picks(cat, N, loc.lat), best = rotate(top), mi = moonInfo(N); mark('picks');
  // run in the app: fetch every photo the rotation can show, so the widget itself never waits on a download
  if (!INWIDGET) for (const p of top.filter(x => x.score >= (top[0] ? top[0].score * .5 : 0))) for (const px of [400, 600]) await photo(p.o, px);

  const w = new ListWidget();
  w.url = SITE + '#tonight';
  w.refreshAfterDate = new Date(Date.now() + H);

  // moon phase + the night-quality dot, one quiet line
  const moonRow = (st, sz) => {
    const m = st.addStack(); m.centerAlignContent();
    sym(m, mi.sym, sz, .75); m.addSpacer(5); T(m, mi.text, sz, null, .75); m.addSpacer();
    sym(m, 'circle.fill', sz * .75, 1, DOT[N.lvl]);
    return m;
  };

  if (fam === 'accessoryRectangular' || fam === 'accessoryInline') {
    T(w, best ? title(best.o) : 'Nothing well placed', 14, 's');
    const m = w.addStack(); m.centerAlignContent(); sym(m, mi.sym, 11); m.addSpacer(4); T(m, mi.text, 12, null, .9);
    return w;
  }

  const size = { small: [170, 170], medium: [364, 170], large: [364, 382] }[fam] || [170, 170];
  const img = best ? await photo(best.o, fam === 'small' ? 400 : 600) : null; mark(img ? 'photo' : 'no photo');
  w.backgroundImage = backdrop(img, size[0], size[1], fam);
  const name = best ? title(best.o) : 'Nothing well placed tonight';
  const kind = best ? kindLine(A, best.o) : '';

  if (fam === 'medium') {
    w.setPadding(16, 16, 16, 16);
    const row = w.addStack();
    const L = row.addStack(); L.layoutVertically(); L.size = new Size(size[0] - size[1] - 30, size[1] - 32);
    L.addSpacer();
    T(L, name, 21, 'b', 1, 2);
    if (kind) { L.addSpacer(2); T(L, kind, 13, 'm', .7); }
    L.addSpacer(10);
    moonRow(L, 12);
    row.addSpacer();
    return w;
  }

  w.setPadding(12, 14, fam === 'small' ? 10 : 12, 14);
  w.addSpacer();                                    // the photo area
  T(w, name, fam === 'small' ? 15 : 22, 'b', 1, 1);
  if (kind) { w.addSpacer(1); T(w, kind, fam === 'small' ? 11 : 14, 'm', .7); }
  w.addSpacer(fam === 'small' ? 3 : 6);
  moonRow(w, fam === 'small' ? 11 : 13);

  if (fam === 'large') {
    const more = top.filter(p => p !== best).slice(0, 2);
    if (more.length) {
      w.addSpacer(14);
      const r = w.addStack(); r.centerAlignContent();
      for (const [k, p] of more.entries()) {
        const th = await photo(p.o, 160);
        if (th) { const i = r.addImage(th); i.imageSize = new Size(30, 30); i.cornerRadius = 7; r.addSpacer(8); }
        T(r, title(p.o), 13, 's', .85);
        if (k < more.length - 1) r.addSpacer(16);
      }
      r.addSpacer();
    }
    w.addSpacer(14);
    const wk = w.addStack(); wk.centerAlignContent();
    for (let i = 0; i < 7; i++) {
      const nn = new Date(noon.getTime() + i * 24 * H), Nw = i ? night(A, loc, nn, wx, 30 * 60000) : N;
      const c = wk.addStack(); c.layoutVertically(); c.centerAlignContent();
      const df = new DateFormatter(); df.dateFormat = 'EEEEE';
      T(c, df.string(nn), 11, i ? 'm' : 'b', i ? .5 : 1);
      c.addSpacer(4); sym(c, 'circle.fill', 8, 1, DOT[Nw.lvl]);
      if (i < 6) wk.addSpacer();
    }
  }
  return w;
}

async function errWidget(e) {
  const w = new ListWidget(); w.backgroundColor = new Color(COL.bg1); w.url = SITE;
  txt(w, 'Thule', 13, COL.ink, 'b'); w.addSpacer(4);
  const t = w.addText(String(e && e.message || e)); t.textColor = new Color(COL.mute); t.font = Font.systemFont(11);
  return w;
}

let widget, PREVIEW = null;
try { widget = await build(); mark('done'); } catch (e) { mark('error: ' + (e && e.message || e)); widget = await errWidget(e); }
if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(widget);
else {
  // Run from the Scriptable app: pick a size to preview.
  const a = new Alert(); a.title = 'Preview widget';
  let last = null; try { last = JSON.parse(fm.readString(cpath('lastrun.json'))); } catch (e) {}
  if (last && last.steps) { const df = new DateFormatter(); df.dateFormat = 'MMM d, h:mm a'; a.message = `Last home-screen run: ${df.string(new Date(last.at))}\n${last.steps.join(' · ')}${/done|error/.test(last.steps.join()) ? '' : '\n(stopped before finishing)'}`; } ['Small', 'Medium', 'Large'].forEach(x => a.addAction(x)); a.addCancelAction('Done');
  const i = await a.presentSheet();
  if (i >= 0) {
    PREVIEW = ['small', 'medium', 'large'][i];
    try { widget = await build(); } catch (e) { widget = await errWidget(e); }
    if (i === 0) await widget.presentSmall(); else if (i === 1) await widget.presentMedium(); else await widget.presentLarge();
  }
}
Script.complete();
