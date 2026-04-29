import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('README documents browser usage, local development, and CLI workflows', () => {
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(readme, /Almost JSON/);
  assert.match(readme, /browser/i);
  assert.match(readme, /npm test/);
  assert.match(readme, /stdin/i);
  assert.match(readme, /--report/);
  assert.match(readme, /--write/);
  assert.match(readme, /share the same engine/i);
});
