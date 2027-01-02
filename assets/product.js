/* MG Bags: the product page for a product that lives in the repo folders.

   product.html?code=N200&brand=lenz

   Photos and the folder come from assets/products.js (same list the cards use),
   the name, size, colours and description come from data/products.csv through
   assets/specs.js. Nothing here is per product: upload a folder and its page
   exists. The layout follows the reference he pointed at, mirrored for Arabic:
   the gallery on the start side with a column of thumbnails beside it, the
   information column on the other side, then the brand's other bags. */
(function () {
  'use strict';

  var WA = '201065566466';
  var ORDER_PREFIX = 'عايز أطلب ';
  var SVG_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272-.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  var SVG_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/></svg>';
  var SVG_COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/></svg>';

  /* the little pictures in the spec cells */
  var ICONS = {
    size: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5 9.5 3 21 14.5 14.5 21 3 9.5z"/><path d="M7.5 8.5l1.8 1.8M10.5 5.5l1.8 1.8M11.5 12.5l1.8 1.8M14.5 9.5l1.8 1.8"/></svg>',
    colors: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="9" r="5"/><circle cx="15" cy="15" r="5"/></svg>',
    brand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16l-1.4 12.5a1 1 0 0 1-1 .9H6.4a1 1 0 0 1-1-.9L4 7z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/></svg>',
    cat: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
    code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 7.5 4 12l5.5 4.5M14.5 7.5 20 12l-5.5 4.5"/></svg>'
  };

  /* the colour name he typed, in the Latin word a photo file would use */
  var COLOR_EN = {
    'اسود': 'black', 'ابيض': 'white', 'رمادي': 'grey', 'جراي': 'grey', 'جراى': 'grey',
    'رصاصي': 'grey', 'بيج': 'beige', 'كريمي': 'cream', 'اوف وايت': 'offwhite', 'كحلي': 'navy',
    'ازرق': 'blue', 'ازرق فاتح': 'lightblue', 'ازرق غامق': 'darkblue', 'سماوي': 'sky',
    'تركواز': 'turquoise', 'اخضر': 'green', 'اخضر فاتح': 'lightgreen', 'اخضر غامق': 'darkgreen',
    'زيتي': 'olive', 'احمر': 'red', 'نبيتي': 'maroon', 'خمري': 'wine', 'وردي': 'pink',
    'بمبي': 'pink', 'فوشيا': 'fuchsia', 'موف': 'mauve', 'بنفسجي': 'purple', 'بني': 'brown',
    'جملي': 'camel', 'ذهبي': 'gold', 'فضي': 'silver', 'نحاسي': 'copper', 'برتقالي': 'orange',
    'اصفر': 'yellow', 'كشمير': 'camel', 'جريج': 'grey'
  };

  function qs(name) {
    try { return (new URLSearchParams(location.search)).get(name) || ''; } catch (e) { return ''; }
  }

  function norm(v) {
    return String(v || '').replace(/[\s\u00A0\u200B,]/g, '').toLowerCase();
  }

  /* a file name with nothing that gets in the way of a match */
  function flat(v) {
    return String(v || '').toLowerCase().replace(/[\s_\-.()]/g, '');
  }

  /* ---- the colour a photo actually shows --------------------------------
     His photos are not named after colours, so the colour is read off the
     picture: a small canvas, the near-white background ignored, the rest
     averaged. The numbers match what the same files give outside the browser. */
  var dominantCache = {};

  function dominant(src) {
    if (dominantCache[src]) return dominantCache[src];
    dominantCache[src] = new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () {
        try {
          var n = 32;
          var c = document.createElement('canvas');
          c.width = n; c.height = n;
          var ctx = c.getContext('2d');
          ctx.drawImage(im, 0, 0, n, n);
          var d = ctx.getImageData(0, 0, n, n).data;
          var r = 0, g = 0, b = 0, k = 0, white = 0, all = 0;
          for (var i = 0; i < d.length; i += 4) {
            var R = d[i], G = d[i + 1], B = d[i + 2], A = d[i + 3];
            all++;
            if (A < 128 || (R > 235 && G > 235 && B > 235)) { white++; continue; }   /* the white studio background */
            r += R; g += G; b += B; k++;
          }
          /* white: how much of the frame is background — a photo with some white
             is the whole bag on its white studio; none means a close-up crop */
          resolve(k ? { c: [r / k, g / k, b / k], w: all ? white / all : 0 } : null);
        } catch (e) { resolve(null); }        /* a canvas it may not read */
      };
      im.onerror = function () { resolve(null); };
      im.src = src;
    });
    return dominantCache[src];
  }

  function hexRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return null;
    var v = parseInt(h, 16);
    if (isNaN(v)) return null;
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function dist(a, b) {
    if (!a || !b) return 1e9;
    var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  /* a photo only takes a colour when it is genuinely that colour */
  var COLOR_NEAR = 55;          /* a photo this close to the closest one still wins if it comes earlier (his cover shot) */

  function hsv(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    var h = 0;
    if (d) {
      if (mx === r) h = 60 * (((g - b) / d) % 6);
      else if (mx === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    return { h: h, s: mx ? d / mx : 0, v: mx };
  }

  /* Does the photo really show that colour? A neutral colour (أسود، رمادي، بيج)
     is judged on how light it is and must not be a coloured bag. A colour like
     فوشيا or أزرق needs the photo to be coloured, in the same hue and close in
     lightness — a grey bag can never pass for فوشيا. */
  function fits(photo, target) {
    var p = hsv(photo), t = hsv(target);
    if (t.s < 0.22) return p.s <= 0.30 && Math.abs(p.v - t.v) <= 0.22;
    if (p.s < 0.18) return false;
    var dh = Math.abs(p.h - t.h);
    if (dh > 180) dh = 360 - dh;
    return dh <= 26 && Math.abs(p.v - t.v) <= 0.40;
  }

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function mount() { return document.getElementById('pdmount'); }

  function brandLabel(slug) {
    var out = '';
    (window.MG_BRANDS || []).forEach(function (b) { if (b.brand === slug) out = b.label; });
    return out || String(slug || '').replace(/-/g, ' ').replace(/\b\w/g, function (m) { return m.toUpperCase(); });
  }

  function brandAr(slug) { return (window.MG_BRAND_AR || {})[slug] || ''; }

  function catLabel(key) {
    var out = '';
    (window.MG_CATEGORIES || []).forEach(function (c) { if (c.key === key) out = c.label; });
    return out;
  }

  /* عايز أطلب شنطة ظهر من لينز كود N300 */
  function orderText(p) {
    var brand = brandAr(p.brand) || brandLabel(p.brand);
    var cat = p.catLabel || '';
    var msg = ORDER_PREFIX;
    if (cat) msg += cat + ' ';
    return msg + 'من ' + brand + ' كود ' + p.code;
  }

  function waLink(p) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(orderText(p));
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
    hideHead();
  }

  function hideHead() {
    var ph = document.querySelector('.phead');
    if (ph) ph.style.display = 'none';
  }

  /* ---- the page -------------------------------------------------------- */

  function render(p) {
    var box = mount();
    if (!box) return;
    hideHead();

    var photos = p.photos.map(function (f) { return p.dir + '/' + f; });
    var code = p.code;
    var alt = (code + ' ' + (p.name || '')).trim();
    var index = 0;

    var pd = make('div', 'pp');

    /* --- gallery: the big photo, then the column of thumbnails beside it --- */
    var gal = make('div', 'pp-gal');
    var mainWrap = make('a', 'pp-main');
    mainWrap.href = photos[0];
    mainWrap.target = '_blank';
    mainWrap.rel = 'noopener';
    mainWrap.setAttribute('aria-label', 'عرض الصورة بحجم أكبر');
    var main = document.createElement('img');
    main.src = photos[0];
    main.alt = alt;
    main.setAttribute('data-main', '1');
    mainWrap.appendChild(main);
    gal.appendChild(mainWrap);

    var thumbs = null;
    if (photos.length > 1) {
      thumbs = make('div', 'pp-thumbs');
      thumbs.setAttribute('role', 'tablist');
      thumbs.setAttribute('aria-label', 'صور الموديل');
      photos.forEach(function (src, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        if (i === 0) b.className = 'on';
        b.setAttribute('data-i', String(i));
        var im = document.createElement('img');
        im.src = src;
        im.alt = code + ' — صورة ' + (i + 1);
        im.loading = i < 4 ? 'eager' : 'lazy';
        b.appendChild(im);
        b.addEventListener('click', function () { show(i); });
        thumbs.appendChild(b);
      });
      gal.appendChild(thumbs);
    }
    pd.appendChild(gal);

    function show(i) {
      if (i < 0 || i >= photos.length || i === index) return;
      index = i;
      main.src = photos[i];
      mainWrap.href = photos[i];
      if (!thumbs) return;
      [].forEach.call(thumbs.children, function (b, k) {
        b.setAttribute('aria-selected', k === i ? 'true' : 'false');
        if (k === i) b.className = 'on'; else b.className = '';
      });
    }

    /* --- the information column --- */
    var info = make('div', 'pp-info');
    var brandLine = make('p', 'pp-brand', brandLabel(p.brand));
    info.appendChild(brandLine);

    var title = make('h1', 'pp-title', p.name || code);
    info.appendChild(title);

    /* الكود تحت الاسم، هادي */
    var codeLine = make('p', 'pp-code', code);
    codeLine.setAttribute('dir', 'ltr');
    info.appendChild(codeLine);

    var colorsBox = make('div', 'pp-colors');
    colorsBox.hidden = true;
    info.appendChild(colorsBox);

    var specsBox = make('div', 'pp-specs');
    specsBox.hidden = true;
    info.appendChild(specsBox);

    var stock = make('p', 'pp-stock');
    stock.appendChild(make('i', 'dot'));
    stock.appendChild(document.createTextNode('متوفر — جاهز للشحن'));
    info.appendChild(stock);

    var order = make('a', 'pp-order');
    order.href = waLink(p);
    order.target = '_blank';
    order.rel = 'noopener';
    order.innerHTML = SVG_WA + '<span>اطلب على واتساب</span>';
    info.appendChild(order);

    var share = make('button', 'pp-share');
    share.type = 'button';
    share.innerHTML = SVG_SHARE + '<span>شارك المنتج على واتساب</span>';
    share.addEventListener('click', function () {
      var url = location.origin + location.pathname + '?code=' + encodeURIComponent(code) + '&brand=' + encodeURIComponent(p.brand);
      window.open('https://wa.me/?text=' + encodeURIComponent((p.name || code) + ' — MG Bags\n' + url), '_blank', 'noopener');
    });
    info.appendChild(share);

    var about = make('section', 'pp-block');
    about.hidden = true;
    about.appendChild(make('h2', 'pp-h2', 'عن الشنطة'));
    var aboutText = make('p', 'pp-about');
    about.appendChild(aboutText);
    info.appendChild(about);

    var table = make('section', 'pp-block');
    table.hidden = true;
    table.appendChild(make('h2', 'pp-h2', 'المواصفات'));
    var dl = make('dl', 'pp-table');
    table.appendChild(dl);
    info.appendChild(table);

    var shareRow = make('div', 'pp-sharerow');
    shareRow.appendChild(make('span', 'pp-sharelabel', 'شارك:'));
    var waShare = make('a', 'pp-ic');
    waShare.href = 'https://wa.me/?text=' + encodeURIComponent((p.name || code) + ' — MG Bags');
    waShare.target = '_blank';
    waShare.rel = 'noopener';
    waShare.setAttribute('aria-label', 'مشاركة على واتساب');
    waShare.innerHTML = SVG_WA;
    shareRow.appendChild(waShare);
    var copy = make('button', 'pp-ic');
    copy.type = 'button';
    copy.setAttribute('aria-label', 'نسخ الرابط');
    copy.innerHTML = SVG_COPY;
    copy.addEventListener('click', function () {
      var url = location.origin + location.pathname + '?code=' + encodeURIComponent(code) + '&brand=' + encodeURIComponent(p.brand);
      var done = function () { copy.classList.add('done'); setTimeout(function () { copy.classList.remove('done'); }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, done);
      else done();
    });
    shareRow.appendChild(copy);
    var need = make('a', 'pp-need', 'محتاج مساعدة؟');
    need.href = 'https://wa.me/' + WA;
    need.target = '_blank';
    need.rel = 'noopener';
    shareRow.appendChild(need);
    info.appendChild(shareRow);

    pd.appendChild(info);
    var sect = make('section', 'sect wrap');
    sect.appendChild(pd);
    box.appendChild(sect);

    /* --- the same brand's other bags, the strip at the bottom --- */
    var pairs = make('section', 'sect wrap pp-pairs');
    pairs.hidden = true;
    box.appendChild(pairs);

    if (typeof window.MG_REVEAL === 'function') window.MG_REVEAL(box);

    /* the sheet is read separately from the folder: fill the page when it lands */
    var filled = false;
    function withSpec(rec) {
      if (filled || !rec) return;
      filled = true;
      var name = (rec.name || p.name || '').trim();
      var size = (rec.size || '').trim();
      var desc = (rec.desc || '').trim();
      var catKey = p.category || '';
      var cat = catLabel(catKey);
      var bEn = brandLabel(p.brand);
      var bAr = brandAr(p.brand);

      if (name) {
        title.textContent = name;
        main.alt = code + ' ' + name;
      }
      if (bAr) brandLine.textContent = bAr + (bEn && bEn !== bAr ? ' · ' + bEn : '');
      else brandLine.textContent = bEn;

      var list = (rec.colorList || []).slice();
      if (!list.length && rec.colors && rec.colors.length) {
        list = rec.colors.map(function (h) { return { hex: h, name: '' }; });
      }

      /* the chips: the bag in that colour when we have a photo of it, the
         colour itself when we do not, and the name under it either way */
      var chosen = -1;
      var chipEls = [];
      var chipPhoto = [];
      if (list.length) {
        colorsBox.hidden = false;
        var label = make('p', 'pp-colorlabel');
        var labelName = make('span', 'pp-colorname', '');
        label.appendChild(document.createTextNode('اللون: '));
        label.appendChild(labelName);
        colorsBox.appendChild(label);
        var row = make('div', 'pp-colorrow');
        colorsBox.appendChild(row);
        list.forEach(function (c, i) {
          var chip = make('button', 'pp-chip');
          chip.type = 'button';
          chip.setAttribute('data-color', c.name || c.hex);
          var sq = make('span', 'pp-chipsq');
          var fill = make('span', 'pp-chipfill');
          fill.style.background = c.hex;
          sq.appendChild(fill);
          chip.appendChild(sq);
          chip.appendChild(make('small', 'pp-chipname', c.name || ''));
          chip.addEventListener('click', function () {
            selectColor(i);
            if (chipPhoto[i] >= 0) show(chipPhoto[i]);
          });
          row.appendChild(chip);
          chipEls.push({ chip: chip, sq: sq, target: hexRgb(c.hex), photo: -1, name: c.name || '' });
        });
        var openAt = wantedChip();
        selectColor(openAt);

        /* the photo that actually shows each colour: read every photo's own
           colour, then give each chip the nearest one */
        matchChips();

        function matchChips() {
          if (!list.length) return;                /* no colours: nothing to match */
          Promise.all(photos.map(dominant)).then(function (doms) {
            chipEls.forEach(function (el, i) {
              if (!el.target) return;
              var best = -1, bestD = 1e9, any = false;
              doms.forEach(function (d, k) {
                if (!d || !fits(d.c, el.target)) return;     /* مش لونه: سيبها لون */
                any = true;
                var v = dist(d.c, el.target);
                if (v < bestD) { bestD = v; best = k; }
              });
              if (!any || best < 0) return;                  /* no photo of that colour: flat swatch */
              /* the earliest photo of that colour wins, and a whole-bag studio
                 shot beats a close-up crop of the same colour */
              var pick = -1, loose = -1;
              for (var k = 0; k < doms.length; k++) {
                var d = doms[k];
                if (!d || !fits(d.c, el.target)) continue;
                if (dist(d.c, el.target) > bestD + COLOR_NEAR) continue;
                if (loose < 0) loose = k;
                if (d.w >= 0.15) { pick = k; break; }
              }
              if (pick < 0) pick = loose;
              if (pick < 0) return;
              best = pick;
              el.photo = best;
              chipPhoto[i] = best;
              el.chip.classList.add('has-photo');
              while (el.sq.firstChild) el.sq.removeChild(el.sq.firstChild);
              var im = document.createElement('img');
              im.src = photos[best];
              im.alt = (el.chip.getAttribute('data-color') || '') + ' — ' + code;
              im.loading = 'lazy';
              el.sq.appendChild(im);
            });
            /* the page opens on the colour it says is selected: the big photo
               must be that colour, never a bag of another one */
            if (chipEls[openAt] && chipEls[openAt].photo >= 0) show(chipEls[openAt].photo);
          }).catch(function () {});
        }

        /* ?color=رمادي : the chip the card sent us to */
        function en(v) { return COLOR_EN[norm(v)] || ''; }

        function wantedChip() {
          var want = norm(qs('color'));
          if (!want) return 0;
          for (var i = 0; i < chipEls.length; i++) {
            var n = chipEls[i].name;
            if (!n) continue;
            if (norm(n) === want) return i;
            if (en(n) && en(n) === want) return i;      /* وصلنا اللون بالإنجليزي */
          }
          return 0;
        }

        function selectColor(i) {
          chosen = i;
          [].forEach.call(row.children, function (chip, k) {
            chip.setAttribute('aria-pressed', k === i ? 'true' : 'false');
            if (k === i) chip.classList.add('on'); else chip.classList.remove('on');
          });
          labelName.textContent = list[i].name || '';
        }
      }

      /* the spec cells: only what he actually gave us */
      var cells = [];
      if (size) cells.push({ icon: ICONS.size, value: size, label: 'المقاس' });
      if (list.length) {
        var names = list.map(function (c) { return c.name; }).filter(Boolean);
        cells.push({ icon: ICONS.colors, value: names.length ? names.join(' · ') : (list.length + ' ألوان'), label: 'الألوان' });
      }
      if (bAr || bEn) cells.push({ icon: ICONS.brand, value: bAr || bEn, label: 'البراند' });
      if (cat) cells.push({ icon: ICONS.cat, value: cat, label: 'القسم' });
      if (cells.length) {
        specsBox.hidden = false;
        cells.forEach(function (c) {
          var cell = make('div', 'pp-cell');
          var ic = make('span', 'pp-cellic');
          ic.innerHTML = c.icon;
          cell.appendChild(ic);
          var tx = make('div', 'pp-celltx');
          tx.appendChild(make('b', '', c.value));
          tx.appendChild(make('small', '', c.label));
          cell.appendChild(tx);
          specsBox.appendChild(cell);
        });
      }

      if (desc) {
        about.hidden = false;
        aboutText.textContent = desc;
      }

      var rows = [];
      if (size) rows.push(['المقاس', size]);
      if (list.length) {
        var n2 = list.map(function (c) { return c.name; }).filter(Boolean);
        rows.push(['الألوان', n2.length ? n2.join('، ') : (list.length + ' ألوان')]);
      }
      rows.push(['البراند', bAr || bEn]);
      if (cat) rows.push(['القسم', cat]);
      rows.push(['الكود', code]);
      table.hidden = false;
      rows.forEach(function (r) {
        var row2 = make('div', 'pp-row');
        row2.appendChild(make('dt', '', r[0]));
        row2.appendChild(make('dd', '', r[1]));
        dl.appendChild(row2);
      });

      /* title and description for the tab and for a share */
      document.title = code + ' ' + (name || '') + ' | MG Bags';
      var meta = document.querySelector('meta[name=description]');
      if (meta) meta.setAttribute('content', (code + ' ' + (name || '') + (size ? ' — ' + size : '') +
        (desc ? '. ' + desc.slice(0, 120) : '') + ' — MG Bags').trim());

      drawPairs(p, box);
    }

    /* wait for the sheet, then fill once */
    var tries = 0;
    (function look() {
      var rec = (window.MG_SPECS && window.MG_SPECS.get) ? window.MG_SPECS.get(code) : null;
      if (rec) { withSpec(rec); return; }
      if (tries++ < 40) setTimeout(look, 150);
      else withSpec({ name: p.name || '', size: '', desc: '', colorList: [] });
    })();

    var h1 = document.getElementById('ph1');
    if (h1) h1.textContent = code;
    document.title = code + ' | MG Bags';
    var canon = document.querySelector('link[rel=canonical]');
    if (canon) canon.href = location.origin + location.pathname + '?code=' + encodeURIComponent(code);
    var og = document.querySelector('meta[property="og:image"]');
    if (og) og.setAttribute('content', new URL(photos[0], document.baseURI).href);
    var ogt = document.querySelector('meta[property="twitter:image"]');
    if (ogt) ogt.setAttribute('content', new URL(photos[0], document.baseURI).href);
  }

  /* other bags from the same brand */
  function drawPairs(p, box) {
    if (!window.MG_PRODUCTS || !window.MG_PRODUCTS.all) return;
    window.MG_PRODUCTS.all().then(function (list) {
      var others = (list || []).filter(function (x) { return x.brand === p.brand && x.dir !== p.dir; });
      if (!others.length) return;
      var pairs = box.querySelector('.pp-pairs');
      if (!pairs) return;
      pairs.hidden = false;
      pairs.appendChild(make('h2', 'pp-h2', 'باقي موديلات ' + (brandAr(p.brand) || brandLabel(p.brand))));
      var strip = make('div', 'pp-strip');
      others.slice(0, 12).forEach(function (x) {
        var a = make('a', 'pp-pair');
        a.href = 'product.html?code=' + encodeURIComponent(x.code) + '&brand=' + encodeURIComponent(x.brand);
        var im = document.createElement('img');
        im.src = x.dir + '/' + x.photos[0];
        im.alt = x.code;
        im.loading = 'lazy';
        a.appendChild(im);
        a.appendChild(make('b', '', x.code));
        if (x.name) a.appendChild(make('small', '', x.name));
        strip.appendChild(a);
      });
      pairs.appendChild(strip);
    }).catch(function () {});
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
