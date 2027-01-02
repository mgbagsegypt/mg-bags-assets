(function () {
  var hdr = document.getElementById('hdr');

  /* header: transparent over the hero on the home page, solid once scrolled */
  function onScroll() {
    if (!hdr) return;
    if (hdr.dataset.static === '1') return;
    var y = window.scrollY || window.pageYOffset;
    hdr.classList.toggle('solid', y > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    if (t.closest('.burger')) {
      document.body.classList.toggle('mnav');
      return;
    }
    var hs = t.closest('.nav .has-sub');
    if (hs && window.innerWidth <= 900 && !t.closest('.sub a')) {
      e.preventDefault();
      hs.classList.toggle('open');
      return;
    }
    if (t.closest('.nav a')) document.body.classList.remove('mnav');
  }, false);

  /* scroll reveal. A page that draws its own content after boot (product.html)
     calls window.MG_REVEAL on what it added, otherwise .rv stays invisible. */
  function reveal(root) {
    var els = [].slice.call((root || document).querySelectorAll('.rv'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }
  window.MG_REVEAL = reveal;
  reveal();

  /* gallery: a thumbnail swaps the main photo; the photo opens the lightbox */
  function lbPhotos(box) {
    var track = box.querySelector('.pg-track');
    if (track) {
      var shots = [].slice.call(track.querySelectorAll('img'));
      if (shots.length) {
        return {
          list: shots.map(function (img) { return img.getAttribute('src'); }),
          i: pgIndex(box)
        };
      }
    }
    var main = box.querySelector('img[data-main]');
    if (!main) return null;
    var cur = main.getAttribute('src');
    var base = main.getAttribute('data-base');
    if (!base || base.indexOf('assets/') !== 0) base = cur;
    var vars = [].slice.call(box.querySelectorAll('a.var[data-src]'));
    var thumbs = [].slice.call(box.querySelectorAll('.cth button[data-src]'));
    var list = [];
    if (vars.length) {
      vars.forEach(function (v) { if (list.indexOf(v.dataset.src) < 0) list.push(v.dataset.src); });
      if (list.indexOf(base) < 0) list.unshift(base);
    } else {
      list.push(base);
      thumbs.forEach(function (t) { if (list.indexOf(t.dataset.src) < 0) list.push(t.dataset.src); });
    }
    var i = list.indexOf(cur);
    return { list: list, i: i < 0 ? 0 : i };
  }

  var lbx = null, lbList = [], lbI = 0;
  function lbBuild() {
    if (lbx) return lbx;
    lbx = document.createElement('div');
    lbx.className = 'lbx';
    lbx.id = 'lbx';
    lbx.hidden = true;
    lbx.setAttribute('role', 'dialog');
    lbx.setAttribute('aria-modal', 'true');
    lbx.innerHTML =
      '<button class="lbx-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lbx-p" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<img class="lbx-img" alt="">' +
      '<button class="lbx-n" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<p class="lbx-c"></p>';
    lbx.querySelector('.lbx-img').setAttribute('draggable', 'false');
    document.body.appendChild(lbx);
    lbx.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      if (t.closest('.lbx-x')) { lbClose(); return; }
      if (t.closest('.lbx-p')) { lbGo(-1); return; }
      if (t.closest('.lbx-n')) { lbGo(1); return; }
      if (t.closest('.lbx-img')) return;
      if (Date.now() - lbSwipe < 600) return;
      lbClose();
    }, false);
    return lbx;
  }
  function lbRender() {
    lbx.querySelector('.lbx-img').src = lbList[lbI];
    lbx.querySelector('.lbx-c').textContent = (lbI + 1) + ' / ' + lbList.length;
    lbx.querySelector('.lbx-p').disabled = lbI === 0;
    lbx.querySelector('.lbx-n').disabled = lbI === lbList.length - 1;
  }
  function lbGo(d) {
    var n = lbI + d;
    if (n < 0 || n >= lbList.length) return;
    lbI = n; lbRender();
  }
  function lbOpen(list, i) {
    lbBuild();
    lbList = list; lbI = i;
    lbRender();
    lbx.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function lbClose() {
    if (!lbx || lbx.hidden) return;
    lbx.hidden = true;
    document.body.style.overflow = '';
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var t = e.target.closest('.pg-thumbs button, .cth button');
    if (t) {
      var box = t.closest('.mgallery') || t.closest('.ccard') || t.closest('.pd');
      if (box) {
        var shots = pgSlides(box);
        if (shots.length) {
          pgGoTo(box, [].slice.call(box.querySelectorAll('.pg-thumbs button')).indexOf(t));
        } else {
          var main = box.querySelector('img[data-main]');
          if (main && t.dataset.src) main.src = t.dataset.src;
          [].slice.call(box.querySelectorAll('.cth button')).forEach(function (b) { b.classList.remove('on'); });
          t.classList.add('on');
        }
      }
      return;
    }
    var shot = e.target.closest('.pdimg img[data-main], a.zoom');
    if (shot && (Date.now() - pdSwipe < 600 || Date.now() - pdTap < 600)) { e.preventDefault(); return; }
    if (shot) {
      var gal = shot.closest('.mgallery') || shot.closest('.pd');
      var g = gal && lbPhotos(gal);
      if (g && g.list.length) { e.preventDefault(); lbOpen(g.list, g.i); return; }
    }
  }, false);

  document.addEventListener('keydown', function (e) {
    if (!lbx || lbx.hidden) {
      if (e.key === 'Escape') { lbClose(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var kbox = pdBox(document.querySelector('.pdimg'));
        if (kbox) { e.preventDefault(); pdGo(kbox, e.key === 'ArrowLeft' ? -1 : 1); }
      }
      return;
    }
    if (e.key === 'Escape') { lbClose(); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); lbGo(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); lbGo(1); }
  }, false);

  document.addEventListener('dragstart', function (e) {
    if (lbx && !lbx.hidden) { e.preventDefault(); return; }
    if (e.target && e.target.closest && e.target.closest('img[data-main]')) e.preventDefault();
  }, false);
  document.addEventListener('touchmove', function (e) { if (lbx && !lbx.hidden && e.cancelable) e.preventDefault(); }, { passive: false });

  var lbX = 0, lbY = 0, lbT = 0, lbSwipe = 0;
  document.addEventListener('touchstart', function (e) {
    if (!lbx || lbx.hidden || !e.changedTouches || !e.changedTouches.length) return;
    var p = e.changedTouches[0]; lbX = p.clientX; lbY = p.clientY; lbT = Date.now();
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!lbx || lbx.hidden || !e.changedTouches || !e.changedTouches.length) return;
    var p = e.changedTouches[0];
    var dx = p.clientX - lbX, dy = p.clientY - lbY;
    if (Date.now() - lbT > 900) return;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    lbSwipe = Date.now();
    lbGo(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* product page gallery: one photo per slide, swiped with a finger or dragged
     with the mouse, snapping to the next photo, with the thumbnails underneath
     and in step with it */
  var pdSwipe = 0, pdTap = 0;
  function pdBox(el) { return el ? (el.closest('.mgallery') || el.closest('.pd')) : null; }
  function pgTrack(box) { return box ? box.querySelector('.pg-track') : null; }
  function pgSlides(box) {
    var track = pgTrack(box);
    return track ? [].slice.call(track.children) : [];
  }
  function pgIndex(box) {
    var track = pgTrack(box);
    if (!track) return 0;
    var tr = track.getBoundingClientRect(), best = 0, gap = 1e9;
    pgSlides(box).forEach(function (slide, i) {
      var d = Math.abs(slide.getBoundingClientRect().left - tr.left);
      if (d < gap - 0.5) { gap = d; best = i; }
    });
    return best;
  }
  function pgSync(box) {
    if (!box) return 0;
    var at = pgIndex(box);
    [].slice.call(box.querySelectorAll('.pg-thumbs button')).forEach(function (b, i) {
      b.classList.toggle('on', i === at);
      b.setAttribute('aria-current', i === at ? 'true' : 'false');
    });
    return at;
  }
  function pdSync(box) { return pgSync(box); }
  function pgGoTo(box, i) {
    var track = pgTrack(box), slides = pgSlides(box);
    if (!track || !slides.length) return;
    i = Math.max(0, Math.min(slides.length - 1, i));
    var tr = track.getBoundingClientRect(), sr = slides[i].getBoundingClientRect();
    if (track.scrollTo) track.scrollTo({ left: track.scrollLeft + (sr.left - tr.left), behavior: 'smooth' });
    else track.scrollLeft = track.scrollLeft + (sr.left - tr.left);
  }
  function pdGo(box, d) { if (box) pgGoTo(box, pgIndex(box) + d); }
  function pdSet(box, src) {
    var slides = pgSlides(box);
    for (var i = 0; i < slides.length; i++) {
      var img = slides[i].querySelector('img');
      if (img && img.getAttribute('src') === src) { pgGoTo(box, i); return; }
    }
  }

  /* the brand the gallery belongs to, from the model code on the page */
  function pgBrand(box) {
    var el = box.querySelector('.pcode');
    var code = el ? el.textContent.trim().toUpperCase() : '';
    var rows = IDX || [];
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].c).toUpperCase() === code) {
        var b = (rows[i].b && rows[i].b[0]) || '';
        if (b) return b.toUpperCase();
      }
    }
    return 'MG BAGS';
  }

  function pgBuild(box) {
    if (!box || box.getAttribute('data-pg') === '1') return;
    var pd = box.querySelector('.pdimg');
    var main = pd ? pd.querySelector('img[data-main]') : null;
    if (!pd || !main) return;
    var cth = box.querySelector('.cth');
    /* model pages list their extra photos as thumbnails, the bag pages as
       colour swatches; either way they are the photos of the gallery */
    var items = cth
      ? [].slice.call(cth.querySelectorAll('button[data-src]'))
      : [].slice.call(box.querySelectorAll('a.var[data-src]'));
    var alt = main.getAttribute('alt') || '';
    var list = [main.getAttribute('src')];
    items.forEach(function (b) {
      var src = b.getAttribute('data-src');
      if (src && list.indexOf(src) < 0) list.push(src);
    });
    if (list.length < 2) return;
    box.setAttribute('data-pg', '1');

    var track = document.createElement('div');
    track.className = 'pg-track';
    list.forEach(function (src, i) {
      var slide = document.createElement('a');
      slide.className = 'pg-slide zoom';
      slide.href = src;
      var img = document.createElement('img');
      img.src = src;
      img.alt = i ? (alt + ' ' + (i + 1)) : alt;
      img.loading = i ? 'lazy' : 'eager';
      img.decoding = 'async';
      img.setAttribute('draggable', 'false');
      slide.appendChild(img);
      track.appendChild(slide);
    });
    var zoom = pd.querySelector('a.zoom');
    if (zoom && zoom.parentNode) zoom.parentNode.removeChild(zoom);
    else if (main.parentNode) main.parentNode.removeChild(main);
    pd.appendChild(track);

    /* thumbnails under the photo, the first photo included */
    var row = document.createElement('div');
    row.className = 'pg-thumbs';
    var first = document.createElement('button');
    first.type = 'button';
    first.setAttribute('data-src', list[0]);
    first.setAttribute('aria-label', 'photo 1');
    var firstImg = document.createElement('img');
    firstImg.src = list[0];
    firstImg.alt = '';
    first.appendChild(firstImg);
    row.appendChild(first);
    if (cth) {
      items.forEach(function (b) { row.appendChild(b); });
      if (cth.parentNode) cth.parentNode.removeChild(cth);
    } else {
      list.slice(1).forEach(function (src, i) {
        var thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.setAttribute('data-src', src);
        thumb.setAttribute('aria-label', 'photo ' + (i + 2));
        var pic = null;
        items.forEach(function (it) {
          if (it.getAttribute('data-src') === src) {
            var found = it.querySelector('img');
            if (found) pic = found;
          }
        });
        var im = document.createElement('img');
        im.src = pic ? pic.getAttribute('src') : src;
        im.alt = '';
        thumb.appendChild(im);
        row.appendChild(thumb);
      });
    }
    pd.parentNode.insertBefore(row, pd.nextSibling);

    var brand = document.createElement('p');
    brand.className = 'pg-brand';
    brand.textContent = pgBrand(box);
    row.parentNode.insertBefore(brand, row.nextSibling);

    pgSync(box);
    track.addEventListener('scroll', function () {
      if (track.pgRaf) return;
      track.pgRaf = requestAnimationFrame(function () { track.pgRaf = 0; pgSync(box); });
    }, { passive: true });

    /* a mouse drags the strip; a finger already does it natively */
    var drag = null;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      drag = { x: e.clientX, left: track.scrollLeft, moved: false };
      track.style.scrollSnapType = 'none';
      track.classList.add('grabbing');
    });
    track.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerType !== 'mouse') return;
      var dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true;
      e.preventDefault();
      track.scrollLeft = drag.left - dx;
    });
    function endDrag() {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      track.style.scrollSnapType = '';
      track.classList.remove('grabbing');
      if (moved) { pdSwipe = Date.now(); pgGoTo(box, pgIndex(box)); }
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('pointerleave', endDrag);
  }

  function pdBuild() {
    [].slice.call(document.querySelectorAll('.mgallery, .pd')).forEach(pgBuild);
  }

  /* Product cards with more than one photo. The pointer picks the photo by
     where it sits across the card, the strip slides over to it, and leaving the
     card slides back to the first photo: two photos swap to the second, three
     split the card in half, four split it in thirds, five or more stay put.
     Phones keep the one photo and an ordinary tap. */
  var CARD_HOVER = '(min-width: 768px)';
  var cardTiles = new WeakMap();

  function cardCanHover() {
    return !window.matchMedia || window.matchMedia(CARD_HOVER).matches;
  }

  function cardPhotoList(tile) {
    var list = [], seen = [];
    function add(src) {
      if (!src) return;
      var url;
      try { url = new URL(src, document.baseURI).href; } catch (err) { return; }
      var key = url.split(/[?#]/)[0];
      if (seen.indexOf(key) >= 0) return;
      seen.push(key);
      list.push(url);
    }
    (tile.getAttribute('data-photos') || '').split('|').forEach(add);
    /* cards written into the HTML carry their photos as plain images */
    [].slice.call(tile.querySelectorAll('img')).forEach(function (img) {
      add(img.getAttribute('src') || img.currentSrc);
    });
    return list;
  }

  /* the photo a pointer this far across the card shows */
  /* How many photos the pointer can reach across one card: one stop per ~70px of
     card width, never more stops than photos. A 14 or 22 photo product therefore
     has four calm stops instead of one per photo, and a 2 photo product has two. */
  function cardStops(count, width) {
    var byWidth = Math.round((width || 280) / 70);
    return Math.max(2, Math.min(count, byWidth));
  }

  /* the photo shown at a stop; the stops are spread over the whole strip so the
     pointer walks the product from the cover to the last shot */
  function cardIndex(count, steps, ratio) {
    if (count < 2) return 0;
    if (steps < 2) steps = 2;
    var stop = Math.floor(ratio * steps);
    if (stop < 0) stop = 0;
    if (stop > steps - 1) stop = steps - 1;
    return Math.round(stop * (count - 1) / (steps - 1));
  }

  function cardGallery(tile) {
    var gallery = cardTiles.get(tile);
    if (gallery) return gallery;
    var sources = cardPhotoList(tile);
    if (sources.length < 2) return null;
    /* the images already in the card become the first photos of the strip */
    var existing = [].slice.call(tile.children).filter(function (el) {
      return el.tagName === 'IMG';
    });
    var track = document.createElement('div');
    track.className = 'tile-track';
    sources.forEach(function (src, i) {
      var img = existing[i];
      if (!img) {
        img = document.createElement('img');
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = src;
      }
      track.appendChild(img);
    });
    existing.forEach(function (img) {
      if (img.parentNode && img.parentNode !== track) img.parentNode.removeChild(img);
    });
    tile.insertBefore(track, tile.firstChild);
    tile.classList.add('has-track');
    var imgs = [].slice.call(track.querySelectorAll('img'));
    if (imgs.length) imgs[0].classList.add('on');
    gallery = { track: track, imgs: imgs, count: sources.length, index: 0 };
    cardTiles.set(tile, gallery);
    return gallery;
  }

  /* one photo at a time: the card fades from one complete photo to the next, so a
     card never shows half of two photos or a white gap while it changes */
  function cardShow(gallery, index) {
    if (!gallery) return;
    index = Math.max(0, Math.min(gallery.count - 1, index));
    if (index === gallery.index) return;
    gallery.index = index;
    for (var i = 0; i < gallery.imgs.length; i++) {
      gallery.imgs[i].classList.toggle('on', i === index);
    }
  }

  function cardTileOf(target) {
    return (target && target.closest) ? target.closest('.card .tile') : null;
  }

  function cardFollow(event) {
    if (event.pointerType !== 'mouse' || !cardCanHover()) return;
    var tile = cardTileOf(event.target);
    if (!tile) return;
    var gallery = cardGallery(tile);
    if (!gallery) return;
    var rect = tile.getBoundingClientRect();
    if (!rect.width) return;
    var ratio = (event.clientX - rect.left) / rect.width;
    cardShow(gallery, cardIndex(gallery.count, cardStops(gallery.count, rect.width), ratio));
  }

  document.addEventListener('pointerover', cardFollow, true);
  document.addEventListener('pointermove', cardFollow, true);
  document.addEventListener('pointerout', function (event) {
    if (event.pointerType !== 'mouse') return;
    var tile = cardTileOf(event.target);
    if (!tile) return;
    if (event.relatedTarget && tile.contains(event.relatedTarget)) return;
    cardShow(cardTiles.get(tile), 0);
  }, true);

  /* colour: #COLOUR opens a model page on that colour's full-bag photo */
  function setMain(src, on) {
    if (on) {
      [].slice.call(document.querySelectorAll('.cth button, a.var')).forEach(function (b) { b.classList.toggle('on', b === on); });
    }
    var box = document.querySelector('.mgallery[data-pg="1"], .pd[data-pg="1"]');
    if (box && src) pdSet(box, src);
  }
  function applyColour() {
    var key = (location.hash || '').replace(/^#/, '').toUpperCase();
    if (!key) return;
    var g = document.querySelector('.mgallery[data-colors]');
    if (g) {
      var map = {};
      try { map = JSON.parse(g.getAttribute('data-colors') || '{}'); } catch (err) { map = {}; }
      if (key in map) {
        var idx = map[key];
        var main = g.querySelector('img[data-main]');
        var thumbs = [].slice.call(g.querySelectorAll('.cth button'));
        var src = idx === 0 ? (main && (main.dataset.base || main.getAttribute('src')))
                            : (thumbs[idx - 1] && thumbs[idx - 1].dataset.src);
        if (src) setMain(src, idx === 0 ? null : thumbs[idx - 1]);
        return;
      }
    }
    var v = document.querySelector('a.var[data-color="' + key + '"]');
    if (v && v.dataset.src) setMain(v.dataset.src, v);
  }
  document.addEventListener('click', function (e) {
    var v = e.target.closest && e.target.closest('a.var[data-color]');
    if (!v) return;
    e.preventDefault();
    setMain(v.dataset.src, v);
    try { history.replaceState(null, '', '#' + v.dataset.color); } catch (err) {}
  }, false);
  window.addEventListener('hashchange', applyColour);
  /* the gallery and the colour hash are wired up after IDX, which names brands */

  /* header: categories dropdown + model search */
  var IDX = [{"c": "2000", "t": "شنطة مدرسية لاتين شيب موف", "b": ["latin sheep", "لاتين شيب"], "u": "model-2000.html"}, {"c": "2003", "t": "شنطة ظهر لاتين شيب أسود", "b": ["latin sheep", "لاتين شيب"], "u": "model-2003.html"}, {"c": "3000", "t": "شنطة مدرسية لاتين شيب أخضر فاتح", "b": ["latin sheep", "لاتين شيب"], "u": "model-3000.html"}, {"c": "20015", "t": "شنطة ظهر بروتكت أزرق", "b": ["protect", "بروتكت"], "u": "model-protect-20015.html"}, {"c": "BAG-02", "t": "", "b": ["haven", "هيفن"], "u": "bag-02.html"}, {"c": "BAG-04", "t": "", "b": ["haven", "هيفن"], "u": "bag-04.html"}];

  /* a page that draws its own .pd after boot (product.html) asks for this */
  window.MG_GALLERY_BUILD = pgBuild;
  pdBuild();
  applyColour();  var subs = [].slice.call(document.querySelectorAll('.nav .has-sub'));
  var sbtn = document.getElementById('hsrch');
  var span = document.getElementById('hsearch');
  var hq = document.getElementById('hq');
  var hres = document.getElementById('hres');
  function setSub(el, open) {
    if (!el) return;
    el.classList.toggle('open', open);
    el.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  subs.forEach(function (sub) {
    sub.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.sub a')) return;
      e.preventDefault(); e.stopPropagation();
      if (window.innerWidth > 900) { setSub(sub, true); return; }
      setSub(sub, !sub.classList.contains('open'));
    }, false);
    sub.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); setSub(sub, true); var a = sub.querySelector('.sub a'); if (a) a.focus(); }
      if (e.key === 'Escape') { if (sub.contains(document.activeElement)) document.activeElement.blur(); setSub(sub, false); }
    }, false);
    sub.addEventListener('mouseenter', function () { if (window.innerWidth > 900) setSub(sub, true); }, false);
    sub.addEventListener('mouseleave', function () { if (window.innerWidth > 900) setSub(sub, false); }, false);
    sub.addEventListener('focusin', function () { if (window.innerWidth > 900) setSub(sub, true); }, false);
    sub.addEventListener('focusout', function (e) {
      if (window.innerWidth > 900 && !sub.contains(e.relatedTarget)) setSub(sub, false);
    }, false);
  });
  function renderSearch() {
    if (!hres) return;
    var q = (hq.value || '').trim().toLowerCase();
    hres.innerHTML = '';
    if (!q) return;
    var hits = IDX.filter(function (m) {
      var hay = (m.c + ' ' + m.t + ' ' + m.b.join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    }).slice(0, 8);
    if (!hits.length) {
      var d = document.createElement('p'); d.className = 'empty'; d.textContent = 'لا يوجد موديل بهذا الكود أو البراند';
      hres.appendChild(d); return;
    }
    hits.forEach(function (m) {
      var a = document.createElement('a');
      a.href = m.u;
      var t = document.createElement('span'); t.textContent = m.t || m.b[1] || m.c;
      var c = document.createElement('span'); c.className = 'rc'; c.textContent = m.c;
      a.appendChild(t); a.appendChild(c);
      hres.appendChild(a);
    });
  }
  function closeSearch() {
    if (!span) return;
    span.hidden = true;
    if (sbtn) sbtn.setAttribute('aria-expanded', 'false');
  }
  if (sbtn && span) {
    sbtn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var open = span.hidden;
      span.hidden = !open;
      sbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { hq.value = ''; hres.innerHTML = ''; setTimeout(function () { hq.focus(); }, 30); }
    }, false);
    hq.addEventListener('input', renderSearch, false);
    hq.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeSearch(); sbtn.focus(); }
      if (e.key === 'Enter') { var a = hres.querySelector('a'); if (a) location.href = a.getAttribute('href'); }
    }, false);
    span.addEventListener('click', function (e) { e.stopPropagation(); }, false);
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    subs.forEach(function (sub) { if (!sub.contains(e.target)) setSub(sub, false); });
    if (span && !span.hidden && !e.target.closest('#hsearch') && !e.target.closest('#hsrch')) closeSearch();
  }, false);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (span && !span.hidden) closeSearch();
    subs.forEach(function (sub) { if (sub.contains(document.activeElement)) document.activeElement.blur(); setSub(sub, false); });
  }, false);
})();
