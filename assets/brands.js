/* MG Bags: brand menu for تسوق بالبراند. Same names and same order as the homepage section. */
window.MG_BRANDS = [
  { label: 'Golden Wolf',         slug: 'brand-golden-wolf'   },
  { label: 'Rahala',              slug: 'brand-rahala'        },
  { label: 'Chantria',            slug: 'brand-chantria'      },
  { label: 'Meinali',             slug: 'brand-meinali'       },
  { label: 'Arctic Hunter Egypt', slug: 'brand-arctic-hunter' },
  { label: 'PROTECT',             slug: 'brand-protect'       },
  { label: 'Haven Satchels',      slug: 'brand-haven'         },
  { label: 'V Case Special Bags', slug: 'brand-v-case'        },
  { label: 'Elite',               slug: 'brand-elite'         },
  { label: 'LENZ',                slug: 'brand-lenz'          },
  { label: 'CoolBell',            slug: 'brand-coolbell'      },
  { label: 'POSO',                slug: 'brand-poso'          }
];
(function () {
  var brands = window.MG_BRANDS || [];
  var sub = document.querySelector('#brandsub .sub');
  if (sub && brands.length) {
    while (sub.firstChild) sub.removeChild(sub.firstChild);
    brands.forEach(function (b) {
      var a = document.createElement('a');
      a.setAttribute('role', 'menuitem');
      a.setAttribute('href', 'index.html#' + b.slug);
      a.textContent = b.label;
      sub.appendChild(a);
    });
  }
  function hdrH() { var h = document.getElementById('hdr'); return h ? h.offsetHeight : 0; }
  function jump() {
    var id = (location.hash || '').replace(/^#/, '');
    if (!id || id.indexOf('brand-') !== 0) return;
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.add('in');
    var y = 0, n = el;
    while (n) { y += n.offsetTop; n = n.offsetParent; }
    y -= hdrH() + 20;
    if (y < 0) y = 0;
    try { window.scrollTo({ top: y, behavior: 'instant' }); }
    catch (err) { window.scrollTo(0, y); }
  }
  var moved = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
    window.addEventListener(ev, function () { moved = true; }, { passive: true });
  });
  function settle() {
    if (moved) return;
    var id = (location.hash || '').replace(/^#/, '');
    if (!id || id.indexOf('brand-') !== 0) return;
    var el = document.getElementById(id);
    if (!el) return;
    var y = 0, n = el;
    while (n) { y += n.offsetTop; n = n.offsetParent; }
    y -= hdrH() + 20;
    if (y < 0) y = 0;
    if (Math.abs((window.pageYOffset || 0) - y) > 4) {
      try { window.scrollTo({ top: y, behavior: 'instant' }); }
      catch (err) { window.scrollTo(0, y); }
    }
  }
  window.addEventListener('hashchange', function () { jump(); setTimeout(settle, 300); setTimeout(settle, 900); }, false);
  function boot() {
    setTimeout(jump, 20);
    setTimeout(settle, 250); setTimeout(settle, 600); setTimeout(settle, 1200);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(settle, 0); });
  }
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot, false);
})();
