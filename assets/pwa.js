/* MG BAGS preview - service worker registration + a single, dismissible install hint */
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
    });
  }

  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;                        /* never inside the installed app */

  var KEY = 'mg-pwa-hint';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  if (!('serviceWorker' in navigator) && !/iphone|ipad|ipod/i.test(navigator.userAgent)) return;

  var bar = null, deferred = null, timer = null;

  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }

  function remember() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }

  function close() {
    remember();
    if (!bar) return;
    bar.classList.remove('in');
    var el = bar; bar = null;
    setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 260);
  }

  function build(text, actionLabel, onAction) {
    if (bar || !document.body) return;
    bar = document.createElement('div');
    bar.className = 'pwabar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'تثبيت التطبيق');
    var p = document.createElement('p');
    p.textContent = text;
    bar.appendChild(p);
    if (actionLabel) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pwabtn'; b.textContent = actionLabel;
      b.addEventListener('click', onAction);
      bar.appendChild(b);
    }
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'pwax'; x.setAttribute('aria-label', 'إغلاق');
    x.textContent = '\u00d7';
    x.addEventListener('click', close);
    bar.appendChild(x);
    document.body.appendChild(bar);
    requestAnimationFrame(function () { if (bar) bar.classList.add('in'); });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    build('\u062b\u0628\u0651\u062a MG BAGS \u0639\u0644\u0649 \u0634\u0627\u0634\u062a\u0643 \u0644\u0644\u0648\u0635\u0648\u0644 \u0627\u0644\u0633\u0631\u064a\u0639.', '\u062a\u062b\u0628\u064a\u062a', function () {
      var d = deferred; deferred = null;
      if (!d) { close(); return; }
      d.prompt();
      d.userChoice.then(function () { close(); }).catch(function () { close(); });
    });
  });

  window.addEventListener('appinstalled', close);

  if (isIOS()) {
    timer = setTimeout(function () {
      build('\u0644\u0625\u0636\u0627\u0641\u0629 MG BAGS \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629: \u0627\u0636\u063a\u0637 \u0632\u0631 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064a Safari \u062b\u0645 \u00ab\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb.', null, null);
    }, 2600);
  }
})();
