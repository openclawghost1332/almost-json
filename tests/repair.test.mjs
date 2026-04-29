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

test('preserves urls and double-slashes inside quoted strings', () => {
  const result = repairJsonLike(`{
    path: 'http://x',
    note: "keep // inside string"
  }`);

  assert.equal(result.ok, true);
  assert.deepEqual(result.data, {
    path: 'http://x',
    note: 'keep // inside string'
  });
  assert.deepEqual(result.repairs, [
    'Quoted bare object keys',
    'Converted single-quoted strings'
  ]);
});

test('preserves apostrophes inside already-valid double-quoted strings', () => {
  const result = repairJsonLike('{"note": "keep \'quoted\' text"}');

  assert.equal(result.ok, true);
  assert.deepEqual(result.data, {
    note: "keep 'quoted' text"
  });
  assert.deepEqual(result.repairs, []);
});

test('does not quote bare keys inside already-valid double-quoted strings', () => {
  const result = repairJsonLike('{"note":"template {x:1} here"}');

  assert.equal(result.ok, true);
  assert.deepEqual(result.data, {
    note: 'template {x:1} here'
  });
  assert.deepEqual(result.repairs, []);
});

test('removes block comments and reports them distinctly from line comments', () => {
  const result = repairJsonLike('{ /* block */ value: 1 }');

  assert.equal(result.ok, true);
  assert.deepEqual(result.data, { value: 1 });
  assert.deepEqual(result.repairs, [
    'Removed block comments',
    'Quoted bare object keys'
  ]);
});

test('returns a parse error when the payload is still unrecoverable', () => {
  const result = repairJsonLike('{ name: }');

  assert.equal(result.ok, false);
  assert.match(result.error, /Unexpected token|Expected property name/i);
  assert.ok(result.repairs.includes('Quoted bare object keys'));
});
