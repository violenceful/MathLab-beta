'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'trainers', 'limits', 'data');
const TRAINER_DIR = path.join(ROOT, 'trainers', 'limits');
const elements = new Map();
const listeners = {};
const pickerConfigs = [];
let renderCalls = 0;

function element(id) {
  if (!elements.has(id)) elements.set(id, {
    id, innerHTML: '', textContent: '', value: '', hidden: false, disabled: false, readOnly: false,
    addEventListener(type, callback) { listeners[id + ':' + type] = callback; },
    setAttribute(name, value) { this[name] = value; },
    querySelector(selector) { return element(String(selector).replace(/^#/, '')); }
  });
  return elements.get(id);
}

const storage = {};
const mockWindow = {
  MathLabChapterPicker: { attach(config) { pickerConfigs.push(config); return { destroy() {} }; } },
  MathLabTrainerShell: { bindTabs() { return { setActive() {}, destroy() {} }; } },
  renderMathInElement() { renderCalls += 1; },
  localStorage: {
    getItem(key) { return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null; },
    setItem(key, value) { storage[key] = String(value); }
  },
  confirm() { return true; }
};
const context = { window: mockWindow, document: { getElementById: element }, console };
vm.createContext(context);
for (const file of ['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js']) {
  vm.runInContext(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'), context, { filename: file });
}
vm.runInContext(fs.readFileSync(path.join(TRAINER_DIR, 'recall.js'), 'utf8'), context, { filename: 'recall.js' });
vm.runInContext(fs.readFileSync(path.join(TRAINER_DIR, 'app.js'), 'utf8'), context, { filename: 'app.js' });

const notes = element('limits-notes');
const summary = element('limits-summary');
const questionFilter = element('limits-question-filter');
const countCards = () => (notes.innerHTML.match(/<article class="card">/g) || []).length;

assert.strictEqual(countCards(), 104, 'Initial notes view must render every theory card');
assert.match(summary.textContent, /104 карточек конспекта в 17 тематических группах/);
assert.strictEqual(renderCalls, 1, 'KaTeX rendering should run after initial notes render');
assert.strictEqual(questionFilter.innerHTML.match(/<option/g).length, 24, 'The question filter must contain 23 questions plus the all option');
const notesPicker = pickerConfigs.find((config) => config.element.id === 'limits-topic-picker');
const recallPicker = pickerConfigs.find((config) => config.element.id === 'limits-recall-topic-picker');
assert.strictEqual(notesPicker.sections.length, 17, 'Notes picker must contain all 17 groups');
assert.strictEqual(recallPicker.sections.length, 17, 'Recall picker must contain all 17 groups');

questionFilter.value = '23';
listeners['limits-question-filter:change']();
assert.strictEqual(countCards(), 2, 'Exam question 23 should show the uniform continuity definition and Cantor theorem');
assert.match(summary.textContent, /Вопрос 23/);
notesPicker.onChange('weierstrass-cantor');
assert.strictEqual(countCards(), 2, 'Topic filter should intersect with the active exam-question filter');
questionFilter.value = '';
listeners['limits-question-filter:change']();
notesPicker.onChange('weierstrass-cantor');
assert.strictEqual(countCards(), 4, 'The final slide topic should show its four cards');
assert.match(summary.textContent, /Теоремы Вейерштрасса и теорема Кантора/);

const recall = mockWindow.MathLabLimits.recall;
assert(recall, 'Recall controller must be attached');
assert.strictEqual(recall.getItems().length, 104, 'Recall must use all approved notes cards');
assert.strictEqual(recall.getState().total, 104, 'Recall starts with all cards');
assert.strictEqual(element('limits-recall-question-filter').innerHTML.match(/<option/g).length, 24);
assert.strictEqual(element('limits-recall-next').disabled, false, 'Next must be available during an active session');

console.log('MathLab limits notes app: rendering, filters, recall integration and KaTeX hook — PASS');
