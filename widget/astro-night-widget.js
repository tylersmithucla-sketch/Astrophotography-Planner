// ANP_WIDGET: Astro Night Planner home-screen widget for Scriptable (iOS).
// Loaded by the short loader script; see widget/index.html for setup.
// Widget parameter (optional, long-press the widget > Edit Widget > Parameter):
//   "visual"            rank targets for viewing instead of photography
//   "33.12,-117.09"     fixed latitude,longitude instead of the phone's location
//   both, separated by a semicolon: "visual;33.12,-117.09"

const SITE = 'https://tylersmithucla-sketch.github.io/Astrophotography-Planner/';
const fm = FileManager.local();
const dir = fm.joinPath(fm.cacheDirectory(), 'astro-night');
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
const cpath = n => fm.joinPath(dir, n);
const H = 3600000, R = Math.PI / 180;
const COL = { bg1: '#05070d', bg2: '#0d1430', ink: '#eef2ff', mute: '#8a93a8', acc: '#ff5d6c', line: '#1c2440' };
const LVL = [['Poor night', '#8a93a8'], ['Fair night', '#f2c94c'], ['Good night', '#46d9cf'], ['Great night', '#5ef0a0']];
const PAL = ['#ff5d6c', '#46d9cf', '#a5b4fc', '#f9a8d4', '#d9f99d'];

const param = (args.widgetParameter || '').trim();
const VISUAL = /visual|observe|view/i.test(param);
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
  return m;
}

// ---------- sky maths ----------
function night(A, loc, noon, wx, step) {
  const o = new A.Observer(loc.lat, loc.lon, 0), S = [];
  const hz = (b, d) => { const e = A.Equator(b, d, o, true, true); return A.Horizon(d, o, e.ra, e.dec, 'normal').altitude; };
  for (let t = noon.getTime(); t <= noon.getTime() + 24 * H; t += step) {
    const d = new Date(t), sun = hz('Sun', d);
    if (sun > 0 && S.length && S[S.length - 1].sun <= 0) break; // sunrise: night over
    if (sun > 0) continue;
    const c = wx.get(Math.floor(t / H));
    S.push({ d, sun, moon: hz('Moon', d), lst: (A.SiderealTime(d) + loc.lon / 15 + 48) % 24, cloud: c == null ? null : c });
  }
  let lim = -18; if (!S.some(s => s.sun < -18)) lim = -12;
  S.forEach(s => s.dark = s.sun < lim);
  const dk = S.filter(s => s.dark), ml = dk.filter(s => s.moon < 0), hpS = step / H;
  const mid = dk.length ? dk[dk.length >> 1].d : new Date(noon.getTime() + 12 * H);
  const ill = A.Illumination('Moon', mid).phase_fraction, phase = A.MoonPhase(mid);
  const cl = dk.map(s => s.cloud).filter(c => c != null);
  const N = { S, step, darkH: dk.length * hpS, moonlessH: ml.length * hpS, ill, phase, dusk: dk.length ? dk[0].d : null, dawn: dk.length ? new Date(dk[dk.length - 1].d.getTime() + step) : null, cloud: cl.length ? cl.reduce((a, b) => a + b, 0) / cl.length : null, astro: lim === -18, noon };
  const mh = N.moonlessH, c = N.cloud; let lvl = mh >= 5 ? 3 : mh >= 3 ? 2 : mh >= 1.5 ? 1 : 0;
  if (c != null) { if (c >= 70) lvl = 0; else if (c >= 45) lvl = Math.min(lvl, 1); else if (c >= 25) lvl = Math.min(lvl, 2); }
  if (VISUAL && lvl < 2 && (c == null || c < 45)) lvl = Math.max(lvl, 1);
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
    const score = Math.min(hours, 4) / 4 * (1 - .75 * pen) * bright * famous * (.6 + .4 * Math.min(1, Math.max(0, (maxAlt - 20) / 50)));
    out.push({ o, hours, first, last: new Date(last.getTime() + N.step), score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 5);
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

// ---------- build ----------
async function build() {
  const fam = PREVIEW || config.widgetFamily || 'small';
  const A = await loadAstronomy();
  const loc = await where();
  const [cat, wx] = await Promise.all([loadCatalog(), clouds(loc)]);
  const now = new Date(), noon = new Date(now); noon.setHours(12, 0, 0, 0);
  if (now.getHours() < 12) noon.setTime(noon.getTime() - 24 * H);
  const N = night(A, loc, noon, wx, 10 * 60000);
  const top = picks(cat, N, loc.lat);

  const w = new ListWidget();
  const g = new LinearGradient(); g.colors = [new Color(COL.bg2), new Color(COL.bg1)]; g.locations = [0, 1]; w.backgroundGradient = g;
  w.url = SITE + '#tonight';
  w.refreshAfterDate = new Date(Date.now() + H);
  w.setPadding(14, 15, 12, 15);
  const [vName, vCol] = LVL[N.lvl];

  const head = (st, sz) => {
    const r = st.addStack(); r.centerAlignContent();
    txt(r, 'TONIGHT', 10, COL.mute, 'b'); r.addSpacer();
    txt(r, VISUAL ? 'OBSERVE' : 'PHOTO', 9, COL.mute, 'm');
    st.addSpacer(4);
    const v = st.addStack(); v.centerAlignContent();
    const dot = v.addText('●'); dot.textColor = new Color(vCol); dot.font = Font.systemFont(sz * .7); v.addSpacer(5);
    txt(v, vName, sz, vCol, 'b');
  };
  const facts = st => {
    txt(st, `${fmtH(N.moonlessH)} moonless dark`, 13, COL.ink, 'm');
    st.addSpacer(2);
    txt(st, N.dusk ? `${fmtT(N.dusk)} – ${fmtT(N.dawn)}${N.astro ? '' : ' (no full dark)'}` : 'No full darkness', 12, COL.mute);
    st.addSpacer(2);
    txt(st, `${moonGlyph(N.phase)} ${Math.round(N.ill * 100)}%   ☁︎ ${N.cloud == null ? '—' : Math.round(N.cloud) + '%'}`, 12, COL.mute);
  };

  if (fam === 'small' || fam === 'accessoryRectangular') {
    if (fam === 'accessoryRectangular') {
      txt(w, vName, 13, COL.ink, 'b'); txt(w, `${fmtH(N.moonlessH)} dark · ☁︎ ${N.cloud == null ? '—' : Math.round(N.cloud) + '%'}`, 11, COL.ink);
      if (top[0]) txt(w, label(top[0].o), 11, COL.ink);
      return w;
    }
    head(w, 17); w.addSpacer(); facts(w);
    if (top[0]) { w.addSpacer(6); txt(w, `★ ${label(top[0].o)}`, 12, COL.ink, 'm'); }
    return w;
  }

  const row = w.addStack(); row.layoutHorizontally();
  const L = row.addStack(); L.layoutVertically(); L.size = new Size(fam === 'medium' ? 128 : 0, 0);
  head(L, fam === 'large' ? 20 : 17); L.addSpacer(); facts(L);
  row.addSpacer(12);
  const Rr = row.addStack(); Rr.layoutVertically();
  txt(Rr, 'BEST TARGETS', 10, COL.mute, 'b'); Rr.addSpacer(4);
  const n = fam === 'large' ? 5 : 3;
  if (!top.length) txt(Rr, 'Nothing well placed tonight', 12, COL.mute);
  top.slice(0, n).forEach((p, i) => {
    const r = Rr.addStack(); r.layoutVertically();
    const t = r.addStack(); t.centerAlignContent();
    const d = t.addText('●'); d.textColor = new Color(PAL[i]); d.font = Font.systemFont(8); t.addSpacer(5);
    txt(t, label(p.o), 13, COL.ink, 'm');
    txt(r, `   ${fmtT(p.first)}–${fmtT(p.last)} · ${fmtH(p.hours)}`, 11, COL.mute);
    if (i < n - 1) Rr.addSpacer(fam === 'large' ? 6 : 3);
  });
  Rr.addSpacer();

  if (fam === 'large') {
    w.addSpacer(10);
    txt(w, 'TONIGHT’S SKY  ·  dark blue = moonless, grey = cloud', 9, COL.mute, 'b'); w.addSpacer(4);
    const im = w.addImage(cloudBar(N, 300, 18)); im.cornerRadius = 5; im.imageSize = new Size(300, 18);
    const tr = w.addStack(); txt(tr, fmtT(N.S[0] && N.S[0].d), 9, COL.mute); tr.addSpacer(); txt(tr, fmtT(N.S.length ? new Date(N.S[N.S.length - 1].d.getTime() + N.step) : null), 9, COL.mute);
    w.addSpacer(10);
    txt(w, 'THIS WEEK', 9, COL.mute, 'b'); w.addSpacer(4);
    const wk = w.addStack();
    for (let i = 0; i < 7; i++) {
      const nn = new Date(noon.getTime() + i * 24 * H), Nw = i ? night(A, loc, nn, wx, 30 * 60000) : N;
      const c = wk.addStack(); c.layoutVertically(); c.centerAlignContent();
      txt(c, fmtDay(nn), 10, i ? COL.mute : COL.ink, i ? 'm' : 'b');
      const d = c.addText('●'); d.textColor = new Color(LVL[Nw.lvl][1]); d.font = Font.systemFont(14);
      txt(c, fmtH(Nw.moonlessH).replace(/ \d+m$/, ''), 9, COL.mute);
      if (i < 6) wk.addSpacer();
    }
  }
  w.addSpacer(2);
  return w;
}

async function errWidget(e) {
  const w = new ListWidget(); w.backgroundColor = new Color(COL.bg1); w.url = SITE;
  txt(w, 'Astro Night', 13, COL.ink, 'b'); w.addSpacer(4);
  const t = w.addText(String(e && e.message || e)); t.textColor = new Color(COL.mute); t.font = Font.systemFont(11);
  return w;
}

let widget, PREVIEW = null;
try { widget = await build(); } catch (e) { widget = await errWidget(e); }
if (config.runsInWidget || config.runsInAccessoryWidget) Script.setWidget(widget);
else {
  // Run from the Scriptable app: pick a size to preview.
  const a = new Alert(); a.title = 'Preview widget'; ['Small', 'Medium', 'Large'].forEach(x => a.addAction(x)); a.addCancelAction('Done');
  const i = await a.presentSheet();
  if (i >= 0) {
    PREVIEW = ['small', 'medium', 'large'][i];
    try { widget = await build(); } catch (e) { widget = await errWidget(e); }
    if (i === 0) await widget.presentSmall(); else if (i === 1) await widget.presentMedium(); else await widget.presentLarge();
  }
}
Script.complete();
