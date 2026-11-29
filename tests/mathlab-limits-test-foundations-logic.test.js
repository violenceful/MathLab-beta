'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');
const context = { window: {}, console, Math, Date, JSON };
vm.createContext(context);
['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});
['tests-foundations.js', 'tests-foundations-logic.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});

const all = context.window.MathLabLimitsTestData.questions;
const questions = all.filter((q) => Number(q.id.match(/(\d+)$/)[1]) >= 43);
const course = context.window.MathLabLimitsData;
assert.strictEqual(questions.length, 52, 'Slides 4–8 should add 52 questions');
assert.strictEqual(all.length, 94, 'Combined test bank should contain 94 questions at this stage');
assert.strictEqual(new Set(all.map((q) => q.id)).size, all.length, 'All question IDs must remain unique');
const cards = new Map(course.sections.flatMap((section) => section.items.map((item) => [item.id, item])));
const conceptCounts = new Map();
const katex = require(path.join(ROOT, 'assets', 'vendor', 'katex', 'katex.min.js'));
let fragmentCount = 0;
function fragments(value) {
  return Array.from(String(value).matchAll(/\\\((.*?)\\\)|\\\[(.*?)\\\]/gs), (m) => m[1] || m[2]);
}
questions.forEach((q) => {
  const card = cards.get(q.card);
  assert(card, 'Missing theory card for ' + q.id);
  assert.strictEqual(q.sec, q.card === 'lim-c0019' || q.card === 'lim-c0020' || q.card === 'lim-c0021' ? 'induction' : 'foundations', 'Wrong section for ' + q.id);
  assert.deepStrictEqual(Array.from(q.q), Array.from(card.q), 'Exam mapping must match linked card for ' + q.id);
  assert.strictEqual(q.opts.length, 4, 'Four options required for ' + q.id);
  assert.strictEqual(new Set(q.opts).size, 4, 'Options must be distinct for ' + q.id);
  assert(q.stem && q.trap && q.concept, 'Stem, explanation and concept are required for ' + q.id);
  conceptCounts.set(q.concept, (conceptCounts.get(q.concept) || 0) + 1);
  [q.stem, ...q.opts, q.trap].forEach((field) => fragments(field).forEach((fragment) => {
    fragmentCount += 1;
    assert(!fragment.includes('<'), 'Raw HTML-significant < is forbidden in TeX: ' + q.id);
    assert.doesNotThrow(() => katex.renderToString(fragment, { throwOnError: true }), 'Invalid TeX in ' + q.id + ': ' + fragment);
  }));
});
assert.strictEqual(conceptCounts.size, 25, 'Slides 4–8 must cover 25 independently tracked concepts');
conceptCounts.forEach((count, concept) => {
  assert(count >= 2, 'At least two questions are required for ' + concept);
  if (concept === 'interval-types') assert.strictEqual(count, 4, 'Interval notation has four questions to distinguish all endpoint types');
  else assert.strictEqual(count, 2, 'Exactly two questions expected for ' + concept);
});
assert.strictEqual(questions.filter((q) => q.sec === 'induction').length, 6, 'Slide 8 should contribute six exam-linked questions');
assert.strictEqual(questions.filter((q) => q.sec === 'foundations').length, 46, 'Slides 4–7 should contribute 46 foundation questions');
assert(fragmentCount > 300, 'Expected full KaTeX coverage of the new bank; got ' + fragmentCount);

// Keep the test mode visually aligned with the approved Integration reference:
// use shared MathLab .q/.opts/.opt styles and do not shadow them locally.
const pageHtml = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
const localCss = fs.readFileSync(path.join(TRAINER, 'styles.css'), 'utf8');
const sharedCss = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'mathlab-components.css'), 'utf8');
const testController = fs.readFileSync(path.join(TRAINER, 'test.js'), 'utf8');
assert(pageHtml.includes('class=\"q limits-test-question\"'), 'Limits test question must use the shared .q component');
assert(pageHtml.includes('class=\"opts\"'), 'Limits test options must use the shared .opts component');
assert(testController.includes('class=\"opt\"'), 'Limits test answers must use the shared .opt component');
assert(sharedCss.includes('.q {') && sharedCss.includes('.opts{') && sharedCss.includes('.opt{'), 'Shared MathLab question and option styles must be available');
assert(!/#limits-view-test\s+\.opt(?:\W|$)/.test(localCss), 'Local limits CSS must not override shared answer-option design');
assert(!/#limits-view-test\s+\.opts(?:\W|$)/.test(localCss), 'Local limits CSS must not override shared options layout');
assert(!/#limits-view-test\s+\.limits-test-question\s*\{/.test(localCss), 'Local limits CSS must not restyle the shared question card');

console.log('PASS: Limits test batch 1/3 — 52 questions, 25 concepts, >=2 questions per concept, ' + fragmentCount + ' KaTeX fragments validated; shared test design preserved.');
