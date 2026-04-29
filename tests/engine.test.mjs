import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRepairReport, repairJsonLike } from '../src/engine.js';

test('repairJsonLike returns structured success details', () => {
  const result = repairJsonLike(`{
    // comment
    title: 'Almost JSON',
  }`);

  assert.equal(result.ok, true);
  assert.deepEqual(result.data, { title: 'Almost JSON' });
  assert.equal(result.formatted, '{\n  "title": "Almost JSON"\n}');
  assert.deepEqual(result.repairs, [
    'Removed line comments',
    'Quoted bare object keys',
    'Converted single-quoted strings',
    'Removed trailing commas'
  ]);
});

test('formatRepairReport summarizes parse status and repair trail for success', () => {
  const report = formatRepairReport({
    ok: true,
    repairs: ['Normalized smart quotes', 'Removed trailing commas'],
    formatted: '{\n  "title": "Almost JSON"\n}'
  });

  assert.equal(report, [
    'Parse result: valid JSON ready',
    'Repair count: 2',
    'Repairs:',
    '- Normalized smart quotes',
    '- Removed trailing commas',
    'Output size: 28 chars'
  ].join('\n'));
});

test('formatRepairReport includes error details for unrecoverable input', () => {
  const report = formatRepairReport({
    ok: false,
    error: 'Unexpected token } in JSON at position 10',
    repairs: ['Quoted bare object keys'],
    formatted: ''
  });

  assert.equal(report, [
    'Parse result: still not parseable',
    'Repair count: 1',
    'Repairs:',
    '- Quoted bare object keys',
    'Output size: 0 chars',
    'Error: Unexpected token } in JSON at position 10'
  ].join('\n'));
});
