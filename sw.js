// Giúp mở app khi mất mạng. Có mạng thì luôn lấy bản mới nhất. Không cần sửa file này.
var C = 'dgm-fr-1';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(['./', 'config.js']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  var key = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(function (x) {
    if (x.ok) { var y = x.clone(); caches.open(C).then(function (c) { c.put(key, y); }); }
    return x;
  }).catch(function () { return caches.match(key, { ignoreSearch: true }).then(function (m) { return m || Response.error(); }); }));
});