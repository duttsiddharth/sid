/* AUDITOR-IT product page: screens, test catalogue, request form, call-to-action events, and links to parts of the page that have moved.
   The eight-step demonstration is in auditor-it-demo.js. */
(function () {
  'use strict';
  var moved = /^#(controls|controls-ai|controls-it|controls-sm|security|status|how-it-works|pilot|need|faq|overview|outcomes)$/;
  if (moved.test(location.hash)) { location.replace('auditor-it-details.html' + location.hash); return; }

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
      if (here) { here.setAttribute('aria-current', 'true'); row.scrollLeft = here.offsetLeft - row.offsetLeft - (row.clientWidth - here.offsetWidth) / 2; }
      now = here;
    };
    addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  var zoom = document.getElementById('axZoom');
  if (zoom && zoom.showModal) {
    var big = zoom.querySelector('img'), from = null;
    document.querySelectorAll('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { from = b; big.src = b.dataset.zoom; big.alt = b.querySelector('img').alt; zoom.showModal(); }); });
    zoom.addEventListener('click', function () { zoom.close(); });
    zoom.addEventListener('close', function () { if (from) from.focus(); });
  }

  /* the four screens at the top */
  var tabs = [].slice.call(document.querySelectorAll('#axStage [role=tab]'));
  function show(t) { tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(t); });
    t.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (i + d + tabs.length) % tabs.length : -1; if (to < 0) return; e.preventDefault(); show(tabs[to]); tabs[to].focus(); });
  });

  /* the test catalogue: search, filters, and the detail of each test, which loads when it is first needed */
  var lib = document.getElementById('axLib'), find = document.getElementById('axFind'), info = null, asked = null;
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function details() { return asked || (asked = fetch('auditor-it-tests.json?v=1').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { info = d; return d; }).catch(function () { asked = null; throw 0; })); }
  function fill(box) {
    if (box.childNodes.length) return; box.textContent = 'Loading…';
    details().then(function (all) {
      var d = all[box.dataset.test], u = el('ul', null, 'ax-rules'), dl = el('dl'); box.textContent = '';
      [['Who has it', d.who], ['Where it comes from', d.from], ['The count we match', d.count], ['Columns', d.cols.join(', ')]].concat(d.limits.length ? [['Limits you can set', d.limits.map(function (l) { return l[0] + ': ' + l[1]; }).join('. ')]] : []).forEach(function (x) { add(dl, add(el('div'), el('dt', x[0]), el('dd', x[1]))); });
      d.rules.forEach(function (r) { add(u, add(el('li'), add(el('b', r[1] + ' '), el('em', r[0], 'lab-sev is-' + r[0].toLowerCase())), add(el('p'), el('i', 'Fails when '), document.createTextNode(r[2].charAt(0).toLowerCase() === r[2].charAt(0) || /^[A-Z]{2}/.test(r[2]) ? r[2] : r[2].charAt(0).toLowerCase() + r[2].slice(1))), add(el('p'), el('i', 'To put it right '), document.createTextNode(r[3])))); });
      add(box, el('h4', 'Evidence it needs'), dl, el('h4', d.rules.length + ' rules, and what makes a record fail'), u);
      if (d.demo) add(box, el('h4', 'Example result'), el('p', 'On demo data, ' + d.demo + ' failed.'));
    }).catch(function () { box.textContent = 'The detail did not load. Open the guide below instead.'; });
  }
  function reveal(id) { var t = document.getElementById('t-' + id); if (!t) return; if (find) { ['axQ', 'axArea', 'axFw'].forEach(function (i) { document.getElementById(i).value = ''; }); sift(); } t.closest('.ax-lib>details').open = true; t.open = true; setTimeout(function () { t.scrollIntoView({ block: 'center' }); t.querySelector('summary').focus({ preventScroll: true }); }, 60); }
  function sift() {
    var q = document.getElementById('axQ').value.trim().toLowerCase().split(/\s+/).filter(Boolean), area = document.getElementById('axArea').value, fw = document.getElementById('axFw').value, on = q.length || area || fw, total = 0, groups = 0;
    lib.querySelectorAll(':scope>details').forEach(function (g) {
      var here = 0, inArea = !area || g.id === 'lib-' + area, name = g.querySelector('.ax-c').textContent;
      g.querySelectorAll('li[data-fw]').forEach(function (li) {
        var id = li.querySelector('.ax-t').id.slice(2), more = info && info[id] ? info[id].rules.map(function (r) { return r[1]; }).join(' ') + ' ' + info[id].cols.join(' ') + ' ' + info[id].from : '';
        var hay = (name + ' ' + li.querySelector('summary').textContent + ' ' + li.querySelector('.ax-refs').textContent + ' ' + more).toLowerCase();
        var ok = inArea && (!fw || li.dataset.fw.split(' ').indexOf(fw) > -1) && q.every(function (w) { return hay.indexOf(w) > -1; }); li.hidden = !ok; if (ok) here++;
      });
      g.querySelectorAll('.ax-lib-in>h3').forEach(function (h) { h.hidden = !h.nextElementSibling.querySelector('li:not([hidden])'); });
      if (on) { g.removeAttribute('name'); g.open = here > 0; } else { g.open = false; g.setAttribute('name', 'library'); }
      g.hidden = !here; total += here; if (here) groups++;
    });
    document.getElementById('axCount').textContent = !on ? '47 tests in six areas' : total ? total + ' of 47 tests, in ' + groups + (groups === 1 ? ' area' : ' areas') : 'No test matches. Try another word, or clear the filters.';
  }
  if (lib && find) {
    lib.addEventListener('toggle', function (e) { if (e.target.classList.contains('ax-t') && e.target.open) fill(e.target.querySelector('[data-test]')); }, true);
    find.addEventListener('submit', function (e) { e.preventDefault(); });
    find.addEventListener('input', sift); find.addEventListener('change', sift);
    find.addEventListener('reset', function () { setTimeout(sift, 0); });
    find.addEventListener('focusin', function () { details().then(sift).catch(function () {}); }, { once: true });
    if (/^#t-[a-z]+-\d+$/.test(location.hash)) reveal(location.hash.slice(3));
  }

  /* a link to a folded part opens it */
  function unfold() { var d = /^#[a-z-]+$/.test(location.hash) && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } }
  window.addEventListener('hashchange', unfold); unfold();

  /* links that set something up before they jump */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a,button'); if (!a) return;
    if (a.dataset.open) { e.preventDefault(); reveal(a.dataset.open); }
    if (a.hasAttribute('data-area')) { document.getElementById('axQ').value = ''; document.getElementById('axFw').value = ''; document.getElementById('axArea').value = a.dataset.area; sift(); }
    if (a.dataset.want) { var w = document.getElementById('d-want'); w.value = a.dataset.want; w.dispatchEvent(new Event('change')); }
    /* A hook for an analytics tool. Nothing is sent unless one is added that listens. */
    if (a.dataset.cta) { var d = { event: 'cta_click', cta: a.dataset.cta }; (window.dataLayer = window.dataLayer || []).push(d); window.dispatchEvent(new CustomEvent('auditorit:cta', { detail: d })); }
  });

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
