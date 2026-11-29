'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');
const DATA = path.join(TRAINER, 'data');
const pageHtml = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
const recallPanel = pageHtml.split('<section id="limits-view-recall"', 2)[1].split('</section>', 1)[0];
const recallButtons = Array.from(recallPanel.matchAll(/<button\b[^>]*\bid="([^"]+)"/g), (match) => match[1]);
assert.strictEqual(recallButtons[recallButtons.length - 1], 'limits-recall-next', 'Следующая must be the last button in the recall view');
assert(pageHtml.includes('for="limits-recall-input"'), 'The answer input needs an accessible label');
const elements = new Map();
const listeners = {};
const pickerConfigs = [];
const storage = {};
const eventListeners = Object.create(null);
const emittedMistakeEvents = [];
let renderCount = 0;
class MockCustomEvent {
  constructor(type, options) { this.type = type; this.detail = options && options.detail; }
}

function node(id) {
  if (!elements.has(id)) elements.set(id, {
    id, value: '', innerHTML: '', textContent: '', hidden: false, disabled: false, readOnly: false,
    addEventListener(type, fn) { listeners[id + ':' + type] = fn; },
    setAttribute(name, value) { this[name] = value; }
  });
  return elements.get(id);
}

const document = {};
const window = {
  localStorage: {
    getItem(key) { return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null; },
    setItem(key, value) { storage[key] = String(value); }
  },
  confirm() { return true; },
  CustomEvent: MockCustomEvent,
  addEventListener(type, callback) { (eventListeners[type] || (eventListeners[type] = [])).push(callback); },
  dispatchEvent(event) { emittedMistakeEvents.push(event); (eventListeners[event.type] || []).forEach((callback) => callback(event)); },
  MathLabChapterPicker: { attach(config) { pickerConfigs.push(config); return { destroy() {} }; } },
  renderMathInElement() { renderCount += 1; }
};
const context = { window, document, console, Math };
vm.createContext(context);
for (const file of ['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js']) {
  vm.runInContext(fs.readFileSync(path.join(DATA, file), 'utf8'), context, { filename: file });
}
vm.runInContext(fs.readFileSync(path.join(TRAINER, 'recall.js'), 'utf8'), context, { filename: 'recall.js' });
const root = { querySelector(selector) { return node(String(selector).replace(/^#/, '')); } };
const controller = window.MathLabLimitsRecall.attach({ root, data: window.MathLabLimitsData });
const click = (id) => listeners[id + ':click']();

assert.strictEqual(controller.getItems().length, 104, 'All notes cards must be used for recall');
assert.strictEqual(controller.getState().total, 104);
assert.strictEqual(controller.getState().queued, 103);
assert.strictEqual(node('limits-recall-question-filter').innerHTML.match(/<option/g).length, 24, 'Question filter must include all 23 exam questions');
assert.strictEqual(pickerConfigs[0].sections.length, 17);
assert.strictEqual(node('limits-recall-next').disabled, false);

const skippedId = controller.getState().currentId;
click('limits-recall-next');
assert.strictEqual(controller.getState().skipped, 1, 'Next advances without marking a card learned');
assert.strictEqual(controller.getState().currentId === skippedId, false, 'Next must move to another card');
assert.strictEqual(storage['mathlab-limits-recall-v1'], undefined, 'Skipping must not persist a learned mark');

click('limits-recall-check');
assert.strictEqual(node('limits-recall-result').hidden, false, 'Check reveals the canonical formulation');
assert.strictEqual(node('limits-recall-input').readOnly, true, 'Input becomes read-only after checking');
assert.strictEqual(node('limits-recall-check').hidden, true, 'Check button hides after checking');
assert(renderCount >= 1, 'The revealed formulation must be passed to KaTeX');
const learnedId = controller.getState().currentId;
click('limits-recall-known');
const knownStore = JSON.parse(storage['mathlab-limits-recall-v1']);
assert.strictEqual(knownStore.known[learnedId], true, 'Known mark must be persisted under the limits-specific key');
assert.strictEqual(controller.getState().learned, 1);

click('limits-recall-check');
const missedId = controller.getState().currentId;
click('limits-recall-unknown');
const mistakeStore = JSON.parse(storage['mathlab-limits-mistakes-v1']);
assert(mistakeStore.items['c:' + missedId], 'Unknown mark must create a recall mistake for the future Errors mode');
assert.strictEqual(mistakeStore.items['c:' + missedId].box, 0);
assert.strictEqual(controller.getState().missed, 1);
assert.strictEqual(emittedMistakeEvents.length, 1, 'Не знал must notify the Errors tab immediately');

// A known card with an earlier mistake should be removed without clearing other errors.
const resolvedId = controller.getItems().find((item) => item.id !== missedId).id;
const storedKnown = JSON.parse(storage['mathlab-limits-mistakes-v1']);
storedKnown.items['c:' + resolvedId] = { box: 0, due: Date.now(), wrong: 1 };
storage['mathlab-limits-mistakes-v1'] = JSON.stringify(storedKnown);
// Use the exposed clearMistake hook, the same operation called by the «Знал» button.
controller.clearMistake(resolvedId);
const clearedMistakes = JSON.parse(storage['mathlab-limits-mistakes-v1']);
assert(!clearedMistakes.items['c:' + resolvedId], 'A known formulation should be removed from Errors');
assert(clearedMistakes.items['c:' + missedId], 'Resolving one card must preserve a different missed formulation');
assert.strictEqual(emittedMistakeEvents.length, 2, 'Resolving a formulation should notify Errors immediately');

click('limits-recall-order');
assert.strictEqual(controller.getState().order, 'slides', 'Order button switches to slide order');
assert.strictEqual(node('limits-recall-order')['aria-pressed'], 'true', 'Order toggle exposes its state to assistive technology');
node('limits-recall-question-filter').value = '23';
listeners['limits-recall-question-filter:change']();
assert.strictEqual(controller.getState().total, 2, 'Exam question filter should intersect with notes cards');
assert.strictEqual(controller.getState().question, 23);

const q23Section = window.MathLabLimitsData.sections.find((section) => section.items.some((item) => item.q.indexOf(23) !== -1));
pickerConfigs[0].onChange(q23Section.id);
assert.strictEqual(controller.getState().section, q23Section.id, 'Topic picker updates the active filter');
assert.strictEqual(controller.getState().total, q23Section.items.filter((item) => item.q.indexOf(23) !== -1).length);

click('limits-recall-reset');
assert.deepStrictEqual(JSON.parse(storage['mathlab-limits-recall-v1']).known, {}, 'Reset clears learned marks only');
assert(JSON.parse(storage['mathlab-limits-mistakes-v1']).items['c:' + missedId], 'Reset must not clear the mistake list');

console.log('MathLab limits recall: queue, skip, reveal, known/unknown, persistence, filters, order and reset — PASS');
