/* MG Bags: category settings for الأقسام. Active entries only are rendered into the menu. */
window.MG_CATEGORIES = [
  { key: 'backpack',  label: 'شنط ظهر',     href: 'category/backpack.html',  active: true  },
  { key: 'school',    label: 'شنط مدارس',   href: 'category/school.html',    active: true  },
  { key: 'laptop',    label: 'شنط لاب توب', href: 'category/laptop.html',    active: true  },
  { key: 'handbag',   label: 'شنط يد',      href: 'category/handbag.html',   active: true  },
  { key: 'crossbody', label: 'شنط كروس',    href: 'shop.html?type=crossbody', active: false }
];
(function () {
  var cats = window.MG_CATEGORIES || [];
  var sub = document.querySelector('#catsub .sub');
  if (!sub || !cats.length) return;
  var active = cats.filter(function (c) { return c.active; });
  if (!active.length) return;
  while (sub.firstChild) sub.removeChild(sub.firstChild);
  active.forEach(function (c) {
    var a = document.createElement('a');
    a.setAttribute('role', 'menuitem');
    a.setAttribute('href', c.href);
    a.textContent = c.label;
    sub.appendChild(a);
  });
})();
