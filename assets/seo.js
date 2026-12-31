/* MG Bags: per-view SEO for the shop category views and the brand pages.
   The static <head> in shop.html / brand.html carries the default tags; this fills
   in the title, description, canonical, Open Graph, Twitter card and breadcrumb
   for shop.html?type=… and brand.html?brand=…. Loaded after products.js so the
   model list cannot overwrite the title. */
(function () {
  'use strict';

  var BASE = 'https://mgbagsegypt.github.io/mg-bags-assets/';
  var TYPES = {"backpack":{"label":"شنط ظهر","title":"شنط ظهر جملة في مصر: موديلات وألوان | MG Bags","desc":"شنط ظهر جملة من MG Bags: موديلات لينز وكات ولاتين شيب وهيفن بألوانها وكود كل موديل. توزيع شنط للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/typecard-backpack.webp","w":900,"h":1125},"school":{"label":"شنط مدارس","title":"شنط مدارس بالجملة: شنط مدرسية جملة مصر | MG Bags","desc":"شنط مدارس بالجملة من MG Bags: موديلات لاتين شيب وغيرها بألوان وأحجام مختلفة. تصنيع وتوزيع شنط مدرسية للمحلات والمدارس في مصر، والطلب على واتساب.","image":"assets/img/typecard-school.webp","w":900,"h":1125},"laptop":{"label":"شنط لاب توب","title":"شنط لاب توب جملة في مصر: لينز وكات | MG Bags","desc":"شنط لاب توب جملة من MG Bags: موديلات لينز وكات بمقاسات وألوان مختلفة. توزيع شنط لابتوب للشركات والمحلات في مصر، والطلب على واتساب.","image":"assets/img/typecard-laptop.webp","w":900,"h":1125},"handbag":{"label":"شنط يد","title":"شنط يد جملة في مصر: موديلات وألوان | MG Bags","desc":"شنط يد جملة من MG Bags: موديلات بروتكت وغيرها بتفاصيلها وألوانها. توزيع شنط يد للمحلات والبراندات في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125}};
  var BRANDS = {"golden-wolf":{"label":"Golden Wolf","title":"شنط Golden Wolf جملة في مصر | MG Bags","desc":"موديلات Golden Wolf بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"rahala":{"label":"Rahala","title":"شنط Rahala جملة في مصر | MG Bags","desc":"موديلات Rahala بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"chantria":{"label":"Chantria","title":"شنط Chantria جملة في مصر | MG Bags","desc":"موديلات Chantria بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"meinali":{"label":"Meinali","title":"شنط Meinali جملة في مصر | MG Bags","desc":"موديلات Meinali بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"arctic-hunter-egypt":{"label":"Arctic Hunter Egypt","title":"شنط Arctic Hunter Egypt جملة في مصر | MG Bags","desc":"موديلات Arctic Hunter Egypt بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"protect":{"label":"PROTECT","title":"شنط PROTECT جملة في مصر | MG Bags","desc":"موديلات PROTECT بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"haven-satchels":{"label":"Haven Satchels","title":"شنط Haven Satchels جملة في مصر | MG Bags","desc":"موديلات Haven Satchels بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"v-case-special-bags":{"label":"V Case Special Bags","title":"شنط V Case Special Bags جملة في مصر | MG Bags","desc":"موديلات V Case Special Bags بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"elite":{"label":"Elite","title":"شنط Elite جملة في مصر | MG Bags","desc":"موديلات Elite بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"lenz":{"label":"LENZ","title":"شنط LENZ جملة في مصر | MG Bags","desc":"موديلات LENZ بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"coolbell":{"label":"CoolBell","title":"شنط CoolBell جملة في مصر | MG Bags","desc":"موديلات CoolBell بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"poso":{"label":"POSO","title":"شنط POSO جملة في مصر | MG Bags","desc":"موديلات POSO بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"latin-sheep":{"label":"Latin Sheep","title":"شنط Latin Sheep جملة في مصر | MG Bags","desc":"موديلات Latin Sheep بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125},"cat":{"label":"CAT","title":"شنط CAT جملة في مصر | MG Bags","desc":"موديلات CAT بالكود والصور. شنط براندات جملة من MG Bags للمحلات والموزعين في مصر، والطلب على واتساب.","image":"assets/img/banner-mg-bags.jpg","w":2000,"h":1125}};

  function qs(name) {
    try { return (new URLSearchParams(location.search)).get(name) || ''; } catch (e) { return ''; }
  }

  function upsertMeta(attr, key, val) {
    if (!val) return;
    var el = document.querySelector('meta[' + attr + '="' + key + '"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', val);
  }

  function dropMeta(attr, key) {
    var el = document.querySelector('meta[' + attr + '="' + key + '"]');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function setCanonical(url) {
    var l = document.querySelector('link[rel="canonical"]');
    if (!l) {
      l = document.createElement('link');
      l.rel = 'canonical';
      document.head.appendChild(l);
    }
    l.setAttribute('href', url);
  }

  function setBreadcrumb(items) {
    var el = document.getElementById('ld-breadcrumb');
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = 'ld-breadcrumb';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map(function (it, i) {
        return { '@type': 'ListItem', 'position': i + 1, 'name': it[0], 'item': it[1] };
      })
    });
  }

  function apply(d) {
    var img = BASE + d.image;
    document.title = d.title;
    upsertMeta('name', 'description', d.desc);
    upsertMeta('property', 'og:title', d.title);
    upsertMeta('property', 'og:description', d.desc);
    upsertMeta('property', 'og:url', d.url);
    upsertMeta('property', 'og:image', img);
    upsertMeta('property', 'og:image:alt', d.title);
    upsertMeta('property', 'og:image:width', d.w ? String(d.w) : '');
    upsertMeta('property', 'og:image:height', d.h ? String(d.h) : '');
    upsertMeta('name', 'twitter:title', d.title);
    upsertMeta('name', 'twitter:description', d.desc);
    upsertMeta('name', 'twitter:image', img);
    setCanonical(d.url);
    setBreadcrumb(d.crumb);
    if (d.h1) {
      var h1 = document.querySelector('.phead h1');
      if (h1) h1.textContent = d.h1;
    }
  }

  function run() {
    var type = qs('type');
    if (type && TYPES[type]) {
      var t = TYPES[type];
      apply({
        title: t.title, desc: t.desc, image: t.image, w: t.w, h: t.h,
        url: BASE + 'category/' + type + '.html', h1: t.label,
        crumb: [['الرئيسية', BASE], ['المتجر', BASE + 'shop.html'], [t.label, BASE + 'category/' + type + '.html']]
      });
      return;
    }
    var brand = qs('brand');
    if (brand && BRANDS[brand]) {
      var b = BRANDS[brand];
      apply({
        title: b.title, desc: b.desc, image: b.image, w: b.w, h: b.h,
        url: BASE + 'brand.html?brand=' + brand,
        crumb: [['الرئيسية', BASE], ['البراندات', BASE + 'brand.html'], [b.label, BASE + 'brand.html?brand=' + brand]]
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
