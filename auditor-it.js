/* AUDITOR-IT product page and Control Library page: section menu, screens, tabs, request form, call-to-action events, and links to parts that have moved.
   The Control Library is in auditor-it-library.js, the dashboard in auditor-it-dashboard.js, and the eight-step demonstration in auditor-it-demo.js. */
(function () {
  'use strict';
  var moved = /^#(controls|controls-ai|controls-it|controls-sm|security|status|how-it-works|pilot|need|faq|overview|outcomes)$/;
  if (document.getElementById('axForm')) {
    if (moved.test(location.hash)) { location.replace('auditor-it-details.html' + location.hash); return; }
    if (/^#(t-[a-z]+-\d+|lib-[a-z-]+)$/.test(location.hash)) { location.replace('auditor-it-controls.html' + location.hash); return; }
  }

  /* mark the current section in the page menu */
  var nav = document.getElementById('axNav');
  if (nav) {
    var row = nav.querySelector('[role=navigation]'), links = [].slice.call(row.querySelectorAll('a')), now = null, due = false;
    var mark = function () {
      due = false;
      var here = null;
      links.forEach(function (a) { var t = document.querySelector(a.hash); if (t && t.getBoundingClientRect().top <= innerHeight * 0.45) here = a; });
      if (here === now) return;
      if (now) now.removeAttribute('aria-current');
      if (here) { here.setAttribute('aria-current', 'true'); row.scrollLeft = here.offsetLeft - row.offsetLeft - (row.clientWidth - here.offsetWidth) / 2; } else row.scrollLeft = 0;
      now = here;
    };
    addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  var zoom = document.getElementById('axZoom');
  if (zoom && zoom.showModal) {
    var big = zoom.querySelector('img'), from = null;
    document.querySelectorAll('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { from = b; big.src = b.dataset.zoom; big.alt = b.dataset.alt || b.querySelector('img').alt; zoom.showModal(); }); });
    zoom.addEventListener('click', function () { zoom.close(); });
    zoom.addEventListener('close', function () { if (from) from.focus(); });
  }

  /* tabs: the four screens at the top, the three audits, and what is new. CSS shows only the panel that is on */
  var openTab = {};
  document.querySelectorAll('.ax [role=tablist]').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role=tab]'));
    function show(t) { tabs.forEach(function (x) { var on = x === t, p = document.getElementById(x.getAttribute('aria-controls')); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; if (p.classList.contains('ax-case')) p.classList.toggle('is-on', on); else p.hidden = !on; }); }
    tabs.forEach(function (t, i) {
      openTab[t.getAttribute('aria-controls')] = function () { show(t); };
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (to < 0) return; e.preventDefault(); show(tabs[to]); tabs[to].focus(); });
    });
  });

  /* a link to a folded part opens it */
  function unfold() {
    if (location.hash === '#ai' && openTab['case-agent']) openTab['case-agent']();
    var n = location.hash.slice(1); if (/^next-[a-z]+$/.test(n) && openTab[n]) { openTab[n](); document.getElementById('next').scrollIntoView(); }
    var d = /^#[a-z-]+$/.test(location.hash) && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); }
  }
  window.addEventListener('hashchange', unfold); unfold();

  /* on a phone, each protection folds, and what is still outstanding stays in view */
  var reg = document.getElementById('protect'), small = matchMedia('(max-width:900px)');
  function fold() {
    reg.classList.toggle('is-fold', small.matches);
    reg.querySelectorAll('tbody th').forEach(function (th) {
      var b = th.querySelector('button');
      if (small.matches && !b) { b = el('button'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); while (th.firstChild) b.appendChild(th.firstChild); th.appendChild(b); b.addEventListener('click', function () { b.setAttribute('aria-expanded', th.parentNode.classList.toggle('is-open')); }); }
      else if (!small.matches && b) { while (b.firstChild) th.insertBefore(b.firstChild, b); b.remove(); th.parentNode.classList.remove('is-open'); }
    });
  }
  if (reg) { small.addEventListener('change', fold); fold(); }

  /* links that set something up before they jump */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a,button'); if (!a) return;
    var w = document.getElementById('d-want'); if (a.dataset.want && w) { w.value = a.dataset.want; w.dispatchEvent(new Event('change')); }
    /* A hook for an analytics tool. Nothing is sent unless one is added that listens. */
    if (a.dataset.cta) { var d = { event: 'cta_click', cta: a.dataset.cta }; (window.dataLayer = window.dataLayer || []).push(d); window.dispatchEvent(new CustomEvent('auditorit:cta', { detail: d })); }
  });

  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }

  /* the request form: say what is wrong beside the field. Sending is done by site.js */
  var form = document.getElementById('axForm');
  if (form) {
    var want = document.getElementById('d-want'), SAY = { 'd-name': 'Enter your name.', 'd-email': 'Enter your work email, such as name@company.com.', 'd-company': 'Enter your company.', 'd-agree': 'Tick the box to agree before you send.' }, wrong = false;
    want.addEventListener('change', function () { form.querySelector('[name="_subject"]').value = 'AUDITOR-IT: ' + want.value.toLowerCase(); });
    var clear = function (f) { var p = document.getElementById(f.id + '-e'); if (p) p.remove(); f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); };
    form.addEventListener('invalid', function (e) {
      var f = e.target; e.preventDefault(); clear(f); var p = el('p', SAY[f.id] || f.validationMessage, 'ax-bad'); p.id = f.id + '-e'; f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', p.id); (f.type === 'checkbox' ? f.closest('label') : f).insertAdjacentElement('afterend', p);
      if (!wrong) { wrong = true; f.focus(); setTimeout(function () { wrong = false; }, 0); }
    }, true);
    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') && e.target.validity.valid) clear(e.target); });
  }
})();
