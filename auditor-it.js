/* AUDITOR-IT product page: the sampling demonstration, enlarged screens, and links to parts of the page that have moved */
(function () {
  'use strict';
  var moved = /^#(controls|controls-ai|controls-it|controls-sm|security|status|how-it-works|pilot|need|faq|overview|outcomes)$/;
  if (moved.test(location.hash)) { location.replace('auditor-it-details.html' + location.hash); return; }

  /* 64 accounts from the sample file. A draw is truly random; nothing is steered. */
  var box = document.getElementById('axDots'), say = document.getElementById('axSay'), dots = box ? [].slice.call(box.children) : [], draws = 0, missed = 0;
  function clear() { box.className = 'ax-dots'; dots.forEach(function (d) { d.classList.remove('in'); }); }
  if (box) {
    document.getElementById('axDraw').addEventListener('click', function () {
      clear(); box.classList.add('is-sample');
      var left = dots.slice(), found = 0;
      for (var i = 0; i < 10; i++) { var d = left.splice(Math.floor(Math.random() * left.length), 1)[0]; d.classList.add('in'); if (d.classList.contains('l')) found++; }
      draws++; if (!found) missed++;
      say.textContent = (found ? 'This sample found ' + found + ' of the 2 leavers, in red.' : 'This sample missed both leavers.') + (draws > 1 ? ' Missed both in ' + missed + ' of ' + draws + ' draws.' : ' Draw again.');
    });
    document.getElementById('axAll').addEventListener('click', function () { clear(); box.classList.add('is-all'); say.textContent = 'All 64 tested. Both leavers are found, in red. So are 17 other accounts that broke a rule, in orange.'; });
  }

  /* mark the current section in the page menu */
  var nav = document.getElementById('axNav');
  if (nav && 'IntersectionObserver' in window) {
    var links = [].slice.call(nav.querySelectorAll('div div a[href^="#"]')), seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      links.forEach(function (a) { if (seen[a.hash.slice(1)]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }, { rootMargin: '-45% 0px -54% 0px' });
    links.forEach(function (a) { var t = document.querySelector(a.hash); if (t) io.observe(t); });
  }

  var zoom = document.getElementById('axZoom');
  if (zoom && zoom.showModal) {
    var big = zoom.querySelector('img'), from = null;
    document.querySelectorAll('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { from = b; big.src = b.dataset.zoom; big.alt = b.querySelector('img').alt; zoom.showModal(); }); });
    zoom.addEventListener('click', function () { zoom.close(); });
    zoom.addEventListener('close', function () { if (from) from.focus(); });
  }
})();
