const CACHE_NAME = 'masarak-pages-v3';
const ASSETS = ['./', './index.html', './portfolio.html', './cv.html', './css/app.css', './js/supabase-config.js', './js/cloud-sync.js', './js/qr-browser.js', './js/local-api.js', './js/app.js', './manifest.json', './icons/icon.svg'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET') return; if (!e.request.url.startsWith(self.location.origin)) return; e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE_NAME).then((ca) => ca.put(e.request, c)).catch(() => {}); return r; }).catch(() => caches.match(e.request))); });
