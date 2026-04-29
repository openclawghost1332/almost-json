import { examples } from './examples.js';
import { repairJsonLike } from './repair.js';

const sourceInput = document.querySelector('#source-input');
const repairButton = document.querySelector('#repair-button');
const copyButton = document.querySelector('#copy-button');
const repairList = document.querySelector('#repair-list');
const outputPanel = document.querySelector('#output-panel');
const errorPanelWrap = document.querySelector('#error-panel-wrap');
const errorPanel = document.querySelector('#error-panel');
const exampleCaption = document.querySelector('#example-caption');
const statusResult = document.querySelector('#status-result');
const statusRepairs = document.querySelector('#status-repairs');
const statusSize = document.querySelector('#status-size');
const exampleButtons = [...document.querySelectorAll('[data-example-index]')];

function renderRepairs(repairs) {
  repairList.innerHTML = '';

  if (!repairs.length) {
    const item = document.createElement('li');
    item.className = 'placeholder';
    item.textContent = 'No repairs needed. Payload was already valid JSON.';
    repairList.append(item);
    return;
  }

  repairs.forEach((repair) => {
    const item = document.createElement('li');
    item.textContent = repair;
    repairList.append(item);
  });
}

function setStatus(result) {
  statusRepairs.textContent = String(result.repairs.length);
  statusSize.textContent = `${result.formatted.length} chars`;
  statusResult.classList.remove('is-success', 'is-error');

  if (result.ok) {
    statusResult.textContent = 'Valid JSON ready';
    statusResult.classList.add('is-success');
    return;
  }

  statusResult.textContent = 'Still not parseable';
  statusResult.classList.add('is-error');
}

function renderResult(result) {
  setStatus(result);
  renderRepairs(result.repairs);
  outputPanel.textContent = result.formatted || '// No valid JSON yet.';

  if (result.ok) {
    errorPanelWrap.classList.add('is-hidden');
    errorPanel.textContent = '';
    return;
  }

  errorPanelWrap.classList.remove('is-hidden');
  errorPanel.textContent = result.error;
}

function runRepair() {
  const result = repairJsonLike(sourceInput.value);
  renderResult(result);
}

function loadExample(index) {
  const example = examples[index];
  if (!example) return;

  sourceInput.value = example.payload;
  exampleCaption.textContent = `${example.label}: ${example.caption}`;
  runRepair();
}

async function copyOutput() {
  const output = outputPanel.textContent || '';
  if (!output.trim() || output.startsWith('//')) {
    return;
  }

  try {
    await navigator.clipboard.writeText(output);
    copyButton.textContent = 'Copied';
  } catch {
    copyButton.textContent = 'Copy failed';
  }

  window.setTimeout(() => {
    copyButton.textContent = 'Copy JSON';
  }, 1200);
}

repairButton.addEventListener('click', runRepair);
copyButton.addEventListener('click', copyOutput);
sourceInput.addEventListener('input', () => {
  statusResult.textContent = 'Editing…';
  statusResult.classList.remove('is-success', 'is-error');
});

exampleButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const index = Number(button.dataset.exampleIndex);
    loadExample(index);
  });
});

loadExample(0);
