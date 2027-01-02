/* MG Bags: بيانات المنتجات من ملف واحد بسيط.

   الملف: data/products.csv
   الأعمدة: الكود, البراند, القسم, الاسم, المقاس, الوصف

   الموقع بيقرا الملف ويستخدمه في:
     - صفحة المنتج (model-*.html و bag-*.html): الاسم، المقاس، الوصف
     - كارت المنتج: سطر المقاس لو الخلية فيها مقاس

   لو الملف مش موجود، أو فاضي، أو الخلية فاضية: مفيش أي حاجة بتتغير والصفحة
   بتفضل زي ما هي. أي خطأ هنا بيتignore، الصفحة مبتقفش. */
(function () {
  'use strict';

  /* الملف بيتقرا من جذر الموقع، مهما كانت الصفحة في فولدر (category/…) */
  var self = document.currentScript;
  var BASE = '';
  if (self && self.src) BASE = String(self.src).replace(/assets\/[^\/?#]+(?:[?#].*)?$/, '');
  var CSV_PATH = BASE + 'data/products.csv';
  var TTL = 2 * 60 * 1000;           /* دقيقتين: الملف بيتغير كتير، والتعديل لازم يبان بسرعة */

  var MAP = null;                    /* كود مُطبَّع -> {name, size, desc, …} */

  /* ---- نضافة الكود ------------------------------------------------------ */

  /* الأرقام العربي والهندي -> إنجليزي */
  function digits(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48); });
  }

  /* الكود زي ما هو مكتوب في اسم فولدر المنتج، بس من غير فروق الشكل:
     مسافات، فاصلة الألوف (2,006)، علامات الاتجاه، حروف كابيتال، وأصفار زيادة في الأول */
  function normCode(v) {
    var s = digits(v)
      .replace(/[\s\u00A0\u200B\u200E\u200F\u202A-\u202E,]/g, '')
      .replace(/\u0640/g, '')
      .toLowerCase();
    s = s.replace(/^0+(?=\d)/, '');      /* 02006 -> 2006 */
    s = s.replace(/^(\d+)\.0+$/, '$1');  /* 2006.0 -> 2006 */
    return s;
  }

  /* ---- قراءة CSV -------------------------------------------------------- */

  function parseCSV(text) {
    text = String(text || '').replace(/^\uFEFF/, '');
    var rows = [], row = [], field = '', inQ = false, i = 0, c, n = text.length;
    while (i < n) {
      c = text.charAt(i);
      if (inQ) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i += 2; continue; }
          inQ = false; i++; continue;
        }
        field += c; i++; continue;
      }
      if (c === '"') { inQ = true; i++; continue; }
      if (c === ',') { row.push(field); field = ''; i++; continue; }
      if (c === '\r') { i++; continue; }
      if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue; }
      field += c; i++;
    }
    row.push(field);
    rows.push(row);
    return rows.filter(function (r) {
      return r.some(function (v) { return String(v).trim() !== ''; });
    });
  }

  /* ---- أسماء الأعمدة ---------------------------------------------------- */

  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function headKey(cell) {
    var h = norm(cell).replace(/[\s\u200E\u200F]/g, '');
    if (!h) return '';
    var names = {
      code: ['الكود', 'كود', 'كودالمنتج', 'code', 'sku', 'model'],
      brand: ['البراند', 'براند', 'الماركه', 'ماركه', 'brand'],
      cat: ['القسم', 'قسم', 'النوع', 'نوع', 'category', 'type'],
      name: ['الاسم', 'اسم', 'اسمالمنتج', 'الاسمبالعربي', 'name', 'title'],
      size: ['المقاس', 'مقاس', 'المقاسات', 'القياس', 'قياس', 'size', 'dimensions'],
      desc: ['الوصف', 'وصف', 'وصفالمنتج', 'التفاصيل', 'تفاصيل', 'description', 'details']
    };
    var keys = Object.keys(names), i, j;
    for (i = 0; i < keys.length; i++) {
      for (j = 0; j < names[keys[i]].length; j++) {
        if (h === names[keys[i]][j]) return keys[i];
      }
    }
    return '';
  }

  var POS = { code: 0, brand: 1, cat: 2, name: 3, size: 4, desc: 5 };

  function columns(rows) {
    var head = rows[0] || [], map = {}, used = {};
    head.forEach(function (cell, i) {
      var k = headKey(cell);
      if (k && map[k] === undefined) { map[k] = i; used[i] = 1; }
    });
    var hasHeader = map.code !== undefined;
    /* عمود عنوانه اتشال؟ نكمّل بالترتيب المعتاد لو مكانه فاضي */
    Object.keys(POS).forEach(function (k) {
      if (map[k] === undefined && !used[POS[k]]) { map[k] = POS[k]; used[POS[k]] = 1; }
    });
    return { map: map, skip: hasHeader ? 1 : 0 };
  }

  function cell(row, i) {
    if (i === undefined || i < 0) return '';
    var v = row[i];
    return v === undefined || v === null ? '' : String(v);
  }

  function line(v) { return String(v || '').replace(/\s+/g, ' ').trim(); }

  function block(v) {
    return String(v || '')
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map(function (l) { return l.replace(/[ \t]+/g, ' ').trim(); })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /* لو كتب في المقاس "المقاس: 40×30" من غير ما نقولها مرتين */
  function sizeText(v) {
    return line(v).replace(/^(?:ال)?(?:مقاس|قياس|size|dimensions)\s*[:：\-–]?\s*/i, '').trim();
  }

  function build(rows) {
    var out = {};
    if (!rows || !rows.length) return out;
    var c = columns(rows), r, row, code, rec;
    for (r = c.skip; r < rows.length; r++) {
      row = rows[r] || [];
      code = normCode(cell(row, c.map.code));
      if (!code || out[code]) continue;            /* أول صف بيفوز */
      rec = {
        name: line(cell(row, c.map.name)),
        size: sizeText(cell(row, c.map.size)),
        desc: block(cell(row, c.map.desc)),
        brand: line(cell(row, c.map.brand)),
        cat: line(cell(row, c.map.cat))
      };
      if (!rec.name && !rec.size && !rec.desc) continue;   /* صف فاضي */
      out[code] = rec;
    }
    return out;
  }

  function get(code) {
    if (!MAP) return null;
    var k = normCode(code);
    return (k && MAP[k]) || null;
  }

  /* ---- الصفحة ----------------------------------------------------------- */

  function fillPage() {
    var box = document.querySelector('.pdtxt');
    if (!box) return;
    var pcode = box.querySelector('.pcode');
    var h1 = document.querySelector('.phead h1');
    var rec = get(pcode ? pcode.textContent : (h1 ? h1.textContent : ''));
    if (!rec || box.getAttribute('data-spec') === '1') return;

    var frag = document.createDocumentFragment(), el;
    if (rec.name) {
      el = document.createElement('h2');
      el.className = 'pname';
      el.textContent = rec.name;
      frag.appendChild(el);
    }
    if (rec.size) {
      el = document.createElement('p');
      el.className = 'psize';
      el.textContent = 'المقاس: ' + rec.size;
      frag.appendChild(el);
    }
    if (rec.desc) {
      el = document.createElement('p');
      el.className = 'pdesc';
      el.textContent = rec.desc;
      frag.appendChild(el);
    }
    if (!frag.childNodes.length) return;

    box.setAttribute('data-spec', '1');
    if (pcode && pcode.parentNode === box) box.insertBefore(frag, pcode.nextSibling);
    else box.appendChild(frag);
  }

  /* ---- الكارت ----------------------------------------------------------- */

  function fillCard(card) {
    if (!card || card.getAttribute('data-spec') === '1') return;
    var code = card.getAttribute('data-code');
    if (!code) {
      /* الكروت الثابتة في الرئيسية والمتجر: الكود في .ccode أو في شارة على الصورة */
      var c = card.querySelector('.ccode') || card.querySelector('.badge');
      if (c) code = c.textContent;
    }
    if (!code) return;
    var rec = get(code);
    card.setAttribute('data-spec', '1');
    if (!rec || !rec.size) return;
    var meta = card.querySelector('.cmeta');
    if (!meta) return;
    var p = document.createElement('p');
    p.className = 'csize';
    p.textContent = rec.size;
    var t = meta.querySelector('.ctitle');
    if (t && t.parentNode === meta) meta.insertBefore(p, t.nextSibling);
    else meta.insertBefore(p, meta.firstChild);
  }

  function fillAll() {
    try {
      fillPage();
      [].forEach.call(document.querySelectorAll('.card'), fillCard);
    } catch (e) {}
  }

  /* الكروت بتترسم بعدنا (products.js)، فبنراقب الصفحة */
  function watch() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    var queued = false;
    var mo = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      setTimeout(function () { queued = false; fillAll(); }, 80);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ---- تحميل الملف ------------------------------------------------------ */

  function url() {
    var t = Math.floor(Date.now() / TTL);      /* رقم بيتغير كل 10 دقايق: كاش معقول وملف طازة */
    return CSV_PATH + (CSV_PATH.indexOf('?') < 0 ? '?' : '&') + 't=' + t;
  }

  function load() {
    return fetch(url(), { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.text();
      })
      .then(function (text) { MAP = build(parseCSV(text)); });
  }

  function boot() {
    try {
      load().then(function () { fillAll(); watch(); }, function () {});
    } catch (e) {}
  }

  window.MG_SPECS = {
    get: get,
    reload: boot,
    _norm: normCode,
    _parse: parseCSV,
    _build: build
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, false);
  else boot();
})();
