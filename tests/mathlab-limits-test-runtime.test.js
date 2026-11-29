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
    this._innerHTML = '';
    this.buttons = [];
    this.classes = new Set();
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
    this.buttons = [];
    const re = /<button class="opt"[^>]*data-value="([^"]+)"[^>]*>/g;
    let match;
    while ((match = re.exec(this._innerHTML))) this.buttons.push(new MockNode('option-' + match[1]).setOptionValue(match[1]));
  }
  get innerHTML() { return this._innerHTML; }
  setOptionValue(value) { this.attributes['data-value'] = value; this.attributes['aria-pressed'] = 'false'; return this; }
  addEventListener(type, callback) { this.listeners[type] = callback; }
  removeEventListener(type) { delete this.listeners[type]; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] === undefined ? null : this.attributes[name]; }
  hasAttribute(name) { return this.attributes[name] !== undefined; }
  querySelectorAll(selector) { return selector === '.opt' ? this.buttons : []; }
  contains(node) { return this.buttons.includes(node); }
  fire(type, event) { if (this.listeners[type]) this.listeners[type](event || {}); }
}

const nodes = new Map();
function getNode(id) {
  if (!nodes.has(id)) nodes.set(id, new MockNode(id));
  return nodes.get(id);
}
const root = { querySelector(selector) { return getNode(selector.replace(/^#/, '')); } };
const storage = new Map();
const document = {
  getElementById: getNode,
  querySelector: getNode,
  addEventListener() {},
  removeEventListener() {}
};
const windowListeners = Object.create(null);
const emittedMistakeEvents = [];
const pickerConfigs = [];
class MockCustomEvent {
  constructor(type, options) { this.type = type; this.detail = options && options.detail; }
}
const window = {
  confirm() { return true; },
  CustomEvent: MockCustomEvent,
  addEventListener(type, callback) { (windowListeners[type] || (windowListeners[type] = [])).push(callback); },
  dispatchEvent(event) {
    if (event.type === 'mathlab-limits-mistakes-change') emittedMistakeEvents.push(event);
    (windowListeners[event.type] || []).slice().forEach((callback) => callback(event));
  },
  localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); }
  },
  renderMathInElement() {},
  MathLabChapterPicker: {
    attach(config) {
      pickerConfigs.push(config);
      return { setValue(value) { this.value = value; }, destroy() {}, config };
    }
  }
};
const context = { window, document, console, Math, Date, JSON, Object, Array, String, Number };
vm.createContext(context);
['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js', 'limits-table.js', 'tests-foundations.js', 'tests-foundations-logic.js', 'tests-sequences.js', 'tests-functions.js'].forEach((file) => {
  const dir = file.startsWith('tests-') ? path.join(TRAINER, 'data') : path.join(TRAINER, 'data');
  vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), context, { filename: file });
});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets', 'js', 'mathlab-quiz.js'), 'utf8'), context, { filename: 'mathlab-quiz.js' });
vm.runInContext(fs.readFileSync(path.join(TRAINER, 'test.js'), 'utf8'), context, { filename: 'test.js' });

const controller = window.MathLabLimitsTest.attach({ root, courseData: window.MathLabLimitsData, testData: window.MathLabLimitsTestData, tableData: window.MathLabLimitsTableData });
let state = controller.getState();
assert.strictEqual(state.total, 324, 'All existing test questions should remain in the full bank');
assert(state.questionId, 'The first question should render immediately');
assert(pickerConfigs.length === 1);
assert(pickerConfigs[0].sections.some((section) => section.id === 'table' && section.title === 'Таблица'), 'The topic picker must include a dedicated Table filter');
pickerConfigs[0].onChange('table');
state = controller.getState();
assert.strictEqual(state.total, 16, 'The Table filter must contain only questions explicitly mapped to table content');
const examFilterForTable = getNode('limits-test-question-filter');
examFilterForTable.value = '17';
examFilterForTable.fire('change');
state = controller.getState();
assert.strictEqual(state.total, 6, 'The Table filter must combine with the exam-question filter');
examFilterForTable.value = '';
examFilterForTable.fire('change');
assert.strictEqual(controller.getState().total, 16);
pickerConfigs[0].onChange(null);
state = controller.getState();
assert.strictEqual(state.total, 324);


const options = getNode('limits-test-options');
const check = getNode('limits-test-check');
const next = getNode('limits-test-next');
const firstWrong = options.buttons.find((button) => button.getAttribute('data-value') !== '0');
assert(firstWrong, 'Each question should have at least one distractor');
options.fire('click', { target: { closest() { return firstWrong; } } });
assert.strictEqual(check.disabled, false, 'Selecting an answer enables explicit checking');
check.fire('click');
assert.strictEqual(getNode('limits-test-result-head').textContent, '✗ Неверно', 'A wrong selected answer should be graded as incorrect');
let mistakeData = JSON.parse(storage.get('mathlab-limits-mistakes-v1'));
assert(mistakeData.items['t:' + state.questionId], 'Wrong test answer must be stored under the test-question key');
assert.strictEqual(mistakeData.items['t:' + state.questionId].wrong, 1);
assert.strictEqual(emittedMistakeEvents.length, 1, 'An incorrect Test answer must notify the Errors tab immediately');

next.fire('click');
state = controller.getState();
assert.strictEqual(state.index, 1, 'Next must advance the queue after an answered question');
assert.strictEqual(state.score, 0);

// The first option is the correct source value even though the UI shuffles its visual position.
const secondCorrect = options.buttons.find((button) => button.getAttribute('data-value') === '0');
assert(secondCorrect, 'The correct keyed option must appear among the shuffled answers');
options.fire('click', { target: { closest() { return secondCorrect; } } });
check.fire('click');
assert.strictEqual(getNode('limits-test-result-head').textContent, '✓ Верно', 'The correct selected answer should be graded as correct');
state = controller.getState();
assert.strictEqual(state.score, 1, 'A correct answer must increase the score');
next.fire('click');
state = controller.getState();
assert.strictEqual(state.index, 2);

// A visible next control can skip the current unanswered item, matching the reference.
next.fire('click');
state = controller.getState();
assert.strictEqual(state.index, 3);
assert.strictEqual(state.skipped, 1, 'Unanswered next action must increment the skip count');

// The exam-question filter must remove foundation questions without a direct ticket mapping.
const examFilter = getNode('limits-test-question-filter');
examFilter.value = '1';
examFilter.fire('change');
state = controller.getState();
assert.strictEqual(state.total, 6, 'Only the six induction/binomial/geometric-progression questions are linked to exam question 1');

// Restoring the all-questions filter and toggling order must rebuild the queue.
examFilter.value = '';
examFilter.fire('change');
state = controller.getState();
assert.strictEqual(state.total, 324);
getNode('limits-test-order').fire('click');
state = controller.getState();
assert.strictEqual(state.order, 'ordered', 'Order toggle must switch to ordered mode');
assert.strictEqual(state.index, 0, 'Changing order resets the current test attempt');

// A later correct answer in the main Test mode clears an existing mistake and notifies Errors.
const resolvedQuestionId = state.questionId;
let storeBeforeResolve = JSON.parse(storage.get('mathlab-limits-mistakes-v1'));
storeBeforeResolve.items['t:' + resolvedQuestionId] = { box: 0, due: Date.now(), wrong: 1 };
storage.set('mathlab-limits-mistakes-v1', JSON.stringify(storeBeforeResolve));
const correctOption = options.buttons.find((button) => button.getAttribute('data-value') === '0');
options.fire('click', { target: { closest() { return correctOption; } } });
check.fire('click');
const storeAfterResolve = JSON.parse(storage.get('mathlab-limits-mistakes-v1'));
assert(!storeAfterResolve.items['t:' + resolvedQuestionId], 'A correct main-Test answer must resolve an earlier mistake');
assert.strictEqual(emittedMistakeEvents.length, 2, 'Resolving a Test mistake must immediately notify the Errors tab');

console.log('PASS: Limits test runtime — explicit check, live mistake updates/resolution, Table and exam filters, next/skip and order reset.');
