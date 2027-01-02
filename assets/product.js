/* MG Bags: a product page for a product that lives in the repo folders.

   product.html?code=N200&brand=lenz

   The photos and the folder come from assets/products.js (same list the cards
   use, same photo order), and the name, size and description come from
   data/products.csv through assets/specs.js, which fills .pname/.psize/.pdesc
   from the code in .pcode. Nothing here is per product: upload a folder and its
   page exists. */
(function () {
  'use strict';

  var WA = '201065566466';
  var ORDER_PREFIX = 'عايز أطلب ';
  var SVG_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272-.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

  function qs(name) {
    try { return (new URLSearchParams(location.search)).get(name) || ''; } catch (e) { return ''; }
  }

  function norm(v) {
    return String(v || '').replace(/[\s\u00A0\u200B,]/g, '').toLowerCase();
  }

  /* عايز أطلب شنطة ظهر من لينز كود N300 */
  function orderText(p) {
    var ar = window.MG_BRAND_AR || {};
    var brand = ar[p.brand] || p.brandLabel || p.brand;
    var cat = p.catLabel || '';
    var msg = ORDER_PREFIX;
    if (cat) msg += cat + ' ';
    return msg + 'من ' + brand + ' كود ' + p.code;
  }

  function waLink(p) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(orderText(p));
  }

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function mount() {
    return document.getElementById('pdmount');
  }

  function message(title, body) {
    var box = mount();
    if (!box) return;
    var wrap = make('div', 'wrap');
    var sect = make('section', 'sect');
    sect.appendChild(make('h2', 'ar', title));
    sect.appendChild(make('p', 'lede', body));
    var a = make('a', 'btn', 'كل الموديلات ←');
    a.href = 'shop.html';
    sect.appendChild(a);
    wrap.appendChild(sect);
    box.appendChild(wrap);
  }

  /* the page itself: the same shape as model-2000.html, filled from the folder */
  function render(p) {
    var box = mount();
    if (!box) return;
    var photos = p.photos.map(function (f) { return p.dir + '/' + f; });
    var code = p.code;
    var alt = (code + ' ' + (p.name || '')).trim();

    var pd = make('div', 'pd mgallery');

    var left = make('div', 'rv');
    var pdimg = make('div', 'pdimg');
    var zoom = make('a', 'zoom');
    zoom.href = photos[0];
    var main = document.createElement('img');
    main.setAttribute('data-main', '1');
    main.src = photos[0];
    main.alt = alt;
    zoom.appendChild(main);
    pdimg.appendChild(zoom);
    left.appendChild(pdimg);
    left.appendChild(make('p', 'zhint', 'اضغط على الصورة لعرضها أكبر'));
    pd.appendChild(left);

    var txt = make('div', 'pdtxt rv');
    txt.appendChild(make('p', 'pcode', code));
    if (photos.length > 1) {
      var cth = make('div', 'cth mth');
      photos.slice(1).forEach(function (src, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-src', src);
        b.setAttribute('aria-label', code + ' photo ' + (i + 2));
        var im = document.createElement('img');
        im.src = src;
        im.alt = '';
        im.loading = 'lazy';
        b.appendChild(im);
        cth.appendChild(b);
      });
      txt.appendChild(cth);
    }
    var wa = make('a', 'btn');
    wa.href = waLink(p);
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.innerHTML = SVG_WA + ' اطلب على واتساب';
    txt.appendChild(wa);
    pd.appendChild(txt);

    var sect = make('section', 'sect wrap');
    sect.appendChild(pd);
    var pill = make('div', 'pillrow rv');
    var back = make('a', 'btn sm ghost', 'كل الموديلات ←');
    back.href = 'shop.html';
    pill.appendChild(back);
    sect.appendChild(pill);
    box.appendChild(sect);

    /* the swipe gallery, the peeking neighbour and the thumbnails are built by
       assets/site.js; it ran before this markup existed, so ask it again */
    if (typeof window.MG_GALLERY_BUILD === 'function') window.MG_GALLERY_BUILD(pd);
    /* .rv starts invisible until site.js observes it: it scanned the page before
       this markup existed, so show what was just added */
    if (typeof window.MG_REVEAL === 'function') window.MG_REVEAL(box);

    var h1 = document.getElementById('ph1');
    if (h1) h1.textContent = code;
    document.title = code + ' | MG Bags';
    var canon = document.querySelector('link[rel=canonical]');
    if (canon) canon.href = location.origin + location.pathname + '?code=' + encodeURIComponent(code);
    var og = document.querySelector('meta[property="og:image"]');
    if (og) og.setAttribute('content', new URL(photos[0], document.baseURI).href);
    var ogt = document.querySelector('meta[property="twitter:image"]');
    if (ogt) ogt.setAttribute('content', new URL(photos[0], document.baseURI).href);

    /* once data/products.csv has been read, the name and size are on the page:
       put them in the title and the description */
    var tries = 0;
    (function look() {
      var n = document.querySelector('.pname');
      var s = document.querySelector('.psize');
      var d = document.querySelector('.pdesc');
      if (n && n.textContent.trim()) {
        var name = n.textContent.trim();
        document.title = code + ' ' + name + ' | MG Bags';
        var desc = document.querySelector('meta[name=description]');
        if (desc) desc.setAttribute('content', code + ' ' + name + (s ? ' — ' + s.textContent.trim() : '') +
          (d ? '. ' + d.textContent.trim().slice(0, 120) : '') + ' — MG Bags');
        return;
      }
      if (tries++ < 15) setTimeout(look, 200);
    })();
  }

  function boot() {
    var code = qs('code');
    var brand = qs('brand');
    if (!code) { message('موديل مش معروف', 'افتح الصفحة من كارت المنتج في المتجر.'); return; }
    if (!window.MG_PRODUCTS || !window.MG_PRODUCTS.all) {
      message('الصفحة مش حملت', 'جرّب تحديث الصفحة.');
      return;
    }
    window.MG_PRODUCTS.all().then(function (list) {
      var want = norm(code);
      var hit = (list || []).filter(function (p) {
        if (norm(p.code) !== want) return false;
        return !brand || p.brand === brand;
      })[0];
      if (!hit) {
        message('الموديل ' + code + ' مش موجود', 'يمكن الكود اتغيّر أو المنتج اتشال. شوف المتجر.');
        return;
      }
      render(hit);
    }).catch(function () {
      message('الصفحة مش حملت', 'جرّب تحديث الصفحة.');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, false);
  else boot();
})();
