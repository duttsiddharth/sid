'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const run = require('../auditor-it-try.js');

function spec(overrides = {}) {
  return {
    input: {
      record_key: 'id',
      record_label: 'record',
      columns: [{ name: 'id', type: 'text' }, { name: 'status', type: 'text' }]
    },
    population: { label: 'Records' },
    rules: [],
    ...overrides
  };
}

function settings(count = null) {
  return { asOf: '2026-12-31', format: 'YYYY-MM-DD', count, limits: {} };
}

test('rejects an unterminated quoted CSV field', () => {
  assert.throws(
    () => run(spec(), 'id,status\n1,"open', settings()),
    /opening quote without a matching closing quote/
  );
});

test('rejects a CSV exceeding the record limit when the last row has no newline', () => {
  const rows = ['id,status'];
  for (let i = 1; i <= 200001; i++) rows.push(i + ',open');
  assert.throws(
    () => run(spec(), rows.join('\n'), settings()),
    /more than .* records/
  );
});

test('does not treat a missing left operand as not-equal', () => {
  const r = run(spec({
    rules: [{ code: 'R1', severity: 'High', when: { field: 'status', op: 'not_equals', value: 'approved' } }]
  }), 'id,status\n1,', settings(1));
  assert.equal(r.outcome, 'Pass');
  assert.equal(r.counts.R1, 0);
});

test('does not treat a missing right operand as proof of inequality', () => {
  const r = run(spec({
    input: {
      record_key: 'id',
      record_label: 'record',
      columns: [{ name: 'id', type: 'text' }, { name: 'status', type: 'text' }, { name: 'other', type: 'text' }]
    },
    rules: [{ code: 'R1', severity: 'High', when: { field: 'status', op: 'not_equals', other_field: 'other' } }]
  }), 'id,status,other\\n1,open,', settings(1));
  assert.equal(r.outcome, 'Pass');
  assert.equal(r.counts.R1, 0);
});

test('duplicate record references make a clean result inconclusive', () => {
  const r = run(spec(), 'id,status\n1,open\n1,open', settings(2));
  assert.equal(r.outcome, 'Inconclusive');
  assert.match(r.reason, /duplicate record references/);
});

test('a confirmed failure remains Fail even when duplicate references exist', () => {
  const r = run(spec({
    rules: [{ code: 'R1', severity: 'High', when: { field: 'status', op: 'equals', value: 'blocked' } }]
  }), 'id,status\n1,blocked\n1,blocked', settings(2));
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.exceptions, 2);
});

test('rejects a rule that references an undeclared field', () => {
  assert.throws(
    () => run(spec({ rules: [{ code: 'R1', severity: 'High', when: { field: 'unknown', op: 'blank' } }] }), 'id,status\n1,open', settings(1)),
    /references unknown field/
  );
});

test('rejects an unknown comparison operator', () => {
  assert.throws(
    () => run(spec({ rules: [{ code: 'R1', severity: 'High', when: { field: 'status', op: 'approximately', value: 'open' } }] }), 'id,status\n1,open', settings(1)),
    /uses unknown operator/
  );
});

test('rejects a rule that references an undeclared parameter', () => {
  assert.throws(
    () => run(spec({ rules: [{ code: 'R1', severity: 'High', when: { field: 'status', op: 'older_than_days', parameter: 'missing' } }] }), 'id,status\n1,open', settings(1)),
    /unknown parameter/
  );
});

test('rejects duplicate rule codes', () => {
  assert.throws(
    () => run(spec({ rules: [
      { code: 'R1', severity: 'High', when: { field: 'status', op: 'blank' } },
      { code: 'R1', severity: 'Medium', when: { field: 'status', op: 'not_blank' } }
    ] }), 'id,status\n1,open', settings(1)),
    /rule codes must be present and unique/
  );
});

test('all three shipped executable audit specifications validate and execute against a minimal fixture', () => {
  const specs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'auditor-it-try.json'), 'utf8'));
  assert.deepEqual(Object.keys(specs).sort(), ['HUM-01', 'PAM-01', 'SLA-01']);
  for (const [id, entry] of Object.entries(specs)) {
    const columns = entry.spec.input.columns;
    const header = columns.map(c => c.name).join(',');
    const values = columns.map(c => c.name === entry.spec.input.record_key ? 'fixture-1' : '').join(',');
    const result = run(entry.spec, header + '\n' + values, settings(1));
    assert.ok(['Pass', 'Fail', 'Warning', 'Inconclusive'].includes(result.outcome), id + ' should return a valid outcome');
  }
});
