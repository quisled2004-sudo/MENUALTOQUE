const V = 'menualtoque-v2';
const A = ['/', '/index.html', '/style.css', '/fonts.css', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png',
  '/fonts/fraunces-latin-900-normal.woff2', '/fonts/inter-latin-500-normal.woff2', '/fonts/inter-latin-600-normal.woff2', '/fonts/inter-latin-700-normal.woff2', '/fonts/inter-latin-800-normal.woff2', '/fonts/poppins-latin-500-normal.woff2', '/fonts/poppins-latin-600-normal.woff2', '/fonts/poppins-latin-700-normal.woff2', '/fonts/poppins-latin-800-normal.woff2', '/fonts/lobster-latin-400-normal.woff2', '/fonts/nunito-latin-500-normal.woff2', '/fonts/nunito-latin-600-normal.woff2', '/fonts/nunito-latin-700-normal.woff2', '/fonts/nunito-latin-800-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(A)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const cp = r.clone();
      caches.open(V).then(c => c.put(e.request, cp));
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('/')))
  );
});
