/* DPDP readiness check: scored in the browser; the result leaves it only inside a form the visitor submits */
(function () {
  'use strict';
  var D = {
    inventory: ['AI inventory', 'You can\u2019t meet the other duties for data you don\u2019t know about.', 'List every AI tool in use, including unofficial ones, with its data, purpose and owner.', '% of AI tools with a completed data record'],
    consent: ['Notice and consent', 'Notices must state the purpose, and withdrawing must be as easy as agreeing (sections 5 and 6).', 'Compare what your notices say with what your AI tools do, starting with customer-facing ones.', '% of AI uses covered by a clear notice'],
    vendors: ['AI vendors', 'You stay responsible for processing done on your behalf, and you need a valid contract (section 8).', 'Check retention, model training and deletion terms for your most-used AI vendor.', '% of AI vendors with reviewed terms'],
    decisions: ['Decisions about people', 'Data used for a decision that affects someone must be complete, accurate and consistent (section 8(3)).', 'List the decisions AI influences, and add a human check to the ones that matter most.', '% of these decisions with a human check'],
    erasure: ['Erasure', 'Data must be erased when consent is withdrawn or the purpose is served, unless a law requires you to keep it (section 8(7)).', 'Trace one person\u2019s data through prompts, search indexes and vendor copies, then write down how to remove it.', 'Days to remove one person\u2019s data everywhere'],
    security: ['Security', 'Reasonable safeguards are required, and failing here carries the highest penalty: up to \u20B9250 crore.', 'Restrict access, mask personal data in prompts, and keep logs for at least a year.', '% of AI tools with access limits and logs'],
    breach: ['Breach response', 'You must tell affected people and the Board without delay, then send the Board a detailed report within 72 hours. The penalty is up to \u20B9200 crore.', 'Add AI tools and vendors to your breach plan, and rehearse it once.', 'Hours to prepare the report in a rehearsal'],
    requests: ['Requests and complaints', 'People can ask to see, correct or erase their data, and requests must be handled within 90 days.', 'Publish a named contact and track every request in your service desk tool.', '% of requests answered within 90 days']
  };
  var RANK = ['security', 'breach', 'inventory', 'vendors', 'consent', 'erasure', 'requests', 'decisions']; // ties: larger penalties first, then what the rest depends on
  var $ = function (id) { return document.getElementById(id); };
  var cards = [].slice.call(document.querySelectorAll('#dqCards .quiz-card')), at = 0, box = $('check'), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!cards.length) return;
  function go(el) { el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
  function el(tag, text, cls) { var e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; }

  /* days left, counted in Indian time */
  var left = Math.ceil((Date.UTC(2027, 4, 12, 18, 30) - Date.now()) / 864e5);
  $('dqDays').textContent = left > 1 ? left + ' days until the main duties begin on 13\u00a0May\u00a02027.' : left === 1 ? 'The main duties begin tomorrow, 13\u00a0May\u00a02027.' : 'The main duties began on 13\u00a0May\u00a02027.';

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
    var max = cards.length * 3, rows = cards.map(function (c) { return { k: c.dataset.key, s: +picked(c).value }; }), total = rows.reduce(function (a, r) { return a + r.s; }, 0);
    var gaps = rows.filter(function (r) { return r.s < 3; }).sort(function (a, b) { return a.s - b.s || RANK.indexOf(a.k) - RANK.indexOf(b.k); }), top = gaps.slice(0, 3);
    var urgent = rows.some(function (r) { return !r.s; });
    var tier = total <= 9 ? 'Early: the basics are missing' : total <= 17 ? 'Partly ready: close the gaps in order' : 'Well placed: finish and keep evidence';
    var msg = total <= 9 ? 'Start by finding out where AI touches personal data. The other fixes depend on it.'
      : total <= 17 ? 'Some controls are in place, but they don\u2019t reach all of your AI. Fix the items below before adding new tools.'
      : urgent ? 'Most controls are in place, but at least one area has nothing behind it. Deal with that first.'
      : gaps.length ? 'Most controls are in place. Close what is left, and keep records that show each check was done.'
      : 'Your answers show no gaps. Next, test whether the evidence would convince someone outside your team.';
    $('dqScore').textContent = total + ' / ' + max; $('dqTier').textContent = tier; $('dqMsg').textContent = msg;
    var bars = $('dqBars'); bars.textContent = '';
    rows.forEach(function (r) {
      var d = el('div', '', 'dim' + (top.indexOf(r) > -1 ? ' gap' : '')); d.appendChild(el('span', D[r.k][0]));
      var b = el('div', '', 'bar'), f = document.createElement('i'); f.style.width = Math.max(3, r.s / 3 * 100) + '%'; b.appendChild(f); d.appendChild(b); d.appendChild(el('b', r.s + '/3')); bars.appendChild(d);
    });
    var ol = $('dqGaps'); ol.textContent = ''; $('dqGapsH').textContent = top.length ? (gaps.length > 3 ? 'Close these three first' : 'Close these first') : ''; $('dqGapsH').hidden = !top.length;
    top.forEach(function (r) { var li = document.createElement('li'); li.appendChild(el('b', D[r.k][0])); li.appendChild(el('span', D[r.k][1])); var p = el('p', ''); p.appendChild(el('strong', 'First step: ')); p.appendChild(document.createTextNode(D[r.k][2])); li.appendChild(p); var t = el('p', '', 'gn-track'); t.appendChild(el('strong', 'Track: ')); t.appendChild(document.createTextNode(D[r.k][3])); li.appendChild(t); ol.appendChild(li); });
    var line = total + '/' + max + ' (' + tier.split(':')[0] + ')' + (top.length ? '. First gaps: ' + top.map(function (r) { return D[r.k][0] + ' ' + r.s + '/3'; }).join(', ') : '. No gaps');
    $('dqHidden').value = line; try { sessionStorage.setItem('sd-dpdp', line); } catch (e) { /* storage off */ }
    box.hidden = true; $('scoreResult').style.display = 'block'; $('dqLead').hidden = false; $('scoreResult').focus({ preventScroll: true }); go($('scoreResult'));
  }
})();
