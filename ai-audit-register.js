/* AI audit register: every record stays in this browser. Nothing here makes a network request. */
(function () {
  'use strict';

  /* ==================== rules (no page needed, so they can be tested on their own) ==================== */

  /* Eight risk factors: section 5.3 of the CERT-In guidelines, in our plain words */
  var FACTORS = [
    ['impact', 'Impact', 'If it got something badly wrong, how bad could it be?', [['Little effect', 'The business would barely notice'], ['A limited problem', 'We could recover from it'], ['Serious harm', 'To money, service or safety'], ['Widespread or lasting harm', 'Dangerous, or felt far beyond us']]],
    ['autonomy', 'What it can do', 'What can it do before a person approves it?', [['Nothing', 'It only gives information'], ['It suggests', 'A person does the work'], ['It takes some actions', 'Such as sending or updating something'], ['It works on its own', 'It plans and carries out important actions']]],
    ['data', 'Data', 'What is the most sensitive data it can reach?', [['Public', 'Anyone could find it'], ['Internal or personal', 'Such as names, emails and tickets'], ['Financial, health or confidential', 'Such as payments or medical records'], ['Highly sensitive', 'Biometric, classified or critical infrastructure']]],
    ['scale', 'Reach', 'How many people use it or are affected by it?', [['A small team', 'Limited internal use'], ['Several teams', 'Or a limited group of customers'], ['Many customers', 'Or it runs at high volume'], ['National scale', 'The public, or a critical sector']]],
    ['undo', 'Undoing mistakes', 'If it did the wrong thing, how easily could you undo it?', [['Easily', 'A quick correction is enough'], ['With some effort', 'It takes time, but we know how'], ['With difficulty', 'It would be hard, costly or urgent'], ['Not fully', 'Some of the harm could not be undone']]],
    ['sector', 'Importance', 'How important is the work it supports?', [['Helpful', 'But not essential'], ['Important', 'A main business function relies on it'], ['Core or regulated', 'Such as banking, health or telecom'], ['Critical', 'Infrastructure, safety or national security']]],
    ['attack', 'Exposure', 'Who could try to attack or trick it?', [['Only our own staff', 'It is not open to outsiders'], ['Selected outsiders', 'Such as partners or known customers'], ['Anyone on the internet', 'It is open to the public'], ['It is already a target', 'Or it works in a high-threat area']]],
    ['clarity', 'Complexity', 'How well can you explain how it works?', [['Clearly', 'It is simple and open'], ['Mostly', 'It has some moving parts'], ['Only in part', 'Some models or suppliers are closed to us'], ['Hardly at all', 'It is a black box, or it surprises us']]]
  ];
  var LEVELS = [null,
    { name: 'Low', max: 12, audit: 'A yearly self-assessment or basic internal review', aiia: 'Recommended', body: 'A named owner' },
    { name: 'Moderate', max: 19, audit: 'An internal audit, plus an independent audit at least once a year', aiia: 'Required, simplified version', body: 'An AI governance function' },
    { name: 'High', max: 26, audit: 'An independent audit at least once a year, or every six months where the risk calls for it', aiia: 'Required, full version', body: 'An AI governance committee' },
    { name: 'Critical', max: 32, audit: 'Independent audits with continuous monitoring', aiia: 'Required, full version with independent review where appropriate', body: 'The board or senior management' }
  ];
  /* Reasons to consider a higher level: section 5.4 for every system, section 9.5 for generative AI and agents.
     The function says when the scores already point to it. */
  var REASONS = [
    ['acts', 'It takes important or safety-related actions on its own', 0, function (v) { return v.autonomy === 4; }],
    ['infra', 'It controls or affects critical infrastructure', 0, function (v) { return v.sector === 4; }],
    ['harm', 'It could cause harm that can\u2019t be undone', 0, function (v) { return v.undo === 4; }],
    ['access', 'It has high-level access to live systems, sensitive information or key processes', 0, null],
    ['execute', 'It can run code, make transactions or send messages outside without approval', 0, function (v) { return v.autonomy >= 3; }],
    ['threat', 'It works in a high-threat area', 0, function (v) { return v.attack === 4; }],
    ['stop', 'It can\u2019t be reliably stopped, reversed or put into a safe state', 0, null],
    ['public', 'It is open to the public', 1, function (v) { return v.attack >= 3; }],
    ['sensitive', 'It processes sensitive or critical information', 1, function (v) { return v.data >= 3; }],
    ['decides', 'It is used for important business, safety or operational decisions', 1, null],
    ['memory', 'It remembers things that can change what it does later', 1, null],
    ['plans', 'It plans or carries out several steps by itself', 1, function (v) { return v.autonomy === 4; }],
    ['delegates', 'It passes work to other agents, or chooses its own tools', 1, null],
    ['opaque', 'It depends on a supplier\u2019s model that you can\u2019t check properly', 1, function (v) { return v.clarity === 4; }],
    ['spread', 'Many other systems or people depend on it, so one failure would spread', 1, function (v) { return v.scale === 4; }]
  ];
  var SCOPES = [['in', 'In use, or planned for real use'], ['research', 'Research only, with no real users or decisions'], ['rules', 'Fixed rules only, with no learning'], ['personal', 'Someone\u2019s personal use of a consumer tool']];
  var STAGES = ['Planned', 'Pilot', 'Live', 'Being retired'];

  /* Evidence: a summary of the level tables in sections 8.1 to 8.9, plus 9.7 for agents. Text is keyed by the level it starts at. */
  var EVIDENCE = [
    ['Governance', '8.1', 1, [
      ['policy', { 1: 'A basic AI usage policy that covers this system', 2: 'An AI policy approved by senior leaders' }],
      ['aiia', { 2: 'A simplified AI impact assessment, finished before go-live', 3: 'A full AI impact assessment, finished before go-live', 4: 'A full AI risk and impact assessment, independently reviewed where appropriate' }],
      ['body', { 2: 'A named AI governance function', 3: 'An AI governance committee with minutes, and a responsibility chart', 4: 'Board or senior management oversight, with minutes' }],
      ['govreview', { 3: 'An independent review of AI governance' }]]],
    ['Security', '8.6', 1, [
      ['incident', { 1: 'An incident process that covers CERT-In\u2019s six-hour reporting rule', 2: 'AI incidents written into the incident process, including the six-hour rule', 3: 'Tested AI incident playbooks, including the six-hour report' }],
      ['logs', { 1: 'Security logs kept for at least 180 days' }],
      ['basesec', { 1: 'A basic security assessment, with access control and encryption', 2: 'A list of the ways this system could be attacked (threat model)' }],
      ['vapt', { 2: 'An AI security test from the last 12 months, with fixes retested' }],
      ['redteam', { 4: 'A yearly exercise where a team attacks the system (red team)' }]]],
    ['Data', '8.2', 2, [
      ['source', { 1: 'Approved purpose, data sources, access rules and how long data is kept' }],
      ['quality', { 2: 'Data classification, history, quality and bias checks, and access reviews' }],
      ['integrity', { 3: 'Controls against data tampering, and an independent data review' }],
      ['datamon', { 4: 'Continuous monitoring of data integrity and access' }]]],
    ['Model', '8.3', 2, [
      ['card', { 1: 'A one-page model card with its version and owner' }],
      ['valid', { 2: 'An internal validation report, with version control', 3: 'Validation by people who didn\u2019t build it', 4: 'Independent validation, and an external model audit' }],
      ['retire', { 3: 'A tested plan for retiring the model' }]]],
    ['Fairness', '8.4', 2, [
      ['fair', { 2: 'An ethics policy, with basic fairness measures if customers use it', 3: 'Fairness tests, checks for hidden stand-ins for protected traits, and an independent review', 4: 'An independent fairness assessment, with continuous monitoring' }]]],
    ['Explaining decisions', '8.5', 2, [
      ['explain', { 2: 'Decision logs, and explanations for customers if it affects them', 3: 'An explanation method that has been tested', 4: 'An independent check of how decisions are explained' }]]],
    ['Monitoring', '8.7', 2, [
      ['perf', { 1: 'A yearly performance review', 2: 'A performance review every quarter, with checks for data drift', 3: 'Continuous monitoring, with set triggers for testing it again', 4: 'Real-time monitoring with automatic alerts' }]]],
    ['Human control', '8.8', 2, [
      ['human', { 1: 'Supervision by the owner, and a way to step in', 2: 'A set way to review, override and escalate what it does', 3: 'Human approval for important decisions, with the override tested', 4: 'Emergency stop, safe state and recovery, all independently tested' }]]],
    ['Suppliers', '8.9', 2, [
      ['vendor', { 1: 'A basic check of the supplier or source', 2: 'Supplier checks, and contract terms on security and incidents', 3: 'Supplier assurance, checks on supplier changes and an exit plan', 4: 'Independent supplier assurance, with a tested fallback' }],
      ['aibom', { 2: 'An AI bill of materials: models, data, prompts, tools and software' }]]],
    ['AI agents', '9.7', 1, [
      ['agentid', { 1: 'Its own identity, approved tools and only the permissions it needs' }, true],
      ['agentstop', { 1: 'A tested way to stop it and remove its access' }, true]]]
  ];

  function str(v, n) { return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, n) : ''; }
  function day(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function yearOn(iso) { var p = iso.split('-').map(Number); return day(new Date(p[0] + 1, p[1] - 1, p[1] === 2 && p[2] === 29 ? 28 : p[2])); }
  function score(v) { return v === 'u' ? 3 : v; } /* "not sure" counts as 3: missing evidence can't justify a low score */

  function assess(s) {
    var v = {}, total = 0, open = 0, unsure = 0, noWhy = 0;
    FACTORS.forEach(function (f) {
      var a = s.scores[f[0]];
      if (a === undefined) { open++; return; }
      if (a === 'u') unsure++; else v[f[0]] = a;
      total += score(a);
      if (!(s.whys[f[0]] || '').trim()) noWhy++;
    });
    var out = s.scope !== 'in', full = !open && !out, base = 0;
    if (full) { base = 1; while (total > LEVELS[base].max) base++; }
    var active = out ? [] : REASONS.filter(function (r) {
      if (r[2] && !s.advanced) return false;
      var set = s.reasons[r[0]];
      return set === undefined ? !!(r[3] && r[3](v)) : set;
    }).map(function (r) { return r[0]; });
    var sig = base + '|' + active.join(','), asks = full && base < 4 && active.length > 0;
    var d = s.decision, decided = !!(d && d.sig === sig && d.to >= base && d.why.trim() && d.by.trim());
    var level = full ? (asks && d && d.sig === sig && d.to >= base ? d.to : base) : 0;
    var drop = !!(full && s.approved && level < s.approved), L = s.lower;
    var dropOk = !drop || !!(L && L.from === s.approved && L.to === level && L.why.trim() && L.by.trim());
    var needsDecision = asks && !decided;
    var settled = full && !!s.owner.trim() && !unsure && !needsDecision && dropOk;
    return { out: out, full: full, total: total, open: open, unsure: unsure, noWhy: noWhy, base: base, level: level, active: active, sig: sig, asks: asks, needsDecision: needsDecision, drop: drop, dropOk: dropOk, settled: settled };
  }

  function evidence(s, a) {
    if (!a.level) return [];
    return EVIDENCE.map(function (area) {
      var must = a.level >= area[2];
      return { area: area[0], ref: area[1], must: must, items: area[3].filter(function (it) { return !it[2] || s.agent; }).map(function (it) {
        var at = Object.keys(it[1]).map(Number).filter(function (t) { return t <= a.level; }).sort(function (x, y) { return y - x; })[0];
        if (!at) return null;
        var got = s.evidence[it[0]] || {}, text = it[1][at];
        return { id: it[0], text: text, ready: !!got.ok && got.at === at, stale: !!got.ok && got.at !== at, at: at, where: got.where || '' };
      }).filter(Boolean) };
    }).filter(function (g) { return g.items.length; });
  }
  function count(groups) {
    var r = { ready: 0, need: 0 };
    groups.forEach(function (g) { if (g.must) g.items.forEach(function (i) { r.need++; if (i.ready) r.ready++; }); });
    return r;
  }
  function todo(s, a, today) {
    var t = [];
    if (a.out) { if (!s.scopeWhy.trim()) t.push('Say why it is outside the guidelines'); return t; }
    if (!s.owner.trim()) t.push('Name an owner');
    if (a.open) t.push(a.open === 8 ? 'Score the risk' : 'Answer ' + a.open + ' more risk question' + (a.open > 1 ? 's' : ''));
    if (a.unsure) t.push('Check ' + a.unsure + ' answer' + (a.unsure > 1 ? 's' : '') + ' marked \u201cnot sure\u201d');
    if (a.needsDecision) t.push('Decide whether to raise the level');
    if (a.drop && !a.dropOk) t.push('Get the lower level approved');
    if (a.full && a.noWhy) t.push('Add reasons for ' + a.noWhy + ' score' + (a.noWhy > 1 ? 's' : ''));
    if (a.settled && s.reviewed && yearOn(s.reviewed) < today) t.push('Yearly review is overdue');
    return t;
  }
  function summary(state, today) {
    var r = { inScope: 0, settled: 0, audits: 0, ready: 0, need: 0, levels: [0, 0, 0, 0, 0], open: 0 };
    state.systems.forEach(function (s) {
      var a = assess(s); if (todo(s, a, today).length) r.open++;
      if (a.out) return;
      r.inScope++; r.levels[a.level]++;
      if (a.settled) r.settled++;
      if (a.level >= 2) r.audits++;
      var c = count(evidence(s, a)); r.ready += c.ready; r.need += c.need;
    });
    r.total = Math.max(r.inScope, state.known || 0);
    return r;
  }
  function pct(a, b) { return b ? Math.floor(a / b * 100) + '%' : '0%'; }

  /* anything read from storage or a backup file is rebuilt field by field */
  function clean(x, id) {
    x = x && typeof x === 'object' ? x : {};
    var s = { id: /^[a-z0-9]{4,24}$/.test(x.id) ? x.id : id || uid(), demo: x.demo === true, scores: {}, whys: {}, reasons: {}, evidence: {}, history: [] };
    ['name', 'purpose', 'owner', 'model', 'users', 'data'].forEach(function (k) { s[k] = str(x[k], k === 'purpose' ? 400 : 160); });
    s.scopeWhy = str(x.scopeWhy, 400);
    s.stage = STAGES.indexOf(x.stage) > -1 ? x.stage : 'Live';
    s.scope = SCOPES.some(function (o) { return o[0] === x.scope; }) ? x.scope : 'in';
    s.agent = x.agent === true; s.advanced = x.advanced === true || s.agent;
    FACTORS.forEach(function (f) {
      var a = x.scores && x.scores[f[0]]; if (a === 'u' || a === 1 || a === 2 || a === 3 || a === 4) s.scores[f[0]] = a;
      s.whys[f[0]] = str(x.whys && x.whys[f[0]], 400);
    });
    REASONS.forEach(function (r) { var b = x.reasons && x.reasons[r[0]]; if (typeof b === 'boolean') s.reasons[r[0]] = b; });
    EVIDENCE.forEach(function (g) { g[3].forEach(function (i) { var e = x.evidence && x.evidence[i[0]]; if (e && typeof e === 'object') s.evidence[i[0]] = { ok: e.ok === true, at: [1, 2, 3, 4].indexOf(e.at) > -1 ? e.at : 0, where: str(e.where, 300) }; }); });
    var lv = function (n) { return [1, 2, 3, 4].indexOf(n) > -1 ? n : 0; }, d = x.decision, l = x.lower;
    s.decision = d && lv(d.to) ? { to: d.to, why: str(d.why, 400), by: str(d.by, 160), sig: str(d.sig, 200) } : null;
    s.lower = l && lv(l.from) && lv(l.to) ? { from: l.from, to: l.to, why: str(l.why, 400), by: str(l.by, 160) } : null;
    s.approved = lv(x.approved);
    s.reviewed = /^\d{4}-\d\d-\d\d$/.test(x.reviewed) ? x.reviewed : '';
    if (Array.isArray(x.history)) s.history = x.history.slice(-30).map(function (h) { return h && /^\d{4}-\d\d-\d\d$/.test(h.on) ? { on: h.on, text: str(h.text, 900) } : null; }).filter(Boolean);
    return s;
  }
  function uid() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function num(v, max) { v = Math.floor(Number(v)); return v > 0 && v <= max ? v : 0; }
  function load(x) {
    x = x && typeof x === 'object' ? x : {};
    var seen = {}, st = { systems: (Array.isArray(x.systems) ? x.systems : []).slice(0, 500).map(function (s) { var c = clean(s); if (seen[c.id]) c.id = uid(); seen[c.id] = 1; return c; }) };
    st.known = num(x.known, 9999); st.before = num(x.before, 9999); st.beforeSet = x.beforeSet === true; st.target = num(x.target, 100);
    return st;
  }

  /* called on save: records what changed and who agreed to it */
  function commit(s, old, today) {
    var a = assess(s), was = old ? assess(old) : null, say = function (t) { s.history.push({ on: today, text: t }); s.history = s.history.slice(-30); };
    if (a.out) { if (!was || !was.out) say('Marked as outside the guidelines' + (s.scopeWhy.trim() ? ': ' + s.scopeWhy.trim() : '')); return; }
    if (!a.settled) return;
    var changed = !was || !was.settled || was.total !== a.total || was.level !== a.level || was.sig !== a.sig || JSON.stringify(old.scores) !== JSON.stringify(s.scores);
    if (!changed) return;
    var t = 'Level set to ' + LEVELS[a.level].name + ', score ' + a.total + ' of 32.';
    if (a.drop) t += ' Lowered from ' + LEVELS[s.approved].name + ', approved by ' + s.lower.by.trim() + ': ' + s.lower.why.trim();
    else if (a.asks) t += (a.level > a.base ? ' Raised from ' : ' Kept at ') + LEVELS[a.base].name + ', approved by ' + s.decision.by.trim() + ': ' + s.decision.why.trim();
    say(t); s.approved = a.level; s.lower = null; s.reviewed = today;
  }

  function cell(v) { v = String(v); if (/^[\s]*[=+\-@\t\r]/.test(v)) v = '\'' + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function csv(state, today) {
    var head = ['System', 'What it does', 'Owner', 'Stage', 'Model or supplier', 'Who uses it', 'Data and sources', 'Scope', 'Reason if outside the guidelines', 'Score out of 32', 'Risk level', 'Level status', 'Audit the guidelines ask for', 'Impact assessment', 'Reasons to consider a higher level', 'Decision', 'Approved by', 'Evidence ready', 'Evidence needed', 'Reviewed on', 'Next review by', 'Still to do'];
    FACTORS.forEach(function (f) { head.push(f[1] + ' (1 to 4)', f[1] + ': reason'); });
    head.push('Made-up example');
    var rows = state.systems.map(function (s) {
      var a = assess(s), c = count(evidence(s, a)), L = LEVELS[a.level];
      var r = [s.name, s.purpose, s.owner, s.stage, s.model, s.users, s.data, SCOPES.filter(function (o) { return o[0] === s.scope; })[0][1], a.out ? s.scopeWhy : '', a.full ? a.total : '', L ? L.name : '', a.out ? 'Outside the guidelines' : a.settled ? 'Settled' : 'Not settled', L ? L.audit : '', L ? L.aiia : '',
        a.active.map(reasonText).join('; '), a.asks && s.decision && s.decision.sig === a.sig ? s.decision.why : '', a.asks && s.decision && s.decision.sig === a.sig ? s.decision.by : '', L ? c.ready : '', L ? c.need : '', a.settled ? s.reviewed : '', a.settled && s.reviewed ? yearOn(s.reviewed) : '', todo(s, a, today).join('; ')];
      FACTORS.forEach(function (f) { var v = a.out ? undefined : s.scores[f[0]]; r.push(v === undefined ? '' : v === 'u' ? '3 (not sure)' : v, a.out ? '' : s.whys[f[0]]); });
      r.push(s.demo ? 'Yes' : 'No'); return r;
    });
    return '\ufeff' + [head].concat(rows).map(function (r) { return r.map(cell).join(','); }).join('\r\n') + '\r\n';
  }
  function reasonText(id) { return REASONS.filter(function (r) { return r[0] === id; })[0][1]; }

  function examples(today) {
    var mk = function (o, sc, wh) { o.demo = true; o.scores = {}; o.whys = {}; FACTORS.forEach(function (f, i) { o.scores[f[0]] = sc[i]; o.whys[f[0]] = wh[i] || ''; }); o.reviewed = today; return o; };
    var list = [
      mk({ name: 'Policy summariser', purpose: 'Summarises published policies for the HR team', owner: 'Head of HR Operations', stage: 'Live', model: 'Hosted language model', users: 'HR team', data: 'Published policy documents', advanced: true, evidence: { policy: { ok: true, at: 1, where: 'Policy library' }, logs: { ok: true, at: 1, where: 'Log platform' } } },
        [1, 1, 1, 1, 1, 1, 1, 3], ['Staff can read the original', 'It only shows text', 'Published documents only', 'One team', 'Staff ignore a wrong summary', 'A convenience', 'Staff login only', 'The supplier\u2019s model is closed']),
      mk({ name: 'Refund agent', purpose: 'Answers customers and issues small refunds', owner: 'Head of Customer Service', stage: 'Pilot', model: 'Hosted language model with payment tool', users: 'Customers', data: 'Orders, names and payment references', agent: true, advanced: true, evidence: { incident: { ok: true, at: 3, where: 'Incident runbook' } } },
        [3, 3, 3, 3, 2, 2, 3, 3], ['Wrong refunds cost money', 'Refunds go out without approval', 'It reads payment references', 'Open to all customers', 'Refunds can be reversed with the bank', 'It supports a main function', 'It sits on the public website', 'The supplier\u2019s model is closed']),
      mk({ name: 'Ticket router', purpose: 'Suggests a team for each IT ticket', owner: '', stage: 'Live', model: 'Machine learning classifier', users: 'IT service desk', data: 'Ticket text and staff names' },
        [2, 2, 2, 2, 1, 2, 1, 'u'], ['Tickets reach the wrong team', 'The desk confirms the team', 'Staff names in tickets', 'Several IT teams', 'Moving a ticket takes a click', 'The desk relies on it', 'Internal only', ''])
    ].map(function (o) { return clean(o); });
    commit(list[0], null, today);
    var a = assess(list[1]);
    list[1].decision = { to: 3, why: 'Refunds are capped and a person reviews them daily', by: 'Example risk committee', sig: a.sig };
    commit(list[1], null, today);
    return list;
  }

  var core = { FACTORS: FACTORS, LEVELS: LEVELS, REASONS: REASONS, EVIDENCE: EVIDENCE, assess: assess, evidence: evidence, count: count, todo: todo, summary: summary, clean: clean, load: load, commit: commit, csv: csv, cell: cell, examples: examples, yearOn: yearOn, pct: pct };
  if (typeof document === 'undefined') { module.exports = core; return; }

  /* ==================== page ==================== */
  var KEY = 'sd-ai-register-v1', root = document.getElementById('arApp'), live = document.getElementById('arLive');
  if (!root) return;
  var state = load(null), view = { at: 'list' }, draft = null, dirty = false, canSave = true, setOpen = null, printBox = document.getElementById('arPrint');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function now() { return day(new Date()); }
  function nice(iso) { var p = iso.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; } catch (e) { canSave = false; } }
  try { state = load(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { try { localStorage.getItem(KEY); } catch (e2) { canSave = false; } }
  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 60); }

  function h(tag, at) {
    var e = document.createElement(tag), i;
    Object.keys(at || {}).forEach(function (k) {
      var v = at[k]; if (v === false || v === null || v === undefined) return;
      if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else if (k === 'text') e.textContent = v; else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = v; else e.setAttribute(k, v === true ? '' : v);
    });
    for (i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function btn(text, cls, fn, more) { var a = { type: 'button', 'class': cls, onclick: fn, text: text }; Object.keys(more || {}).forEach(function (k) { a[k] = more[k]; }); return h('button', a); }
  function chip(a) {
    if (a.out) return h('span', { 'class': 'ar-chip', text: 'Outside' });
    if (!a.level) return h('span', { 'class': 'ar-chip', text: 'Not scored' });
    return h('span', { 'class': 'ar-chip l' + a.level }, h('b', { text: LEVELS[a.level].name }), ' ' + a.total + '/32');
  }
  function show(focus) {
    root.textContent = '';
    if (view.at === 'edit') edit(); else if (view.at === 'detail') detail(find(view.id)); else list();
    if (!focus) return;
    var t = root.querySelector('[data-focus]'); if (t) t.focus({ preventScroll: true });
    document.getElementById('register').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  function find(id) { return state.systems.filter(function (s) { return s.id === id; })[0]; }
  function save(name, text, type) {
    var u = URL.createObjectURL(new Blob([text], { type: type })), a = h('a', { href: u, download: name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }

  /* ---------- the register ---------- */
  function list() {
    var today = now(), sum = summary(state, today), demo = state.systems.some(function (s) { return s.demo; });
    if (!canSave) root.appendChild(h('p', { 'class': 'ar-note warn', role: 'alert', text: 'This browser isn\u2019t letting the page save. Your records will be lost when you close it, so download a backup before you leave.' }));
    if (!state.systems.length) {
      root.appendChild(h('div', { 'class': 'ar-empty' },
        h('h3', { text: 'Start with the AI system that worries you most', tabindex: '-1', 'data-focus': true }),
        h('p', { text: 'Name it, answer eight short questions and see the audit it calls for. Then add the rest, including the AI inside products you bought.' }),
        h('div', { 'class': 'ar-row' }, btn('Add your first system', 'btn btn-primary', add), btn('See three made-up examples', 'btn btn-secondary', demoOn)),
        h('p', { 'class': 'ar-small' }, 'Have a backup? ', opener())));
      return;
    }
    if (demo) root.appendChild(h('p', { 'class': 'ar-note' }, h('span', { text: 'You are looking at made-up examples. They count in the figures below until you remove them.' }), btn('Remove examples', 'ar-link', function () { state.systems = state.systems.filter(function (s) { return !s.demo; }); state.known = 0; store(); show(true); say('Examples removed.'); })));
    root.appendChild(scorecard(sum));
    root.appendChild(h('div', { 'class': 'ar-head' }, h('h3', { text: 'Your AI systems', tabindex: '-1', 'data-focus': true }), btn('Add a system', 'btn btn-primary', add)));
    var body = h('tbody');
    state.systems.forEach(function (s) {
      var a = assess(s), c = count(evidence(s, a)), t = todo(s, a, today), nm = s.name || 'Unnamed system';
      body.appendChild(h('tr', null,
        h('th', { scope: 'row' }, h('span', { 'class': 'ar-name', text: nm }), s.demo && h('span', { 'class': 'ar-tag', text: 'Made-up example' }), h('span', { 'class': 'ar-sub', text: s.stage + ', owner: ' + (s.owner || 'none yet') })),
        h('td', { 'data-label': 'Risk level' }, chip(a), a.level > a.base ? h('span', { 'class': 'ar-sub', text: 'Raised from ' + LEVELS[a.base].name }) : null, a.level && !a.settled ? h('span', { 'class': 'ar-sub', text: 'Not settled yet' }) : null),
        h('td', { 'data-label': 'Audit the guidelines ask for', text: a.out ? 'None while it stays outside the guidelines' : a.level ? LEVELS[a.level].audit : 'Score the system to find out' }),
        h('td', { 'data-label': 'Evidence', text: a.level ? c.ready + ' of ' + c.need + ' ready' : 'Not yet known' }),
        h('td', { 'data-label': 'Still to do' }, t.length ? h('ul', { 'class': 'ar-todo' }, t.map(function (x) { return h('li', { text: x }); })) : h('span', { 'class': 'ar-ok', text: a.out || c.ready === c.need ? 'Nothing' : 'Collect the evidence' })),
        h('td', { 'class': 'ar-acts' }, btn('Open', 'ar-link', function () { view = { at: 'detail', id: s.id }; show(true); }, { 'aria-label': 'Open ' + nm }), btn('Edit', 'ar-link', function () { start(s); }, { 'aria-label': 'Edit ' + nm }))));
    });
    root.appendChild(h('table', { 'class': 'ar-table' }, h('thead', null, h('tr', null, ['System', 'Risk level', 'Audit the guidelines ask for', 'Evidence', 'Still to do', 'Actions'].map(function (x) { return h('th', { scope: 'col', text: x }); }))), body));
    root.appendChild(h('div', { 'class': 'ar-tools' },
      btn('Download for Excel (CSV)', 'ar-link', function () { save('ai-audit-register-' + today + '.csv', csv(state, today), 'text/csv;charset=utf-8'); say('Spreadsheet downloaded.'); }),
      btn('Print or save as PDF', 'ar-link', function () { printAll(); window.print(); }),
      btn('Download a backup', 'ar-link', function () { save('ai-audit-register-backup-' + today + '.json', JSON.stringify({ app: 'sd-ai-register', version: 1, saved: today, register: state }, null, 1), 'application/json'); say('Backup downloaded.'); }),
      opener(),
      btn('Delete everything', 'ar-link danger', function () { if (!window.confirm('Delete every record from this browser? This can\u2019t be undone. Download a backup first if you may need them.')) return; state = load(null); try { localStorage.removeItem(KEY); } catch (e) { /* storage off */ } show(true); say('All records deleted.'); })));
  }
  function scorecard(sum) {
    var n = sum.total, field = function (id, label, value, max, set) {
      return h('label', { 'for': id }, h('span', { text: label }), h('input', { id: id, type: 'number', min: 0, max: max, step: 1, inputmode: 'numeric', value: value, onchange: function (e) { set(e.target.value); store(); var f = id; show(false); var x = document.getElementById(f); if (x) x.focus({ preventScroll: true }); } }));
    };
    return h('div', { 'class': 'ar-score' },
      h('div', { 'class': 'ar-main' },
        h('p', { 'class': 'ar-k', text: 'AI systems with an owner and a settled risk level' }),
        h('p', { 'class': 'ar-big' }, h('b', { text: sum.settled + ' of ' + n }), h('span', { text: pct(sum.settled, n) })),
        h('div', { 'class': 'ar-meter', 'aria-hidden': 'true' }, h('i', { style: 'width:' + (n ? Math.min(100, sum.settled / n * 100) : 0) + '%' })),
        h('p', { 'class': 'ar-ba' }, h('span', null, 'Before: ', h('b', { text: state.beforeSet && n ? Math.min(state.before, n) + ' of ' + n + ' (' + pct(Math.min(state.before, n), n) + ')' : 'not recorded' })), h('span', null, 'Target: ', h('b', { text: state.target ? state.target + '%' : 'to be agreed' })))),
      h('div', { 'class': 'ar-side' }, h('p', { 'class': 'ar-k', text: 'Need an independent audit' }), h('p', { 'class': 'ar-big' }, h('b', { text: String(sum.audits) }))),
      h('div', { 'class': 'ar-side' }, h('p', { 'class': 'ar-k', text: 'Evidence ready' }), h('p', { 'class': 'ar-big' }, h('b', { text: sum.need ? sum.ready + ' of ' + sum.need : '0' }))),
      h('details', { 'class': 'ar-set', open: setOpen === null ? !state.beforeSet : setOpen, ontoggle: function (e) { if (e.target.isConnected) setOpen = e.target.open; } }, h('summary', { text: 'Set your starting point and target' }),
        h('div', { 'class': 'ar-fields three' },
          field('arKnown', 'AI systems you think you have', state.known || '', 9999, function (v) { state.known = num(v, 9999); }),
          field('arBefore', 'How many already had an owner and a risk level', state.beforeSet ? state.before : '', 9999, function (v) { state.beforeSet = v !== ''; state.before = num(v, 9999); }),
          field('arTarget', 'Target, as a % of systems', state.target || '', 100, function (v) { state.target = num(v, 100); }))));
  }
  function opener() {
    var inp = h('input', { type: 'file', accept: '.json,application/json', 'class': 'sr-only', tabindex: '-1', 'aria-hidden': 'true', onchange: function () {
      var f = inp.files[0]; inp.value = ''; if (!f) return;
      if (f.size > 5e6) { window.alert('That file is too large to be a register backup.'); return; }
      f.text().then(function (t) {
        var x = null; try { x = JSON.parse(t); } catch (e) { /* not JSON */ }
        if (!x || x.app !== 'sd-ai-register' || !x.register || !Array.isArray(x.register.systems)) { window.alert('That file isn\u2019t a backup from this register, so nothing was changed.'); return; }
        if (state.systems.length && !window.confirm('Replace the ' + state.systems.length + ' record(s) in this browser with the backup?')) return;
        state = load(x.register); store(); view = { at: 'list' }; show(true); say(state.systems.length + ' records opened from the backup.');
      });
    } });
    return h('span', { 'class': 'ar-open' }, btn('Open a backup', 'ar-link', function () { inp.click(); }), inp);
  }
  function demoOn() { state.systems = examples(now()); state.known = 0; store(); show(true); say('Three made-up examples added.'); }
  function add() { start(null); }
  function start(s) {
    draft = s ? clean(JSON.parse(JSON.stringify(s)), s.id) : clean({ stage: 'Live' });
    dirty = false; view = { at: 'edit', isNew: !s }; show(true);
  }

  /* ---------- add or edit one system ---------- */
  function edit() {
    var s = draft, form = h('form', { 'class': 'ar-form', novalidate: true, onsubmit: finish }), panel = h('aside', { 'class': 'ar-panel', 'aria-label': 'Result so far' });
    var raise = h('div'), scoring = h('div'), outside = h('div');
    function touch() { dirty = true; }
    function text(k, label, hint, wide) {
      var id = 'ar-' + k; return h('label', { 'for': id, 'class': wide ? 'wide' : null }, h('span', { text: label }), h('input', { id: id, type: 'text', maxlength: k === 'purpose' ? 400 : 160, value: s[k], placeholder: hint, autocomplete: 'off', oninput: function (e) { s[k] = e.target.value; touch(); paint(); } }));
    }
    function pick(k, label, opts) {
      var id = 'ar-' + k; return h('label', { 'for': id }, h('span', { text: label }), h('select', { id: id, onchange: function (e) { s[k] = e.target.value; touch(); sync(); } }, opts.map(function (o) { return h('option', { value: o[0], selected: o[0] === s[k] ? true : null, text: o[1] }); })));
    }
    function tick(id, label, on, fn, hint) { return h('label', { 'class': 'ar-tick', 'for': id }, h('input', { type: 'checkbox', id: id, checked: on, onchange: function (e) { fn(e.target.checked); touch(); sync(); } }), h('span', null, label, hint ? h('small', { text: hint }) : null)); }

    form.appendChild(h('fieldset', { 'class': 'ar-block' }, h('legend', { text: '1. About the system' }), h('div', { 'class': 'ar-fields' },
      text('name', 'Name', 'Customer chat assistant'), text('owner', 'Owner', 'A job title or a person'),
      text('purpose', 'What it does', 'Answers delivery questions on the website', true),
      text('model', 'Model or supplier', 'Which model, and who provides it'), text('users', 'Who uses it', 'Customers, or one team'),
      text('data', 'Data it uses, and where it comes from', 'Orders and names, from the order system'), pick('stage', 'Stage', STAGES.map(function (x) { return [x, x]; })),
      pick('scope', 'Is it covered by the guidelines?', SCOPES)),
      h('div', { 'class': 'ar-ticks' }, tick('ar-advanced', 'It uses generative AI', s.advanced, function (v) { s.advanced = v || s.agent; }, 'It writes text, images or code, or answers from documents'), tick('ar-agent', 'It is an AI agent', s.agent, function (v) { s.agent = v; if (v) s.advanced = true; }, 'It can use tools or take steps by itself'))));
    form.appendChild(outside);

    var block = h('fieldset', { 'class': 'ar-block' }, h('legend', { text: '2. Score the risk' }), h('p', { 'class': 'ar-hint', text: 'Answer for the system itself, before you count any safeguards around it. Add a short reason to each answer, because an auditor will ask for it.' }));
    FACTORS.forEach(function (f, i) {
      var g = h('div', { 'class': 'ar-opts', role: 'radiogroup', 'aria-labelledby': 'arq-' + f[0] });
      f[3].concat([['I\u2019m not sure', 'Counts as 3 until you check']]).forEach(function (o, k) {
        var v = k === 4 ? 'u' : k + 1;
        g.appendChild(h('label', { 'class': 'ar-opt' + (k === 4 ? ' unsure' : '') }, h('input', { type: 'radio', name: 'arf-' + f[0], value: String(v), checked: s.scores[f[0]] === v, onchange: function () { s.scores[f[0]] = v; touch(); sync(); } }), h('i', { 'aria-hidden': 'true', text: k === 4 ? '?' : String(v) }), h('span', null, h('b', { text: o[0] }), h('small', { text: o[1] }))));
      });
      block.appendChild(h('div', { 'class': 'ar-q' }, h('p', { 'class': 'ar-qt', id: 'arq-' + f[0] }, h('em', { text: (i + 1) + ' of 8, ' + f[1] }), f[2]), g,
        h('label', { 'class': 'ar-why', 'for': 'arw-' + f[0] }, h('span', { text: 'Why this answer?' }), h('input', { id: 'arw-' + f[0], type: 'text', maxlength: 400, value: s.whys[f[0]], placeholder: 'The fact or record behind it', autocomplete: 'off', oninput: function (e) { s.whys[f[0]] = e.target.value; touch(); paint(); } }))));
    });
    scoring.appendChild(block); scoring.appendChild(raise); form.appendChild(scoring);
    form.appendChild(h('p', { 'class': 'ar-err', id: 'arErr', role: 'alert' }));
    form.appendChild(h('div', { 'class': 'ar-row' }, h('button', { type: 'submit', 'class': 'btn btn-primary', text: 'Save this system' }), btn('Cancel', 'btn btn-secondary', function () { if (dirty && !window.confirm('Leave without saving your changes?')) return; dirty = false; view = view.isNew ? { at: 'list' } : { at: 'detail', id: s.id }; draft = null; show(true); })));
    root.appendChild(h('div', { 'class': 'ar-head' }, h('h3', { tabindex: '-1', 'data-focus': true, text: view.isNew ? 'Add an AI system' : 'Edit ' + (s.name || 'this system') })));
    root.appendChild(h('div', { 'class': 'ar-edit' }, form, panel));

    function levelPick(name, from, to, value, fn) {
      var g = h('div', { 'class': 'ar-seg', role: 'radiogroup', 'aria-label': 'Level to use' });
      for (var l = from; l <= to; l++) (function (l) { g.appendChild(h('label', null, h('input', { type: 'radio', name: name, checked: value === l, onchange: function () { fn(l); } }), h('span', { text: (l === from ? 'Keep at ' : 'Raise to ') + LEVELS[l].name }))); })(l);
      return g;
    }
    function reasonFields(obj, whyLabel) {
      return h('div', { 'class': 'ar-fields' }, h('label', { 'for': 'ar-dwhy' }, h('span', { text: whyLabel }), h('input', { id: 'ar-dwhy', type: 'text', maxlength: 400, autocomplete: 'off', value: obj.why, oninput: function (e) { obj.why = e.target.value; touch(); paint(); } })),
        h('label', { 'for': 'ar-dby' }, h('span', { text: 'Who approved it' }), h('input', { id: 'ar-dby', type: 'text', maxlength: 160, autocomplete: 'off', placeholder: 'A name or committee', value: obj.by, oninput: function (e) { obj.by = e.target.value; touch(); paint(); } })));
    }
    /* rebuilds the parts that depend on the answers, and keeps the keyboard where it was */
    function sync() {
      var keep = document.activeElement && document.activeElement.id, a = assess(s), adv = document.getElementById('ar-advanced');
      if (adv) { adv.checked = s.advanced; adv.disabled = s.agent; }
      outside.textContent = ''; raise.textContent = ''; scoring.hidden = a.out;
      if (a.out) outside.appendChild(h('div', { 'class': 'ar-block' }, h('label', { 'for': 'ar-scopeWhy', 'class': 'ar-why' }, h('span', { text: 'Why is it outside the guidelines?' }), h('input', { id: 'ar-scopeWhy', type: 'text', maxlength: 400, autocomplete: 'off', value: s.scopeWhy, oninput: function (e) { s.scopeWhy = e.target.value; touch(); paint(); } })), h('p', { 'class': 'ar-hint', text: s.scope === 'research' ? 'It comes into scope as soon as it moves to a pilot or live use. Change this answer when that happens.' : s.scope === 'rules' ? 'If any part of it learns from data, the guidelines cover it.' : 'The company that provides the tool is still covered. If staff use it for work, treat it as in use.' })));
      else {
        var fs = h('fieldset', { 'class': 'ar-block' }, h('legend', { text: '3. Reasons to consider a higher level' }), h('p', { 'class': 'ar-hint', text: 'The score sets the level, but these can justify raising it. Some may be ticked from your answers. Change any that are wrong.' }));
        var box = h('div', { 'class': 'ar-ticks two' });
        REASONS.forEach(function (r) { if (r[2] && !s.advanced) return; box.appendChild(tick('ar-r-' + r[0], r[1], a.active.indexOf(r[0]) > -1, function (v) { s.reasons[r[0]] = v; })); });
        fs.appendChild(box);
        if (a.asks) {
          var ok = s.decision && s.decision.sig === a.sig;
          if (!ok) s.decision = { to: 0, why: s.decision ? s.decision.why : '', by: '', sig: a.sig };
          fs.appendChild(h('div', { 'class': 'ar-decide' }, h('h4', { text: 'Your decision' }), h('p', { 'class': 'ar-hint', text: 'By score this system is ' + LEVELS[a.base].name + '. Keep that level or raise it, and record who agreed.' }),
            levelPick('ar-to', a.base, 4, s.decision.to, function (l) { s.decision.to = l; touch(); sync(); }), reasonFields(s.decision, 'Why')));
        }
        raise.appendChild(fs);
        if (a.drop) {
          if (!s.lower || s.lower.from !== s.approved || s.lower.to !== a.level) s.lower = { from: s.approved, to: a.level, why: '', by: '' };
          var o = s.lower; raise.appendChild(h('div', { 'class': 'ar-block ar-decide' }, h('h4', { text: 'This lowers the level from ' + LEVELS[s.approved].name + ' to ' + LEVELS[a.level].name }), h('p', { 'class': 'ar-hint', text: 'The guidelines ask for a documented reassessment that shows a lasting drop in risk, approved by the person responsible for risk.' }),
            h('div', { 'class': 'ar-fields' }, h('label', { 'for': 'ar-lwhy' }, h('span', { text: 'What has changed' }), h('input', { id: 'ar-lwhy', type: 'text', maxlength: 400, autocomplete: 'off', value: o.why, oninput: function (e) { o.why = e.target.value; touch(); paint(); } })), h('label', { 'for': 'ar-lby' }, h('span', { text: 'Who approved it' }), h('input', { id: 'ar-lby', type: 'text', maxlength: 160, autocomplete: 'off', value: o.by, oninput: function (e) { o.by = e.target.value; touch(); paint(); } })))));
        }
      }
      paint();
      if (keep && (!document.activeElement || document.activeElement.id !== keep)) { var k = document.getElementById(keep); if (k) k.focus({ preventScroll: true }); }
    }
    function paint() {
      var a = assess(s), t = todo(s, a, now()); panel.textContent = '';
      if (a.out) { panel.appendChild(h('p', { 'class': 'ar-k', text: 'Outside the guidelines' })); panel.appendChild(h('p', { text: 'It stays on the register so an auditor can see you considered it.' })); return; }
      panel.appendChild(h('p', { 'class': 'ar-k', text: a.full ? (a.settled ? 'Risk level' : 'Risk level so far') : 'Answered ' + (8 - a.open) + ' of 8' }));
      panel.appendChild(h('p', { 'class': 'ar-big' }, h('b', { text: a.full ? LEVELS[a.level].name : '\u2013' }), a.full ? h('span', { text: a.total + '/32' }) : null));
      panel.appendChild(h('ol', { 'class': 'sec-scale', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(function (l) { return h('li', { 'class': a.level === l ? 'on' : null, text: LEVELS[l].name }); })));
      if (a.full) panel.appendChild(h('p', { 'class': 'ar-aud' }, h('strong', { text: 'Audit: ' }), LEVELS[a.level].audit + '.'));
      if (t.length) panel.appendChild(h('div', { 'class': 'ar-left' }, h('strong', { text: 'Still to do' }), h('ul', { 'class': 'ar-todo' }, t.map(function (x) { return h('li', { text: x }); }))));
    }
    sync();
  }
  function finish(e) {
    e.preventDefault();
    if (!draft.name.trim()) { document.getElementById('arErr').textContent = 'Give the system a name so you can find it again.'; document.getElementById('ar-name').focus(); return; }
    if (canSave) try { state = load(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (x) { /* keep what is on screen */ } /* another tab may have saved since */
    var old = find(draft.id), a = assess(draft);
    if (draft.decision && !draft.decision.to) draft.decision = null;
    commit(draft, old, now()); if (old && old.demo) draft.demo = true;
    if (old) state.systems[state.systems.indexOf(old)] = draft; else state.systems.push(draft);
    dirty = false; store(); view = { at: 'detail', id: draft.id }; draft = null; show(true);
    say(a.out ? 'Saved as outside the guidelines.' : a.level ? 'Saved. Risk level: ' + LEVELS[a.level].name + '.' : 'Saved. Finish the score when you can.');
  }

  /* ---------- one system: level, evidence, history ---------- */
  function detail(s) {
    if (!s) { view = { at: 'list' }; list(); return; }
    var today = now(), a = assess(s), L = LEVELS[a.level], t = todo(s, a, today), groups = evidence(s, a), ready = h('p', { 'class': 'ar-big' });
    root.appendChild(h('p', { 'class': 'ar-back' }, btn('\u2190 All systems', 'ar-link', function () { view = { at: 'list' }; show(true); })));
    root.appendChild(h('div', { 'class': 'ar-head' }, h('h3', { tabindex: '-1', 'data-focus': true }, s.name + ' ', chip(a)), h('div', { 'class': 'ar-row' }, btn('Edit', 'btn btn-secondary', function () { start(s); }),
      btn('Delete', 'ar-link danger', function () { if (!window.confirm('Delete ' + s.name + ' and its evidence list?')) return; state.systems.splice(state.systems.indexOf(s), 1); store(); view = { at: 'list' }; show(true); say(s.name + ' deleted.'); }))));
    if (s.demo) root.appendChild(h('p', { 'class': 'ar-small', text: 'This is a made-up example.' }));
    if (s.purpose) root.appendChild(h('p', { 'class': 'ar-lead', text: s.purpose }));
    if (t.length) root.appendChild(h('div', { 'class': 'ar-block ar-left' }, h('h4', { text: 'Still to do' }), h('ul', { 'class': 'ar-todo' }, t.map(function (x) { return h('li', { text: x }); })), t.indexOf('Yearly review is overdue') > -1 ? null : btn('Finish the record', 'ar-link', function () { start(s); })));
    if (L) {
      var facts = [['Audit', L.audit], ['Impact assessment', L.aiia], ['Who oversees it', L.body], ['Next review', a.settled && s.reviewed ? 'By ' + nice(yearOn(s.reviewed)) + ', or sooner if it changes' : 'Set when the level is settled']];
      root.appendChild(h('dl', { 'class': 'ar-facts' }, facts.map(function (f) { return h('div', null, h('dt', { text: f[0] }), h('dd', { text: f[1] })); })));
      if (a.settled) root.appendChild(h('p', { 'class': 'ar-small' }, 'Last reviewed ' + nice(s.reviewed) + '. ', btn('I reviewed it today', 'ar-link', function () { s.reviewed = now(); s.history.push({ on: s.reviewed, text: 'Reviewed with no change. Level ' + L.name + ', score ' + a.total + ' of 32.' }); s.history = s.history.slice(-30); store(); show(true); say('Review recorded.'); })));
      var tally = function () { var c = count(evidence(s, a)); ready.textContent = ''; ready.appendChild(h('b', { text: c.ready + ' of ' + c.need })); ready.appendChild(h('span', { text: 'ready' })); };
      root.appendChild(h('div', { 'class': 'ar-head' }, h('h3', { text: 'Evidence for this level' }), ready)); tally();
      if (!a.settled) root.appendChild(h('p', { 'class': 'ar-small', text: 'This list may change, because the level isn\u2019t settled yet.' }));
      root.appendChild(h('div', { 'class': 'ar-ev' }, groups.map(function (g) {
        return h('section', { 'class': g.must ? null : 'opt' }, h('h4', null, g.area, g.must ? null : h('small', { text: 'Recommended at this level' })), g.items.map(function (i) {
          var id = 'arev-' + i.id, rec = function () { return s.evidence[i.id] || (s.evidence[i.id] = { ok: false, at: 0, where: '' }); };
          var stale = i.stale ? h('small', { 'class': 'ar-stale', text: 'Check this again. The level changed after you ticked it.' }) : null;
          return h('div', { 'class': 'ar-item' }, h('label', { 'class': 'ar-tick', 'for': id }, h('input', { type: 'checkbox', id: id, checked: i.ready, onchange: function (e) { var r = rec(); r.ok = e.target.checked; r.at = i.at; if (stale) stale.remove(); store(); tally(); } }), h('span', null, i.text, stale)),
            h('input', { type: 'text', 'class': 'ar-where', maxlength: 300, value: i.where, placeholder: 'Where is it kept?', 'aria-label': 'Where it is kept: ' + i.text, autocomplete: 'off', oninput: function (e) { rec().where = e.target.value; store(); } }));
        }), h('p', { 'class': 'ar-ref', text: 'Guidelines, section ' + g.ref }));
      })));
    }
    if (s.history.length) root.appendChild(h('details', { 'class': 'ar-hist' }, h('summary', { text: 'History' }), h('ul', null, s.history.slice().reverse().map(function (x) { return h('li', null, h('b', { text: nice(x.on) }), ' ' + x.text); }))));
  }

  /* ---------- printed copy ---------- */
  function printAll() {
    var today = now(), sum = summary(state, today), n = sum.total; printBox.textContent = '';
    var th = function (x) { return h('th', { text: x }); }, td = function (x) { return h('td', { text: x || '\u2013', 'class': /^(Ready|Missing|Recommended|\d+ of \d+)$/.test(x) ? 'nw' : null }); };
    printBox.appendChild(h('h1', { text: 'AI audit register' }));
    printBox.appendChild(h('p', { text: 'Printed on ' + nice(today) + '. ' + sum.settled + ' of ' + n + ' AI systems have an owner and a settled risk level (' + pct(sum.settled, n) + '). Before: ' + (state.beforeSet && n ? Math.min(state.before, n) + ' of ' + n : 'not recorded') + '. Target: ' + (state.target ? state.target + '%' : 'to be agreed') + '. Independent audits needed: ' + sum.audits + '. Evidence ready: ' + sum.ready + ' of ' + sum.need + '.' }));
    if (state.systems.some(function (s) { return s.demo; })) printBox.appendChild(h('p', null, h('b', { text: 'This copy includes made-up examples.' })));
    printBox.appendChild(h('table', null, h('thead', null, h('tr', null, ['System', 'Owner', 'Level', 'Audit', 'Evidence', 'Still to do'].map(th))), h('tbody', null, state.systems.map(function (s) {
      var a = assess(s), c = count(evidence(s, a));
      return h('tr', null, td(s.name + (s.demo ? ' (made-up example)' : '')), td(s.owner), td(a.out ? 'Outside' : a.level ? LEVELS[a.level].name + ', ' + a.total + '/32' + (a.settled ? '' : ', not settled') : 'Not scored'), td(a.level ? LEVELS[a.level].audit : ''), td(a.level ? c.ready + ' of ' + c.need : ''), td(todo(s, a, today).join('; ')));
    }))));
    state.systems.forEach(function (s) {
      var a = assess(s), L = LEVELS[a.level], sec = h('section', null, h('h2', { text: s.name + (s.demo ? ' (made-up example)' : '') }));
      sec.appendChild(h('p', { text: [s.purpose, 'Owner: ' + (s.owner || 'none yet'), 'Stage: ' + s.stage, s.model && 'Model or supplier: ' + s.model, s.users && 'Used by: ' + s.users, s.data && 'Data: ' + s.data].filter(Boolean).join('. ') + '.' }));
      if (a.out) sec.appendChild(h('p', { text: 'Outside the guidelines: ' + SCOPES.filter(function (o) { return o[0] === s.scope; })[0][1] + '. ' + s.scopeWhy }));
      else {
        sec.appendChild(h('table', null, h('thead', null, h('tr', null, ['Risk factor', 'Score', 'Answer', 'Reason'].map(th))), h('tbody', null, FACTORS.map(function (f) { var v = s.scores[f[0]]; return h('tr', null, td(f[1]), td(v === undefined ? '' : String(score(v))), td(v === undefined ? 'Not answered' : v === 'u' ? 'Not sure' : f[3][v - 1][0]), td(s.whys[f[0]])); }))));
        if (L) sec.appendChild(h('p', null, h('b', { text: L.name + ', ' + a.total + ' of 32' + (a.settled ? '. ' : ', not settled. ') }), L.audit + '. Impact assessment: ' + L.aiia.toLowerCase() + '.' + (a.settled ? ' Reviewed ' + nice(s.reviewed) + ', next review by ' + nice(yearOn(s.reviewed)) + '.' : '')));
        if (a.active.length) sec.appendChild(h('p', { text: 'Reasons to consider a higher level: ' + a.active.map(reasonText).join('; ') + '.' + (a.asks && !a.needsDecision ? ' Decision: ' + (a.level > a.base ? 'raised to ' : 'kept at ') + LEVELS[a.level].name + '. ' + s.decision.why + '. Approved by ' + s.decision.by + '.' : '') }));
        if (L) sec.appendChild(h('table', null, h('thead', null, h('tr', null, ['Evidence', 'Status', 'Where it is kept'].map(th))), h('tbody', null, evidence(s, a).reduce(function (r, g) { return r.concat(g.items.map(function (i) { return h('tr', null, td(g.area + ': ' + i.text), td(i.ready ? 'Ready' : g.must ? 'Missing' : 'Recommended'), td(i.where)); })); }, []))));
      }
      if (s.history.length) sec.appendChild(h('p', { text: 'History: ' + s.history.map(function (x) { return nice(x.on) + ', ' + x.text; }).join(' ') }));
      printBox.appendChild(sec);
    });
    printBox.appendChild(h('p', { text: 'Made with the free AI Audit Register at sdadvisory.in. It is a self-assessment based on CERT-In\u2019s AI Security Auditing Guidelines, version 1.0, 4 November 2026. It is not an audit, a certificate or an assessment by SD Advisory. An auditor can set a different level.' }));
  }
  window.addEventListener('beforeprint', printAll);
  window.addEventListener('beforeunload', function (e) { if (dirty || (!canSave && state.systems.length)) { e.preventDefault(); e.returnValue = ''; } });
  /* the same register open in two tabs: take the newer copy, unless a record is being edited here */
  window.addEventListener('storage', function (e) { if (e.key !== KEY || view.at === 'edit') return; try { state = load(JSON.parse(e.newValue || 'null')); } catch (x) { return; } show(false); });
  show(false);
})();
