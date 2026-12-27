/* AI security check: scored in the browser; the result leaves it only inside a form the visitor submits */
(function () {
  'use strict';
  var D = {
    record: ['System record', 'Auditors start from an AI inventory and an AI bill of materials: the models, data, prompts and tools inside each system.', 'Write one page for this system: its purpose, owner, model and version, data sources, tools and suppliers.', '% of AI systems with a complete record'],
    testing: ['Security testing', 'The guidelines ask for security testing made for AI, including attempts to trick the model, at least every 12 months.', 'List the ways someone could trick this system or reach its data, then plan a test of the top three.', '% of serious findings fixed and retested'],
    access: ['Access and permissions', 'AI agents should have their own identity, approved tools and only the permissions they need.', 'List every tool, account and data source it can use, and remove what it doesn\u2019t need.', 'Number of permissions it has but doesn\u2019t need'],
    stop: ['Human control', 'Authorised people must be able to interrupt or override the AI, and high-risk systems need an emergency stop.', 'Name who can switch it off, write down the steps, and try them once.', 'Minutes to switch it off in a test'],
    incident: ['Incidents and logs', 'CERT-In asks for qualifying incidents to be reported within six hours, and for security logs to be kept for at least 180 days.', 'Add this system to your incident plan, and check how long its logs are kept.', 'Hours to prepare a report in a rehearsal'],
    suppliers: ['Suppliers', 'Auditors look for supplier checks, contract terms on security and changes, and a fallback if the supplier fails.', 'Ask your main AI supplier for its security evidence, and how it will warn you about model changes.', '% of AI suppliers with security evidence on file']
  };
  var RANK = ['access', 'testing', 'incident', 'stop', 'record', 'suppliers']; // ties: what limits harm comes first
  var LEVEL = [
    [12, 'Low', 'A yearly self-assessment or basic internal review', 'At this level the guidelines ask you to check the system yourself each year. Governance and basic security still apply.'],
    [19, 'Moderate', 'An internal audit, plus an independent audit every year', 'At this level the guidelines ask for a documented internal audit, and an independent audit by a CERT-In empanelled organisation at least once a year.'],
    [26, 'High', 'An independent audit every year, or every six months', 'At this level the guidelines ask for an independent audit by a CERT-In empanelled organisation at least once a year, and every six months where the risk or a big change calls for it. Small firms get no exemption.'],
    [32, 'Critical', 'Independent audits and continuous monitoring', 'At this level the guidelines ask for independent audits by a CERT-In empanelled organisation, continuous monitoring and yearly exercises in which a team attacks the system to find weaknesses.']
  ];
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
    var ans = {}, unsure = 0, risk = 0, rows = [];
    cards.forEach(function (c) { var p = picked(c), v = +p.value; ans[c.dataset.key] = v; if (p.hasAttribute('data-unsure')) unsure++; if (c.dataset.part === '1') risk += v; else rows.push({ k: c.dataset.key, s: v }); });
    var at4 = 0; while (risk > LEVEL[at4][0]) at4++;
    var L = LEVEL[at4], max = rows.length * 3, total = rows.reduce(function (a, r) { return a + r.s; }, 0);
    $('dqTier').textContent = L[1]; $('dqAudit').textContent = L[2];
    $('dqMsg').textContent = L[3] + ' Your answers score ' + risk + ' out of 32.' + (unsure ? ' You chose \u201cI\u2019m not sure\u201d ' + (unsure === 1 ? 'once' : unsure + ' times') + ', which counts as higher risk, so the level may drop once you check.' : '');
    [].forEach.call($('dqScale').children, function (li, i) { li.className = i === at4 ? 'on' : ''; });

    /* the guidelines let an auditor raise the level, whatever the score, for these reasons */
    var why = [];
    if (at4 < 3) {
      if (ans.autonomy >= 3 && !unsureOn('autonomy')) why.push('It can act before a person approves.');
      if (ans.undo === 4) why.push('Some of the harm it could cause can\u2019t be undone.');
      if (ans.sector === 4) why.push('It supports critical infrastructure, safety or national security.');
      if (ans.attack === 4) why.push('It works in a high-threat area.');
      if (ans.stop === 0) why.push('Nobody may be able to stop it reliably.');
    }
    var ul = $('dqRaiseList'); ul.textContent = ''; why.forEach(function (w) { ul.appendChild(el('li', w)); }); $('dqRaise').hidden = !why.length;

    var gaps = rows.filter(function (r) { return r.s < 3; }).sort(function (a, b) { return a.s - b.s || RANK.indexOf(a.k) - RANK.indexOf(b.k); }), top = gaps.slice(0, 3);
    var band = total <= 6 ? 'early stage' : total <= 12 ? 'partly ready' : 'well placed';
    $('dqReady').textContent = 'Your readiness: ' + total + ' / ' + max + ', ' + band;
    $('dqReadyMsg').textContent = total <= 6 ? 'An auditor would find little evidence today. Start with the gaps below, because the rest depends on them.'
      : total <= 12 ? 'Some of the evidence is there. Close the gaps below before you invite an auditor in.'
      : gaps.length ? 'Most of the evidence is in place. Close what is left, and keep records that show each check was done.'
      : 'Your answers show no gaps in these six areas. Next, check whether your records would convince someone outside your team.';
    var bars = $('dqBars'); bars.textContent = '';
    rows.forEach(function (r) {
      var d = el('div', '', 'dim' + (top.indexOf(r) > -1 ? ' gap' : '')); d.appendChild(el('span', D[r.k][0]));
      var b = el('div', '', 'bar'), f = document.createElement('i'); f.style.width = Math.max(3, r.s / 3 * 100) + '%'; b.appendChild(f); d.appendChild(b); d.appendChild(el('b', r.s + '/3')); bars.appendChild(d);
    });
    var ol = $('dqGaps'); ol.textContent = ''; $('dqGapsH').textContent = top.length ? (gaps.length > 3 ? 'Close these three first' : 'Close these first') : ''; $('dqGapsH').hidden = !top.length;
    top.forEach(function (r) { var li = document.createElement('li'); li.appendChild(el('b', D[r.k][0])); li.appendChild(el('span', D[r.k][1])); var p = el('p', ''); p.appendChild(el('strong', 'First step: ')); p.appendChild(document.createTextNode(D[r.k][2])); li.appendChild(p); var t = el('p', '', 'gn-track'); t.appendChild(el('strong', 'Track: ')); t.appendChild(document.createTextNode(D[r.k][3])); li.appendChild(t); ol.appendChild(li); });
    var line = L[1] + ' risk ' + risk + '/32, readiness ' + total + '/' + max + (top.length ? '. First gaps: ' + top.map(function (r) { return D[r.k][0] + ' ' + r.s + '/3'; }).join(', ') : '. No gaps') + (why.length ? '. May be rated higher: ' + why.length + ' reason' + (why.length > 1 ? 's' : '') : '');
    $('dqHidden').value = line; try { sessionStorage.setItem('sd-aisec', line); } catch (e) { /* storage off */ }
    box.hidden = true; $('scoreResult').style.display = 'block'; $('dqLead').hidden = false; $('scoreResult').focus({ preventScroll: true }); go($('scoreResult'));
  }
  function unsureOn(key) { return cards.some(function (c) { return c.dataset.key === key && picked(c).hasAttribute('data-unsure'); }); }
})();
