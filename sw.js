// Giúp mở Field Report khi mất mạng. Có mạng thì luôn lấy bản mới nhất. Không cần sửa file này.
// Dashboard (dashboard.html) ở chung repo nhưng không lưu ở đây: Dashboard luôn cần mạng.
var C = 'dgm-fr-2';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(['./', 'config.js']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (l) {
    return Promise.all(l.filter(function (k) { return k.indexOf('dgm-fr-') === 0 && k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate' && !/\/(index\.html)?$/.test(u.pathname)) return;
  var key = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(function (x) {
    if (x.ok) { var y = x.clone(); caches.open(C).then(function (c) { c.put(key, y); }); }
    return x;
  }).catch(function () { return caches.open(C).then(function (c) { return c.match(key, { ignoreSearch: true }); }).then(function (m) { return m || Response.error(); }); }));
});