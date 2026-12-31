/* MG Bags: الصور اللي بتتغير من الفولدرات نفسها — من غير أي تعديل في الكود.

     media/header/01.jpg                البنر الرئيسي فوق في الصفحة الرئيسية
     media/banners/<القسم>/01.jpg       كروت الأقسام (a.tcard → shop.html?type=…)
     media/gallery/01.jpg               شريط الصور اللي تحت خالص قبل الفوتر
     selected/<الكود>/01.jpg            كارت «موديلات مختارة» بالكود ده

   القائمة بتتقرا من GitHub tree API العام (من غير توكن في المتصفح)، بتتكاش
   في localStorage لشوية دقايق، وبتتحط فوق الـHTML الثابت. أي خانة فولدرها
   فاضي أو الـAPI فشل بتفضل زي ما هي: الصفحة عمرها ما تبقى فاضية أو مكسورة
   بسبب السكريبت ده. */
(function () {
  'use strict';

  var REPO = 'mgbagsegypt/mg-bags-assets';
  var BRANCH = 'main';
  var TREE_URL = 'https://api.github.com/repos/' + REPO + '/git/trees/' + BRANCH + '?recursive=1';
  var CACHE_KEY = 'mg-media-v1';
  var TTL = 10 * 60 * 1000;               /* 10 دقايق */
  var IMG = /\.(jpe?g|png|webp|avif)$/i;

  /* اسم فولدر القسم بالعربي = القسم بتاعه. بنقبل شنطة/شنط وبال أو من غير ال. */
  var CATS = [
    { key: 'handbag',  words: ['يد'] },
    { key: 'backpack', words: ['ظهر', 'ضهر'] },
    { key: 'laptop',   words: ['لاب'] },
    { key: 'school',   words: ['مدرس', 'مدارس'] },
    { key: 'crossbody', words: ['كروس'] }
  ];

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function catOf(folder) {
    var n = norm(folder);
    if (!n) return '';
    for (var i = 0; i < CATS.length; i++) {
      for (var j = 0; j < CATS[i].words.length; j++) {
        if (n.indexOf(CATS[i].words[j]) >= 0) return CATS[i].key;
      }
    }
    return '';
  }

  function catKey(slug) {
    var s = String(slug || '').toLowerCase();
    for (var i = 0; i < CATS.length; i++) if (CATS[i].key === s) return s;
    return catOf(slug);
  }

  function order(name) {
    var m = /^(\d+)/.exec(name);
    return m ? parseInt(m[1], 10) : 9999;
  }

  function sortList(list) {
    list.sort(function (a, b) {
      var d = order(a.file) - order(b.file);
      return d !== 0 ? d : a.file.localeCompare(b.file);
    });
    return list;
  }

  function getJSON(url) {
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
  }

  function urlOf(item) {
    var q = item.sha ? '?v=' + item.sha.slice(0, 8) : '';
    return encodeURI(item.dir + '/' + item.file) + q;
  }

  /* ---- قراءة الريبو ------------------------------------------------------ */

  function readTree() {
    return getJSON(TREE_URL).then(function (data) {
      var tree = (data && data.tree) || [];
      var out = { header: [], gallery: [], banners: {}, selected: {} };
      tree.forEach(function (e) {
        if (!e || e.type !== 'blob') return;
        var parts = String(e.path || '').split('/');
        if (parts.length < 3) return;
        var file = parts[parts.length - 1];
        if (!IMG.test(file)) return;                 /* README.md وأي حاجة مش صورة بتتطنش */
        var item = { dir: parts.slice(0, -1).join('/'), file: file, sha: e.sha || '' };

        if (parts[0] === 'media' && parts.length === 3) {
          if (parts[1] === 'header') out.header.push(item);
          else if (parts[1] === 'gallery') out.gallery.push(item);
        } else if (parts[0] === 'media' && parts[1] === 'banners' && parts.length === 4) {
          var k = catOf(parts[2]);
          if (k) (out.banners[k] = out.banners[k] || []).push(item);
        } else if (parts[0] === 'selected' && parts.length === 3) {
          var code = parts[1].toUpperCase();
          (out.selected[code] = out.selected[code] || []).push(item);
        }
      });
      sortList(out.header);
      sortList(out.gallery);
      Object.keys(out.banners).forEach(function (k) { sortList(out.banners[k]); });
      Object.keys(out.selected).forEach(function (k) { sortList(out.selected[k]); });
      return out;
    });
  }

  /* نتيجة فاضية (الـAPI لسه ما شافش الرفع) بتتكاش دقيقتين بس بدل 10 */
  function ttlOf(tree) {
    var n = (tree.header || []).length + (tree.gallery || []).length +
            Object.keys(tree.banners || {}).length + Object.keys(tree.selected || {}).length;
    return n ? TTL : 2 * 60 * 1000;
  }

  function load() {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { cached = null; }
    if (cached && cached.at && cached.tree && (Date.now() - cached.at) < ttlOf(cached.tree)) {
      return Promise.resolve(cached.tree);
    }
    return readTree().then(function (tree) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), tree: tree })); } catch (e) {}
      return tree;
    }).catch(function () {
      return (cached && cached.tree) || null;      /* الكاش القديم أحسن من مفيش */
    });
  }

  /* ---- تبديل صورة بعد ما نتأكد إنها بتحمّل ------------------------------- */

  function swap(img, url, done) {
    if (!img || !url) return;
    var probe = new Image();
    probe.onload = function () {
      img.src = url;
      if (probe.naturalWidth && probe.naturalHeight) {
        img.setAttribute('width', probe.naturalWidth);
        img.setAttribute('height', probe.naturalHeight);
      }
      if (done) done();
    };
    probe.onerror = function () { if (done) done(); };   /* الصورة القديمة بتفضل */
    probe.src = url;
  }

  /* ---- 1. البنر الرئيسي -------------------------------------------------- */

  function hero(list) {
    if (!list || !list.length) return;
    var img = document.querySelector('.hero-banner .banner-wrap img') ||
              document.querySelector('.hero-banner img');
    swap(img, urlOf(list[0]));
  }

  /* ---- 2. كروت الأقسام --------------------------------------------------- */

  function tiles(banners) {
    var used = {};
    [].slice.call(document.querySelectorAll('a.tcard[href]')).forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var m = /[?&]type=([^&#]+)/.exec(href);
      var key;
      if (m) {
        try { key = catKey(decodeURIComponent(m[1])); } catch (e) { key = catKey(m[1]); }
      } else {
        var c = /category\/([a-z-]+)\.html/.exec(href);   /* category/<slug>.html */
        if (!c) return;
        key = catKey(c[1]);
      }
      var list = key && banners[key];
      if (!list || !list.length) return;
      var i = used[key] || 0;
      used[key] = i + 1;
      if (i >= list.length) return;              /* صور أقل من الكروت: الكارت بيفضل زي ما هو */
      var img = a.querySelector('img.tcard-img') || a.querySelector('img');
      swap(img, urlOf(list[i]));
    });
  }

  /* ---- 3. شريط الصور اللي تحت ------------------------------------------- */

  function gallery(list) {
    var box = document.querySelector('#photos3 .pg3');
    if (!box || !list || !list.length) return;
    var old = [].slice.call(box.querySelectorAll('a'));
    var hrefs = old.map(function (a) { return a.getAttribute('href') || 'shop.html'; });
    var shape = ['', '', '', 'sq', 'wide'];       /* نفس شكل الشريط الحالي */

    var ready = [];
    var left = list.length;
    list.forEach(function (item, idx) {
      var probe = new Image();
      probe.onload = function () { ready[idx] = item; if (--left === 0) draw(); };
      probe.onerror = function () { if (--left === 0) draw(); };
      probe.src = urlOf(item);
    });

    function draw() {
      var items = ready.filter(Boolean);
      if (!items.length) return;                  /* مفيش ولا صورة بتحمّل: الشريط زي ما هو */
      var frag = document.createDocumentFragment();
      items.forEach(function (item, i) {
        var a = document.createElement('a');
        a.className = 'pc3 rv in' + (shape[i] ? ' ' + shape[i] : '');
        a.href = hrefs[i] || hrefs[hrefs.length - 1] || 'shop.html';
        var im = document.createElement('img');
        im.src = urlOf(item);
        im.alt = '';
        im.loading = 'lazy';
        a.appendChild(im);
        frag.appendChild(a);
      });
      while (box.firstChild) box.removeChild(box.firstChild);
      box.appendChild(frag);
    }
  }

  /* ---- 4. موديلات مختارة ------------------------------------------------- */

  function selected(map) {
    if (!map) return;
    var WA = '201065566466';
    var PREFIX = 'عايز أشتري ';

    [].slice.call(document.querySelectorAll('article.card')).forEach(function (card) {
      if (card.getAttribute('data-live') === '1') return;      /* كروت المنتجات بتتظبط لوحدها */
      var badge = card.querySelector('a.tile .badge') || card.querySelector('.badge');
      var tile = card.querySelector('a.tile');
      if (!badge || !tile) return;
      var code = String(badge.textContent || '').trim().toUpperCase();
      var list = code && map[code];
      if (!list || !list.length) return;

      var main = tile.querySelector('img');
      swap(main, urlOf(list[0]));

      var meta = card.querySelector('.cmeta') || card;
      var row = meta.querySelector('.sws');
      if (list.length < 2) {
        /* صورة واحدة: صف الدواير بيفضل زي ما هو، بنغيّر صوره بس */
        if (row) {
          [].slice.call(row.querySelectorAll('.sw img')).forEach(function (im) { im.src = urlOf(list[0]); });
        }
        return;
      }
      if (!row) {
        row = document.createElement('div');
        row.className = 'sws';
        var before = meta.querySelector('.cwa');
        meta.insertBefore(row, before || null);
      }
      var base = String(tile.getAttribute('href') || '').split('#')[0];
      while (row.firstChild) row.removeChild(row.firstChild);
      list.forEach(function (item, i) {
        var a = document.createElement('a');
        a.className = 'sw';
        a.href = base || ('https://wa.me/' + WA + '?text=' + encodeURIComponent(PREFIX + code));
        a.setAttribute('data-color', '');
        a.title = code + ' ' + (i + 1);
        a.setAttribute('aria-label', code + ' ' + (i + 1));
        var im = document.createElement('img');
        im.src = urlOf(item);
        im.alt = code + ' ' + (i + 1);
        a.appendChild(im);
        row.appendChild(a);
      });
    });
  }

  /* ---- التشغيل ----------------------------------------------------------- */

  function run() {
    load().then(function (tree) {
      if (!tree) return;
      hero(tree.header);
      tiles(tree.banners);
      gallery(tree.gallery);
      selected(tree.selected);
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
