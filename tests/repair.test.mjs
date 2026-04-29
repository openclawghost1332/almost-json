import test from 'node:test';
import assert from 'node:assert/strict';
import { repairJsonLike } from '../src/repair.js';

test('repairs comments, unquoted keys, single quotes, and trailing commas', () => {
  const result = repairJsonLike(`{
    // comment
    name: 'Nik',
    role: 'builder',
  }`);

  assert.equal(result.ok, true);
  assert.equal(result.data.name, 'Nik');
  assert.equal(result.data.role, 'builder');
  assert.deepEqual(result.repairs, [
    'Removed line comments',
    'Quoted bare object keys',
    'Converted single-quoted strings',
    'Removed trailing commas'
  ]);
});

test('normalizes smart quotes before parsing', () => {
  const result = repairJsonLike('{“title”: “Almost JSON”}');

  assert.equal(result.ok, true);
  assert.equal(result.data.title, 'Almost JSON');
  assert.ok(result.repairs.includes('Normalized smart quotes'));
});

test('returns a parse error when the payload is still unrecoverable', () => {
  const result = repairJsonLike('{ name: }');

  assert.equal(result.ok, false);
  assert.match(result.error, /Unexpected token|Expected property name/i);
  assert.ok(result.repairs.includes('Quoted bare object keys'));
});
