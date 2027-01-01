/* MG BAGS preview - service worker (same-origin only, versioned caches) */
var VERSION = 'mg-v11';
var BASE = self.registration.scope;   // works at any path (repo subpath or domain root)
var CORE_CACHE = 'mg-core-' + VERSION;
var IMG_CACHE = 'mg-img-' + VERSION;
var CORE = [
  "/",
  "/index.html",
  "/shop.html",
  "/category/backpack.html",
  "/category/school.html",
  "/category/laptop.html",
  "/category/handbag.html",
  "/brand.html",
  "/about.html",
  "/contact.html",
  "/model-2000.html",
  "/model-20010.html",
  "/model-20011.html",
  "/model-20012.html",
  "/model-20013.html",
  "/model-20014.html",
  "/model-20015.html",
  "/model-2003.html",
  "/model-2006.html",
  "/model-2007.html",
  "/model-2008.html",
  "/model-2009.html",
  "/model-3000.html",
  "/model-cat-7.html",
  "/model-cat1-b.html",
  "/model-cat2-la.html",
  "/model-lat-5.html",
  "/model-pro-2005.html",
  "/model-protect-20015.html",
  "/bag-01.html",
  "/bag-02.html",
  "/bag-03.html",
  "/bag-04.html",
  "/assets/site.css?v=19ca2d91-gal1",
  "/assets/site.js?v=15a56605-bag1",
  "/assets/brands.js?v=6",
  "/assets/categories.js?v=3",
  "/assets/bannermarks.js?v=4",
  "/assets/typefilter.js?v=5",
  "/assets/products.js?v=7974b427",
  "/assets/media.js?v=3",
  "/assets/catalog.js?v=1",
  "/assets/seo.js?v=2",
  "/assets/img/logo-arctic.webp",
  "/assets/img/logo-coolbell.webp",
  "/assets/img/logo-elite.webp",
  "/assets/img/logo-gw.webp",
  "/assets/img/logo-haven.webp",
  "/assets/img/logo-lenz.webp",
  "/assets/img/logo-meinaili.webp",
  "/assets/img/logo-poso.webp",
  "/assets/img/logo-protect.webp",
  "/assets/img/logo-rahala.webp",
  "/assets/img/logo-vcase.webp",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/manifest.webmanifest",
  "/offline.html"
];

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CORE_CACHE);
    await Promise.all(CORE.map(function (u) {
      return c.add(new Request(new URL(u.replace(/^\//, ''), BASE), { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k !== CORE_CACHE && k !== IMG_CACHE) return caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;              // never touch other origins / WhatsApp

  var dest = req.destination;
  var isHTML = req.mode === 'navigate' || dest === 'document';
  var isAsset = dest === 'style' || dest === 'script' || url.pathname.slice(-21) === '/manifest.webmanifest';
  var isImage = dest === 'image' || /\.(png|webp|jpg|jpeg|svg|ico)$/i.test(url.pathname);

  if (isHTML || isAsset) {
    e.respondWith((async function () {
      try {
        var res = await fetch(req, { cache: 'no-store' });      // online: always the current file
        if (res && res.ok && res.type === 'basic') {
          var c = await caches.open(CORE_CACHE);
          c.put(req, res.clone());
        }
        return res;
      } catch (err) {
        var cache = await caches.open(CORE_CACHE);
        var hit = await cache.match(req, { ignoreSearch: isAsset });
        if (hit) return hit;
        if (isHTML) {
          var off = await cache.match(new URL('offline.html', BASE).href);
          if (off) return off;
          return new Response('\u0644\u0627 \u064a\u0648\u062c\u062f \u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u0625\u0646\u062a\u0631\u0646\u062a', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        }
        return Response.error();
      }
    })());
    return;
  }

  if (isImage) {
    e.respondWith((async function () {
      var cache = await caches.open(IMG_CACHE);
      var hit = await cache.match(req);
      if (hit) return hit;
      try {
        var res = await fetch(req);
        if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
        return res;
      } catch (err) {
        return new Response('', { status: 504, statusText: 'offline' });
      }
    })());
  }
});
