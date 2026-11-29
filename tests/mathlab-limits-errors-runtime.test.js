'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');

class MockNode {
  constructor(id) {
    this.id = id;
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
    this.value = '';
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this.buttons = [];
    this.classes = new Set();
    this._innerHTML = '';
    this.classList = {
      add: (name) => this.classes.add(name),
      remove: (...names) => names.forEach((name) => this.classes.delete(name)),
      toggle: (name, force) => {
        const shouldAdd = force === undefined ? !this.classes.has(name) : !!force;
        if (shouldAdd) this.classes.add(name); else this.classes.delete(name);
        return shouldAdd;
      },
      contains: (name) => this.classes.has(name)
    };
  }
  set innerHTML(value) {
    this._innerHTML = String(value);
    this.children = [];
    this.buttons = [];
    const re = /<button class="opt"[^>]*data-value="([^"]+)"[^>]*>/g;
    let match;
    while ((match = re.exec(this._innerHTML))) {
      const button = new MockNode('option-' + match[1]);
      button.setAttribute('data-value', match[1]);
      button.setAttribute('aria-pressed', 'false');
      this.buttons.push(button);
      this.children.push(button);
    }
  }
  get innerHTML() { return this._innerHTML; }
  addEventListener(type, callback) { (this.listeners[type] || (this.listeners[type] = [])).push(callback); }
  removeEventListener(type) { delete this.listeners[type]; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] === undefined ? null : this.attributes[name]; }
  hasAttribute(name) { return this.attributes[name] !== undefined; }
  removeAttribute(name) { delete this.attributes[name]; }
  appendChild(node) { node.parentNode = this; this.children.push(node); return node; }
  removeChild(node) { this.children = this.children.filter((child) => child !== node); node.parentNode = null; }
  querySelector(selector) {
    if (selector === '.mathlab-error-badge') return this.children.find((child) => child.className === 'mathlab-error-badge') || null;
    return null;
  }
  querySelectorAll(selector) { return selector === '.opt' ? this.buttons : []; }
  contains(node) { return this.buttons.includes(node) || this.children.includes(node); }
  closest(selector) { return selector === '.opt' && this.id.startsWith('option-') ? this : null; }
  fire(type, event) { (this.listeners[type] || []).slice().forEach((callback) => callback(event || {})); }
}

const nodes = new Map();
function getNode(id) {
  if (!nodes.has(id)) nodes.set(id, new MockNode(id));
  return nodes.get(id);
}
const root = { querySelector(selector) { return getNode(selector.replace(/^#/, '')); } };
const storage = new Map();
const pickerConfigs = [];
const windowListeners = Object.create(null);
let mathRenderCount = 0;
let timerId = 0;
class MockCustomEvent {
  constructor(type, options) { this.type = type; this.detail = options && options.detail; }
}
const document = {
  getElementById: getNode,
  querySelector(selector) { return getNode(selector.replace(/^#/, '')); },
  createElement(tag) { return new MockNode(tag); }
};
const window = {
  localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); }
  },
  renderMathInElement() { mathRenderCount += 1; },
  CustomEvent: MockCustomEvent,
  addEventListener(type, callback) { (windowListeners[type] || (windowListeners[type] = [])).push(callback); },
  removeEventListener(type, callback) { windowListeners[type] = (windowListeners[type] || []).filter((item) => item !== callback); },
  dispatchEvent(event) { (windowListeners[event.type] || []).slice().forEach((callback) => callback(event)); },
  setTimeout() { timerId += 1; return timerId; },
  clearTimeout() {},
  MathLabChapterPicker: {
    attach(config) {
      pickerConfigs.push(config);
      return { setValue(value) { this.value = value; }, destroy() {} };
    }
  }
};
const context = { window, document, console, Math, Date, JSON, Object, Array, String, Number };
vm.createContext(context);

['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js',
 'tests-foundations.js', 'tests-foundations-logic.js', 'tests-sequences.js', 'tests-functions.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/mathlab-quiz.js'), 'utf8'), context, { filename: 'mathlab-quiz.js' });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/mathlab-error-badge.js'), 'utf8'), context, { filename: 'mathlab-error-badge.js' });

const now = Date.now();
const firstTest = window.MathLabLimitsTestData.questions[0];
const firstCard = window.MathLabLimitsData.sections[0].items[0];
const futureTest = window.MathLabLimitsTestData.questions.find((item) => item.card === 'lim-c0104');
storage.set('mathlab-limits-tasks-v1', JSON.stringify({ done: { 'lim-task-keep': true } }));
storage.set('mathlab-limits-recall-v1', JSON.stringify({ known: { 'lim-c0001': true } }));
storage.set('mathlab-limits-mistakes-v1', JSON.stringify({ items: {
  ['t:' + firstTest.id]: { box: 0, due: now - 1000, wrong: 2 },
  ['c:' + firstCard.id]: { box: 1, due: now - 1000, wrong: 1 },
  ['t:' + futureTest.id]: { box: 2, due: now + 86400000, wrong: 1 },
  't:orphaned-question': { box: 0, due: now, wrong: 1 }
} }));

vm.runInContext(fs.readFileSync(path.join(TRAINER, 'errors.js'), 'utf8'), context, { filename: 'errors.js' });
const controller = window.MathLabLimitsErrors.attach({ root, courseData: window.MathLabLimitsData, testData: window.MathLabLimitsTestData });
let state = controller.getState();
assert.strictEqual(state.count, 3, 'A stale test key should be pruned while valid test and card errors are retained');
assert.strictEqual(state.due, 2);
assert.strictEqual(pickerConfigs.length, 1);
assert.strictEqual(pickerConfigs[0].sections.length, 17);
assert.strictEqual(getNode('limits-errors-start').textContent, 'Повторить сейчас (2)');
assert.strictEqual(getNode('limits-errors-start').disabled, false);
assert.strictEqual(getNode('limits-errors-clear').hidden, false);
assert(getNode('limits-tab-mist').getAttribute('data-error-count') === '3', 'The tab badge must count all saved mistakes');
assert(getNode('limits-errors-list').innerHTML.includes('тест'));
assert(getNode('limits-errors-list').innerHTML.includes('формулировка'));

// Errors must refresh immediately when the Test/Recall modules mutate the same-page store.
const externallyAddedQuestion = window.MathLabLimitsTestData.questions[1];
let externalStore = JSON.parse(storage.get('mathlab-limits-mistakes-v1'));
externalStore.items['t:' + externallyAddedQuestion.id] = { box: 0, due: Date.now(), wrong: 1 };
storage.set('mathlab-limits-mistakes-v1', JSON.stringify(externalStore));
window.dispatchEvent(new MockCustomEvent('mathlab-limits-mistakes-change', { detail: { source: 'test' } }));
assert.strictEqual(controller.getState().count, 4, 'A Test mistake must update the Errors view without reloading');
assert.strictEqual(getNode('limits-tab-mist').getAttribute('data-error-count'), '4', 'The tab badge must update immediately');
externalStore = JSON.parse(storage.get('mathlab-limits-mistakes-v1'));
delete externalStore.items['t:' + externallyAddedQuestion.id];
storage.set('mathlab-limits-mistakes-v1', JSON.stringify(externalStore));
window.dispatchEvent(new MockCustomEvent('mathlab-limits-mistakes-change', { detail: { source: 'test' } }));
assert.strictEqual(controller.getState().count, 3, 'A resolved Test mistake must disappear immediately');

// A topic filter must limit the visible error list and the due count without deleting other topics.
pickerConfigs[0].onChange('weierstrass-cantor');
assert.strictEqual(getNode('limits-errors-start').disabled, true, 'A future-due item cannot be repeated early');
assert.strictEqual(controller.getState().count, 3, 'Filtering must not discard other sections');
pickerConfigs[0].onChange(null);
assert.strictEqual(getNode('limits-errors-start').disabled, false);

// Start the two due items and check each review type through the real shared quiz component.
getNode('limits-errors-start').fire('click');
state = controller.getState();
assert.strictEqual(state.mode, 'review');
assert.strictEqual(state.total, 2);
assert(state.currentKey);
assert(mathRenderCount > 0);

function reviewCurrent() {
  const current = controller.getState();
  if (current.currentKind === 't') {
    const options = getNode('limits-errors-options');
    const wrong = options.buttons.find((button) => button.getAttribute('data-value') === '1');
    assert(wrong, 'A test question should render a selectable wrong option');
    options.fire('click', { target: wrong });
    assert.strictEqual(getNode('limits-errors-check').disabled, false);
    getNode('limits-errors-check').fire('click');
    assert.strictEqual(getNode('limits-errors-result').hidden, false);
    assert.strictEqual(getNode('limits-errors-next').hidden, false);
    getNode('limits-errors-next').fire('click');
  } else {
    getNode('limits-errors-check').fire('click');
    assert.strictEqual(getNode('limits-errors-result').hidden, false);
    assert.strictEqual(getNode('limits-errors-grade').hidden, false);
    getNode('limits-errors-unknown').fire('click');
  }
}
reviewCurrent();
reviewCurrent();
state = controller.getState();
assert.strictEqual(state.mode, 'menu', 'The session should return to the menu after the review queue is finished');
assert.strictEqual(state.count, 3, 'Wrong answers and «Не знал» must stay in the error list');
assert.strictEqual(state.due, 2, 'Wrong reviews must become due immediately again');
let saved = JSON.parse(storage.get('mathlab-limits-mistakes-v1'));
assert.strictEqual(saved.items['t:' + firstTest.id].wrong, 3);
assert.strictEqual(saved.items['c:' + firstCard.id].wrong, 2);

// A correct review removes its record immediately and preserves unrelated future-due records.
getNode('limits-errors-start').fire('click');
for (let guard = 0; guard < 2; guard += 1) {
  state = controller.getState();
  if (state.currentKind === 't') {
    const options = getNode('limits-errors-options');
    const correct = options.buttons.find((button) => button.getAttribute('data-value') === '0');
    options.fire('click', { target: correct });
    getNode('limits-errors-check').fire('click');
    getNode('limits-errors-next').fire('click');
  } else {
    getNode('limits-errors-check').fire('click');
    getNode('limits-errors-known').fire('click');
  }
}
state = controller.getState();
assert.strictEqual(state.count, 1, 'Correctly reviewed questions and formulations must disappear from Errors immediately');
assert.strictEqual(state.due, 0, 'No resolved item should remain due for repetition');
saved = JSON.parse(storage.get('mathlab-limits-mistakes-v1'));
assert(!saved.items['t:' + firstTest.id], 'A correct test review must remove its mistake record');
assert(!saved.items['c:' + firstCard.id], 'A known formulation must remove its mistake record');
assert(saved.items['t:' + futureTest.id], 'Unreviewed future-scheduled mistakes must be preserved');

// The clear control uses the reference two-step confirmation and only clears the Limits key.
getNode('limits-errors-clear').fire('click');
assert.strictEqual(getNode('limits-errors-clear').getAttribute('data-armed'), '1');
getNode('limits-errors-clear').fire('click');
assert.strictEqual(controller.getState().count, 0);
assert.deepStrictEqual(Object.keys(JSON.parse(storage.get('mathlab-limits-mistakes-v1')).items), []);
assert.strictEqual(JSON.parse(storage.get('mathlab-limits-tasks-v1')).done['lim-task-keep'], true, 'Clearing mistakes must preserve task progress');
assert.strictEqual(JSON.parse(storage.get('mathlab-limits-recall-v1')).known['lim-c0001'], true, 'Clearing mistakes must preserve learned formulations');
controller.destroy();
console.log('MathLab Limits Errors runtime: loading, filtering, badge, mixed test/recall review, immediate resolution and scoped clear — PASS');
