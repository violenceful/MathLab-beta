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
['tests-foundations.js', 'tests-foundations-logic.js', 'tests-sequences.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});

const course = context.window.MathLabLimitsData;
const all = context.window.MathLabLimitsTestData.questions;
const questions = all.filter((q) => q.id.startsWith('lim-test-seq-'));
assert.strictEqual(questions.length, 90, 'Slides 9–19 should add 90 questions');
assert.strictEqual(all.length, 184, 'The cumulative Limits bank should contain 184 questions');
assert.strictEqual(new Set(all.map((q) => q.id)).size, all.length, 'All question IDs must remain unique');
assert.strictEqual(questions[0].id, 'lim-test-seq-001');
assert.strictEqual(questions[89].id, 'lim-test-seq-090');

const cards = new Map(course.sections.flatMap((section) => section.items.map((item) => [item.id, { section, item }])));
const conceptCounts = new Map();
const cardCounts = new Map();
const katex = require(path.join(ROOT, 'assets', 'vendor', 'katex', 'katex.min.js'));
let fragmentCount = 0;
function fragments(value) {
  return Array.from(String(value).matchAll(/\\\((.*?)\\\)|\\\[(.*?)\\\]/gs), (m) => m[1] || m[2]);
}
questions.forEach((q) => {
  const linked = cards.get(q.card);
  assert(linked, 'Missing theory card for ' + q.id);
  assert.strictEqual(q.sec, linked.section.id, 'Wrong theory section for ' + q.id);
  assert.deepStrictEqual(Array.from(q.q), Array.from(linked.item.q), 'Exam mapping must match linked card for ' + q.id);
  assert.strictEqual(q.opts.length, 4, 'Four options required for ' + q.id);
  assert.strictEqual(new Set(q.opts).size, 4, 'Options must be distinct for ' + q.id);
  assert(q.stem && q.trap && q.concept, 'Stem, explanation and concept are required for ' + q.id);
  assert.strictEqual(q.opts[0].length > 0, true, 'Correct source option must be present for ' + q.id);
  conceptCounts.set(q.concept, (conceptCounts.get(q.concept) || 0) + 1);
  cardCounts.set(q.card, (cardCounts.get(q.card) || 0) + 1);
  [q.stem, ...q.opts, q.trap].forEach((field) => fragments(field).forEach((fragment) => {
    fragmentCount += 1;
    assert(!fragment.includes('<'), 'Raw HTML-significant < is forbidden in TeX: ' + q.id);
    assert.doesNotThrow(() => katex.renderToString(fragment, { throwOnError: true }), 'Invalid TeX in ' + q.id + ': ' + fragment);
  }));
});
assert.strictEqual(conceptCounts.size, 45, 'Slides 9–19 must cover 45 independently tracked concepts');
conceptCounts.forEach((count, concept) => {
  assert.strictEqual(count, 2, 'Exactly two distinct questions expected for ' + concept);
});
assert.strictEqual(cardCounts.size, 31, 'All theory cards lim-c0022–lim-c0052 must be linked');
for (let n = 22; n <= 52; n += 1) {
  const id = 'lim-c' + String(n).padStart(4, '0');
  assert(cardCounts.has(id), 'Missing question coverage for card ' + id);
  assert(cardCounts.get(id) >= 2, 'Every card should have at least two questions: ' + id);
}
assert.strictEqual(cardCounts.get('lim-c0024'), 4, 'Convergence and divergence each need two checks');
assert.strictEqual(cardCounts.get('lim-c0031'), 6, 'Sum/difference, product and quotient each need two checks');
assert.strictEqual(cardCounts.get('lim-c0039'), 4, 'Both reciprocal properties need two checks');
assert.strictEqual(cardCounts.get('lim-c0040'), 10, 'Four indeterminate forms and the general principle need full coverage');
assert.strictEqual(cardCounts.get('lim-c0041'), 8, 'All four monotonicity definitions need two checks');
assert.strictEqual(cardCounts.get('lim-c0042'), 8, 'All four monotone-convergence cases need two checks');
assert(fragmentCount > 300, 'Expected comprehensive KaTeX coverage; got ' + fragmentCount);

const indexHtml = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
assert.strictEqual(indexHtml.split('./data/tests-sequences.js').length - 1, 1, 'The new test bank must load exactly once');
console.log('PASS: Limits test batch 2/3 — 90 questions, 45 concepts, 31 theory cards, mappings and ' + fragmentCount + ' KaTeX fragments validated.');
