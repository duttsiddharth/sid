/* Try AUDITOR-IT: three of its tests, run in the visitor's own browser. The file is read here and never sent anywhere.
   run() follows the rules of the AUDITOR-IT engine step for step; both must find the same records in the sample files. */
(function () {
  'use strict';
  var YES = ['yes', 'y', 'true', '1'], NO = ['no', 'n', 'false', '0'], MAX = 200000, SHOW = 25;
  var NUMBER = /^[₹$€£]?\s?(-?(?:\d{1,3}(?:,\d{2,3})*,\d{3}|\d+)(?:\.\d+)?)\s?%?$/, MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  var FORMATS = { 'YYYY-MM-DD': /^(\d{4})-(\d{1,2})-(\d{1,2})$/, 'DD/MM/YYYY': /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, 'MM/DD/YYYY': /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, 'DD-MM-YYYY': /^(\d{1,2})-(\d{1,2})-(\d{4})$/, 'DD-MMM-YYYY': /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/ };

  function norm(h) { return h.trim().toLowerCase().replace(/[-_]/g, ' ').split(/\s+/).join('_'); }
  function say(n) { return n.toLocaleString('en-IN'); }

  function table(text) {
    text = text.replace(/^\uFEFF/, '');
    if (text.indexOf('\u0000') > -1 || text.indexOf('\uFFFD') > -1) throw new Error('This is not a CSV text file. Export it again as CSV (UTF-8).');
    var first = text.split('\n', 1)[0], sep = [',', ';', '\t'].reduce(function (a, b) { return first.split(b).length > first.split(a).length ? b : a; });
    var out = [], row = [], cell = '', quoted = false, line = 1, i = 0, c;
    function end() { row.push(cell.trim()); cell = ''; }
    function close() { end(); if (row.some(Boolean)) out.push({ line: line, cells: row }); row = []; }
    for (; i < text.length; i++) {
      c = text[i];
      if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else { if (c === '\n') line++; cell += c; } }
      else if (c === '"' && !cell) quoted = true;
      else if (c === sep) end();
      else if (c === '\n') { close(); line++; if (out.length > MAX + 1) throw new Error('The file has more than ' + say(MAX) + ' records.'); }
      else if (c !== '\r') cell += c;
    }
    if (quoted) throw new Error('The CSV file has an opening quote without a matching closing quote.');
    if (cell || row.length) close();
    if (out.length > MAX + 1) throw new Error('The file has more than ' + say(MAX) + ' records.');
    if (!out.length) throw new Error('The file is empty or has no heading row.');
    var head = out.shift().cells;
    if (new Set(head.map(norm)).size !== head.length) throw new Error('Two columns have the same heading, so values cannot be assigned reliably.');
    out.forEach(function (r) { if (r.cells.length !== head.length) throw new Error('Line ' + r.line + ' has ' + r.cells.length + ' values but the heading row has ' + head.length + '.'); });
    return { head: head, rows: out };
  }

  function dayOf(v, fmt) {
    var m = FORMATS[fmt].exec(fmt === 'YYYY-MM-DD' ? v.replace('T', ' ').split(' ')[0] : v.split(' ')[0]); if (!m) throw 0;
    var y, mo, d;
    if (fmt === 'YYYY-MM-DD') { y = +m[1]; mo = +m[2]; d = +m[3]; } else if (fmt === 'MM/DD/YYYY') { mo = +m[1]; d = +m[2]; y = +m[3]; } else { d = +m[1]; mo = fmt === 'DD-MMM-YYYY' ? MONTHS.indexOf(m[2].toLowerCase()) + 1 : +m[2]; y = +m[3]; }
    var t = new Date(Date.UTC(y, mo - 1, d)); if (t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) throw 0;
    return t.getTime() / 864e5;
  }
  function parse(v, kind, fmt) {
    if (kind === 'text') return v;
    if (v === '') return null;
    if (kind === 'date') return dayOf(v, fmt);
    if (kind === 'yes_no') { var l = v.toLowerCase(); if (YES.indexOf(l) > -1) return true; if (NO.indexOf(l) > -1) return false; throw 0; }
    var n = NUMBER.exec(v.trim()); if (!n) throw 0; return parseFloat(n[1].replace(/,/g, ''));
  }
  function fold(v) { return typeof v === 'string' ? v.toLowerCase() : v; }
  function empty(v) { return v === null || v === undefined || v === ''; }

  function holds(c, r, s) {
    if (c.all) return c.all.every(function (x) { return holds(x, r, s); });
    if (c.any) return c.any.some(function (x) { return holds(x, r, s); });
    if (c.none) return !c.none.some(function (x) { return holds(x, r, s); });
    var a = r[c.field], b;
    if (c.op === 'blank') return empty(a);
    if (c.op === 'not_blank') return !empty(a);
    if (c.op === 'is_yes') return a === true;
    if (c.op === 'is_no') return a === false;
    /* Missing operands are not evidence of inequality or non-membership. */
    if (empty(a)) return false;
    b = c.parameter ? s.limits[c.parameter] : c.other_field ? r[c.other_field] : c.value;
    if (c.op === 'in' || c.op === 'not_in') {
      if (!s.context || !Array.isArray(s.context[c.context])) throw new Error('unknown rule context ' + c.context);
      return (s.context[c.context].map(fold).indexOf(fold(a)) > -1) === (c.op === 'in');
    }
    if (c.op === 'older_than_days') {
      if (b === undefined || b === null || !Number.isFinite(Number(b))) throw new Error('missing or invalid rule parameter ' + c.parameter);
      return s.asOf - a > b;
    }
    if (c.op === 'more_than_days_after') {
      if (b === undefined || b === null || !Number.isFinite(Number(b))) throw new Error('missing or invalid rule parameter ' + c.parameter);
      return a - r[c.other_field] > b;
    }
    if (empty(b)) return false;
    if (c.op === 'equals') return fold(a) === fold(b);
    if (c.op === 'not_equals') return fold(a) !== fold(b);
    if (c.op === 'less_than') return a < b;
    if (c.op === 'greater_than') return a > b;
    throw new Error('unknown rule ' + c.op);
  }

  function validateSpec(spec) {
    function invalid(message) { throw new Error('Invalid audit specification: ' + message + '.'); }
    if (!spec || !spec.input || !Array.isArray(spec.input.columns) || !spec.input.columns.length) invalid('input.columns must be a non-empty array');
    var columns = Object.create(null), parameters = Object.create(null), rules = Object.create(null);
    spec.input.columns.forEach(function (c) {
      if (!c || typeof c.name !== 'string' || !/^[a-z][a-z0-9_]*$/i.test(c.name)) invalid('every column needs a valid name');
      if (columns[c.name]) invalid('duplicate column ' + c.name);
      if (['text', 'number', 'date', 'yes_no'].indexOf(c.type) < 0) invalid('unsupported type for column ' + c.name);
      if (c.values && (!Array.isArray(c.values) || c.values.some(function (v) { return typeof v !== 'string'; }))) invalid('values for ' + c.name + ' must be strings');
      columns[c.name] = true;
    });
    if (!columns[spec.input.record_key]) invalid('record_key must name a declared column');
    (spec.parameters || []).forEach(function (p) {
      if (!p || typeof p.name !== 'string' || parameters[p.name]) invalid('parameter names must be present and unique');
      if (![p.default, p.minimum, p.maximum].every(Number.isFinite) || p.minimum > p.maximum || p.default < p.minimum || p.default > p.maximum) invalid('invalid bounds or default for parameter ' + p.name);
      parameters[p.name] = true;
    });
    function condition(c, path) {
      if (!c || typeof c !== 'object' || Array.isArray(c)) invalid(path + ' must be a condition object');
      var groups = ['all', 'any', 'none'].filter(function (k) { return Object.prototype.hasOwnProperty.call(c, k); });
      if (groups.length) {
        if (groups.length !== 1 || !Array.isArray(c[groups[0]]) || !c[groups[0]].length) invalid(path + ' must contain one non-empty all/any/none group');
        c[groups[0]].forEach(function (x, i) { condition(x, path + '.' + groups[0] + '[' + i + ']'); });
        return;
      }
      if (typeof c.field !== 'string' || !columns[c.field]) invalid(path + ' references unknown field ' + c.field);
      var simple = ['blank', 'not_blank', 'is_yes', 'is_no'];
      var compare = ['equals', 'not_equals', 'less_than', 'greater_than', 'more_than_days_after'];
      if (simple.indexOf(c.op) > -1) return;
      if (compare.indexOf(c.op) < 0 && ['older_than_days', 'in', 'not_in'].indexOf(c.op) < 0) invalid(path + ' uses unknown operator ' + c.op);
      var sources = ['value', 'other_field', 'parameter'].filter(function (k) { return Object.prototype.hasOwnProperty.call(c, k); });
      if (c.op === 'more_than_days_after') {
        if (!c.parameter || !parameters[c.parameter] || !c.other_field || !columns[c.other_field]) invalid(path + ' more_than_days_after requires a declared other_field and parameter');
        return;
      }
      if (c.op === 'in' || c.op === 'not_in') {
        if (typeof c.context !== 'string' || !spec.context || !Array.isArray(spec.context[c.context])) invalid(path + ' references an unknown context ' + c.context);
        return;
      }
      if (sources.length !== 1) invalid(path + ' must have exactly one comparison value, other_field or parameter');
      if (c.other_field && !columns[c.other_field]) invalid(path + ' references unknown field ' + c.other_field);
      if (c.parameter && !parameters[c.parameter]) invalid(path + ' references unknown parameter ' + c.parameter);
      if (c.op === 'older_than_days' && !c.parameter) invalid(path + ' older_than_days requires a parameter');
      if (c.op === 'more_than_days_after' && (!c.parameter || !c.other_field)) invalid(path + ' more_than_days_after requires an other_field and parameter');
    }
    if (spec.population && spec.population.where) condition(spec.population.where, 'population.where');
    if (!Array.isArray(spec.rules)) invalid('rules must be an array');
    spec.rules.forEach(function (r, i) {
      if (!r || typeof r.code !== 'string' || rules[r.code]) invalid('rule codes must be present and unique');
      if (['Critical', 'High', 'Medium', 'Low', 'Observation'].indexOf(r.severity) < 0) invalid('unsupported severity for rule ' + r.code);
      rules[r.code] = true;
      condition(r.when, 'rules[' + i + '].when');
    });
    (spec.measures || []).forEach(function (m, i) {
      if (!m || !m.where) invalid('measures[' + i + '] needs a where condition');
      condition(m.where, 'measures[' + i + '].where');
      if (m.of) condition(m.of, 'measures[' + i + '].of');
    });
  }

  /* s: {asOf, limits, format, count, columns: {expected: heading in the file}} */
  function run(spec, text, s) {
    validateSpec(spec);
    var t = table(text), by = {}, at = {}, missing = [];
    t.head.forEach(function (h, i) { by[norm(h)] = i; });
    spec.input.columns.forEach(function (c) { var i = s.columns && s.columns[c.name] ? t.head.indexOf(s.columns[c.name]) : by[c.name]; if (i === undefined || i < 0) missing.push(c); else at[c.name] = i; });
    if (missing.length) return { outcome: 'columns', missing: missing, head: t.head };
    var opt = Object.assign({}, s, { context: spec.context, asOf: dayOf(s.asOf, 'YYYY-MM-DD') }), key = spec.input.record_key, bad = [], nbad = 0, seen = new Set(), twice = 0, inScope = 0, fails = [], counts = {}, m = (spec.measures || []).map(function () { return [0, 0]; }), minor = {};
    spec.rules.forEach(function (r) { counts[r.code] = 0; minor[r.code] = r.severity === 'Observation'; });
    t.rows.forEach(function (row) {
      var rec = {}, raw = {}, why = '';
      spec.input.columns.forEach(function (c) {
        var v = raw[c.name] = row.cells[at[c.name]];
        try { rec[c.name] = parse(v, c.type, s.format); if (v && c.values && c.values.map(fold).indexOf(fold(v)) < 0) throw 0; }
        catch (e) { why = why || 'Line ' + row.line + ': ' + t.head[at[c.name]] + ' is “' + v.slice(0, 40) + '”, which is ' + (c.values ? 'not one of: ' + c.values.join(', ') : 'not a valid ' + (c.type === 'yes_no' ? 'yes or no' : c.type)) + '.'; }
      });
      Object.keys(spec.derive || {}).forEach(function (k) { rec[k] = raw[k] = spec.derive[k].map(function (f) { return raw[f]; }).join('.'); });
      if (!why && !raw[key]) why = 'Line ' + row.line + ': the ' + spec.input.record_label + ' has no reference.';
      if (why) { nbad++; if (bad.length < 5) bad.push(why); return; }
      if (seen.has(raw[key])) twice++; seen.add(raw[key]);
      if (spec.population.where && !holds(spec.population.where, rec, opt)) return;
      inScope++;
      (spec.measures || []).forEach(function (x, i) { if (!x.of || holds(x.of, rec, opt)) { m[i][1]++; if (holds(x.where, rec, opt)) m[i][0]++; } });
      var codes = spec.rules.filter(function (r) { return holds(r.when, rec, opt); }).map(function (r) { counts[r.code]++; return r.code; });
      if (codes.length) fails.push({ line: row.line, key: raw[key], codes: codes, raw: raw });
    });
    var failed = fails.filter(function (f) { return f.codes.some(function (c) { return !minor[c]; }); }), n = failed.length, what = spec.population.label, label = /^.[A-Z]/.test(what) ? what : what[0].toLowerCase() + what.slice(1), o, why;
    if (n) { o = 'Fail'; why = say(n) + ' of ' + say(inScope) + ' ' + label + ' break at least one rule.' + (nbad ? ' Another ' + say(nbad) + ' records could not be read, so the real number may be higher.' : ''); }
    else if (nbad) { o = 'Inconclusive'; why = say(nbad) + ' records could not be read, so the result cannot be relied on.'; }
    else if (!inScope) { o = 'Inconclusive'; why = 'The file contains no ' + label + ', so nothing was tested.'; }
    else if (s.count != null && s.count !== t.rows.length) { o = 'Inconclusive'; why = 'The file has ' + say(t.rows.length) + ' records but the source system showed ' + say(s.count) + '. Records may be missing.'; }
    else if (twice) { o = 'Inconclusive'; why = say(twice) + ' duplicate record references were found. The population cannot be treated as unique, so a clean result cannot be confirmed.'; }
    else if (s.count == null) { o = 'Warning'; why = 'Nothing failed in ' + say(inScope) + ' ' + label + ', but nobody has confirmed how many records the source system holds. Some may be missing.'; }
    else { o = 'Pass'; why = 'Nothing failed in ' + say(inScope) + ' ' + label + ', and the record count agrees with the source system.'; }
    return { outcome: o, reason: why, records: t.rows.length, population: inScope, exceptions: n, counts: counts, fails: fails, problems: bad, figures: m, head: t.head };
  }
  if (typeof module !== 'undefined') { module.exports = run; return; }
  window.auditorItRun = run;

  /* ---- the page */
  var box = document.getElementById('try'); if (!box) return;
  var $ = function (id) { return document.getElementById(id); }, tests, test, file = null, columns = {};
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function fields(c, out) { ['all', 'any', 'none'].forEach(function (g) { (c[g] || []).forEach(function (x) { fields(x, out); }); }); ['field', 'other_field'].forEach(function (k) { if (c[k] && out.indexOf(c[k]) < 0) out.push(c[k]); }); return out; }

  function limits() {
    var L = $('tryLimits'); L.textContent = '';
    (test.spec.parameters || []).forEach(function (p) {
      var l = el('label', p.label), i = el('input'); i.type = 'number'; i.min = p.minimum; i.max = p.maximum; i.value = p.default; i.name = p.name; i.required = true; l.appendChild(i); L.appendChild(l);
    });
    $('tryLimitsBox').hidden = !(test.spec.parameters || []).length;
  }
  function pick(key) {
    test = tests[key]; file = null; columns = {}; $('tryFile').value = ''; $('tryOwn').hidden = true; $('tryResult').hidden = true; $('tryNeeds').textContent = test.spec.input.columns.map(function (c) { return c.name.replace(/_/g, ' '); }).join(', ') + '.';
    $('tryTemplate').href = 'downloads/templates/auditor-it-' + key.toLowerCase() + '.csv'; $('trySampleName').textContent = say(test.count) + ' made-up records'; limits();
  }
  function values() { var o = {}; $('tryLimits').querySelectorAll('input').forEach(function (i) { var p = test.spec.parameters.filter(function (x) { return x.name === i.name; })[0]; o[i.name] = Math.min(p.maximum, Math.max(p.minimum, Math.round(+i.value) || p.default)); i.value = o[i.name]; }); return o; }

  function go() {
    if (!file) return;
    var r, s = { limits: values(), format: file.own ? $('tryFormat').value : 'YYYY-MM-DD', asOf: file.own ? $('tryDate').value : test.asOf, count: file.own ? ($('tryCount').value === '' ? null : +$('tryCount').value) : test.count, columns: columns };
    try { r = run(test.spec, file.text, s); } catch (e) { r = { outcome: 'Inconclusive', reason: e.message || 'The file could not be read.', problems: [], fails: [] }; }
    paint(r);
  }
  function match(r) {
    $('tryLimitsBox').hidden = true;
    var B = $('tryBody'), f = el('form', null, 'try-match'); $('tryOutcome').textContent = 'Match your headings'; $('tryOutcome').className = 'try-o is-warning';
    $('tryReason').textContent = 'Your file uses other headings for ' + r.missing.length + ' of the ' + test.spec.input.columns.length + ' columns. Say which is which.';
    r.missing.forEach(function (c) { var l = el('label', c.name.replace(/_/g, ' ')), q = el('select'); l.appendChild(el('small', c.description)); q.name = c.name; q.required = true; q.appendChild(new Option('Choose a column', '')); r.head.forEach(function (h) { q.appendChild(new Option(h, h)); }); l.appendChild(q); f.appendChild(l); });
    var b = el('button', 'Run the test', 'btn btn-primary'); b.type = 'submit'; f.appendChild(b); f.addEventListener('submit', function (e) { e.preventDefault(); f.querySelectorAll('select').forEach(function (q) { columns[q.name] = q.value; }); go(); }); B.appendChild(f);
  }
  function paint(r) {
    var R = $('tryResult'), B = $('tryBody'); R.hidden = false; B.textContent = '';
    if (r.outcome === 'columns') match(r);
    else {
      $('tryLimitsBox').hidden = !(test.spec.parameters || []).length; $('tryOutcome').textContent = r.outcome; $('tryOutcome').className = 'try-o is-' + r.outcome.toLowerCase(); $('tryReason').textContent = r.reason;
      (r.problems || []).forEach(function (p) { B.appendChild(el('p', p, 'try-p')); });
      if (r.counts) {
        var t = el('table', null, 'cg-t try-t'), h = t.createTHead().insertRow(), b = t.createTBody(); ['Rule', 'Severity', 'Records'].forEach(function (x) { var c = el('th', x); c.scope = 'col'; h.appendChild(c); });
        test.spec.rules.forEach(function (q) { var row = b.insertRow(), c = el('th', q.title); c.scope = 'row'; row.appendChild(c); row.appendChild(el('td', q.severity)); var n = el('td'); n.appendChild(el('b', say(r.counts[q.code]))); row.appendChild(n); });
        B.appendChild(el('h3', 'Which rules were broken')); B.appendChild(t);
        (test.spec.measures || []).forEach(function (x, i) { var f = r.figures[i]; if (f[1]) B.appendChild(el('p', x.label + ': ' + (100 * f[0] / f[1]).toFixed(1) + '%, ' + say(f[0]) + ' of ' + say(f[1]) + '.', 'try-f')); });
        if (r.fails.length) {
          B.appendChild(el('h3', r.fails.length > SHOW ? 'The first ' + SHOW + ' of ' + say(r.fails.length) + ' records' : 'The records'));
          var ol = el('ul', null, 'try-l');
          r.fails.slice(0, SHOW).forEach(function (f) {
            var li = el('li'), seen = []; li.appendChild(el('b', f.key)); li.appendChild(el('small', 'line ' + f.line));
            f.codes.forEach(function (c) { var q = test.spec.rules.filter(function (x) { return x.code === c; })[0]; li.appendChild(el('span', q.title)); fields(q.when, seen); });
            li.appendChild(el('em', seen.map(function (k) { return k.replace(/_/g, ' ') + ': ' + (f.raw[k] || 'blank'); }).join('; '))); ol.appendChild(li);
          });
          B.appendChild(ol);
        }
      }
    }
    $('tryOutcome').focus({ preventScroll: true });
    R.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  fetch('auditor-it-try.json?v=1').then(function (r) { return r.json(); }).then(function (d) {
    tests = d; pick(box.querySelector('input[name=test]:checked').value); box.classList.add('is-live');
    box.querySelectorAll('input[name=test]').forEach(function (i) { i.addEventListener('change', function () { pick(i.value); }); });
    $('trySample').addEventListener('click', function () { var t = test; fetch('downloads/try/' + t.file).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (x) { if (t !== test) return; file = { text: x, own: false }; columns = {}; $('tryOwn').hidden = true; limits(); go(); }).catch(function () { $('tryError').textContent = 'The sample file did not load. Check your connection and try again.'; }); });
    $('tryFile').addEventListener('change', function () {
      var f = this.files[0]; $('tryError').textContent = ''; if (!f) return;
      if (!/\.(csv|txt)$/i.test(f.name) || f.size > 25 * 1048576) { $('tryError').textContent = 'Choose a CSV file of up to 25 MB.'; this.value = ''; return; }
      f.text().then(function (x) { file = { text: x, own: true }; columns = {}; $('tryOwn').hidden = false; $('tryResult').hidden = true; $('tryDate').focus(); });
    });
    $('tryRun').addEventListener('click', function () { if (!$('tryDate').value) $('tryDate').value = new Date().toLocaleDateString('en-CA'); go(); });
    $('tryAgain').addEventListener('click', go);
  }).catch(function () { $('tryError').textContent = 'The demo did not load. Refresh the page to try again.'; });
})();
