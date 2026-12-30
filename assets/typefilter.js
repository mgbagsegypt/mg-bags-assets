(function () {
  var TYPES = { laptop: 1, backpack: 1, school: 1, handbag: 1, crossbody: 1 };
  var t = '';
  try { t = (new URLSearchParams(location.search)).get('type') || ''; } catch (e) {}
  if (!TYPES[t]) return;
  var LABEL = { laptop: 'شنط لاب توب', backpack: 'شنط ظهر', school: 'شنط مدارس', handbag: 'شنط يد', crossbody: 'شنط كروس' };
  if (window.MG_CATEGORIES) window.MG_CATEGORIES.forEach(function (c) { if (c.key && LABEL[c.key]) LABEL[c.key] = c.label; });
  var h1 = document.querySelector('.phead h1');
  if (h1 && LABEL[t]) h1.textContent = LABEL[t];
  var cards = [].slice.call(document.querySelectorAll('.card[data-type]'));
  if (!cards.length) return;
  var shown = 0;
  cards.forEach(function (c) {
    var on = c.getAttribute('data-type') === t;
    c.style.display = on ? '' : 'none';
    if (on) shown++;
  });
  [].forEach.call(document.querySelectorAll('.cgroup'), function (g) {
    var any = [].some.call(g.querySelectorAll('.card[data-type]'), function (c) { return c.style.display !== 'none'; });
    if (!any) g.style.display = 'none';
  });
  [].forEach.call(document.querySelectorAll('.toolbar'), function (tb) {
    var sec = tb.parentNode;
    var vis = [].filter.call(sec.querySelectorAll('.card[data-type]'), function (c) { return c.style.display !== 'none'; });
    if (!vis.length) { sec.style.display = 'none'; return; }
    var cnt = tb.querySelector('span');
    if (cnt && /models/i.test(cnt.textContent)) cnt.textContent = vis.length + ' models';
  });
})();
