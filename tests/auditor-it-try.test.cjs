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
  }), 'id,status,other\n1,open,', settings(1));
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

test('all shipped executable audit specifications validate and execute against a minimal fixture', () => {
  const specs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'auditor-it-try.json'), 'utf8'));
  assert.deepEqual(Object.keys(specs).sort(), ['HUM-01', 'JML-01', 'JML-02', 'PAM-01', 'REV-01', 'SLA-01', 'SOD-01']);
  for (const [id, entry] of Object.entries(specs)) {
    const columns = entry.spec.input.columns;
    const header = columns.map(c => c.name).join(',');
    const values = columns.map(c => c.name === entry.spec.input.record_key ? 'fixture-1' : '').join(',');
    const result = run(entry.spec, header + '\n' + values, settings(1));
    assert.ok(['Pass', 'Fail', 'Warning', 'Inconclusive'].includes(result.outcome), id + ' should return a valid outcome');
  }
});

const jml = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'auditor-it-try.json'), 'utf8'))['JML-01'].spec;
const jmlColumns = jml.input.columns.map(c => c.name);
const jmlBase = {
  request_id: 'REQ-1001',
  user: 'alex',
  system: 'Finance',
  status: 'granted',
  role_requested: 'analyst',
  role_granted: 'analyst',
  approver: 'manager',
  approved_on: '2026-11-20',
  granted_by: 'service-desk',
  granted_on: '2026-11-21'
};
function runJml(overrides = {}) {
  const record = { ...jmlBase, ...overrides };
  const csv = jmlColumns.join(',') + '\n' + jmlColumns.map(k => record[k]).join(',');
  return run(jml, csv, settings(1));
}

test('JML-01 passes a correctly approved and provisioned access request', () => {
  const r = runJml();
  assert.equal(r.outcome, 'Pass');
  assert.deepEqual(r.counts, { J1: 0, J2: 0, J3: 0, J4: 0, J5: 0 });
});

test('JML-01 detects a granted request with no approver or approval date', () => {
  const r = runJml({ approver: '', approved_on: '' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.J1, 1);
});

test('JML-01 detects self-approved access', () => {
  const r = runJml({ approver: 'alex' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.J2, 1);
});

test('JML-01 detects access granted before approval', () => {
  const r = runJml({ approved_on: '2026-11-22', granted_on: '2026-11-21' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.J3, 1);
});

test('JML-01 detects a granted role that differs from the requested role', () => {
  const r = runJml({ role_granted: 'administrator' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.J4, 1);
});

test('JML-01 detects an approver who also provisioned the access', () => {
  const r = runJml({ granted_by: 'manager' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.J5, 1);
});

test('JML-01 excludes pending requests from the granted-access population', () => {
  const r = runJml({ status: 'pending' });
  assert.equal(r.outcome, 'Inconclusive');
  assert.equal(r.population, 0);
});

const jml2 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'auditor-it-try.json'), 'utf8'))['JML-02'].spec;
const jml2Columns = jml2.input.columns.map(c => c.name);
const jml2Base = {
  account_id: 'ACC-2001',
  person: 'Taylor',
  system: 'Finance',
  left_on: '2026-11-20',
  account_status: 'disabled',
  disabled_on: '2026-11-22',
  last_sign_in: '2026-11-20'
};
function runJml2(overrides = {}) {
  const record = { ...jml2Base, ...overrides };
  const csv = jml2Columns.join(',') + '\n' + jml2Columns.map(k => record[k]).join(',');
  return run(jml2, csv, { ...settings(1), limits: { disable_days: 3 } });
}

test('JML-02 passes an account disabled within the allowed window with no post-exit sign-in', () => {
  const r = runJml2();
  assert.equal(r.outcome, 'Pass');
  assert.deepEqual(r.counts, { L1: 0, L2: 0, L3: 0, L4: 0 });
});

test('JML-02 detects an account still enabled after the three-day window', () => {
  const r = runJml2({ account_status: 'enabled', disabled_on: '' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.L1, 1);
});

test('JML-02 detects sign-in after the leaving date', () => {
  const r = runJml2({ last_sign_in: '2026-11-21' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.L2, 1);
});

test('JML-02 detects deactivation more than three calendar days after leaving', () => {
  const r = runJml2({ disabled_on: '2026-11-24' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.L3, 1);
});

test('JML-02 accepts deactivation exactly three calendar days after leaving', () => {
  const r = runJml2({ disabled_on: '2026-11-23' });
  assert.equal(r.outcome, 'Pass');
  assert.equal(r.counts.L3, 0);
});

test('JML-02 detects a disabled account without a deactivation date', () => {
  const r = runJml2({ disabled_on: '' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.L4, 1);
});

test('JML-02 does not flag an enabled account within the three-day grace period', () => {
  const r = runJml2({ left_on: '2026-12-30', account_status: 'enabled', disabled_on: '' });
  assert.equal(r.outcome, 'Pass');
  assert.equal(r.counts.L1, 0);
});

const rev1 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'auditor-it-try.json'), 'utf8'))['REV-01'].spec;
const rev1Columns = rev1.input.columns.map(c => c.name);
const rev1Base = {
  item_id: 'REV-3001',
  user: 'alex',
  system: 'Finance',
  reviewer: 'manager',
  due_on: '2026-11-20',
  reviewed_on: '2026-11-19',
  decision: 'keep',
  removed_on: ''
};
function runRev1(overrides = {}) {
  const record = { ...rev1Base, ...overrides };
  const csv = rev1Columns.join(',') + '\n' + rev1Columns.map(k => record[k]).join(',');
  return run(rev1, csv, { ...settings(1), limits: { overdue_days: 0, removal_days: 5 } });
}

test('REV-01 passes an on-time review with a valid independent decision', () => {
  const r = runRev1();
  assert.equal(r.outcome, 'Pass');
  assert.deepEqual(r.counts, { A1: 0, A2: 0, A3: 0, A4: 0, A5: 0 });
});

test('REV-01 detects a review that remains incomplete after its due date', () => {
  const r = runRev1({ reviewed_on: '', due_on: '2026-11-20' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.A1, 1);
});

test('REV-01 detects a reviewer reviewing their own access', () => {
  const r = runRev1({ reviewer: 'alex' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.A2, 1);
});

test('REV-01 detects a removal decision not actioned within five days', () => {
  const r = runRev1({ decision: 'remove', reviewed_on: '2026-11-20', removed_on: '' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.A3, 1);
});

test('REV-01 accepts removal exactly five calendar days after the review', () => {
  const r = runRev1({ decision: 'remove', reviewed_on: '2026-12-26', removed_on: '2026-12-31' });
  assert.equal(r.outcome, 'Pass');
  assert.equal(r.counts.A3, 0);
});

test('REV-01 detects a completed review with no decision', () => {
  const r = runRev1({ decision: '', reviewed_on: '2026-11-19' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.A4, 1);
});

test('REV-01 detects a review completed after its due date', () => {
  const r = runRev1({ due_on: '2026-11-18', reviewed_on: '2026-11-20' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.A5, 1);
});

const sod1 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'auditor-it-try.json'), 'utf8'))['SOD-01'].spec;
const sod1Columns = sod1.input.columns.map(c => c.name);
const sod1Base = {
  user_id: 'user-410',
  system: 'ERP',
  create_supplier: 'no',
  create_payment: 'no',
  approve_payment: 'no',
  develop_code: 'no',
  deploy_code: 'no',
  exception_approved_by: 'control-owner',
  exception_expires_on: '2027-01-30'
};
function runSod1(overrides = {}) {
  const record = { ...sod1Base, ...overrides };
  const csv = sod1Columns.join(',') + '\n' + sod1Columns.map(k => record[k]).join(',');
  return run(sod1, csv, { ...settings(1), limits: { exception_grace_days: 0 } });
}

test('SOD-01 passes a user profile with no conflicting duties', () => {
  const r = runSod1();
  assert.equal(r.outcome, 'Pass');
  assert.deepEqual(r.counts, { S1: 0, S2: 0, S3: 0, S4: 0, S5: 0 });
});

test('SOD-01 detects the ability to create and approve payments without an exception', () => {
  const r = runSod1({ create_payment: 'yes', approve_payment: 'yes', exception_approved_by: '' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.S1, 1);
});

test('SOD-01 detects supplier creation combined with payment approval', () => {
  const r = runSod1({ create_supplier: 'yes', approve_payment: 'yes', exception_approved_by: '' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.S2, 1);
});

test('SOD-01 detects combined development and deployment rights', () => {
  const r = runSod1({ develop_code: 'yes', deploy_code: 'yes', exception_approved_by: '' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.S3, 1);
});

test('SOD-01 detects a user approving their own exception', () => {
  const r = runSod1({ exception_approved_by: 'user-410' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.S4, 1);
});

test('SOD-01 detects an expired approved exception', () => {
  const r = runSod1({ exception_expires_on: '2026-12-30' });
  assert.equal(r.outcome, 'Fail');
  assert.equal(r.counts.S5, 1);
});

test('SOD-01 allows a conflicting role combination when a valid future-dated exception is recorded', () => {
  const r = runSod1({ create_payment: 'yes', approve_payment: 'yes', exception_approved_by: 'independent-owner' });
  assert.equal(r.outcome, 'Pass');
  assert.equal(r.counts.S1, 0);
});

