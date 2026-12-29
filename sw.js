// Keeps the app working at a dark site, with no signal or a weak one. App files: the network gets three seconds, then the saved copy.
// Weather and place-name requests go straight to the network; the page keeps its own last forecast.
const CACHE = 'anp-v125', IMG = 'anp-img';
const IMG_HOSTS = ['alasky.cds.unistra.fr', 'upload.wikimedia.org'];
const SHELL = ['./', './index.html', './astronomy.browser.min.js', './img.js', './sky.js', './globe.js', './learn.js', './deep.js', './light.js', './eye.js', './eye-stars.bin', './eye-glow.webp', './vary.js', './vary.json', './measure.js', './moon.js', './shown.js', './course.js', './course-scopes.js', './course-sky.js', './course-gravity.js', './course-solar.js', './course-far.js', './course-inside.js', './course-lives.js', './course-ends.js', './course-worlds.js', './newstar.js', './course-galaxies.js', './galaxies.json', './course-universe.js', './universe.json', './worlds.json', './sun-pair.json', './sun-a.jpg', './sun-b.jpg', './course-ui.js', './clusters.json', './sky-stars.bin', './sky-mw.jpg', './planets/earth.jpg', './planets/moon.jpg', './planets/mercury.jpg', './planets/mars.jpg', './planets/jupiter.jpg', './planets/neptune.jpg', './planets/venus.jpg', './planets/saturn.jpg', './planets/uranus.jpg', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
const OWN = new Set(SHELL.map(u => new URL(u, location).pathname)), own = q => OWN.has(new URL(q.url).pathname);
self.addEventListener('activate', e => {
  // star lists and maps fetched along the way move to the new cache, so an update doesn't download them again
  const move = async k => { const a = await caches.open(k), b = await caches.open(CACHE); for (const q of await a.keys()) if (!own(q) && !await b.match(q)) { const r = await a.match(q); if (r && r.ok) await b.put(q, r).catch(() => {}); } await caches.delete(k); };
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMG).map(k => move(k).catch(() => caches.delete(k))))));
  self.clients.claim();
});
// the page asks for course.js?v=4, but the copy saved on install has no ?v, so match without it too
const saved = async q => await caches.match(q) || await caches.match(q, { ignoreSearch: true });
// a saved script may stand in for a slow one only if it is the version the page asked for: the saved page says which those are
let PAGE; const same = async q => { const u = new URL(q.url); if (!/^\?v=/.test(u.search)) return true; PAGE = PAGE || caches.open(CACHE).then(c => c.match('./index.html')).then(r => r ? r.text() : ''); return (await PAGE).includes(u.pathname.split('/').pop() + u.search); };
let slow = 0; // until when to answer from the saved copy at once, after the network was found too slow
async function serve(e) {
  const q = e.request, hit = await saved(q);
  const net = fetch(q).then(r => {
    // the app's own files are saved as one set on install; anything else is saved as it is used
    if (r.status === 200 && !r.redirected && !own(q)) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(q, copy)).catch(() => {})); }
    return r;
  });
  if (!hit) return net.catch(async () => q.mode === 'navigate' && await caches.match('./index.html') || Response.error());
  const back = net.catch(() => null); e.waitUntil(back);
  if (await same(q)) {
    const wait = Date.now() < slow ? 0 : 3000, r = await Promise.race([back, new Promise(ok => setTimeout(ok, wait, 'late'))]);
    if (r === 'late') { if (wait) slow = Date.now() + 20000; return hit; }
  }
  const r = await back; return r && r.status < 500 ? r : hit;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Sky photos: cache first, so targets opened before still show their picture at a dark site.
  if (IMG_HOSTS.includes(u.hostname)) {
    e.respondWith(caches.open(IMG).then(c => c.match(e.request).then(hit => hit && !(e.request.mode === 'cors' && hit.type === 'opaque') ? hit : fetch(e.request).then(r => { // Sky view reads the pixels, so a copy saved by a plain <img> will not do
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      c.keys().then(ks => ks.length > 400 && Promise.all(ks.slice(0, ks.length - 400).map(k => c.delete(k))));
      return r;
    }))));
    return;
  }
  if (u.origin !== location.origin || e.request.cache === 'no-store') return; // no-store: the page is asking what is really published
  e.respondWith(serve(e));
});
