// Keeps the app working offline at a dark site. App files: network first, cache fallback.
// Weather and place-name requests go straight to the network; the page keeps its own last forecast.
const CACHE = 'anp-v123', IMG = 'anp-img';
const IMG_HOSTS = ['alasky.cds.unistra.fr', 'upload.wikimedia.org'];
const SHELL = ['./', './index.html', './astronomy.browser.min.js', './img.js', './sky.js', './globe.js', './learn.js', './deep.js', './light.js', './eye.js', './eye-stars.bin', './eye-glow.webp', './vary.js', './vary.json', './measure.js', './moon.js', './course.js', './course-scopes.js', './course-sky.js', './course-gravity.js', './course-solar.js', './course-far.js', './course-inside.js', './course-lives.js', './course-ends.js', './course-worlds.js', './newstar.js', './course-galaxies.js', './galaxies.json', './course-universe.js', './universe.json', './worlds.json', './sun-pair.json', './sun-a.jpg', './sun-b.jpg', './course-ui.js', './clusters.json', './sky-stars.bin', './sky-mw.jpg', './planets/earth.jpg', './planets/moon.jpg', './planets/mercury.jpg', './planets/mars.jpg', './planets/jupiter.jpg', './planets/neptune.jpg', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMG).map(k => caches.delete(k)))));
  self.clients.claim();
});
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
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
    // the page asks for course.js?v=4, but the copy saved on install has no ?v, so match without it too
  }).catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || caches.match('./index.html'))));
});
