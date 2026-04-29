import test from 'node:test';
import assert from 'node:assert/strict';
import { examples } from '../src/examples.js';

test('ships at least three example payloads that cover different repair paths', () => {
  assert.ok(examples.length >= 3);
  assert.ok(examples.some((item) => item.label === 'Comments and trailing comma'));
  assert.ok(examples.some((item) => item.label === 'Smart quotes headline blob'));
  assert.ok(examples.some((item) => item.label === 'Array with mixed key issues'));
});
