import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { examples } from '../src/examples.js';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

test('ships at least three example payloads that cover different repair paths', () => {
  assert.ok(examples.length >= 3);
  assert.ok(examples.some((item) => item.label === 'Comments and trailing comma'));
  assert.ok(examples.some((item) => item.label === 'Smart quotes headline blob'));
  assert.ok(examples.some((item) => item.label === 'Array with mixed key issues'));
});

test('example buttons use descriptive labels instead of numbered names', () => {
  const html = readFileSync(new URL('index.html', `file://${projectRoot}/`), 'utf8');

  assert.match(html, />Load comments and trailing comma example<\/button>/);
  assert.match(html, />Load smart quotes headline example<\/button>/);
  assert.match(html, />Load array key repair example<\/button>/);
  assert.doesNotMatch(html, />Load example [123]<\/button>/);
});
