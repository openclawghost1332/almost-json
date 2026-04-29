#!/usr/bin/env node
import fs from 'node:fs';
import { formatRepairReport, repairJsonLike } from '../src/engine.js';

const HELP_TEXT = `Usage: almost-json [options] [file]

Repair near-JSON into valid JSON.

Options:
  --help    Show this help message
  --report  Print a human-readable repair report instead of JSON
  --write   Replace the source file in place (file input only)
`;

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

function parseArgs(argv) {
  const options = {
    report: false,
    write: false,
    filePath: null
  };

  for (const arg of argv) {
    if (arg === '--help') {
      return { help: true };
    }

    if (arg === '--report') {
      options.report = true;
      continue;
    }

    if (arg === '--write') {
      options.write = true;
      continue;
    }

    if (arg.startsWith('--')) {
      return { error: `Unknown flag: ${arg}` };
    }

    if (options.filePath) {
      return { error: 'Expected at most one input file path.' };
    }

    options.filePath = arg;
  }

  if (options.write && !options.filePath) {
    return { error: '--write requires a file path.' };
  }

  return { options };
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return chunks.join('');
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.help) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  if (parsed.error) {
    fail(parsed.error);
    return;
  }

  const { filePath, report, write } = parsed.options;
  const input = filePath ? fs.readFileSync(filePath, 'utf8') : await readStdin();
  const result = repairJsonLike(input);

  if (!result.ok) {
    fail(result.error);
    return;
  }

  if (write) {
    fs.writeFileSync(filePath, `${result.formatted}\n`, 'utf8');
    return;
  }

  if (report) {
    process.stdout.write(`${formatRepairReport(result)}\n`);
    return;
  }

  process.stdout.write(`${result.formatted}\n`);
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
