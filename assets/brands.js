/* MG Bags: the brands of the site. `brand` is the folder name under brands/ in the
   repo, `slug` is the tile id on the home page, `logo` the image in assets/img
   (leave it out and the tile shows a text wordmark instead). The menu and the
   «تسوق بالبراند» grid both render from this list, so a new brand folder needs
   one line here and gets a tile + menu item. */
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
  'cat': 'CAT',
  'nuoxiya': 'NUOXIYA',
  'oulanshi': 'OULANSHI'
};
/* The Arabic spelling of a brand, for the WhatsApp order message. Only the
   brands the site already writes in Arabic are here; anything missing falls back
   to the brand label above, so a new brand never gets a made-up spelling. */
window.MG_BRAND_AR = {
  'lenz': 'لينز',
  'cat': 'كات',
  'protect': 'بروتكت',
  'haven-satchels': 'هيفن',
  'latin-sheep': 'لاتين شيب'
};

window.MG_BRANDS = [
  { label: 'Golden Wolf', brand: 'golden-wolf', slug: 'brand-golden-wolf', logo: 'assets/img/logo-gw.webp', alt: 'GOLDEN WOLF' },
  { label: 'Rahala', brand: 'rahala', slug: 'brand-rahala', logo: 'assets/img/logo-rahala.webp', alt: 'RAHALA' },
  { label: 'Chantria', brand: 'chantria', slug: 'brand-chantria' },
  { label: 'Meinali', brand: 'meinali', slug: 'brand-meinali', logo: 'assets/img/logo-meinaili.webp', alt: 'MeiNaiLi' },
  { label: 'Arctic Hunter Egypt', brand: 'arctic-hunter-egypt', slug: 'brand-arctic-hunter', logo: 'assets/img/logo-arctic.webp', alt: 'شعار Arctic Hunter Egypt' },
  { label: 'PROTECT', brand: 'protect', slug: 'brand-protect', logo: 'assets/img/logo-protect.webp', alt: 'شعار PROTECT' },
  { label: 'Haven Satchels', brand: 'haven-satchels', slug: 'brand-haven', logo: 'assets/img/logo-haven.webp', alt: 'شعار Haven Satchels' },
  { label: 'V Case Special Bags', brand: 'v-case-special-bags', slug: 'brand-v-case', logo: 'assets/img/logo-vcase.webp', alt: 'شعار V Case Special Bags' },
  { label: 'Elite', brand: 'elite', slug: 'brand-elite', logo: 'assets/img/logo-elite.webp', alt: 'شعار Elite' },
  { label: 'LENZ', brand: 'lenz', slug: 'brand-lenz', logo: 'assets/img/logo-lenz.webp', alt: 'شعار LENZ' },
  { label: 'CoolBell', brand: 'coolbell', slug: 'brand-coolbell', logo: 'assets/img/logo-coolbell.webp', alt: 'شعار CoolBell' },
  { label: 'POSO', brand: 'poso', slug: 'brand-poso', logo: 'assets/img/logo-poso.webp', alt: 'شعار POSO' },
  { label: 'Latin Sheep', brand: 'latin-sheep', slug: 'brand-latin-sheep' },
  { label: 'CAT', brand: 'cat', slug: 'brand-cat', logo: 'assets/img/logo-cat.webp', alt: 'شعار CAT' },
  { label: 'NUOXIYA', brand: 'nuoxiya', slug: 'brand-nuoxiya', logo: 'assets/img/logo-nuoxiya.webp', alt: 'شعار NUOXIYA' },
  { label: 'OULANSHI', brand: 'oulanshi', slug: 'brand-oulanshi', logo: 'assets/img/logo-oulanshi.webp', alt: 'شعار OULANSHI' }
];
(function () {
  var brands = window.MG_BRANDS || [];

  /* the brand menu in the header */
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

  /* the «تسوق بالبراند» grid on the home page: one working tile per brand,
     logo when the brand has one, text wordmark when it does not */
  function tile(b) {
    var a = document.createElement('a');
    a.className = 'bcard rv';
    if (b.slug) a.id = b.slug;
    a.setAttribute('href', 'brand.html?brand=' + b.brand);
    if (b.logo) {
      var img = document.createElement('img');
      img.setAttribute('src', b.logo);
      img.setAttribute('alt', b.alt || b.label);
      a.appendChild(img);
    } else {
      var w = document.createElement('b');
      w.className = 'wordmark';
      w.textContent = b.label;
      a.appendChild(w);
    }
    var s = document.createElement('span');
    s.textContent = b.label;
    a.appendChild(s);
    return a;
  }
  var grid = document.querySelector('.bgrid');
  if (grid && brands.length) {
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    brands.forEach(function (b) { grid.appendChild(tile(b)); });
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
