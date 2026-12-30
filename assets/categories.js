/* MG Bags: category settings for الأقسام. Active entries only are rendered into the menu. */
window.MG_CATEGORIES = [
  { key: 'backpack',  label: 'شنط ظهر',     href: 'shop.html?type=backpack',  active: true  },
  { key: 'school',    label: 'شنط مدارس',   href: 'shop.html?type=school',    active: true  },
  { key: 'laptop',    label: 'شنط لاب توب', href: 'shop.html?type=laptop',    active: true  },
  { key: 'handbag',   label: 'شنط يد',      href: 'shop.html?type=handbag',   active: true  },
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
