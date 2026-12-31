/* The eight-step demonstration on the AUDITOR-IT product page. It loads made-up files and runs the engine in auditor-it-try.js,
   so every figure shown here is worked out in the visitor's browser. Nothing is sent anywhere. */
(function () {
  'use strict';
  var lab = document.getElementById('axLab'), run = window.auditorItRun; if (!lab || !run) return;
  var $ = function (id) { return document.getElementById(id); }, body = $('labBody'), foot = $('labFoot'), say = $('labSay'), next = $('labNext'), back = $('labBack');
  var dots = [].slice.call($('labSteps').querySelectorAll('button')), first = body.innerHTML, specs = null, files = {}, st = {};
  var NEXT = ['', 'Draw a sample', 'Test every record', 'See the failed records', 'See the broken rule', 'See the evidence', 'Fix it and retest', 'Run another audit'];
  var AUDIT = {
    'PAM-01': { size: 10, hard: ['R1'], hardName: 'accounts of leavers', short: 'both leavers', report: 'privileged-access', retests: [
      { file: 'identity_export_december_incomplete.csv', asOf: '2026-12-21', count: 485, fix: 'The team corrected the accounts and sent a new export.', go: 'Retest the new export' },
      { file: 'identity_export_december.csv', asOf: '2026-12-21', count: 485, fix: 'The team turned on MFA for the last two accounts and sent another export.', go: 'Fix the last two and retest' }],
      end: 'It took two rounds. The first fix was not enough, and the retest showed it.' },
    'AGT-01': { size: 25, hard: ['P1', 'P4'], hardName: 'critical actions', short: 'both critical actions', report: 'ai-agent', fresh: true, retests: [
      { file: 'agent_log_december.csv', asOf: '2026-12-21', count: 900, fix: 'The agent’s tools now refuse any call that is not on its list. A new log covers the weeks after the fix.', go: 'Test the new log' }],
      end: 'The agent still tried. This time the tools said no.' },
    'SLA-01': { size: 25, hard: ['Y1'], hardName: 'late tickets reported as on time', short: 'all seven late tickets reported as on time', retests: [
      { file: 'service_levels_corrected.csv', asOf: '2026-12-21', count: 900, fix: 'The service desk corrected the 27 tickets and sent the report again.', go: 'Retest the corrected report' }],
      end: 'The reported figure and the recalculated figure now agree.' }
  };

  function n(x) { return x.toLocaleString('en-IN'); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function words(s) { return s.replace(/_/g, ' ').replace(/^mfa/, 'MFA'); }
  function sev(s) { return el('em', s, 'lab-sev is-' + s.toLowerCase()); }
  function btn(text, cls, fn) { var b = el('button', text, cls || 'ax-btn is-line'); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function load(name) { return files[name] ? Promise.resolve(files[name]) : fetch('downloads/try/' + name).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { return (files[name] = t); }); }
  function test(text, asOf, count) { var l = {}; st.a.spec.parameters.forEach(function (p) { l[p.name] = p.default; }); return run(st.a.spec, text, { asOf: asOf, count: count, limits: l, format: 'YYYY-MM-DD' }); }
  function rule(code) { return st.a.spec.rules.filter(function (r) { return r.code === code; })[0]; }
  function failed(r) { return r.fails.filter(function (f) { return f.codes.some(function (c) { return rule(c).severity !== 'Observation'; }); }); }
  function breaches(r) { return st.a.spec.rules.reduce(function (t, q) { return t + (q.severity === 'Observation' ? 0 : r.counts[q.code]); }, 0); }
  function real(f) { return f.codes.filter(function (c) { return rule(c).severity !== 'Observation'; }); }
  function facts(list) { var d = el('dl', null, 'lab-facts'); list.forEach(function (x) { add(d, add(el('div', null, x[2] || ''), el('dt', x[0]), el('dd', x[1]))); }); return d; }
  function grid(heads, rows, cls) {
    var box = el('div', null, 'lab-scroll'), t = el('table', null, cls || ''), h = t.createTHead().insertRow(), b = t.createTBody();
    heads.forEach(function (x) { var c = el('th', x); c.scope = 'col'; h.appendChild(c); });
    rows.forEach(function (r) { var row = b.insertRow(); r.forEach(function (x, i) { var c = el(i ? 'td' : 'th'); if (!i) c.scope = 'row'; c.setAttribute('data-label', heads[i]); if (x && x.nodeType) c.appendChild(x); else c.textContent = x === '' ? 'blank' : x; if (x === '') c.className = 'is-blank'; row.appendChild(c); }); });
    box.tabIndex = 0; box.setAttribute('role', 'region'); box.setAttribute('aria-label', heads[0] + ' table'); return add(box, t);
  }
  function fields(c, out) { ['all', 'any', 'none'].forEach(function (g) { (c[g] || []).forEach(function (x) { fields(x, out); }); }); ['field', 'other_field'].forEach(function (k) { if (c[k] && out.indexOf(c[k]) < 0) out.push(c[k]); }); return out; }

  /* the records in scope, in file order, found by the same engine: a rule that every record breaks */
  function scope(text) {
    var all = Object.assign({}, st.a.spec, { rules: [{ code: 'ALL', title: '', severity: 'Low', when: { none: [{ all: [{ field: st.a.spec.input.record_key, op: 'blank' }] }] } }], measures: [] });
    return run(all, text, { asOf: st.a.asOf, count: null, limits: {}, format: 'YYYY-MM-DD' }).fails;
  }
  function chart(state) {
    var N = st.scope.length, cols = N < 100 ? 16 : 50, rows = Math.ceil(N / cols), NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + cols * 10 + ' ' + rows * 10); s.setAttribute('class', 'lab-dots'); s.setAttribute('role', 'img');
    st.scope.forEach(function (r, i) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', (i % cols) * 10 + 5); c.setAttribute('cy', Math.floor(i / cols) * 10 + 5); c.setAttribute('r', 3.6); var k = state(r); if (k) { c.setAttribute('class', k); if (k !== 'ok') c.setAttribute('r', 4.6); } s.appendChild(c); });
    return s;
  }
  function kind(r) { var f = st.bad[r.key]; return !f ? 'ok' : f.codes.some(function (c) { return st.how.hard.indexOf(c) > -1; }) ? 'hard' : 'bad'; }
  function miss(N, k, size) { var p = 1; for (var i = 0; i < size; i++) p *= (N - k - i) / (N - i); return p; }
  function key(items) { var u = el('ul', null, 'lab-key'); items.forEach(function (x) { add(u, add(el('li'), el('i', null, x[0]), document.createTextNode(x[1]))); }); return u; }

  var SHOW = [null, null,
    function () {
      var c = st.a.spec.input.columns, r = st.res;
      add(body, el('h3', 'This is the file'), el('p', st.a.file + ', as exported from the source system.'),
        facts([['records in the file', n(r.records)], ['in scope: ' + st.a.spec.population.label.toLowerCase().replace(/^tickets$/, 'every ticket').replace('logged agent events', 'every logged action'), n(r.population)], ['columns the test needs', n(c.length)]]),
        grid(c.map(function (x) { return words(x.name); }), st.scope.slice(0, 5).map(function (f) { return c.map(function (x) { return f.raw[x.name]; }); }), 'is-wide'),
        el('p', 'The first five records in scope. “Blank” means the system sent nothing.', 'lab-small'));
    },
    function () {
      var N = st.scope.length, hardN = st.fail.filter(function (f) { return kind({ key: f.key }) === 'hard'; }).length, size = st.how.size, box = el('div'), line = el('p', 'Each dot is one record. You cannot see yet which ones fail.', 'lab-line');
      line.setAttribute('role', 'status'); box.appendChild(chart(function () { return ''; })); box.firstChild.setAttribute('aria-label', n(N) + ' records, none tested yet');
      function draw() {
        var left = st.scope.slice(), pick = {}, hit = 0, h = 0;
        for (var i = 0; i < size; i++) { var r = left.splice(Math.floor(Math.random() * left.length), 1)[0], k = kind(r); pick[r.key] = k; if (k !== 'ok') hit++; if (k === 'hard') h++; }
        st.draws++; if (!h) st.missed++;
        box.textContent = ''; box.appendChild(chart(function (r) { return pick[r.key] || ''; })); box.firstChild.setAttribute('aria-label', 'A sample of ' + size + ' from ' + n(N) + ' records');
        line.textContent = 'This sample found ' + (hit || 'none') + ' of the ' + st.fail.length + ' failed records' + (h ? ', and ' + h + ' of the ' + hardN + ' ' + st.how.hardName + '.' : '. It missed ' + st.how.short + '.') + (st.draws > 1 ? ' That happened in ' + st.missed + ' of your ' + st.draws + ' draws.' : '');
        if (h && st.draws > 1) line.textContent = line.textContent.replace('That happened in', 'You missed ' + (hardN === 2 ? 'both' : 'all ' + hardN) + ' in');
        d.textContent = 'Draw again';
      }
      var d = btn('Draw ' + size + ' at random', 'ax-btn is-line', draw);
      add(body, el('h3', 'What does a sample see?'), add(el('p'), document.createTextNode('A random sample of ' + size + ' misses ' + st.how.short + ' '), el('b', Math.round(100 * miss(N, hardN, size)) + '% of the time'), document.createTextNode('.')), box,
        key([['ok', 'Drawn, passed'], ['bad', 'Drawn, failed'], ['hard', 'Drawn, ' + st.how.hardName]]), line, d);
    },
    function () {
      var r = st.res, c = chart(kind), b = breaches(r), blocked = st.a.spec.rules.filter(function (q) { return q.severity === 'Observation' && r.counts[q.code]; });
      c.setAttribute('aria-label', n(r.population) + ' records tested, ' + r.exceptions + ' failed');
      add(body, add(el('h3'), el('span', r.outcome, 'lab-out is-' + r.outcome.toLowerCase()), document.createTextNode(' ' + n(r.exceptions) + ' of ' + n(r.population) + ' failed')),
        el('p', b === r.exceptions ? 'Every record was tested. Each failed record broke one rule.' : 'Every record was tested. Together they broke ' + b + ' rules, because one record can break several.'), c,
        key([['ok', 'Passed'], ['bad', 'Failed'], ['hard', 'Failed: ' + st.how.hardName]]),
        grid(['Rule', 'Severity', 'Records'], st.a.spec.rules.filter(function (q) { return q.severity !== 'Observation'; }).map(function (q) { return [q.title, sev(q.severity), n(r.counts[q.code])]; })),
        blocked.length ? el('p', blocked.map(function (q) { return q.title + ': ' + r.counts[q.code] + '. This is noted, and does not count as a failure.'; }).join(' '), 'lab-small') : null, figures(r));
    },
    function () {
      add(body, el('h3', 'The ' + n(st.fail.length) + ' failed records'), el('p', 'Choose one to see the rule it broke.'));
      var u = el('ul', null, 'lab-list');
      st.fail.forEach(function (f) {
        var b = btn(null, 'lab-row', function () { st.sel = f; go(6); }); if (st.sel === f) b.setAttribute('aria-current', 'true');
        add(b, el('b', f.key), el('span', real(f).map(function (c) { return rule(c).title; }).join('. ')), el('small', 'Line ' + f.line)); add(u, add(el('li'), b));
      }); u.tabIndex = -1; body.appendChild(u);
    },
    function () {
      var f = st.sel; add(body, el('h3', f.key), el('p', real(f).length > 1 ? 'This record broke ' + real(f).length + ' rules.' : 'This record broke one rule.'));
      real(f).forEach(function (code) {
        var q = rule(code), d = st.a.spec.derive || {}, need = [], c = el('div', null, 'lab-rule');
        fields(q.when, []).forEach(function (k) { (d[k] || [k]).forEach(function (x) { if (need.indexOf(x) < 0) need.push(x); }); });
        add(c, add(el('h4'), document.createTextNode(q.title + ' '), sev(q.severity)), add(el('p'), el('b', 'It fails when: '), document.createTextNode(q.says)),
          facts(need.map(function (k) { return [words(k), f.raw[k] || 'blank']; })), add(el('p'), el('b', 'How to put it right: '), document.createTextNode(q.fix)));
        body.appendChild(c);
      });
    },
    function () {
      var f = st.sel, text = files[st.a.file], line = text.split('\n')[f.line - 1].replace(/\r$/, ''), out = el('p', null, 'lab-line'), hash = el('code', 'Working it out…', 'lab-hash'), sum;
      out.setAttribute('role', 'status');
      function finger(t) { return window.crypto && crypto.subtle ? crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }) : Promise.reject(); }
      finger(text).then(function (h) { sum = h; hash.textContent = h; }).catch(function () { hash.textContent = 'This browser cannot work out a SHA-256 fingerprint.'; });
      function check(t, changed) { finger(t).then(function (h) { var same = h === sum; out.className = 'lab-line is-' + (same ? 'good' : 'bad'); out.textContent = same ? 'Match. The file has not changed since it arrived.' : 'No match. One changed character gives ' + h.slice(0, 12) + '…, so AUDITOR-IT would refuse this file.'; }).catch(function () {}); }
      add(body, el('h3', 'The evidence behind it'), facts([['file', st.a.file], ['line in the file', n(f.line)], ['records in the file', n(st.res.records)]]),
        el('h4', 'The record, exactly as it arrived'), el('code', line, 'lab-raw'), el('h4', 'The file’s SHA-256 fingerprint'), hash,
        add(el('div', null, 'lab-two'), btn('Check the file', null, function () { check(text); }), btn('Change one character, then check', null, function () { var i = text.indexOf(line) + 1; check(text.slice(0, i) + (text[i] === 'x' ? 'y' : 'x') + text.slice(i + 1), true); })), out);
      if (st.how.report) { var p = el('p', 'The same fingerprint is printed in the ', 'lab-small'), a = el('a', 'sample workpaper'); a.href = 'downloads/auditor-it-sample-' + st.how.report + '-workpaper.pdf'; add(p, a, document.createTextNode('. Compare them.')); body.appendChild(p); }
      else add(body, el('p', 'A fingerprint shows that the file has not changed. Whether the file is right to begin with is for a person to check.', 'lab-small'));
    },
    function () {
      var done = st.round, all = st.how.retests, last = done ? st.runs[done - 1] : null, t;
      add(body, el('h3', !done ? 'Has the fix worked?' : last.exceptions ? 'Not yet. ' + last.exceptions + ' still fail.' : 'Nothing fails any more.'));
      add(body, add(el('p'), el('b', 'Simulated fix. '), document.createTextNode(all[Math.min(done, all.length - 1)].fix)));
      if (done) {
        t = [['Records tested', n(st.res.population)].concat(st.runs.map(function (r) { return n(r.population); })), ['Failed', n(st.res.exceptions)].concat(st.runs.map(function (r) { return n(r.exceptions); })), ['Rules broken', n(breaches(st.res))].concat(st.runs.map(function (r) { return n(breaches(r)); }))];
        (st.res.figures || []).forEach(function (f, i) { if (f[1]) t.push([st.a.spec.measures[i].label, pct(f)].concat(st.runs.map(function (r) { return pct(r.figures[i]); }))); });
        t.push(['Result', st.res.outcome].concat(st.runs.map(function (r) { return r.outcome; })));
        add(body, grid(['Figure', 'First test'].concat(st.runs.map(function (r, i) { return all.length > 1 ? 'Retest ' + (i + 1) : 'Retest'; })), t, 'is-cmp'));
        if (!st.how.fresh) add(body, el('p', follow(last), 'lab-small'));
      }
      if (done < all.length) add(body, btn(all[done].go, 'ax-btn', function () {
        var self = this, x = all[done]; self.disabled = true;
        load(x.file).then(function (text) { var r = test(text, x.asOf, x.count); r.text = text; st.runs.push(r); st.round++; go(8); }).catch(function () { self.disabled = false; say.textContent = 'The file did not load. Please try again.'; });
      }));
      else {
        var links = el('div', null, 'lab-two'), w = el('a', 'Request a Product Walkthrough', 'ax-btn'); w.href = '#demo'; w.setAttribute('data-cta', 'lab-walkthrough'); w.setAttribute('data-want', 'Product walkthrough');
        if (st.how.report) { var p = el('a', 'Open the workpaper', 'ax-btn is-line'); p.href = 'downloads/auditor-it-sample-' + st.how.report + '-workpaper.pdf'; p.setAttribute('data-cta', 'lab-workpaper'); add(links, w, p); } else add(links, w);
        add(body, add(el('p', null, 'lab-end'), el('b', st.how.end + ' '), document.createTextNode('The finding can now close, once a second person approves the retest.')), st.how.fresh ? el('p', 'In the sample workpaper this finding is still open, because no retest had been made when it was written.', 'lab-small') : null, links);
      }
    }];
  function pct(f) { return (100 * f[0] / f[1]).toFixed(1) + '%'; }
  function figures(r) { var m = st.a.spec.measures, p; if (!m.length) return null; p = facts(m.map(function (x, i) { return [x.label.toLowerCase(), pct(r.figures[i]), i ? 'is-red' : '']; })); return p; }
  /* what became of each record that failed the first time */
  function follow(r) {
    var now = {}, k = st.a.spec.input.record_key, all, still = {}, c = 0, s = 0, gone = [];
    all = run(Object.assign({}, st.a.spec, { population: { label: 'All' }, rules: [{ code: 'ALL', title: '', severity: 'Low', when: { field: k, op: 'not_blank' } }], measures: [] }), r.text, { asOf: st.a.asOf, count: null, limits: {}, format: 'YYYY-MM-DD' }).fails;
    all.forEach(function (f) { now[f.key] = 1; }); failed(r).forEach(function (f) { still[f.key] = 1; });
    st.fail.forEach(function (f) { if (!now[f.key]) gone.push(f.key); else if (still[f.key]) s++; else c++; });
    return 'Of the ' + st.fail.length + ' records that failed at first, ' + c + ' now pass' + (s ? ', ' + s + ' still fail' : '') + (gone.length ? ' and ' + gone.length + ' is no longer in the file (' + gone.join(', ') + '). Someone has to confirm that it was really deleted.' : '.');
  }

  function wake(e) { var b = e.target.closest('[data-audit]'); if (b) choose(b); }
  function choose(b) {
    var k = b.dataset.audit; body.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); foot.hidden = false; back.hidden = next.hidden = true; say.textContent = 'Loading the file…';
    (specs ? Promise.resolve(specs) : fetch('auditor-it-demo.json?v=1').then(function (r) { if (!r.ok) throw 0; return r.json(); })).then(function (d) { specs = d; return load(d[k].file); }).then(function (text) {
      st = { k: k, a: specs[k], how: AUDIT[k], draws: 0, missed: 0, round: 0, runs: [], reach: 1 };
      st.res = test(text, st.a.asOf, st.a.count); st.fail = failed(st.res); st.bad = {}; st.fail.forEach(function (f) { st.bad[f.key] = f; }); st.scope = scope(text); st.sel = st.fail[0]; go(2);
    }).catch(function () { body.querySelectorAll('button').forEach(function (x) { x.disabled = false; }); say.textContent = 'The sample file did not load. Check your connection and try again.'; });
  }
  function go(i) {
    st.step = i; st.reach = Math.max(st.reach || 1, i); body.textContent = ''; say.textContent = '';
    if (i === 1) { body.innerHTML = first; body.querySelectorAll('button').forEach(function (x) { x.disabled = false; }); st = { step: 1, reach: 1 }; } else SHOW[i]();
    dots.forEach(function (b, j) { b.disabled = j + 1 > st.reach; if (j + 1 === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('is-done', j + 1 < st.reach && j + 1 !== i); });
    foot.hidden = i === 1; back.hidden = next.hidden = false; next.textContent = NEXT[i - 1]; next.className = 'ax-btn' + (i === 8 ? ' is-line' : ''); next.hidden = i === 8 && st.round < st.how.retests.length;
    var h = body.querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true });
    var top = lab.getBoundingClientRect().top; if (top < 60 || top > innerHeight * 0.6) window.scrollTo({ top: scrollY + top - 140, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    window.dispatchEvent(new CustomEvent('auditorit:demo', { detail: { audit: st.k || '', step: i } }));
  }
  body.addEventListener('click', wake);
  next.addEventListener('click', function () { go(st.step === 8 ? 1 : st.step + 1); });
  back.addEventListener('click', function () { go(st.step - 1); });
  dots.forEach(function (b, j) { b.addEventListener('click', function () { if (st.step !== j + 1) go(j + 1); }); });
})();
