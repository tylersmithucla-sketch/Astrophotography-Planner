'use strict';
// Names on a Moon photo. Finds the disc, works out which way up it is by matching the photo to the Moon map, then places the names.
// Nothing leaves the device.
(root => {
const R = Math.PI / 180;
// name, kind (m sea, r crater with bright rays, d dark-floored crater, c crater, t mountains), latitude, longitude (east positive), size in km, priority, plain name, one fact
// positions and sizes: IAU Gazetteer of Planetary Nomenclature
const F = [
  ["Oceanus Procellarum", "m", 20.67, -56.68, 2590.0, 9, "Ocean of Storms", "The largest dark plain on the Moon. Like all the seas, it is cooled lava, not water."],
  ["Mare Imbrium", "m", 34.72, -14.91, 1150.0, 10, "Sea of Rains", "A huge impact dug this basin about 3.9 billion years ago. Lava filled it later."],
  ["Mare Serenitatis", "m", 27.29, 18.36, 674, 10, "Sea of Serenity", "Apollo 17, the last crewed landing, touched down by its southeastern edge in 1972."],
  ["Mare Tranquillitatis", "m", 8.35, 30.83, 876, 10, "Sea of Tranquillity", "Apollo 11 landed near its southwestern edge in 1969. Titanium in the lava makes it slightly bluer than its neighbours."],
  ["Mare Crisium", "m", 16.18, 59.1, 556, 10, "Sea of Crises", "It looks like an upright oval because you see it at an angle. It is really wider from east to west."],
  ["Mare Fecunditatis", "m", -7.83, 53.67, 840, 8, "Sea of Fertility", "Luna 16 landed here in 1970 and sent soil back to Earth, with no crew on board."],
  ["Mare Nectaris", "m", -15.19, 34.6, 339, 8, "Sea of Nectar", "Lava inside an impact basin about 3.9 billion years old."],
  ["Mare Nubium", "m", -20.59, -17.29, 714, 8, "Sea of Clouds", "At its eastern side is the Straight Wall, a fault about 110 km long."],
  ["Mare Humorum", "m", -24.48, -38.57, 420, 8, "Sea of Moisture", "A round impact basin, filled with lava a few kilometres deep."],
  ["Mare Frigoris", "m", 57.59, -0.01, 1450.0, 7, "Sea of Cold", "A long thin sea along the north. Most seas fill a round basin, but this one does not."],
  ["Mare Vaporum", "m", 13.2, 4.09, 242, 5, "Sea of Vapours", "A small lava plain just southeast of the Apennine mountains."],
  ["Sinus Iridum", "m", 45.01, -31.67, 249, 5, "Bay of Rainbows", "Half a crater. Lava from the Sea of Rains drowned its southeastern wall."],
  ["Tycho", "r", -43.3, -11.22, 85, 10, "", "Only about 108 million years old. The bright rays are rock thrown out by the impact, and some reach over 1,500 km."],
  ["Copernicus", "r", 9.62, -20.08, 96, 9, "", "About 800 million years old, with terraced walls almost 4 km high and peaks in the middle."],
  ["Kepler", "r", 8.12, -38.01, 29, 8, "", "A young crater whose rays overlap those of Copernicus."],
  ["Aristarchus", "r", 23.73, -47.49, 40, 8, "", "The brightest large spot on the Moon. The rock it dug up is pale and has had little time to darken."],
  ["Proclus", "r", 16.09, 46.89, 27, 5, "", "Its rays leave a dark gap, because the impact came in at a low angle."],
  ["Langrenus", "r", -8.86, 61.04, 132, 7, "", "Terraced walls and twin peaks in the middle. It is round, but looks squashed near the edge."],
  ["Stevinus", "r", -32.49, 54.14, 72, 5, "", "Close to a small, very bright ray crater that stands out at full Moon."],
  ["Plato", "d", 51.62, -9.38, 101, 8, "", "Its smooth dark floor is lava that filled the crater long after it formed."],
  ["Grimaldi", "d", -5.38, -68.36, 235, 7, "", "One of the darkest spots on the Moon, a basin with a lava floor."],
  ["Endymion", "d", 53.61, 56.48, 122, 4, "", "An old crater with a dark, flat lava floor."],
  ["Schickard", "d", -44.38, -55.11, 212, 4, "", "An old walled plain with a floor in patches of light and dark."],
  ["Petavius", "c", -25.39, 60.78, 184, 8, "", "A straight crack runs from the central peaks to the wall."],
  ["Clavius", "c", -58.62, -14.73, 231, 8, "", "One of the largest craters on the near side, with a curved chain of smaller craters across its floor."],
  ["Theophilus", "c", -11.45, 26.28, 99, 7, "", "Sharp walls and a central peak. It cut into its older neighbour Cyrillus."],
  ["Ptolemaeus", "c", -9.16, -1.84, 154, 7, "", "An old, flat-floored crater near the middle of the near side."],
  ["Alphonsus", "c", -13.39, -2.85, 111, 5, "", "Dark spots on its floor are ash from ancient eruptions."],
  ["Arzachel", "c", -18.26, -1.93, 97, 5, "", "Younger than Ptolemaeus and Alphonsus above it, so its walls are still sharp."],
  ["Gassendi", "c", -17.55, -39.96, 111, 6, "", "Its floor is full of cracks, pushed up by lava from below."],
  ["Archimedes", "c", 29.72, -3.99, 81, 5, "", "Lava flooded the floor and buried its central peak."],
  ["Aristoteles", "c", 50.24, 17.32, 88, 5, "", "Ridges of thrown-out rock spread around it."],
  ["Posidonius", "c", 31.88, 29.99, 95, 5, "", "A tilted, cracked floor at the edge of the Sea of Serenity."],
  ["Atlas", "c", 46.74, 44.38, 88, 5, "", "Cracks cross its floor. Hercules sits beside it."],
  ["Hercules", "c", 46.82, 39.21, 68, 5, "", "A dark lava floor with one sharp young crater on it."],
  ["Cleomedes", "c", 27.6, 55.5, 131, 6, "", "A large old crater just north of the Sea of Crises."],
  ["Furnerius", "c", -36.0, 60.54, 135, 4, "", "A worn old crater near the southeastern edge."],
  ["Maginus", "c", -50.03, -5.98, 156, 4, "", "So old that later impacts have worn its walls down."],
  ["Longomontanus", "c", -49.55, -21.88, 145, 4, "", "A large worn crater southwest of Tycho."],
  ["Eratosthenes", "c", 14.47, -11.32, 59, 6, "", "About 3.2 billion years old. A whole era of the Moon’s history is named after it."],
  ["Montes Apenninus", "t", 19.87, 0.03, 600, 6, "Apennine Mountains", "The rim of the Imbrium basin, with peaks about 5 km high."]
].map(a => ({ n: a[0], k: a[1], lat: a[2], lon: a[3], km: a[4], p: a[5], en: a[6], f: a[7] }));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const body = (lat, lon) => [Math.cos(lat * R) * Math.cos(lon * R), Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R)];
// the Moon as seen from here at that moment: view axes in the Moon's own frame (x right, y up with its north up, z towards you) and the Sun's direction
function view(A, date, obs) {
  const ax = A.RotationAxis('Moon', date), n = [ax.north.x, ax.north.y, ax.north.z], Q = [-Math.sin(ax.ra * 15 * R), Math.cos(ax.ra * 15 * R), 0], M = cross(n, Q), w = ax.spin * R, X = Q.map((q, i) => q * Math.cos(w) + M[i] * Math.sin(w)), Y = cross(n, X), to = v => unit([dot(v, X), dot(v, Y), dot(v, n)]);
  const g = A.GeoVector('Moon', date, true), o = obs ? A.ObserverVector(date, obs, false) : { x: 0, y: 0, z: 0 }, s = A.GeoVector('Sun', date, true);
  const z = to([o.x - g.x, o.y - g.y, o.z - g.z]), sun = to([s.x - g.x, s.y - g.y, s.z - g.z]), x = unit(cross([0, 0, 1], z)), y = cross(z, x);
  return { x, y, z, sun };
}
// circle through the outer edge of the lit part; the shadow line is ignored because it doesn't fit the same circle
function disc(g, w, h) {
  const s = Float32Array.from(g).sort(), bg = s[Math.floor(s.length * .12)], hi = s[Math.floor(s.length * .995)], thr = bg + (hi - bg) * .16; if (hi - bg < 12) return null;
  let n = 0, cx = 0, cy = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y * w + x] > thr) { n++; cx += x; cy += y; } if (n < 200) return null; cx /= n; cy /= n;
  const P = []; for (let a = 0; a < 360; a += 1.5) { const c = Math.cos(a * R), q = Math.sin(a * R); let last = 0, run = 0; for (let r = 1; ; r += .5) { const x = Math.round(cx + c * r), y = Math.round(cy + q * r); if (x < 0 || y < 0 || x >= w || y >= h) { if (run > 3) last = 0; break; } if (g[y * w + x] > thr) { run++; if (run > 2) last = r; } else run = 0; } if (last > 5) P.push([cx + c * last, cy + q * last]); }
  let best = null, seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, big = Math.sqrt(n / Math.PI);
  for (let t = 0; t < 1500 && P.length > 20; t++) { const [a, b, c] = [0, 0, 0].map(() => P[Math.floor(rnd() * P.length)]), d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1) continue; const A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2, x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / d, y = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / d, r = Math.hypot(a[0] - x, a[1] - y); if (r < big * .9 || r > Math.max(w, h)) continue;
    let k = 0; for (const p of P) if (Math.abs(Math.hypot(p[0] - x, p[1] - y) - r) < Math.max(1.2, r * .012)) k++; if (!best || k > best.k) best = { x, y, r, k }; }
  return best && best.k > P.length * .25 ? { ...best, bg, thr } : null;
}
const blur = (a, N, r) => { const o = new Float32Array(N * N), t = new Float32Array(N * N), run = (s, d, st, ln) => { for (let l = 0; l < N; l++) { let q = 0; const b = l * ln; for (let i = -r; i <= r; i++) q += s[b + Math.max(0, Math.min(N - 1, i)) * st]; for (let i = 0; i < N; i++) { d[b + i * st] = q / (2 * r + 1); q += s[b + Math.min(N - 1, i + r + 1) * st] - s[b + Math.max(0, i - r) * st]; } } }; run(a, t, 1, N); run(t, o, N, 1); return o; };
/* g: brightness of the photo, row by row; map: { d, w, h } brightness of the Moon map, longitude 0 in the middle. Returns { x, y, r, rot, flip, q } in pixels */
function fit(g, w, h, map, V) {
  const D = disc(g, w, h); if (!D) return null; const N = 96, H = N / 2 - 2;
  const px = (a, W, HH, x, y) => { x = Math.max(0, Math.min(W - 1.001, x)); y = Math.max(0, Math.min(HH - 1.001, y)); const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = j * W + i; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + W] * (1 - u) + a[k + W + 1] * u) * v; };
  // the map as a flat disc, north up, smooth shading left out; the same for the photo, so only light and dark ground is compared
  const M = new Float32Array(N * N), on = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i - N / 2) / H, v = (N / 2 - j) / H, s = 1 - u * u - v * v; if (s <= .02) continue; const z = Math.sqrt(s), b = [0, 1, 2].map(k => u * V.x[k] + v * V.y[k] + z * V.z[k]), la = Math.asin(b[2]), lo = Math.atan2(b[1], b[0]); M[j * N + i] = px(map.d, map.w, map.h, (lo / (2 * Math.PI) + .5) * map.w, (.5 - la / Math.PI) * map.h); on[j * N + i] = 1; }
  const flat = (a, m) => { const f = Float32Array.from(m), B = blur(a, N, 9), C = blur(f, N, 9), o = new Float32Array(N * N); for (let i = 0; i < o.length; i++) if (m[i]) o[i] = a[i] / (B[i] / Math.max(C[i], .01) + 1e-3) - 1; return blur(o, N, 1); };
  const MF = flat(M, on);
  const patch = (cx, cy, r) => { const a = new Float32Array(N * N), m = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i - N / 2) / H, v = (j - N / 2) / H; if (u * u + v * v > .9) continue; const q = px(g, w, h, cx + u * r, cy + v * r) - D.bg; if (q < (D.thr - D.bg) * 1.3) continue; a[j * N + i] = q; m[j * N + i] = 1; } return { p: flat(a, m), m }; };
  const score = (P, rot, fl) => { const c = Math.cos(rot * R), s = Math.sin(rot * R); let n = 0, a = 0, b = 0, aa = 0, bb = 0, ab = 0; for (let j = 2; j < N - 2; j += 1) for (let i = 2; i < N - 2; i += 1) { if (!P.m[j * N + i]) continue; let u = i - N / 2, v = j - N / 2; const x = fl * (c * u + s * v), y = -s * u + c * v; const X = Math.round(x + N / 2), Y = Math.round(y + N / 2), k = Y * N + X; if (!on[k]) continue; const p = P.p[j * N + i], q = MF[k]; n++; a += p; b += q; aa += p * p; bb += q * q; ab += p * q; } return n < 300 ? -1 : (ab - a * b / n) / Math.sqrt((aa - a * a / n) * (bb - b * b / n) + 1e-9); };
  let B = { x: D.x, y: D.y, r: D.r, rot: 0, flip: 1, q: -1 }; const P0 = patch(D.x, D.y, D.r); for (const fl of [1, -1]) for (let t = 0; t < 360; t += 4) { const q = score(P0, t, fl); if (q > B.q) B = { ...B, rot: t, flip: fl, q }; }
  for (let st = 1; st > .1; st /= 2) for (let go = true, k = 0; go && k < 12; k++) { go = false; for (const [a, b, c, d] of [[st, 0, 0, 0], [-st, 0, 0, 0], [0, st, 0, 0], [0, -st, 0, 0], [0, 0, st, 0], [0, 0, -st, 0], [0, 0, 0, 2 * st], [0, 0, 0, -2 * st]]) { const u = D.r / 80, x = B.x + a * u, y = B.y + b * u, r = B.r + c * u, rot = B.rot + d, q = score(d ? patch(B.x, B.y, B.r) : patch(x, y, r), rot, B.flip); if (q > B.q + 1e-4) { B = { x, y, r, rot, flip: B.flip, q }; go = true; } } }
  return B;
}
// where a place on the Moon lands in the photo; up is how high the Sun stands there, in degrees
function place(f, T, V) { const b = body(f.lat, f.lon), u = dot(b, V.x), v = dot(b, V.y), z = dot(b, V.z), c = Math.cos(T.rot * R), s = Math.sin(T.rot * R), X = T.flip * u, Y = -v; return { x: T.x + T.r * (c * X - s * Y), y: T.y + T.r * (s * X + c * Y), z, up: Math.asin(Math.max(-1, Math.min(1, dot(b, V.sun)))) / R }; }
// what is worth naming in this light: seas always, ray craters under a high Sun, ordinary craters only near the shadow line, where shadows give them shape
function names(T, V, max) {
  const L = []; for (const f of F) { const q = place(f, T, V); if (q.z < .17 || q.up < (f.k === 'm' ? 3 : 1.5)) continue; let p = f.p; if (f.k === 'c' || f.k === 't') { if (q.up > 32) continue; p += (32 - q.up) / 8; } if (f.k === 'r' && q.up < 20) p -= 1; L.push({ f, ...q, p, r: T.r * f.km / 2 / 1737.4 }); }
  return L.sort((a, b) => b.p - a.p).slice(0, max || 18);
}
root.MoonMap = { F, view, fit, place, names, disc };
})(typeof window === 'undefined' ? globalThis : window);
