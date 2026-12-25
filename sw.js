/* Alfred's Slides service worker.
   Rules that matter:
   - index.html and build.txt are NETWORK FIRST. A cached shell would pin him to an old build
     and the build guard in the page could never fire.
   - deck files are cache-first, added the first time their form is opened.
   - old caches are deleted on activate. */
const VERSION = 'b125';
const SHELL = 'shell-' + VERSION;
const DECKS = 'decks-' + VERSION;
const SHELL_FILES = [
  '/slides/',
  '/slides/index.html',
  '/slides/app.js?v=125',
  '/slides/diagram.js?v=20',
  '/slides/manifest.webmanifest',
  '/slides/icon-192.png',
  '/slides/icon-512.png',
  '/slides/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(SHELL).then(c => Promise.all(
      SHELL_FILES.map(u => c.add(new Request(u, {cache:'reload'})).catch(() => null))
    )).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== SHELL && k !== DECKS).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

function isHtmlOrBuild(url) {
  return url.pathname.endsWith('/slides/') ||
         url.pathname.endsWith('/slides/index.html') ||
         url.pathname.endsWith('/build.txt');
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // network first: html, build.txt
  if (isHtmlOrBuild(url) || req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req).then(hit => hit || caches.match('/slides/index.html')))
    );
    return;
  }

  // cache first: deck files, icons, manifest, scripts
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok && (url.pathname.endsWith('.js') || url.pathname.endsWith('.png') || url.pathname.endsWith('.webmanifest'))) {
        const copy = res.clone();
        caches.open(url.pathname.endsWith('.js') ? DECKS : SHELL).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => hit))
  );
});
