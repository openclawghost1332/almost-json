import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cliPath = fileURLToPath(new URL('../bin/almost-json.js', import.meta.url));

function runCli(args = [], options = {}) {
  return spawnSync(process.execPath, [cliPath, ...args], {
    input: options.input,
    encoding: 'utf8'
  });
}

test('cli reads stdin and prints pretty JSON by default', () => {
  const result = runCli([], { input: "{ title: 'Almost JSON', }" });

  assert.equal(result.status, 0);
  assert.equal(result.stderr, '');
  assert.equal(result.stdout, '{\n  "title": "Almost JSON"\n}\n');
});

test('cli prints a human-readable repair report with --report', () => {
  const result = runCli(['--report'], { input: "{ title: 'Almost JSON', }" });

  assert.equal(result.status, 0);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /Parse result: valid JSON ready/);
  assert.match(result.stdout, /Repair count: 3/);
  assert.match(result.stdout, /- Quoted bare object keys/);
});

test('cli rewrites a file in place with --write', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'almost-json-'));
  const filePath = path.join(tempDir, 'payload.txt');
  fs.writeFileSync(filePath, "{ title: 'Almost JSON', }\n", 'utf8');

  const result = runCli(['--write', filePath]);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, '');
  assert.equal(fs.readFileSync(filePath, 'utf8'), '{\n  "title": "Almost JSON"\n}\n');
});

test('cli fails loudly on unrecoverable input', () => {
  const result = runCli([], { input: '{ title: }' });

  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Unexpected token|Expected property name/i);
});
