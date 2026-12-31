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

  /* scroll reveal */
  var els = [].slice.call(document.querySelectorAll('.rv'));
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* gallery: a thumbnail swaps the main photo; the photo opens the lightbox */
  function lbPhotos(box) {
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
    var t = e.target.closest('.cth button');
    if (t) {
      var box = t.closest('.ccard') || t.closest('.mgallery') || t.closest('.pd');
      if (box) {
        var main = box.querySelector('img[data-main]');
        var zoom = box.querySelector('a.zoom');
        if (main && t.dataset.src) main.src = t.dataset.src;
        if (zoom && t.dataset.src) zoom.setAttribute('href', t.dataset.src);
        [].slice.call(box.querySelectorAll('.cth button')).forEach(function (b) { b.classList.remove('on'); });
        t.classList.add('on');
        pdSync(pdBox(t));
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

  /* inline gallery: arrows, swipe, counter and thumbnail stay in sync on the page itself */
  var pdSwipe = 0, pdTap = 0;
  function pdBox(el) { return el ? (el.closest('.mgallery') || el.closest('.pd')) : null; }
  function pdSync(box) {
    if (!box) return null;
    var pd = box.querySelector('.pdimg');
    if (!pd) return null;
    var g = lbPhotos(box);
    if (!g) return null;
    var cnt = pd.querySelector('.pcount');
    var prev = pd.querySelector('.pnav-p'), next = pd.querySelector('.pnav-n');
    if (cnt) cnt.textContent = (g.i + 1) + ' / ' + g.list.length;
    if (prev) prev.disabled = g.i === 0;
    if (next) next.disabled = g.i === g.list.length - 1;
    [].slice.call(box.querySelectorAll('.cth button[data-src], a.var[data-src]')).forEach(function (b) {
      b.classList.toggle('on', b.dataset.src === g.list[g.i]);
    });
    return g;
  }
  function pdSet(box, src) {
    var main = box.querySelector('img[data-main]');
    var zoom = box.querySelector('a.zoom');
    if (main && src) main.setAttribute('src', src);
    if (zoom && src) zoom.setAttribute('href', src);
    pdSync(box);
  }
  function pdGo(box, d) {
    var g = lbPhotos(box);
    if (!g) return;
    var n = g.i + d;
    if (n < 0 || n >= g.list.length) return;
    pdSet(box, g.list[n]);
  }
  function pdBuild() {
    [].slice.call(document.querySelectorAll('.pdimg')).forEach(function (pd) {
      if (pd.querySelector('.pnav')) { pdSync(pdBox(pd)); return; }
      var box = pdBox(pd);
      if (!box) return;
      var mi = pd.querySelector('img[data-main]');
      if (mi) mi.setAttribute('draggable', 'false');
      var b1 = document.createElement('button');
      b1.className = 'pnav pnav-p'; b1.type = 'button'; b1.setAttribute('aria-label', 'Previous photo');
      b1.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
      var b2 = document.createElement('button');
      b2.className = 'pnav pnav-n'; b2.type = 'button'; b2.setAttribute('aria-label', 'Next photo');
      b2.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
      var c = document.createElement('span');
      c.className = 'pcount';
      pd.appendChild(b1); pd.appendChild(b2); pd.appendChild(c);
      b1.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pdGo(box, -1); }, false);
      b2.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pdGo(box, 1); }, false);
      var x0 = 0, y0 = 0, t0 = 0;
      pd.addEventListener('touchstart', function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        var p = e.changedTouches[0]; x0 = p.clientX; y0 = p.clientY; t0 = Date.now();
      }, { passive: true });
      pd.addEventListener('touchend', function (e) {
        if (lbx && !lbx.hidden) return;
        if (!e.changedTouches || !e.changedTouches.length) return;
        var p = e.changedTouches[0];
        var dx = p.clientX - x0, dy = p.clientY - y0;
        if (Date.now() - t0 > 900) return;
        var moved = Math.abs(dx) >= 10 || Math.abs(dy) >= 10;
        if (!moved) {
          /* a tap on the photo enlarges the photo that is showing */
          pdTap = Date.now();
          var gal = lbPhotos(box);
          if (gal && gal.list.length) lbOpen(gal.list, gal.i);
          return;
        }
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
        pdSwipe = Date.now();
        pdGo(box, dx < 0 ? 1 : -1);
      }, { passive: true });
      pdSync(box);
    });
  }

  /* Product-card photo scrub: slide a reversed photo strip under the pointer. */
  var cardPhotoStates = new WeakMap();
  function cardPhotoState(card) {
    var old = cardPhotoStates.get(card);
    if (old) return old;
    var tile = card.querySelector('.tile');
    if (!tile) return null;
    var sources = [], sourceKeys = [];
    function addSource(src) {
      if (!src) return;
      var url;
      try { url = new URL(src, document.baseURI).href; } catch (err) { return; }
      var key = url.split(/[?#]/)[0];
      if (sourceKeys.indexOf(key) >= 0) return;
      sourceKeys.push(key); sources.push(url);
    }
    var photos = tile.getAttribute('data-photos') || '';
    if (photos) photos.split('|').forEach(addSource);
    var base = tile.querySelector('img:not(.alt)');
    if (!sources.length && base) addSource(base.currentSrc || base.src || base.getAttribute('src'));
    [].slice.call(tile.querySelectorAll('img.alt')).forEach(function (img) {
      addSource(img.currentSrc || img.src || img.getAttribute('src'));
    });
    if (sources.length < 2) return null;

    var layers = [].slice.call(tile.querySelectorAll('img.alt'));
    var state = { tile: tile, sources: sources, layers: [], photoNodes: [], strip: null, ready: [], current: 0, desiredProgress: 0, inside: false, gesture: null, suppressNextClick: false };
    cardPhotoStates.set(card, state);
    var photoNodes = [];
    if (!base) {
      base = document.createElement('img');
      base.alt = '';
      tile.appendChild(base);
    }
    photoNodes[0] = base;
    for (var i = 1; i < sources.length; i++) {
      var layer = layers[i - 1];
      if (!layer) {
        layer = document.createElement('img');
        layer.className = 'alt';
        layer.alt = '';
        layer.setAttribute('aria-hidden', 'true');
      }
      layer.classList.add('alt');
      state.layers[i - 1] = layer;
      photoNodes[i] = layer;
    }

    var strip = document.createElement('div');
    strip.className = 'scrub-strip';
    strip.style.width = (sources.length * 100) + '%';
    strip.style.transform = 'translate3d(-' + (((sources.length - 1) / sources.length) * 100) + '%, 0, 0)';
    photoNodes.forEach(function (img, photoIndex) {
      img.style.setProperty('--scrub-photo-width', (100 / sources.length) + '%');
      strip.appendChild(img);
    });
    tile.appendChild(strip);
    state.strip = strip;
    state.photoNodes = photoNodes;

    function markReady(photoIndex, photoLayer) {
      if (!photoLayer.naturalWidth) return;
      var decoded;
      try { decoded = photoLayer.decode ? photoLayer.decode() : Promise.resolve(); }
      catch (err) { decoded = Promise.resolve(); }
      Promise.resolve(decoded).then(function () {
        if (!photoLayer.naturalWidth) return;
        state.ready[photoIndex] = true;
        if (state.inside) setCardStripProgress(state, state.desiredProgress, state.settling);
      }, function () {
        if (!photoLayer.complete || !photoLayer.naturalWidth) return;
        state.ready[photoIndex] = true;
        if (state.inside) setCardStripProgress(state, state.desiredProgress, state.settling);
      });
    }
    photoNodes.forEach(function (photoLayer, photoIndex) {
      photoLayer.loading = 'eager';
      photoLayer.decoding = 'async';
      photoLayer.addEventListener('load', function () { markReady(photoIndex, photoLayer); });
      if (photoLayer.getAttribute('src') !== sources[photoIndex]) photoLayer.src = sources[photoIndex];
      if (photoLayer.complete && photoLayer.naturalWidth) markReady(photoIndex, photoLayer);
    });
    return state;
  }
  function setCardStripProgress(state, progress, settling) {
    if (!state || !state.strip) return;
    var max = state.sources.length - 1;
    progress = Math.max(0, Math.min(max, progress));
    state.desiredProgress = progress;
    state.settling = !!settling;
    var first = Math.floor(progress);
    var second = Math.ceil(progress);
    if (!state.ready[first] || !state.ready[second]) return;
    state.current = Math.round(progress);
    state.strip.classList.toggle('settling', !!settling);
    var offsetPercent = ((max - progress) / state.sources.length) * 100;
    state.strip.style.transform = 'translate3d(-' + offsetPercent + '%, 0, 0)';
  }
  function scrubCardPosition(state, clientX) {
    if (!state) return;
    state.inside = true;
    var rect = state.tile.getBoundingClientRect();
    if (!rect.width) return;
    var position = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setCardStripProgress(state, position * (state.sources.length - 1), false);
  }
  function scrubCard(e) {
    if (e.pointerType !== 'mouse') return;
    var card = e.target.closest && e.target.closest('.card');
    if (!card) return;
    var tile = e.target.closest('.tile');
    if (!tile || !card.contains(tile)) return;
    scrubCardPosition(cardPhotoState(card), e.clientX);
  }
  document.addEventListener('pointerover', function (e) {
    var card = e.target.closest && e.target.closest('.card');
    if (!card || (e.relatedTarget && card.contains(e.relatedTarget))) return;
    scrubCard(e);
  }, true);
  document.addEventListener('pointermove', scrubCard, true);
  document.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse') return;
    var card = e.target.closest && e.target.closest('.card');
    if (!card || (e.relatedTarget && card.contains(e.relatedTarget))) return;
    var state = cardPhotoStates.get(card);
    if (!state) return;
    state.inside = false;
    state.settling = false;
    setCardStripProgress(state, 0, false);
  }, true);

  /* Touch and pen scrub without taking over normal vertical page scrolling. */
  var activeCardPointer = null;
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
    var card = e.target.closest && e.target.closest('.card');
    var tile = e.target.closest && e.target.closest('.tile');
    if (!card || !tile || !card.contains(tile)) return;
    var state = cardPhotoState(card);
    if (!state) return;
    state.gesture = { id: e.pointerId, startX: e.clientX, startY: e.clientY, startProgress: state.current, axis: null, scrubbed: false };
    state.inside = true;
    state.settling = false;
    state.strip.classList.remove('settling');
    activeCardPointer = { state: state, pointerId: e.pointerId };
  }, true);
  document.addEventListener('pointermove', function (e) {
    if ((e.pointerType !== 'touch' && e.pointerType !== 'pen') || !activeCardPointer) return;
    var state = activeCardPointer.state;
    var gesture = state.gesture;
    if (!gesture || gesture.id !== e.pointerId || activeCardPointer.pointerId !== e.pointerId) return;
    var dx = e.clientX - gesture.startX;
    var dy = e.clientY - gesture.startY;
    if (!gesture.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      gesture.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      state.suppressNextClick = true;
      window.setTimeout(function () { state.suppressNextClick = false; }, 1000);
    }
    if (gesture.axis === 'x') {
      gesture.scrubbed = true;
      var rect = state.tile.getBoundingClientRect();
      if (rect.width) setCardStripProgress(state, gesture.startProgress + (dx / rect.width) * (state.sources.length - 1), false);
    }
  }, true);
  function endCardPointer(e) {
    if (!activeCardPointer || activeCardPointer.pointerId !== e.pointerId) return;
    var state = activeCardPointer.state;
    var gesture = state.gesture;
    if (e.type === 'pointerup' && gesture && gesture.axis === 'x') {
      setCardStripProgress(state, Math.round(state.desiredProgress), true);
    }
    state.gesture = null;
    activeCardPointer = null;
  }
  document.addEventListener('pointerup', endCardPointer, true);
  document.addEventListener('pointercancel', endCardPointer, true);
  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.card');
    var tile = e.target.closest && e.target.closest('.tile');
    if (!card || !tile || !card.contains(tile)) return;
    var state = cardPhotoStates.get(card);
    if (!state || !state.suppressNextClick) return;
    state.suppressNextClick = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  /* colour: #COLOUR opens a model page on that colour's full-bag photo */
  function setMain(src, on) {
    var main = document.querySelector('.pdimg img[data-main]');
    var zoom = document.querySelector('.pdimg a.zoom');
    if (main && src) main.src = src;
    if (zoom && src) zoom.setAttribute('href', src);
    if (on) {
      [].slice.call(document.querySelectorAll('.cth button, a.var')).forEach(function (b) { b.classList.toggle('on', b === on); });
    }
    pdSync(pdBox(main));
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
  applyColour();
  pdBuild();

  /* header: categories dropdown + model search */
  var IDX = [{"c": "2006", "t": "شنطة لابتوب لينز رمادي", "b": ["lenz", "لينز"], "u": "model-2006.html"}, {"c": "2007", "t": "شنطة لابتوب لينز أسود", "b": ["lenz", "لينز"], "u": "model-2007.html"}, {"c": "2008", "t": "شنطة لابتوب لينز وردي", "b": ["lenz", "لينز"], "u": "model-2008.html"}, {"c": "2009", "t": "شنطة لابتوب لينز بيج", "b": ["lenz", "لينز"], "u": "model-2009.html"}, {"c": "20010", "t": "شنطة لابتوب لينز أسود", "b": ["lenz", "لينز"], "u": "model-20010.html"}, {"c": "20011", "t": "شنطة لابتوب لينز رمادي", "b": ["lenz", "لينز"], "u": "model-20011.html"}, {"c": "20012", "t": "شنطة لابتوب لينز أسود", "b": ["lenz", "لينز"], "u": "model-20012.html"}, {"c": "20013", "t": "شنطة لابتوب لينز رمادي", "b": ["lenz", "لينز"], "u": "model-20013.html"}, {"c": "20014", "t": "شنطة ظهر لينز أسود", "b": ["lenz", "لينز"], "u": "model-20014.html"}, {"c": "20015", "t": "شنطة ظهر لينز أسود", "b": ["lenz", "لينز"], "u": "model-20015.html"}, {"c": "2000", "t": "شنطة مدرسية لاتين شيب موف", "b": ["latin sheep", "لاتين شيب"], "u": "model-2000.html"}, {"c": "2003", "t": "شنطة ظهر لاتين شيب أسود", "b": ["latin sheep", "لاتين شيب"], "u": "model-2003.html"}, {"c": "3000", "t": "شنطة مدرسية لاتين شيب أخضر فاتح", "b": ["latin sheep", "لاتين شيب"], "u": "model-3000.html"}, {"c": "20015", "t": "شنطة ظهر بروتكت أزرق", "b": ["protect", "بروتكت"], "u": "model-protect-20015.html"}, {"c": "BAG-01", "t": "", "b": ["lenz", "لينز"], "u": "bag-01.html"}, {"c": "BAG-02", "t": "", "b": ["haven", "هيفن"], "u": "bag-02.html"}, {"c": "BAG-03", "t": "", "b": ["bag"], "u": "bag-03.html"}, {"c": "BAG-04", "t": "", "b": ["haven", "هيفن"], "u": "bag-04.html"}];
  var subs = [].slice.call(document.querySelectorAll('.nav .has-sub'));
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
