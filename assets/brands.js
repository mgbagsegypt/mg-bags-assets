/* MG Bags: the brands of the site. `brand` is the folder name under brands/ in the
   repo, `slug` is the tile id on the home page. The menu opens each brand's own page. */
window.MG_BRAND_LABELS = {
  'golden-wolf': 'Golden Wolf',
  'rahala': 'Rahala',
  'chantria': 'Chantria',
  'meinali': 'Meinali',
  'arctic-hunter-egypt': 'Arctic Hunter Egypt',
  'protect': 'PROTECT',
  'haven-satchels': 'Haven Satchels',
  'v-case-special-bags': 'V Case Special Bags',
  'elite': 'Elite',
  'lenz': 'LENZ',
  'coolbell': 'CoolBell',
  'poso': 'POSO',
  'latin-sheep': 'Latin Sheep',
  'cat': 'CAT'
};
window.MG_BRANDS = [
  { label: 'Golden Wolf', brand: 'golden-wolf', slug: 'brand-golden-wolf' },
  { label: 'Rahala', brand: 'rahala', slug: 'brand-rahala' },
  { label: 'Chantria', brand: 'chantria', slug: 'brand-chantria' },
  { label: 'Meinali', brand: 'meinali', slug: 'brand-meinali' },
  { label: 'Arctic Hunter Egypt', brand: 'arctic-hunter-egypt', slug: 'brand-arctic-hunter' },
  { label: 'PROTECT', brand: 'protect', slug: 'brand-protect' },
  { label: 'Haven Satchels', brand: 'haven-satchels', slug: 'brand-haven' },
  { label: 'V Case Special Bags', brand: 'v-case-special-bags', slug: 'brand-v-case' },
  { label: 'Elite', brand: 'elite', slug: 'brand-elite' },
  { label: 'LENZ', brand: 'lenz', slug: 'brand-lenz' },
  { label: 'CoolBell', brand: 'coolbell', slug: 'brand-coolbell' },
  { label: 'POSO', brand: 'poso', slug: 'brand-poso' },
  { label: 'Latin Sheep', brand: 'latin-sheep', slug: 'brand-latin-sheep' },
  { label: 'CAT', brand: 'cat', slug: 'brand-cat' }
];
(function () {
  var brands = window.MG_BRANDS || [];
  var sub = document.querySelector('#brandsub .sub');
  if (sub && brands.length) {
    while (sub.firstChild) sub.removeChild(sub.firstChild);
    brands.forEach(function (b) {
      var a = document.createElement('a');
      a.setAttribute('role', 'menuitem');
      a.setAttribute('href', 'brand.html?brand=' + b.brand);
      a.textContent = b.label;
      sub.appendChild(a);
    });
  }
  /* old links of the form index.html#brand-<slug> still land on the tile */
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
  function boot() { setTimeout(jump, 20); setTimeout(jump, 400); }
  window.addEventListener('hashchange', jump, false);
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot, false);
})();
