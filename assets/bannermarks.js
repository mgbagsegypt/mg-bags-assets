(function () {
  var marks = [].slice.call(document.querySelectorAll('.bmark'));
  if (!marks.length) return;
  var cap = document.querySelector('.bmark-cap');
  var lastTouch = 0;
  window.addEventListener('touchstart', function () { lastTouch = Date.now(); }, { passive: true, capture: true });
  function isTouch() { return (Date.now() - lastTouch) < 700; }
  function showCap(m) {
    if (!cap) return;
    if (m) { cap.textContent = m.querySelector('.bmark-lbl').textContent; cap.setAttribute('href', m.getAttribute('href')); }
    else { cap.textContent = ''; cap.removeAttribute('href'); }
  }
  function closeAll(except) {
    marks.forEach(function (m) { if (m !== except) m.classList.remove('open'); });
    showCap(except);
  }
  marks.forEach(function (m) {
    m.addEventListener('click', function (e) {
      if (!isTouch()) return;
      if (m.classList.contains('open')) return;
      e.preventDefault();
      closeAll(m);
      m.classList.add('open');
      showCap(m);
    });
    m.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); m.click(); }
    });
    m.addEventListener('focus', function () { if (!isTouch()) m.classList.add('open'); });
    m.addEventListener('blur', function () { m.classList.remove('open'); });
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && (e.target.closest('.bmark') || e.target.closest('.bmark-cap'))) return;
    closeAll(null);
  }, false);
})();
