/* free checks for each service: scored in the browser; the result leaves it only inside a form the visitor submits. Texts and score limits are in the page */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cards = [].slice.call(document.querySelectorAll('#dqCards .quiz-card')), at = 0, box = $('check'), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!cards.length) return;
  function go(el) { el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
  function el(tag, text, cls) { var e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; }

  function picked(c) { return c.querySelector('input:checked'); }
  /* progress: one step per question, and a finished step takes you back to that question */
  var steps = cards.map(function (c, k) { var b = document.createElement('i'); if (c.dataset.part === '2' && cards[k - 1].dataset.part === '1') b.className = 'gap'; $('dqBar').appendChild(b); return b; });
  function paint() { steps.forEach(function (b, k) { b.classList.toggle('done', !!picked(cards[k])); b.classList.toggle('now', k === at); }); }
  function show(i, move) {
    var dir = i >= at ? 1 : -1; at = i;
    cards.forEach(function (c, k) { c.hidden = k !== i; }); paint();
    $('dqBack').style.visibility = i ? 'visible' : 'hidden'; $('dqNext').textContent = i === cards.length - 1 ? 'See My Result' : 'Next'; $('dqError').textContent = '';
    if (move) {
      cards[i].style.setProperty('--tx', 26 * dir + 'px'); cards[i].classList.remove('dq-in'); void cards[i].offsetWidth; cards[i].classList.add('dq-in');
      cards[i].querySelector('.quiz-q').focus({ preventScroll: true });
      var r = box.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - 40) go($('dqBar'));
    }
  }
  box.classList.add('is-live'); show(0, false);
  /* tapping a card selects it and moves on; arrow keys only select, so keyboard users press Next */
  var tapped = 0, moving = 0;
  cards.forEach(function (c, k) {
    c.addEventListener('pointerup', function (e) { if (e.target.closest('.q-card')) tapped = Date.now(); });
    c.addEventListener('change', function (e) { c.querySelectorAll('label').forEach(function (l) { l.classList.toggle('selected', l.contains(e.target)); }); $('dqError').textContent = ''; paint(); });
    c.addEventListener('click', function (e) {
      if (e.target.tagName !== 'INPUT' || Date.now() - tapped > 700 || k !== at || k === cards.length - 1) return;
      clearTimeout(moving); moving = setTimeout(function () { if (at === k) show(k + 1, true); }, calm ? 120 : 420);
    });
  });
  /* arriving from a service page with the first answer already chosen (#a1 to #a4) */
  var first = /^#a([1-4])$/.exec(location.hash), one = first && cards[0].querySelectorAll('input')[first[1] - 1];
  if (one) { one.checked = true; one.dispatchEvent(new Event('change', { bubbles: true })); show(1, true); }
  $('dqBack').addEventListener('click', function () { clearTimeout(moving); if (at) show(at - 1, true); });
  $('dqNext').addEventListener('click', function () {
    clearTimeout(moving);
    if (!picked(cards[at])) { $('dqError').textContent = 'Choose the answer closest to your situation to continue.'; return; }
    if (at < cards.length - 1) show(at + 1, true); else result();
  });
  $('dqAgain').addEventListener('click', function () { $('scoreResult').style.display = 'none'; $('dqLead').hidden = true; box.hidden = false; show(0, true); });
  $('dqPrint').addEventListener('click', function () { window.print(); });

  function result() {
    var R = $('scoreResult').dataset, top = +R.top, cut = R.cut.split(',').map(Number);
    var rows = cards.map(function (c, k) { return { d: c.dataset, s: +picked(c).value, k: k }; }), total = rows.reduce(function (a, r) { return a + r.s; }, 0), max = cards.length * top;
    var gaps = rows.filter(function (r) { return r.s < top; }).sort(function (a, b) { return a.s - b.s || a.k - b.k; }), show3 = gaps.slice(0, 3);
    var lvl = total <= cut[0] ? 0 : total <= cut[1] ? 1 : 2, low = rows.some(function (r) { return r.s === +cards[r.k].querySelector('input').value; });
    $('dqScore').textContent = total + ' / ' + max; $('dqTier').textContent = R['h' + lvl];
    $('dqMsg').textContent = !gaps.length ? 'Your answers show no gaps. Next, check whether other teams would give the same answers.' : lvl === 2 && low ? 'Most of this is in place, but one area has nothing behind it. Deal with that first.' : R['m' + lvl];
    [].slice.call($('dqScale').children).forEach(function (li, k) { li.classList.toggle('on', k === lvl); });
    var bars = $('dqBars'); bars.textContent = '';
    rows.forEach(function (r) {
      var d = el('div', '', 'dim' + (show3.indexOf(r) > -1 ? ' gap' : '')); d.appendChild(el('span', r.d.name));
      var b = el('div', '', 'bar'), f = document.createElement('i'); f.style.width = Math.max(3, r.s / top * 100) + '%'; b.appendChild(f); d.appendChild(b); d.appendChild(el('b', r.s + '/' + top)); bars.appendChild(d);
    });
    var ol = $('dqGaps'); ol.textContent = ''; $('dqGapsH').textContent = gaps.length > 3 ? 'Close these three first' : gaps.length === 1 ? 'Close this one next' : 'Close these first'; $('dqGapsH').hidden = !gaps.length;
    show3.forEach(function (r) { var li = document.createElement('li'); li.appendChild(el('b', r.d.name)); li.appendChild(el('span', r.d.why)); var p = el('p', ''); p.appendChild(el('strong', 'First step: ')); p.appendChild(document.createTextNode(r.d.step)); li.appendChild(p); var t = el('p', '', 'gn-track'); t.appendChild(el('strong', 'Track: ')); t.appendChild(document.createTextNode(r.d.track)); li.appendChild(t); ol.appendChild(li); });
    var line = total + '/' + max + ' (' + R['h' + lvl].split(':')[0] + ')' + (show3.length ? '. First gaps: ' + show3.map(function (r) { return r.d.name + ' ' + r.s + '/' + top; }).join(', ') : '. No gaps');
    $('dqHidden').value = R.label + ': ' + line; try { sessionStorage.setItem('sd-chk:' + R.label, line); } catch (e) { /* storage off */ }
    box.hidden = true; $('scoreResult').style.display = 'block'; $('dqLead').hidden = false; $('scoreResult').focus({ preventScroll: true }); go($('scoreResult'));
  }
})();
