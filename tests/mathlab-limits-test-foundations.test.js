'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');
const html = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(TRAINER, 'app.js'), 'utf8');
const testJs = fs.readFileSync(path.join(TRAINER, 'test.js'), 'utf8');

assert(html.includes('id="limits-view-test"'), 'Limits trainer must include a test tab panel');
[
  'limits-test-topic-picker', 'limits-test-question-filter', 'limits-test-order',
  'limits-test-summary', 'limits-test-restart', 'limits-test-source',
  'limits-test-stem', 'limits-test-options', 'limits-test-check',
  'limits-test-result', 'limits-test-result-head', 'limits-test-trap',
  'limits-test-theory', 'limits-test-result-source', 'limits-test-next'
].forEach((id) => assert(html.includes('id="' + id + '"'), 'Missing test control: ' + id));
assert(html.includes('../../assets/js/mathlab-quiz.js'), 'The shared explicit-check helper must be loaded');
assert(html.indexOf('./data/tests-foundations.js') < html.indexOf('./test.js'), 'Test data must load before test logic');
assert(html.indexOf('./test.js') < html.indexOf('./app.js'), 'Test logic must load before app bootstrap');
assert(app.includes('MathLabLimitsTest.attach'), 'The test controller must be attached by the trainer app');
assert(testJs.includes('mathlab-limits-mistakes-v1'), 'Wrong answers must be saved in the Limits mistakes store');
assert(testJs.includes('MathLabQuiz.bindSingleChoice'), 'The test must use the shared explicit-check interaction');

const context = { window: {}, console, Math, Date, JSON };
vm.createContext(context);
['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});
vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', 'tests-foundations.js'), 'utf8'), context, { filename: 'tests-foundations.js' });
vm.runInContext(testJs, context, { filename: 'test.js' });

const questions = context.window.MathLabLimitsTestData.questions;
const course = context.window.MathLabLimitsData;
assert.strictEqual(questions.length, 42, 'The first two slides should contain two questions for each 21 independently tracked concepts');
assert.strictEqual(new Set(questions.map((q) => q.id)).size, questions.length, 'Question IDs must be unique');
const cardIds = new Set(course.sections.flatMap((section) => section.items.map((item) => item.id)));
const coverage = new Map();
questions.forEach((question) => {
  assert(cardIds.has(question.card), 'Question must reference an existing notes card: ' + question.id);
  assert.strictEqual(question.sec, 'foundations', 'Stage 1 questions belong to the introductory section');
  assert(Array.isArray(question.q), 'Every question must carry an exam-question mapping array');
  assert.strictEqual(question.opts.length, 4, 'Every question must have four options: ' + question.id);
  assert(question.opts.every((option) => typeof option === 'string' && option.trim()), 'Options must be nonempty strings: ' + question.id);
  assert.strictEqual(new Set(question.opts).size, 4, 'Options must be distinct: ' + question.id);
  assert(question.stem && question.trap && question.concept, 'Question stem, explanation and concept mapping are required: ' + question.id);
  coverage.set(question.concept, (coverage.get(question.concept) || 0) + 1);
});
assert.strictEqual(coverage.size, 21, 'The first stage must cover 21 distinct concepts');
coverage.forEach((count, concept) => assert.strictEqual(count, 2, 'Concept must have exactly two questions in this stage: ' + concept));

const filter = context.window.MathLabLimitsTest.filterQuestions;
assert.strictEqual(filter(questions, null, null).length, 42, 'No filters should return the full staged bank');
assert.strictEqual(filter(questions, 'foundations', null).length, 42, 'The introductory topic filter should return Stage 1 questions');
assert.strictEqual(filter(questions, 'sequences', null).length, 0, 'Unbuilt topics must not show unrelated questions');
assert.strictEqual(filter(questions, null, 1).length, 0, 'Slide 2–3 foundation questions have no direct exam-ticket linkage');

// Validate every mathematical fragment in stems, choices, and explanations with bundled KaTeX.
let fragmentCount = 0;
const katex = require(path.join(ROOT, 'assets', 'vendor', 'katex', 'katex.min.js'));
function fragments(value) {
  return Array.from(String(value).matchAll(/\\\((.*?)\\\)|\\\[(.*?)\\\]/gs), (match) => match[1] || match[2]);
}
questions.forEach((question) => {
  [question.stem, ...question.opts, question.trap].forEach((field) => {
    fragments(field).forEach((fragment) => {
      fragmentCount += 1;
      assert(!fragment.includes('<'), 'Raw HTML-significant < must not appear inside TeX in ' + question.id + ': ' + fragment);
      assert.doesNotThrow(() => katex.renderToString(fragment, { throwOnError: true }), 'Invalid TeX in ' + question.id + ': ' + fragment);
    });
  });
});
assert(fragmentCount > 300, 'The question bank must retain its TeX delimiters and validate all mathematical fragments; got ' + fragmentCount);

console.log('PASS: Limits test stage 1 — 42 questions, 21 concepts, two questions per concept, ' + fragmentCount + ' KaTeX fragments validated.');
