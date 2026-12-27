/* BioChem Data service worker: installable app, offline shell.
   HTML is network-first so a deploy shows up immediately; assets are cached.
   Bump CACHE on every push: the new worker activates, claims the pages and
   deletes every cache that is not the current one. */
var CACHE = 'biochem-data-v11';

var SHELL = [
  './index.html',
  './manifest.json?v=2',
  './favicon.png?v=2',
  './assets/site.css?v=2',
  './assets/search.js?v=2',
  './assets/search-index.json?v=2',
  './assets/img/crest-mark.png?v=2',
  './assets/img/crest-hero.webp?v=2',
  './assets/img/crest-splash.webp?v=2',
  './assets/img/crest-watermark.webp?v=2',
  './assets/icons/icon-192.png?v=2',
  './assets/icons/icon-512.png?v=2',
  './assets/icons/icon-maskable-512.png?v=2',
  './assets/icons/apple-touch-icon.png?v=2'
];

var FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);

  /* Web fonts: keep the page looking right with the network off. */
  if (FONT_HOSTS.indexOf(u.hostname) !== -1) {
    e.respondWith(caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        return res;
      });
    }));
    return;
  }

  if (u.origin !== location.origin) return;

  /* Course files stay off the cache: they are big, and they are never the
     thing that has to load instantly. Brand art and icons are the exception. */
  var brand = u.pathname.indexOf('/assets/icons/') !== -1 || u.pathname.indexOf('/assets/img/crest-') !== -1;
  if (!brand && /\.(pdf|pptx?|docx?|zip|jpe?g|png)$/i.test(u.pathname)) return;

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    }));
    return;
  }

  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
