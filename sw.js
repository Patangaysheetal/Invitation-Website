/*  Vinay & Varsha — lets the invitation open like an app and still load
    with a weak signal. Always tries the internet first, so new uploads
    show up straight away; falls back to the saved copy only when offline
    or very slow. Nothing to edit here.  */
const CACHE = 'vv-invite-1';
const CORE = [
  './', 'index.html', 'photos.html', 'manifest.webmanifest',
  'site.css?v=8', 'shared.js?v=9', 'config.js?v=8',
  'beam.svg?v=8', 'favicon.svg?v=8', 'florals-left.svg?v=8', 'florals-right.svg?v=8', 'kalash.svg?v=8',
  'lily-w.svg?v=8', 'lotus-b.svg?v=8', 'lotus-p.svg?v=8', 'mandala-tile.svg?v=8', 'mandala.svg?v=8',
  'pol-celebration.svg?v=8', 'banana-leaf.svg', 'lotus-w.svg', 'kolam-band.svg',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('vv-invite-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== self.location.origin && !isFont) return; // photo wall, maps etc. go straight to the internet

  if (isFont) { // fonts never change: use the saved copy when there is one
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }))));
    return;
  }

  const live = fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  });
  const saved = () => caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true }))
    .then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined));
  const slow = new Promise((resolve) => setTimeout(resolve, 4000));

  e.respondWith(
    Promise.race([live.catch(() => null), slow.then(() => null)]).then((res) => {
      if (res) return res;
      return saved().then((hit) => hit || live);
    })
  );
});
