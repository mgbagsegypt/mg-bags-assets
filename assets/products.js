/* MG Bags: products that come from the GitHub folders themselves.

   One product is one folder inside a category folder inside a brand folder:

     brands/<brand-slug>/<category>/<MODEL-CODE> <اسم الشنطة>/01.jpg, 02.jpg, 03.jpg …

   - the CATEGORY folder name sets the category (Arabic names, spelling variants, or English)
   - the PRODUCT folder name sets the code (first word, uppercased) and the name (the rest)
   - optional: info.json next to the photos  {"name":"…","category":"…"}  overrides either one

   The list is read from the public GitHub tree API (no token in the browser),
   cached in localStorage for a few minutes, and drawn into:
     - shop.html     — every product, grouped by brand (also the ?type= category views)
     - index.html    — «وصل حديثًا» and each brand's block under تسوق بالبراند
     - brand.html    — one brand, every category, grouped by category

   If the API fails or is rate-limited the pages keep their static content and
   nothing is thrown: the site never goes blank because of this script. */
(function () {
  'use strict';

  var REPO = 'mgbagsegypt/mg-bags-assets';
  var BRANCH = 'main';
  var API = 'https://api.github.com/repos/' + REPO;
  var TREE_URL = API + '/git/trees/' + BRANCH + '?recursive=1';
  var COMMITS_URL = API + '/commits?path=brands&per_page=15';
  var WA = '201065566466';
  var ORDER_PREFIX = 'عايز أطلب ';
  var CACHE_KEY = 'mg-products-v5';
  var TTL = 10 * 60 * 1000;          /* 10 minutes */
  var MAX_COMMITS = 10;              /* how far back we look for "newest" */
  var IMG = /\.(jpe?g|png|webp|avif)$/i;

  /* the categories, in the order they are shown. `ar` is the folder name we create
     and the heading on the site; `words` are the Arabic pieces we look for in a
     folder name, `en` the English slugs. Variants (شنطة/شنط, with or without ال)
     all match because we only look for the noun. */
  var CATS = [
    { key: 'handbag',   ar: 'شنطة يد',      words: ['يد'],        en: ['handbag', 'hand bag', 'tote'] },
    { key: 'backpack',  ar: 'شنطة ظهر',     words: ['ظهر', 'ضهر'], en: ['backpack', 'back pack'] },
    { key: 'laptop',    ar: 'شنطة لاب توب', words: ['لاب'],       en: ['laptop'] },
    { key: 'school',    ar: 'شنطة مدارس',   words: ['مدرس', 'مدارس'], en: ['school'] },
    { key: 'crossbody', ar: 'شنطة كروس',    words: ['كروس'],      en: ['crossbody', 'cross body'] }
  ];
  var CAT_BY_KEY = {};
  CATS.forEach(function (c) { CAT_BY_KEY[c.key] = c; });

  var TILE = {
    'arctic-hunter-egypt': 'brand-arctic-hunter',
    'haven-satchels': 'brand-haven',
    'v-case-special-bags': 'brand-v-case'
  };

  var store = null;

  function getJSON(url) {
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      });
  }

  function qs(name) {
    try { return (new URLSearchParams(location.search)).get(name) || ''; } catch (e) { return ''; }
  }

  /* a category page (category/<slug>.html) names its category on <body> and shows
     that one category grouped by brand, exactly like shop.html?type=… does */
  function catView() {
    var b = document.body;
    return (b && b.getAttribute('data-catview')) || '';
  }

  /* ---- names, codes, categories ----------------------------------------- */

  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')   /* diacritics + tatweel */
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')            /* أ إ آ ٱ -> ا */
      .replace(/\u0649/g, '\u064A')                                 /* ى -> ي */
      .replace(/\u0629/g, '\u0647')                                 /* ة -> ه */
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  /* the category a folder name means, or '' when we cannot tell */
  function catOf(folder) {
    var n = norm(folder);
    if (!n) return '';
    var i, j, c;
    for (i = 0; i < CATS.length; i++) {
      c = CATS[i];
      for (j = 0; j < c.en.length; j++) if (n.indexOf(c.en[j]) >= 0) return c.key;
    }
    for (i = 0; i < CATS.length; i++) {
      c = CATS[i];
      for (j = 0; j < c.words.length; j++) if (n.indexOf(c.words[j]) >= 0) return c.key;
    }
    return '';
  }

  function catLabel(key) {
    var c = CAT_BY_KEY[key];
    return c ? c.ar : 'منتجات أخرى';
  }

  /* the ways a folder may start with the brand's own name */
  function brandWords(slug) {
    var label = brandLabel(slug);
    var ar = (window.MG_BRAND_AR || {})[slug];
    var out = [];
    [label, String(label || '').split(' ')[0], String(slug || '').replace(/-/g, ' '),
     String(slug || '').split('-')[0], ar].forEach(function (v) {
      var n = norm(v);
      if (n && out.indexOf(n) < 0) out.push(n);
    });
    return out;
  }

  /* "2006 شنطة لابتوب لينز"      -> code 2006
     "LENZ 101-14 شنطة لاب توب"   -> code 101-14   (brand word first)
     "Golden Wolf 2006 شنطة ظهر"  -> code 2006     (brand label of two words)
     A leading brand word is only skipped when the token after it looks like a
     code (it has a digit), so a model whose code is the brand name keeps it. */
  function parseFolder(folder, brand) {
    var parts = String(folder || '').trim().split(/\s+/);
    var skip = 0;
    if (brand) {
      var words = brandWords(brand), i, j;
      for (i = 0; i < words.length; i++) {
        var w = words[i].split(' ').filter(Boolean);
        if (!w.length || parts.length <= w.length) continue;
        if (!/\d/.test(parts[w.length] || '')) continue;   /* not a code next */
        var hit = true;
        for (j = 0; j < w.length; j++) if (norm(parts[j]) !== w[j]) { hit = false; break; }
        if (hit && w.length > skip) skip = w.length;
      }
    }
    var code = (parts[skip] || '').toUpperCase();
    return { code: code, name: parts.slice(skip + 1).join(' ').trim() };
  }

  function prettySlug(slug) {
    return String(slug || '').split('-').map(function (w) {
      return w ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    }).join(' ');
  }

  function brandLabel(slug) {
    var m = window.MG_BRAND_LABELS || {};
    if (m[slug]) return m[slug];
    var tile = document.getElementById(TILE[slug] || ('brand-' + slug));
    if (tile) {
      var span = tile.querySelector('span');
      if (span && span.textContent.trim()) return span.textContent.trim();
      var img = tile.querySelector('img');
      if (img && img.alt) return img.alt;
    }
    return prettySlug(slug);
  }

  function photosOf(name) {
    var n = (name || '').toLowerCase();
    if (!IMG.test(n)) return false;
    if (n === 'logo.png' || n === 'logo.webp' || n === 'logo.jpg') return false;
    return true;
  }

  /* ترتيب صور المنتج الواحد داخل الفولدر:
     - 01.jpg, 02.jpg …                -> بالرقم
     - <الكود>.jpg هو الغلاف، وبعده <الكود>-1.jpg, <الكود>-2.jpg … بالرقم
     - لو مفيش صورة أساسية أصلاً: <الكود>-1.jpg, <الكود>-2.jpg … بالرقم
       (الترتيب الأبجدي القديم كان بيحط -1 قبل الكود نفسه، و-10 قبل -2) */
  function orderPhotos(names) {
    var stems = {}, numbered = false, i, m;
    for (i = 0; i < names.length; i++) stems[String(names[i]).replace(/\.[^.]+$/, '')] = 1;
    for (i = 0; i < names.length; i++) {
      m = /^(.*)-(\d+)$/.exec(String(names[i]).replace(/\.[^.]+$/, ''));
      if (m && stems[m[1]]) { numbered = true; break; }   /* فيه صورة أساسية + نسخ مرقّمة */
    }
    var out = names.map(function (n) {
      var s = String(n).replace(/\.[^.]+$/, '');
      var k = [1, 9999, s];                       /* أي اسم تاني: في الآخر */
      var mm = /^(.*)-(\d+)$/.exec(s);
      if (/^\d+$/.test(s)) k = [0, parseInt(s, 10), s];
      else if (numbered) k = (mm && stems[mm[1]]) ? [1, parseInt(mm[2], 10), s] : [1, 0, s];
      else if (mm) k = [1, parseInt(mm[2], 10), s];
      return { name: n, k: k };
    });
    out.sort(function (a, b) {
      if (a.k[0] !== b.k[0]) return a.k[0] - b.k[0];
      if (a.k[1] !== b.k[1]) return a.k[1] - b.k[1];
      return a.k[2].localeCompare(b.k[2]);
    });
    return out.map(function (o) { return o.name; });
  }


  /* ---- read the repo ---------------------------------------------------- */

  var brandSheets = [];      /* brands/<brand>/products.csv found in the tree */
  var treeBrands = {};       /* every brands/<brand>/ folder the repo has, photos or not */
  var treeBrandsLoaded = false;

  function readTree() {
    return getJSON(TREE_URL).then(function (data) {
      var tree = (data && data.tree) || [];
      var byDir = {};
      brandSheets = [];
      treeBrands = {};
      treeBrandsLoaded = true;
      tree.forEach(function (e) {
        if (!e || e.type !== 'blob') return;
        var path = e.path || '';
        var parts = path.split('/');
        if (parts[0] === 'brands' && parts[1]) treeBrands[parts[1]] = 1;
        if (parts[0] === 'brands' && parts.length === 3 && /^products\.csv$/i.test(parts[2])) {
          brandSheets.push(path);        /* his own sheet inside the brand folder */
          return;
        }
        if (parts[0] !== 'brands' || parts.length < 4) return;
        var brand = parts[1];
        var rest = parts.slice(2, -1);            /* folders between the brand and the file */
        var file = parts[parts.length - 1];
        if (!rest.length) return;

        var catFolder = '', folder, dir;
        var guess = catOf(rest[0]);
        if (rest.length >= 2 && guess) {
          catFolder = rest[0];
          folder = rest[1];
          dir = 'brands/' + brand + '/' + catFolder + '/' + folder;
        } else {
          /* no category folder: a product dropped straight in the brand folder.
             A file sitting in a category folder itself is not a product. */
          if (guess) return;
          folder = rest[0];
          dir = 'brands/' + brand + '/' + folder;
        }
        if (path !== dir + '/' + file) return;    /* only files directly inside the product folder */

        var p = byDir[dir];
        if (!p) {
          p = byDir[dir] = {
            brand: brand, dir: dir, catFolder: catFolder, folder: folder,
            photos: [], hasInfo: false
          };
        }
        if (file === 'info.json') { p.hasInfo = true; return; }
        if (photosOf(file)) p.photos.push(file);
      });

      var list = [];
      Object.keys(byDir).forEach(function (dir) {
        var p = byDir[dir];
        if (!p.photos.length) return;             /* a folder with no photos is not a product yet */
        p.photos = orderPhotos(p.photos);
        var parsed = parseFolder(p.folder, p.brand);
        p.code = parsed.code;
        p.name = parsed.name;
        p.category = catOf(p.catFolder) || '';
        list.push(p);
      });
      return list;
    });
  }

  /* the optional info.json of each product, read from the site itself */
  function readInfo(list) {
    var jobs = list.map(function (p) {
      if (!p.hasInfo) return Promise.resolve();
      return fetch(p.dir + '/info.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (info) {
          if (!info || typeof info !== 'object') return;
          if (typeof info.name === 'string' && info.name.trim()) p.name = info.name.trim();
          if (info.category) p.category = catOf(info.category) || p.category;
        })
        .catch(function () {});
    });
    return Promise.all(jobs).then(function () {
      list.forEach(function (p) {
        if (!p.category) p.category = 'backpack';
        if (!p.name) p.name = p.code;
        p.brandLabel = brandLabel(p.brand);
        p.catLabel = catLabel(p.category);
      });
      return list;
    });
  }

  /* "وصل حديثًا" order. data/newest.json is written by the GitHub Actions job
     (.github/workflows/newest.yml) on every push: a newest-first list of product
     folders, so the page makes no GitHub API call at all. Only when the file is
     missing do we fall back to asking the API from the browser. */
  var NEWEST_URL = 'data/newest.json';

  function rankFromFile() {
    return fetch(NEWEST_URL + '?t=' + Math.floor(Date.now() / 300000), { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var order = (data && data.order) || [];
        if (!order.length) throw new Error('empty');
        var rank = {}, i;
        for (i = 0; i < order.length; i++) {
          if (rank[order[i]] === undefined) rank[order[i]] = i;
        }
        return rank;
      });
  }

  function readRank(list) {
    if (!list.length) return Promise.resolve({});
    return rankFromFile().then(function (rank) {
      /* a product the file does not know was uploaded after it was written, so it
         is the newest thing on the site: -1 puts it at the top of وصل حديثًا
         without waiting for anything to regenerate the file */
      for (var i = 0; i < list.length; i++) {
        if (rank[list[i].dir] === undefined) rank[list[i].dir] = -1;
      }
      return rank;
    }).catch(function () { return readRankApi(list); });
  }

  function readRankApi(list) {
    var rank = {};
    var left = list.length;
    if (!left) return Promise.resolve(rank);
    return getJSON(COMMITS_URL).then(function (commits) {
      var recent = (commits || []).slice(0, MAX_COMMITS);
      var i = 0;
      return new Promise(function (resolve) {
        (function next() {
          if (i >= recent.length || left <= 0) { resolve(rank); return; }
          var sha = recent[i].sha;
          getJSON(API + '/commits/' + sha).then(function (detail) {
            var files = (detail && detail.files) || [];
            files.forEach(function (f) {
              var dir = String(f.filename || '').split('/').slice(0, -1).join('/');
              if (!dir || rank[dir] !== undefined) return;
              for (var j = 0; j < list.length; j++) {
                if (list[j].dir === dir) { rank[dir] = i; left--; return; }
              }
            });
            i++; next();
          }, function () { resolve(rank); });
        })();
      });
    }).catch(function () { return rank; });
  }

  function notifySheets() {
    if (brandSheets.length && typeof window.MG_SPECS_ADD === 'function') {
      window.MG_SPECS_ADD(brandSheets);
    }
  }

  /* a brand folder with no line in brands.js still gets its tile in the grid and
     its item in the header menu */
  function addMissingBrands(list) {
    var known = {}, extra = {};
    (window.MG_BRANDS || []).forEach(function (b) { known[b.brand] = 1; });
    (window.MG_CATALOG || []).forEach(function (it) { known[it.brand] = 1; });
    (list || []).forEach(function (p) { if (!known[p.brand]) extra[p.brand] = 1; });
    var slugs = Object.keys(extra).sort();
    if (!slugs.length) return;
    var sub = document.querySelector('#brandsub .sub');
    var grid = document.querySelector('.bgrid');
    slugs.forEach(function (slug) {
      var label = prettySlug(slug);
      if (sub) {
        var a = document.createElement('a');
        a.setAttribute('role', 'menuitem');
        a.href = 'brand.html?brand=' + slug;
        a.textContent = label;
        sub.appendChild(a);
      }
      if (grid) {
        var t = document.createElement('a');
        t.className = 'bcard rv in';
        t.href = 'brand.html?brand=' + slug;
        var w = document.createElement('b');
        w.className = 'wordmark';
        w.textContent = label;
        t.appendChild(w);
        var sp = document.createElement('span');
        sp.textContent = label;
        t.appendChild(sp);
        grid.appendChild(t);
      }
    });
  }

  function load() {
    var cached = null;
    try {
      cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    } catch (e) { cached = null; }
    var fresh = cached && cached.at && (Date.now() - cached.at) < TTL && cached.list;
    if (fresh) {
      /* the brand sheets are remembered with the list, so a page served from the
         cache still hands them to specs.js */
      if (cached.sheets && cached.sheets.length) { brandSheets = cached.sheets; notifySheets(); }
      if (cached.brands && cached.brands.length) {
        treeBrands = {};
        cached.brands.forEach(function (b) { treeBrands[b] = 1; });
        treeBrandsLoaded = true;
      }
      return Promise.resolve(cached.list);
    }
    return readTree()
      .then(readInfo)
      .then(function (list) {
        notifySheets();
        return readRank(list).then(function (rank) {
          list.forEach(function (p) { p.rank = rank[p.dir]; });
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), list: list, sheets: brandSheets, brands: Object.keys(treeBrands) }));
          } catch (e) {}
          return list;
        });
      })
      .catch(function () {
        return (cached && cached.list) || null;   /* stale cache beats nothing */
      });
  }

  /* ---- draw the cards --------------------------------------------------- */

  var WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272-.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

  /* the page of a product that lives in the repo folders */
  function productUrl(p) {
    return 'product.html?code=' + encodeURIComponent(p.code) + '&brand=' + encodeURIComponent(p.brand);
  }

  /* the brand as Arabic when the site has that spelling (brands.js), otherwise
     the brand label the site shows */
  function brandAr(slug) {
    var ar = window.MG_BRAND_AR || {};
    return ar[slug] || brandLabel(slug);
  }

  /* عايز أطلب شنطة ظهر من لينز كود N300 */
  function orderText(p) {
    var cat = p.catLabel || catLabel(p.category || p.type || '');
    var msg = ORDER_PREFIX;
    if (cat) msg += cat + ' ';
    return msg + 'من ' + brandAr(p.brand) + ' كود ' + p.code;
  }

  function waLink(p) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(orderText(p));
  }

  function waButton(p) {
    var wa = document.createElement('a');
    wa.className = 'cwa';
    wa.href = waLink(p);
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.innerHTML = WA_SVG + ' اطلب على واتساب';
    return wa;
  }

  /* a product that lives only in the repo folders */
  function cardLive(p) {
    var photos = p.photos.map(function (f) { return p.dir + '/' + f; });
    var art = document.createElement('article');
    art.className = 'card';
    art.setAttribute('data-code', p.code);
    art.setAttribute('data-type', p.category || 'backpack');
    art.setAttribute('data-brand', p.brand);
    art.setAttribute('data-cat', p.catLabel || '');
    art.setAttribute('data-live', '1');

    var tile = document.createElement('a');
    tile.className = 'tile';
    tile.href = productUrl(p);                 /* its own page, not the raw photo */
    tile.setAttribute('data-photos', photos.join('|'));
    var img = document.createElement('img');
    img.src = photos[0];
    img.alt = (p.code + ' ' + (p.name || '')).trim();
    img.loading = 'lazy';
    tile.appendChild(img);
    art.appendChild(tile);

    var meta = document.createElement('div');
    meta.className = 'cmeta';
    var t = document.createElement('p');
    t.className = 'ctitle';
    t.textContent = p.name || p.code;
    meta.appendChild(t);
    var c = document.createElement('p');
    c.className = 'ccode';
    var cs = document.createElement('span');
    cs.textContent = p.code;
    c.appendChild(cs);
    meta.appendChild(c);
    meta.appendChild(waButton(p));
    art.appendChild(meta);
    return art;
  }

  /* a model that already has its own page (assets/catalog.js) */
  function cardStatic(it) {
    var art = document.createElement('article');
    art.className = 'card';
    art.setAttribute('data-code', it.code);
    art.setAttribute('data-type', it.type || 'backpack');
    art.setAttribute('data-brand', it.brand);
    art.setAttribute('data-static', '1');

    var tile = document.createElement('a');
    tile.className = 'tile';
    tile.href = it.href;
    tile.setAttribute('data-photos', it.photos.join('|'));
    var img = document.createElement('img');
    img.src = it.photos[0];
    img.alt = (it.code + ' ' + (it.name || '')).trim();
    img.loading = 'lazy';
    tile.appendChild(img);
    art.appendChild(tile);

    var meta = document.createElement('div');
    meta.className = 'cmeta';
    var t = document.createElement('p');
    t.className = 'ctitle';
    t.textContent = it.name || it.code;
    meta.appendChild(t);
    var c = document.createElement('p');
    c.className = 'ccode';
    var a = document.createElement('a');
    a.href = it.href;
    a.textContent = it.code;
    c.appendChild(a);
    meta.appendChild(c);
    meta.appendChild(waButton(it));
    art.appendChild(meta);
    return art;
  }

  function newGroup(box, id, label, isArabic) {
    var g = document.createElement('div');
    g.className = 'cgroup';
    if (id) g.id = id;
    var head = document.createElement('div');
    head.className = 'cgh';
    var h3 = document.createElement('h3');
    if (isArabic) { h3.setAttribute('lang', 'ar'); h3.dir = 'rtl'; }
    h3.textContent = label;
    head.appendChild(h3);
    g.appendChild(head);
    var grid = document.createElement('div');
    grid.className = 'grid';
    g.appendChild(grid);
    box.appendChild(g);
    return grid;
  }

  /* the brands we show, in the site's menu order, then any extra folder alphabetically */
  function brandOrder(list) {
    var seen = {}, out = [];
    (window.MG_BRANDS || []).forEach(function (b) {
      var s = b.brand;
      if (!s || seen[s]) return;
      seen[s] = 1;
      out.push(s);
    });
    var extra = {};
    list.forEach(function (p) { if (!seen[p.brand]) extra[p.brand] = 1; });
    (window.MG_CATALOG || []).forEach(function (it) { if (!seen[it.brand]) extra[it.brand] = 1; });
    Object.keys(extra).sort().forEach(function (s) { out.push(s); });
    return out;
  }

  function staticBrand(card) {
    var b = card.getAttribute('data-brand');
    if (b) return b;
    var a = card.querySelector('a.tile[href]') || card.querySelector('a[href]');
    var href = a ? a.getAttribute('href') : '';
    var cat = window.MG_CATALOG || [];
    for (var i = 0; i < cat.length; i++) if (cat[i].href === href) return cat[i].brand;
    return 'other';
  }

  /* ---- shop.html: everything, grouped by brand -------------------------- */

  function drawShop(list) {
    var orig = document.querySelector('#catalog .cgroups');
    if (!orig) return;
    var box = document.getElementById('brandview');
    if (!box) {
      box = document.createElement('div');
      box.className = 'cgroups';
      box.id = 'brandview';
      orig.parentNode.insertBefore(box, orig.nextSibling);
    }
    while (box.firstChild) box.removeChild(box.firstChild);

    var buckets = {};
    function push(brand, node) {
      brand = brand || 'other';
      (buckets[brand] = buckets[brand] || []).push(node);
    }

    var statics = [].slice.call(orig.querySelectorAll('.card'));
    var shown = {};
    /* a model already drawn anywhere on this page is not drawn a second time */
    [].forEach.call(document.querySelectorAll('.card a.tile[href]'), function (a) {
      shown[a.getAttribute('href')] = 1;
    });
    statics.forEach(function (c) { push(staticBrand(c), c); });
    /* models that have their own page but no card in this page's HTML.
       On a category page only that category's models belong here. */
    var cv = catView();
    (window.MG_CATALOG || []).forEach(function (it) {
      if (shown[it.href]) return;
      if (cv && (it.type || 'backpack') !== cv) return;
      shown[it.href] = 1;
      push(it.brand, cardStatic(it));
    });
    list.forEach(function (p) { push(p.brand, cardLive(p)); });

    var order = brandOrder(list);
    var done = {};
    order.forEach(function (slug) {
      if (!buckets[slug]) return;
      done[slug] = 1;
      var grid = newGroup(box, 'brand-' + slug + '-view', brandLabel(slug));
      buckets[slug].forEach(function (n) { grid.appendChild(n); });
    });
    Object.keys(buckets).forEach(function (slug) {
      if (done[slug]) return;
      var grid = newGroup(box, 'brand-' + slug + '-view', brandLabel(slug));
      buckets[slug].forEach(function (n) { grid.appendChild(n); });
    });

    orig.style.display = 'none';
    applyType();
    wireLightbox();
  }

  /* ---- brand.html: one brand, grouped by category ----------------------- */

  function drawBrandPage(list) {
    var box = document.getElementById('brandview');
    if (!box) return;
    var slug = qs('brand');
    var label = slug ? brandLabel(slug) : '';

    var h1 = document.querySelector('.phead h1');
    var lede = document.querySelector('.phead .lede');
    if (h1) h1.textContent = label || 'البراند';
    if (lede) lede.textContent = label
      ? ('كل موديلات ' + label + ' — اطلب على واتساب بالكود.')
      : 'اختار براند من «تسوق بالبراند».';
    if (label) {
      var crumb = document.querySelector('.phead .eyebrow');
      if (crumb) crumb.textContent = 'Brand';
    }

    while (box.firstChild) box.removeChild(box.firstChild);
    if (!slug) return;

    var buckets = {};
    function push(cat, node) {
      cat = cat || 'other';
      (buckets[cat] = buckets[cat] || []).push(node);
    }
    (window.MG_CATALOG || []).forEach(function (it) {
      if (it.brand === slug) push(it.type || 'backpack', cardStatic(it));
    });
    list.forEach(function (p) {
      if (p.brand === slug) push(p.category || 'backpack', cardLive(p));
    });

    var order = CATS.map(function (c) { return c.key; });
    var any = false;
    order.concat(['other']).forEach(function (key) {
      var nodes = buckets[key];
      if (!nodes || !nodes.length) return;
      any = true;
      var grid = newGroup(box, 'cat-' + key, catLabel(key), true);
      nodes.forEach(function (n) { grid.appendChild(n); });
    });

    if (!any) {
      /* a link to a brand the repo no longer has must not put its name on the page */
      var knownBrand = !!(window.MG_BRANDS || []).filter(function (b) { return b.brand === slug; }).length;
      (window.MG_CATALOG || []).forEach(function (it) { if (it.brand === slug) knownBrand = true; });
      if (treeBrands[slug]) knownBrand = true;
      var gone = treeBrandsLoaded && !knownBrand;
      if (gone) {
        if (h1) h1.textContent = 'البراند';
        if (lede) lede.textContent = 'اختار براند من «تسوّق بالبراند».';
      }
      var p = document.createElement('p');
      p.className = 'lede';
      p.style.textAlign = 'center';
      p.textContent = gone
        ? 'البراند ده مش موجود. شوف المتجر عشان تلاقي كل البراندات المتاحة.'
        : 'لسه مفيش منتجات للبراند ده. تابعنا، بنضيف الجديد أول بأول.';
      box.appendChild(p);
    }
    wireLightbox();
  }

  /* ---- index.html: «وصل حديثًا» + the brand blocks ----------------------- */

  function groupFor(cgroups, slug) {
    var id = slug === 'lenz' ? 'lenz' : (slug === 'protect' ? 'protect' : 'other');
    var g = cgroups.querySelector('.cgroup#' + id);
    if (!g) {
      g = document.createElement('div');
      g.className = 'cgroup';
      g.id = id;
      var head = document.createElement('div');
      head.className = 'cgh';
      var h3 = document.createElement('h3');
      h3.textContent = id === 'other' ? 'Other' : id.toUpperCase();
      head.appendChild(h3);
      g.appendChild(head);
      g.appendChild(document.createElement('div')).className = 'grid';
      cgroups.appendChild(g);
    }
    var grid = g.querySelector('.grid');
    if (!grid) {
      grid = document.createElement('div');
      grid.className = 'grid';
      g.appendChild(grid);
    }
    return grid;
  }

  function drawCatalog(list) {
    list.sort(function (a, b) {
      var ra = a.rank === undefined ? 1e6 : a.rank;
      var rb = b.rank === undefined ? 1e6 : b.rank;
      if (ra !== rb) return ra - rb;
      return String(a.code).localeCompare(String(b.code));
    });

    var catalog = document.getElementById('catalog');
    var cgroups = catalog ? catalog.querySelector('.cgroups') : null;
    if (cgroups) {
      /* newest first: the sorted list is already newest-first, so it goes in
         as it is (it used to be reversed, which put the newest card last) */
      var per = {};
      list.forEach(function (p) {
        var k = p.brand === 'lenz' ? 'lenz' : (p.brand === 'protect' ? 'protect' : 'other');
        (per[k] = per[k] || []).push(p);
      });
      Object.keys(per).forEach(function (k) {
        var grid = groupFor(cgroups, k === 'other' ? 'other' : k);
        var frag = document.createDocumentFragment();
        per[k].forEach(function (p) { frag.appendChild(cardLive(p)); });
        grid.insertBefore(frag, grid.firstChild);
      });
      /* and the brand group that holds the newest product comes first, so the
         section leads with what actually arrived last */
      var best = {};
      Object.keys(per).forEach(function (k) {
        var b = 1e6;
        per[k].forEach(function (p) { if (p.rank !== undefined && p.rank < b) b = p.rank; });
        best[k] = b;
      });
      [].slice.call(cgroups.children).filter(function (n) {
        return n.classList && n.classList.contains('cgroup');
      }).sort(function (a, b) {
        var ra = best[a.id] === undefined ? 1e6 : best[a.id];
        var rb = best[b.id] === undefined ? 1e6 : best[b.id];
        return ra - rb;
      }).forEach(function (g) { cgroups.appendChild(g); });
    }

    var brandBox = document.getElementById('brand-products');
    if (brandBox) {
      brandBox.style.display = '';
      var byBrand = {};
      list.forEach(function (p) { (byBrand[p.brand] = byBrand[p.brand] || []).push(p); });
      Object.keys(byBrand).forEach(function (slug) {
        var g = document.createElement('div');
        g.className = 'cgroup';
        g.id = 'brand-' + slug + '-products';
        var head = document.createElement('div');
        head.className = 'cgh';
        var h3 = document.createElement('h3');
        h3.textContent = brandLabel(slug);
        head.appendChild(h3);
        g.appendChild(head);
        var grid = document.createElement('div');
        grid.className = 'grid';
        byBrand[slug].forEach(function (p) { grid.appendChild(cardLive(p)); });
        g.appendChild(grid);
        brandBox.appendChild(g);
      });
    }

    applyType();
    wireLightbox();
  }

  /* ---- the type filter, on top of whichever view we drew ---------------- */

  var TYPES = { laptop: 1, backpack: 1, school: 1, handbag: 1, crossbody: 1 };

  function applyType() {
    var t = qs('type') || catView();
    if (!TYPES[t]) return;
    [].forEach.call(document.querySelectorAll('.card[data-type]'), function (c) {
      c.style.display = c.getAttribute('data-type') === t ? '' : 'none';
    });
    [].forEach.call(document.querySelectorAll('.cgroup'), function (g) {
      var cards = g.querySelectorAll('.card[data-type]');
      if (!cards.length) return;
      var any = [].some.call(cards, function (c) { return c.style.display !== 'none'; });
      if (!any) g.style.display = 'none';
    });
  }

  /* ---- brand tiles: a tile opens that brand's page ---------------------- */

  var TILE_SLUG = {
    'brand-golden-wolf': 'golden-wolf', 'brand-rahala': 'rahala', 'brand-chantria': 'chantria',
    'brand-meinali': 'meinali', 'brand-arctic-hunter': 'arctic-hunter-egypt',
    'brand-protect': 'protect', 'brand-haven': 'haven-satchels',
    'brand-v-case': 'v-case-special-bags', 'brand-elite': 'elite', 'brand-lenz': 'lenz',
    'brand-coolbell': 'coolbell', 'brand-poso': 'poso',
    'brand-latin-sheep': 'latin-sheep', 'brand-cat': 'cat'
  };

  function wireBrandTiles(list) {
    var have = {};
    list.forEach(function (p) { have[p.brand] = 1; });
    (window.MG_CATALOG || []).forEach(function (it) { have[it.brand] = 1; });
    Object.keys(TILE_SLUG).forEach(function (id) {
      var t = document.getElementById(id);
      if (!t) return;
      var slug = TILE_SLUG[id];
      if (!have[slug]) return;
      if (t.tagName !== 'A') {
        var a = document.createElement('a');
        a.className = t.className;
        a.id = t.id;
        a.innerHTML = t.innerHTML;
        t.parentNode.replaceChild(a, t);
        t = a;
      }
      t.classList.remove('soon');
      t.removeAttribute('aria-disabled');
      t.setAttribute('href', 'brand.html?brand=' + slug);
    });
  }

  /* ---- a category that only has folders gets its menu entry ------------- */

  function wireCategories(list) {
    var sub = document.querySelector('#catsub .sub');
    if (!sub) return;
    var have = {};
    list.forEach(function (p) { have[p.category] = 1; });
    CATS.forEach(function (c) {
      if (!have[c.key]) return;
      if (sub.querySelector('a[href="category/' + c.key + '.html"]')) return;
      var a = document.createElement('a');
      a.setAttribute('role', 'menuitem');
      a.setAttribute('href', 'category/' + c.key + '.html');
      a.textContent = c.ar.replace(/^شنطة /, 'شنط ');
      sub.appendChild(a);
    });
  }

  /* ---- photo lightbox, same look as the model pages --------------------- */

  var lbEl = null, lbPhotos = [], lbAt = 0;

  function lbBuild() {
    if (lbEl) return lbEl;
    lbEl = document.createElement('div');
    lbEl.className = 'lbx';
    lbEl.hidden = true;
    lbEl.setAttribute('role', 'dialog');
    lbEl.setAttribute('aria-modal', 'true');
    lbEl.innerHTML =
      '<button class="lbx-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lbx-p" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<img class="lbx-img" alt="">' +
      '<button class="lbx-n" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<p class="lbx-c"></p>';
    document.body.appendChild(lbEl);
    lbEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      if (t.closest('.lbx-x')) { lbClose(); return; }
      if (t.closest('.lbx-p')) { lbGo(-1); return; }
      if (t.closest('.lbx-n')) { lbGo(1); return; }
      if (!t.closest('.lbx-img')) lbClose();
    }, false);
    document.addEventListener('keydown', function (e) {
      if (lbEl.hidden) return;
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowLeft') lbGo(-1);
      if (e.key === 'ArrowRight') lbGo(1);
    }, false);
    return lbEl;
  }

  function lbRender() {
    lbEl.querySelector('.lbx-img').src = lbPhotos[lbAt];
    lbEl.querySelector('.lbx-c').textContent = (lbAt + 1) + ' / ' + lbPhotos.length;
    lbEl.querySelector('.lbx-p').disabled = lbAt === 0;
    lbEl.querySelector('.lbx-n').disabled = lbAt === lbPhotos.length - 1;
  }

  function lbGo(d) {
    var n = lbAt + d;
    if (n < 0 || n >= lbPhotos.length) return;
    lbAt = n;
    lbRender();
  }

  function lbClose() {
    if (!lbEl) return;
    lbEl.hidden = true;
    document.body.style.overflow = '';
  }

  function wireLightbox() {
    [].forEach.call(document.querySelectorAll('a.tile[data-photos]'), function (a) {
      if (a.getAttribute('data-lb') === '1') return;
      /* a card from the repo folders goes to the product's own page; the photo
         viewer lives there */
      if (a.closest && a.closest('.card[data-live]')) return;
      a.setAttribute('data-lb', '1');
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href') || '';
        var shots = (a.getAttribute('data-photos') || '').split('|').filter(Boolean).length;
        if (shots < 2) shots = a.querySelectorAll('img').length;
        if ((e.pointerType === 'touch' || e.pointerType === 'pen') && shots > 1 && /\.html(?:[?#]|$)/i.test(href)) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        var list = (a.getAttribute('data-photos') || '').split('|').filter(Boolean);
        if (!list.length) return;
        e.preventDefault();
        lbBuild();
        lbPhotos = list;
        lbAt = 0;
        lbRender();
        lbEl.hidden = false;
        document.body.style.overflow = 'hidden';
      }, false);
    });
  }

  /* ---- boot ------------------------------------------------------------- */

  function draw(list) {
    if (!list || !list.length) list = [];
    addMissingBrands(list);
    wireBrandTiles(list);
    wireCategories(list);
    if (document.getElementById('brandview')) drawBrandPage(list);
    else if (document.querySelector('#catalog .cgroups')) {
      if (/shop\.html$/i.test(location.pathname) || catView()) drawShop(list);
      else drawCatalog(list);
    }
  }

  function boot() {
    try {
      load().then(function (list) { draw(list); }).catch(function () {});
    } catch (e) {}
  }

  /* the product page reads the same list, so the code, the photos and their
     order can never disagree with the card */
  window.MG_PRODUCTS = {
    all: function () { return load().then(function (list) { return list || []; }); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, false);
  else boot();
})();
