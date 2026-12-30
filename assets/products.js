/* MG Bags: products that come from the GitHub folders themselves.

   A product is one folder inside a brand folder:
     brands/<brand-slug>/<MODEL-CODE>/01.jpg, 02.jpg, 03.jpg …
   Optional: brands/<brand-slug>/<MODEL-CODE>/info.json  {"name":"…","category":"…"}

   The list is read from the public GitHub tree API (no token in the browser),
   cached in localStorage for a few minutes, and drawn into:
     - the shop grid (shop.html, #catalog)
     - «وصل حديثًا» (index.html, #catalog)
     - each brand's block under تسوق بالبراند (index.html, #brand-products)

   If the API fails or is rate-limited the page keeps its static content and
   nothing is thrown: the site never goes blank because of this script. */
(function () {
  'use strict';

  var REPO = 'mgbagsegypt/mg-bags-assets';
  var BRANCH = 'main';
  var API = 'https://api.github.com/repos/' + REPO;
  var TREE_URL = API + '/git/trees/' + BRANCH + '?recursive=1';
  var COMMITS_URL = API + '/commits?path=brands&per_page=15';
  var WA = '201065566466';
  var ORDER_PREFIX = 'عايز أشتري ';
  var CACHE_KEY = 'mg-products-v1';
  var TTL = 10 * 60 * 1000;          /* 10 minutes */
  var MAX_COMMITS = 10;              /* how far back we look for "newest" */
  var IMG = /\.(jpe?g|png|webp|avif)$/i;
  var TYPES = { laptop: 1, backpack: 1, school: 1, handbag: 1, crossbody: 1 };
  var TYPE_AR = {
    'شنط لاب توب': 'laptop', 'لابتوب': 'laptop', 'laptop': 'laptop',
    'شنط ظهر': 'backpack', 'ظهر': 'backpack', 'backpack': 'backpack',
    'شنط مدارس': 'school', 'مدرسية': 'school', 'مدارس': 'school', 'school': 'school',
    'شنط يد': 'handbag', 'يد': 'handbag', 'handbag': 'handbag',
    'شنط كروس': 'crossbody', 'كروس': 'crossbody', 'crossbody': 'crossbody'
  };
  /* brand folder -> the id of that brand's tile on the home page */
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

  function keyFromPath(path) {
    var m = /^brands\/([^/]+)\/([^/]+)\/([^/]+)$/.exec(path || '');
    return m ? m[1] + '/' + m[2] : '';
  }

  function photosOf(name) {
    var n = (name || '').toLowerCase();
    if (!IMG.test(n)) return false;
    if (n === 'logo.png' || n === 'logo.webp' || n === 'logo.jpg') return false;
    return true;
  }

  function photoOrder(name) {
    var m = /^(\d+)/.exec(name);
    return m ? parseInt(m[1], 10) : 9999;
  }

  function prettySlug(slug) {
    return String(slug || '').split('-').map(function (w) {
      return w ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    }).join(' ');
  }

  function typeOf(raw) {
    var v = String(raw || '').trim();
    if (!v) return 'backpack';
    var low = v.toLowerCase();
    if (TYPES[low]) return low;
    return TYPE_AR[v] || TYPE_AR[low] || 'backpack';
  }

  /* ---- read the repo ---------------------------------------------------- */

  function readTree() {
    return getJSON(TREE_URL).then(function (data) {
      var tree = (data && data.tree) || [];
      var byProduct = {};
      tree.forEach(function (e) {
        if (!e || e.type !== 'blob') return;
        var m = /^brands\/([^/]+)\/([^/]+)\/([^/]+)$/.exec(e.path || '');
        if (!m) return;
        var slug = m[1], code = m[2], file = m[3];
        var k = slug + '/' + code;
        var p = byProduct[k];
        if (!p) { p = byProduct[k] = { brand: slug, code: code, photos: [], hasInfo: false }; }
        if (file === 'info.json') { p.hasInfo = true; return; }
        if (photosOf(file)) p.photos.push(file);
      });
      var list = [];
      Object.keys(byProduct).forEach(function (k) {
        var p = byProduct[k];
        if (!p.photos.length) return;          /* a folder with no photos is not a product yet */
        p.photos.sort(function (a, b) {
          var d = photoOrder(a) - photoOrder(b);
          return d !== 0 ? d : a.localeCompare(b);
        });
        p.dir = 'brands/' + p.brand + '/' + p.code + '/';
        list.push(p);
      });
      return list;
    });
  }

  /* the optional info.json of each product, read from the site itself */
  function readInfo(list) {
    var jobs = list.map(function (p) {
      if (!p.hasInfo) return Promise.resolve();
      return fetch(p.dir + 'info.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (info) {
          if (!info || typeof info !== 'object') return;
          if (typeof info.name === 'string' && info.name.trim()) p.name = info.name.trim();
          if (info.category) p.category = typeOf(info.category);
        })
        .catch(function () {});
    });
    return Promise.all(jobs).then(function () { return list; });
  }

  /* which product was touched by the newest commits — that is "وصل حديثًا" order */
  function readRank(list) {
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
              var k = keyFromPath(f.filename);
              if (!k || rank[k] !== undefined) return;
              for (var j = 0; j < list.length; j++) {
                if (list[j].brand + '/' + list[j].code === k) { rank[k] = i; left--; return; }
              }
            });
            i++; next();
          }, function () { resolve(rank); });
        })();
      });
    }).catch(function () { return rank; });
  }

  function load() {
    var cached = null;
    try {
      cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    } catch (e) { cached = null; }
    var fresh = cached && cached.at && (Date.now() - cached.at) < TTL && cached.list;
    if (fresh) return Promise.resolve(cached.list);
    return readTree()
      .then(readInfo)
      .then(function (list) {
        return readRank(list).then(function (rank) {
          list.forEach(function (p) { p.rank = rank[p.brand + '/' + p.code]; });
          try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), list: list })); } catch (e) {}
          return list;
        });
      })
      .catch(function () {
        return (cached && cached.list) || null;   /* stale cache beats nothing */
      });
  }

  /* ---- draw the cards --------------------------------------------------- */

  var WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272-.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

  function card(p) {
    var photos = p.photos.map(function (f) { return p.dir + f; });
    var code = p.code;
    var name = p.name || code;
    var art = document.createElement('article');
    art.className = 'card';
    art.setAttribute('data-code', code);
    art.setAttribute('data-type', p.category || 'backpack');
    art.setAttribute('data-brand', p.brand);
    art.setAttribute('data-live', '1');

    var tile = document.createElement('a');
    tile.className = 'tile';
    tile.href = photos[0];
    tile.setAttribute('data-photos', photos.join('|'));
    var img = document.createElement('img');
    img.src = photos[0];
    img.alt = code;
    img.loading = 'lazy';
    tile.appendChild(img);
    if (photos[1]) {
      var alt = document.createElement('img');
      alt.className = 'alt';
      alt.src = photos[1];
      alt.alt = '';
      alt.setAttribute('aria-hidden', 'true');
      alt.loading = 'lazy';
      tile.appendChild(alt);
    }
    art.appendChild(tile);

    var meta = document.createElement('div');
    meta.className = 'cmeta';

    var t = document.createElement('p');
    t.className = 'ctitle';
    t.textContent = name;
    meta.appendChild(t);

    var c = document.createElement('p');
    c.className = 'ccode';
    var cs = document.createElement('span');
    cs.textContent = code;
    c.appendChild(cs);
    meta.appendChild(c);

    var wa = document.createElement('a');
    wa.className = 'cwa';
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(ORDER_PREFIX + code);
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.innerHTML = WA_SVG + ' اطلب على واتساب';
    meta.appendChild(wa);

    art.appendChild(meta);
    return art;
  }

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

  function brandLabel(slug) {
    var tile = document.getElementById(TILE[slug] || ('brand-' + slug));
    if (tile) {
      var span = tile.querySelector('span');
      if (span && span.textContent.trim()) return span.textContent.trim();
      var img = tile.querySelector('img');
      if (img && img.alt) return img.alt;
    }
    return prettySlug(slug);
  }

  function applyType() {
    var t = '';
    try { t = (new URLSearchParams(location.search)).get('type') || ''; } catch (e) {}
    if (!TYPES[t]) return;
    [].forEach.call(document.querySelectorAll('.card[data-live="1"]'), function (c) {
      c.style.display = c.getAttribute('data-type') === t ? '' : 'none';
    });
    [].forEach.call(document.querySelectorAll('.cgroup'), function (g) {
      var cards = g.querySelectorAll('.card[data-type]');
      if (!cards.length) return;
      var any = [].some.call(cards, function (c) { return c.style.display !== 'none'; });
      if (!any) g.style.display = 'none';
    });
  }

  function draw(list) {
    if (!list || !list.length) return;
    list.sort(function (a, b) {
      var ra = a.rank === undefined ? 1e6 : a.rank;
      var rb = b.rank === undefined ? 1e6 : b.rank;
      if (ra !== rb) return ra - rb;
      return String(a.code).localeCompare(String(b.code));
    });

    var catalog = document.getElementById('catalog');
    var cgroups = catalog ? catalog.querySelector('.cgroups') : null;
    if (cgroups) {
      /* newest first: prepend in reverse so the newest ends up on top */
      var per = {};
      list.forEach(function (p) {
        var k = p.brand === 'lenz' ? 'lenz' : (p.brand === 'protect' ? 'protect' : 'other');
        (per[k] = per[k] || []).push(p);
      });
      Object.keys(per).forEach(function (k) {
        var grid = groupFor(cgroups, k === 'other' ? 'other' : k);
        var frag = document.createDocumentFragment();
        per[k].slice().reverse().forEach(function (p) { frag.appendChild(card(p)); });
        grid.insertBefore(frag, grid.firstChild);
      });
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
        byBrand[slug].forEach(function (p) { grid.appendChild(card(p)); });
        g.appendChild(grid);
        brandBox.appendChild(g);
      });
    }

    applyType();
    wireLightbox();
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
      a.setAttribute('data-lb', '1');
      a.addEventListener('click', function (e) {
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

  function boot() {
    try {
      load().then(function (list) { draw(list); }).catch(function () {});
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, false);
  else boot();
})();
