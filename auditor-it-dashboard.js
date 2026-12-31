/* The illustrative assurance dashboard on the AUDITOR-IT product page.
   Every figure is worked out from the made-up rows below, so the seven views always agree with each other.
   In the page, view() redraws the panels when a visitor picks a group. The same function wrote the first view into the HTML. */
(function (root) {
  'use strict';
  var QUARTERS = ['Q3 25', 'Q4 25', 'Q1 26', 'Q2 26', 'Q3 26', 'Q4 26'];
  var GROUPS = { it: 'IT', sm: 'Service', ai: 'AI' };
  var SEV = { C: ['Critical', 10, 14], H: ['High', 5, 30], M: ['Medium', 2, 60], L: ['Low', 1, 90] }; /* name, points, days allowed */
  /* id, name, group, result in each quarter (P passed, F failed, N not concluded), evidence [needed, source checked, received], open findings [severity, age in days] */
  var ROWS = [
    ['pam-01','Privileged access','it','PFNNPP',[3,3,0],[]],
    ['jml-01','Access requests','it','PPPNPP',[2,2,0],[]],
    ['jml-02','Leavers','it','PFPPFP',[3,3,0],[]],
    ['rev-01','Access reviews','it','FPFPPP',[2,2,0],[]],
    ['sod-01','Conflicting duties','it','NFPFPP',[2,2,0],[]],
    ['ven-01','Supplier access','it','FPPPPF',[4,4,0],[['H',51]]],
    ['chg-01','Change approval','it','PPNFFP',[4,4,0],[]],
    ['chg-02','Emergency changes','it','NPPPFF',[2,2,0],[['H',64],['M',27]]],
    ['chg-03','Change testing','it','PFNPPP',[3,3,0],[]],
    ['chg-04','Production releases','it','PPPPPP',[3,3,0],[]],
    ['inc-01','Incidents','it','PPPFPP',[2,2,0],[]],
    ['prb-01','Problems','it','FPNPFP',[2,2,0],[]],
    ['bck-01','Backups','it','PFPPPP',[2,2,0],[]],
    ['drt-01','Disaster recovery','it','PFPPPN',[4,2,0],[]],
    ['vul-01','Vulnerabilities','it','FPFPPP',[2,2,0],[]],
    ['pat-01','Patching','it','FPFPPF',[4,4,0],[['C',33]]],
    ['cfg-01','Configuration','it','PFPPPP',[4,4,0],[]],
    ['log-01','Logging','it','PPPPPP',[2,2,0],[]],
    ['pri-01','Incident priority','sm','PPPPPP',[4,4,0],[]],
    ['sla-01','Service levels','sm','PPNPPP',[4,4,0],[]],
    ['maj-01','Major incidents','sm','NPPPPP',[3,3,0],[]],
    ['req-01','Service requests','sm','FPPFNP',[2,2,0],[]],
    ['kno-01','Knowledge articles','sm','FFPPPF',[2,2,0],[['L',76],['M',22]]],
    ['rep-01','Repeat incidents','sm','FFNPNP',[3,3,0],[]],
    ['rca-01','Root cause reviews','sm','PPPFPN',[3,2,0],[]],
    ['cab-01','Change board','sm','NPPPFP',[4,4,0],[]],
    ['std-01','Standard changes','sm','PPFNPP',[2,2,0],[]],
    ['cmd-01','Asset records','sm','PNFFPF',[4,3,1],[['M',76]]],
    ['air-01','AI register','ai','FNPPPP',[2,2,0],[]],
    ['ras-01','AI risk reviews','ai','FNPNPP',[2,2,0],[]],
    ['avn-01','AI suppliers','ai','FNPPNF',[4,4,0],[['M',52]]],
    ['ain-01','AI incidents','ai','FPPNFP',[2,2,0],[]],
    ['cst-01','AI spending','ai','FFNNNF',[4,4,0],[['L',77]]],
    ['prv-01','Sensitive data','ai','PPFPFP',[2,2,0],[]],
    ['cls-01','Connected data','ai','FFFPPP',[4,4,0],[]],
    ['dat-01','Training data','ai','PNPPPP',[2,2,0],[]],
    ['ret-01','Data retention','ai','PNPFPN',[3,1,0],[]],
    ['alg-01','Activity records','ai','PNFPPP',[3,3,0],[]],
    ['agt-01','AI agent permissions','ai','FFNNFF',[3,2,1],[['C',106],['H',81]]],
    ['hum-01','Human approval','ai','NPPPNP',[2,2,0],[]],
    ['lpr-01','Access rights','ai','FFNNPF',[2,2,0],[['H',15],['M',78]]],
    ['inj-01','Prompt injection tests','ai','NFNPPN',[3,1,0],[]],
    ['evl-01','Answer quality','ai','PPFFPP',[3,3,0],[]],
    ['mdl-01','Model versions','ai','FFFFNP',[3,3,0],[]],
    ['mch-01','AI changes','ai','FFFPFF',[3,3,0],[['H',75]]],
    ['fbk-01','Off switch and fallback','ai','FPPPFP',[4,4,0],[]],
    ['avl-01','AI availability','ai','FPPFNP',[3,3,0],[]]
  ];
  var TOPICS = [['AI system inventory', 'air-01'], ['AI risk assessments', 'ras-01'], ['AI supplier governance', 'avn-01'], ['AI agent permissions', 'agt-01 lpr-01 alg-01'], ['Human approval', 'hum-01'], ['Prompt injection test coverage', 'inj-01'], ['AI data protection', 'prv-01 cls-01 dat-01 ret-01'], ['Model and prompt changes', 'mdl-01 mch-01'], ['AI quality monitoring', 'evl-01'], ['AI operational resilience', 'fbk-01 avl-01 ain-01 cst-01']];
  var LAST = QUARTERS.length - 1;

  function sum(list, f) { return list.reduce(function (t, x) { return t + f(x); }, 0); }
  function count(list, q, state) { return sum(list, function (r) { return r[3][q] === state ? 1 : 0; }); }
  function pc(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function open(list) { return list.reduce(function (t, r) { return t.concat(r[5].map(function (f) { return { row: r, sev: f[0], age: f[1], late: f[1] > SEV[f[0]][2] }; })); }, []); }
  function plural(n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); }

  /* everything the panels show, for one group or for all */
  function figures(group) {
    var rows = ROWS.filter(function (r) { return group === 'all' || r[2] === group; }), f = open(rows);
    return {
      rows: rows, total: rows.length, findings: f,
      groups: Object.keys(GROUPS).filter(function (g) { return group === 'all' || g === group; }).map(function (g) { var m = rows.filter(function (r) { return r[2] === g; }), o = open(m); return { name: GROUPS[g], total: m.length, pass: count(m, LAST, 'P'), fail: count(m, LAST, 'F'), none: count(m, LAST, 'N'), need: sum(m, function (r) { return r[4][0]; }), checked: sum(m, function (r) { return r[4][1]; }), received: sum(m, function (r) { return r[4][2]; }), points: sum(o, function (x) { return SEV[x.sev][1]; }), sev: Object.keys(SEV).map(function (s) { return [s, o.filter(function (x) { return x.sev === s; }).length]; }) }; }),
      trend: QUARTERS.map(function (q, i) { return [q, count(rows, i, 'P'), pc(count(rows, i, 'P'), rows.length)]; }),
      points: sum(f, function (x) { return SEV[x.sev][1]; }), late: f.filter(function (x) { return x.late; }).length,
      need: sum(rows, function (r) { return r[4][0]; }), checked: sum(rows, function (r) { return r[4][1]; }),
      ages: [[0, 30, '0 to 30'], [31, 60, '31 to 60'], [61, 90, '61 to 90'], [91, 1e4, 'Over 90']].map(function (b) { var x = f.filter(function (y) { return y.age >= b[0] && y.age <= b[1]; }); return { name: b[2], n: x.length, late: x.filter(function (y) { return y.late; }).length }; }),
      repeat: rows.map(function (r) { return { row: r, n: r[3].slice(-4).split('F').length - 1 }; }).filter(function (x) { return x.n > 1; }).sort(function (a, b) { return b.n - a.n || (a.row[3][LAST] === 'F' ? 0 : 1) - (b.row[3][LAST] === 'F' ? 0 : 1); }),
      topics: group === 'all' || group === 'ai' ? TOPICS.map(function (t) { var id = t[1].split(' '), s = ROWS.filter(function (r) { return id.indexOf(r[0]) > -1; }), p = count(s, LAST, 'P'); return { name: t[0], of: s.length, pass: p, state: p === s.length ? 'Ready' : p ? 'Partly ready' : 'Not ready' }; }) : []
    };
  }

  function tip(big, small) { return ' data-tip="' + big + '|' + small + '"'; }
  function seg(n, of, cls, label) { return n ? '<i class="' + cls + '" style="flex:' + n + '"' + tip(n + ' of ' + of, label) + '></i>' : ''; }
  function key(items) { return '<ul class="dx-key">' + items.map(function (x) { return '<li><i class="' + x[0] + '"></i>' + x[1] + '</li>'; }).join('') + '</ul>'; }
  function panel(cls, title, soon, note, inner) { return '<section class="dx-card ' + cls + '"><header><h3>' + title + '</h3><i class="ax-st' + (soon ? '">Planned' : ' is-now">In the app today') + '</i></header><p>' + note + '</p>' + inner + '</section>'; }
  function kpi(name, value, note) { return '<div><dt>' + name + '</dt><dd><b>' + value + '</b><span>' + note + '</span></dd></div>'; }

  function view(group) {
    var d = figures(group), t = d.trend, now = t[LAST], up = now[2] - t[LAST - 1][2], most = Math.max.apply(null, d.groups.map(function (g) { return g.points; }).concat(1)), tall = Math.max.apply(null, d.ages.map(function (a) { return a.n; }).concat(1));
    var x = function (i) { return 100 * i / LAST; }, y = function (v) { return 100 - v; }, ready = d.topics.filter(function (z) { return z.state === 'Ready'; }).length;
    return '<dl class="dx-kpis">' +
      kpi('Controls that passed', now[2] + '%', now[1] + ' of ' + d.total + (up ? ', ' + (up > 0 ? 'up ' : 'down ') + plural(Math.abs(up), 'point') + ' on last quarter' : ', the same as last quarter')) +
      kpi('Risk points open', d.points, 'from ' + plural(d.findings.length, 'open finding')) +
      kpi('Evidence complete', pc(d.checked, d.need) + '%', d.checked + ' of ' + d.need + ' items source checked') +
      kpi('Findings overdue', d.late, 'of ' + d.findings.length + ' still open') + '</dl><div class="dx-grid">' +

      panel('is-6', 'Control effectiveness', false, 'Results this quarter. A control without full evidence is never counted as a pass.',
        '<ul class="dx-bars">' + d.groups.map(function (g) { return '<li><b>' + g.name + '</b><span class="dx-stack" role="img" aria-label="' + g.name + ': ' + g.pass + ' passed, ' + g.fail + ' failed, ' + g.none + ' not concluded">' + seg(g.pass, g.total, 'c-pass', g.name + ' controls passed') + seg(g.fail, g.total, 'c-fail', g.name + ' controls failed') + seg(g.none, g.total, 'c-none', g.name + ' controls not concluded') + '</span><em>' + pc(g.pass, g.total) + '%</em></li>'; }).join('') + '</ul>' + key([['c-pass', 'Passed'], ['c-fail', 'Failed'], ['c-none', 'Not concluded']])) +

      panel('is-6', 'Control performance trend', true, 'Share of controls that passed, by quarter.',
        '<div class="dx-plot" role="img" aria-label="' + t.map(function (q) { return q[0] + ': ' + q[2] + ' per cent'; }).join(', ') + '"><div class="dx-y"><span>100%</span><span>50%</span><span>0%</span></div><div class="dx-area"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="g" d="M0 0H100M0 50H100M0 100H100"/><path class="a" d="M0 100L' + t.map(function (q, i) { return x(i) + ' ' + y(q[2]); }).join('L') + 'L100 100Z"/><path class="l" d="M' + t.map(function (q, i) { return x(i) + ' ' + y(q[2]); }).join('L') + '"/></svg>' +
        t.map(function (q, i) { return '<span class="dx-pt" style="left:' + x(i) + '%"' + tip(q[2] + '%', q[0] + ', ' + q[1] + ' of ' + d.total + ' passed') + '><i style="top:' + y(q[2]) + '%"></i>' + (i === 0 || i === LAST ? '<b style="top:' + y(q[2]) + '%">' + q[2] + '%</b>' : '') + '<small>' + q[0] + '</small></span>'; }).join('') + '</div></div>') +

      panel('is-4', 'Risk-weighted findings', true, 'Critical 10 points, High 5, Medium 2, Low 1. Example weights, to be set with you.',
        '<ul class="dx-bars">' + d.groups.map(function (g) { return '<li><b>' + g.name + '</b><span class="dx-stack is-free" role="img" aria-label="' + g.name + ': ' + g.points + ' points">' + g.sev.map(function (s) { var p = s[1] * SEV[s[0]][1]; return p ? '<i class="s-' + s[0] + '" style="width:' + 100 * p / most + '%"' + tip(p + ' points', plural(s[1], SEV[s[0]][0].toLowerCase() + ' finding') + ', ' + g.name) + '></i>' : ''; }).join('') + '</span><em>' + g.points + '</em></li>'; }).join('') + '</ul>' + key(Object.keys(SEV).map(function (s) { return ['s-' + s, SEV[s][0]]; }))) +

      panel('is-4', 'Evidence completeness', true, 'Evidence whose source a second person has checked, out of all that is needed.',
        '<ul class="dx-bars">' + d.groups.map(function (g) { var no = g.need - g.checked - g.received; return '<li><b>' + g.name + '</b><span class="dx-stack" role="img" aria-label="' + g.name + ': ' + g.checked + ' checked, ' + g.received + ' received, ' + no + ' missing">' + seg(g.checked, g.need, 'c-pass', g.name + ' items source checked') + seg(g.received, g.need, 'c-wait', g.name + ' items received, not checked yet') + seg(no, g.need, 'c-none', g.name + ' items missing') + '</span><em>' + pc(g.checked, g.need) + '%</em></li>'; }).join('') + '</ul>' + key([['c-pass', 'Source checked'], ['c-wait', 'Received'], ['c-none', 'Missing']])) +

      panel('is-4', 'Remediation ageing', true, 'Open findings by age in days. Critical ones are due in 14 days, High in 30, Medium in 60, Low in 90.',
        '<div class="dx-cols" role="img" aria-label="' + d.ages.map(function (a) { return a.name + ' days: ' + a.n + ', of which ' + a.late + ' overdue'; }).join('. ') + '">' + d.ages.map(function (a) { return '<div' + tip(plural(a.n, 'finding'), a.name + ' days, ' + a.late + ' overdue') + '><b>' + a.n + '</b><span style="height:' + 100 * a.n / tall * 0.72 + '%">' + (a.n - a.late ? '<i class="c-pass" style="flex:' + (a.n - a.late) + '"></i>' : '') + (a.late ? '<i class="c-fail" style="flex:' + a.late + '"></i>' : '') + '</span><small>' + a.name + '</small></div>'; }).join('') + '</div>' + key([['c-pass', 'In time'], ['c-fail', 'Overdue']])) +

      panel('is-6', 'Repeat control failures', false, plural(d.repeat.length, 'control') + ' failed in two or more of the last four quarters.',
        d.repeat.length ? '<ul class="dx-rep">' + d.repeat.slice(0, 6).map(function (z) { return '<li><b>' + z.row[1] + '</b><span role="img" aria-label="' + z.row[3].slice(-4).split('').map(function (c, i) { return QUARTERS[i + 2] + ' ' + { P: 'passed', F: 'failed', N: 'not concluded' }[c]; }).join(', ') + '">' + z.row[3].slice(-4).split('').map(function (c, i) { return '<i class="' + { P: 'c-pass', F: 'c-fail', N: 'c-none' }[c] + '"' + tip({ P: 'Passed', F: 'Failed', N: 'Not concluded' }[c], QUARTERS[i + 2]) + '>' + { P: '✓', F: '×', N: '–' }[c] + '</i>'; }).join('') + '</span></li>'; }).join('') + '</ul>' + (d.repeat.length > 6 ? '<p class="dx-rest">' + (d.repeat.length - 6) + ' more in the table below.</p>' : '') : '<p class="dx-rest">Nothing to show for this group.</p>') +

      panel('is-6', 'AI governance readiness', true, d.topics.length ? ready + ' of 10 questions are ready: every AI test behind them passed. This is not a legal or certification judgement.' : 'Ten questions, answered by the 19 AI tests.',
        d.topics.length ? '<ul class="dx-ready">' + d.topics.map(function (z) { return '<li class="' + { Ready: 'is-ok', 'Partly ready': 'is-part', 'Not ready': 'is-not' }[z.state] + '"' + tip(z.pass + ' of ' + z.of + ' tests passed', z.name) + '><i aria-hidden="true"></i><b>' + z.name + '</b><span>' + z.state + '</span></li>'; }).join('') + '</ul>' : '<p class="dx-rest">No AI controls in this group. Choose All or AI to see them.</p>') + '</div>';
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { view: view, figures: figures, ROWS: ROWS, SEV: SEV, TOPICS: TOPICS }; return; }

  var box = root.document.getElementById('dxView'), bar = root.document.getElementById('dxPick'), more = root.document.getElementById('dxMore'), bubble = root.document.getElementById('dxTip');
  if (!box || !bar) return;
  var group = 'all';
  function table() {
    var host = more.querySelector('div'), word = { P: 'Passed', F: 'Failed', N: 'Not concluded' }, t = document.createElement('table'), h = t.createTHead().insertRow(), b = t.createTBody();
    ['Control'].concat(QUARTERS, ['Evidence', 'Open findings']).forEach(function (c) { var e = document.createElement('th'); e.scope = 'col'; e.textContent = c; h.appendChild(e); });
    figures(group).rows.forEach(function (r) {
      var row = b.insertRow(), th = document.createElement('th'); th.scope = 'row'; th.textContent = r[1]; row.appendChild(th);
      r[3].split('').concat([r[4][1] + ' of ' + r[4][0], r[5].map(function (f) { return SEV[f[0]][0] + ', ' + f[1] + ' days'; }).join('; ') || 'None']).forEach(function (v, i) { var c = row.insertCell(); c.textContent = i < 6 ? word[v] : v; if (v === 'F' && i < 6) c.className = 'b'; });
    });
    host.textContent = ''; host.appendChild(t);
  }
  bar.hidden = false;
  bar.addEventListener('click', function (e) {
    var k = e.target.closest('button'); if (!k) return;
    group = k.dataset.group; [].forEach.call(bar.querySelectorAll('button'), function (o) { o.setAttribute('aria-pressed', o === k); });
    box.innerHTML = view(group); bubble.hidden = true; if (more.open) table();
    document.getElementById('dxSay').textContent = 'Showing ' + figures(group).total + ' controls.';
  });
  more.addEventListener('toggle', function () { if (more.open) table(); });
  box.addEventListener('pointermove', function (e) {
    var m = e.target.closest('[data-tip]'); if (!m) { bubble.hidden = true; return; }
    var p = m.dataset.tip.split('|'), f = box.parentNode.getBoundingClientRect(); bubble.querySelector('b').textContent = p[0]; bubble.querySelector('span').textContent = p[1]; bubble.hidden = false;
    bubble.style.left = Math.max(4, Math.min(e.clientX - f.left + 14, f.width - bubble.offsetWidth - 4)) + 'px'; bubble.style.top = (e.clientY - f.top - bubble.offsetHeight - 12) + 'px';
  });
  box.addEventListener('pointerleave', function () { bubble.hidden = true; });
})(this);
