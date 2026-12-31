/* The AUDITOR-IT Control Library: search, filters, and the detail of each test. */
(function () {
  'use strict';
  /* the test catalogue: search, filters, and the detail of each test, which loads when it is first needed */
  var lib = document.getElementById('axLib'), find = document.getElementById('axFind'), info = null, asked = null, only = null;
  if (!lib || !find) return;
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
  function reveal(id) { var t = document.getElementById('t-' + id); if (!t) return; only = null; ['axQ', 'axArea', 'axFw'].forEach(function (i) { document.getElementById(i).value = ''; }); sift(); t.closest('.ax-lib>details').open = true; t.open = true; setTimeout(function () { t.scrollIntoView({ block: 'center' }); t.querySelector('summary').focus({ preventScroll: true }); }, 60); }
  function sift() {
    var q = document.getElementById('axQ').value.trim().toLowerCase().split(/\s+/).filter(Boolean), area = document.getElementById('axArea').value, fw = document.getElementById('axFw').value, on = q.length || area || fw || only, total = 0, groups = 0;
    lib.querySelectorAll(':scope>details').forEach(function (g) {
      var here = 0, inArea = !area || g.id === 'lib-' + area, name = g.querySelector('.ax-c').textContent;
      g.querySelectorAll('li[data-fw]').forEach(function (li) {
        var id = li.querySelector('.ax-t').id.slice(2), more = info && info[id] ? info[id].rules.map(function (r) { return r[1]; }).join(' ') + ' ' + info[id].cols.join(' ') + ' ' + info[id].from : '';
        var hay = (name + ' ' + li.querySelector('summary').textContent + ' ' + li.querySelector('.ax-refs').textContent + ' ' + more).toLowerCase();
        var ok = inArea && (!only || only.indexOf(id) > -1) && (!fw || li.dataset.fw.split(' ').indexOf(fw) > -1) && q.every(function (w) { return hay.indexOf(w) > -1; }); li.hidden = !ok; if (ok) here++;
      });
      g.querySelectorAll('.ax-lib-in>h3').forEach(function (h) { h.hidden = !h.nextElementSibling.querySelector('li:not([hidden])'); });
      if (on) { g.removeAttribute('name'); g.open = here > 0; } else { g.open = false; g.setAttribute('name', 'library'); }
      g.hidden = !here; total += here; if (here) groups++;
    });
    document.getElementById('axCount').textContent = !on ? '47 tests in six areas' : total ? total + ' of 47 tests, in ' + groups + (groups === 1 ? ' area' : ' areas') : 'No test matches. Try another word, or clear the filters.';
  }
  /* a choice made by hand replaces the set a link opened with */
  function change() { only = null; sift(); }
  lib.addEventListener('toggle', function (e) { if (e.target.classList.contains('ax-t') && e.target.open) fill(e.target.querySelector('[data-test]')); }, true);
  find.addEventListener('submit', function (e) { e.preventDefault(); });
  find.addEventListener('input', change); find.addEventListener('change', change);
  find.addEventListener('reset', function () { setTimeout(change, 0); });
  find.addEventListener('focusin', function () { details().then(sift).catch(function () {}); }, { once: true });

  /* links from other pages: ?q=words, ?area=access, ?framework=iso27001, ?group=it, ?tests=pam-01,jml-02, or #t-pam-01 */
  var ask = new URLSearchParams(location.search), area = document.getElementById('axArea');
  if (ask.get('q')) { document.getElementById('axQ').value = ask.get('q').slice(0, 80); details().then(sift).catch(function () {}); }
  if (ask.get('area') && [].some.call(area.options, function (o) { return o.value === ask.get('area'); })) area.value = ask.get('area');
  if ([].some.call(document.getElementById('axFw').options, function (o) { return o.value === ask.get('framework'); })) document.getElementById('axFw').value = ask.get('framework');
  if (ask.get('group') === 'it') only = [].map.call(lib.querySelectorAll(':scope>details:not(#lib-ai-agents) .ax-t'), function (t) { return t.id.slice(2); });
  if (/^[a-z]+-\d+(,[a-z]+-\d+)*$/.test(ask.get('tests') || '')) only = ask.get('tests').split(',');
  sift();
  function jump() { if (/^#t-[a-z]+-\d+$/.test(location.hash)) reveal(location.hash.slice(3)); else if (/^#lib-[a-z-]+$/.test(location.hash)) { var g = document.getElementById(location.hash.slice(1)); if (g) { g.open = true; g.scrollIntoView(); } } }
  window.addEventListener('hashchange', jump); jump();
})();
