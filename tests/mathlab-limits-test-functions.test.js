// Regression and content-integrity tests for Limits test batch 3 (slides 20–35).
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
['tests-foundations.js', 'tests-foundations-logic.js', 'tests-sequences.js', 'tests-functions.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});

const course = context.window.MathLabLimitsData;
const all = context.window.MathLabLimitsTestData.questions;
const questions = all.filter((q) => q.id.startsWith('lim-test-fn-'));
assert.strictEqual(questions.length, 140, 'Slides 20–35 should add 140 questions');
assert.strictEqual(all.length, 324, 'The cumulative Limits question bank should contain 324 questions');
assert.strictEqual(new Set(all.map((q) => q.id)).size, all.length, 'All test question IDs must remain unique');
assert.strictEqual(questions[0].id, 'lim-test-fn-001');
assert.strictEqual(questions[139].id, 'lim-test-fn-140');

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
  assert.strictEqual(q.opts.length, 4, 'Four answer options are required for ' + q.id);
  assert.strictEqual(new Set(q.opts).size, 4, 'Answer options must be distinct for ' + q.id);
  assert(q.stem && q.trap && q.concept, 'Stem, explanation and concept are required for ' + q.id);
  assert(q.opts[0].length > 0, 'Correct source option must be present for ' + q.id);
  conceptCounts.set(q.concept, (conceptCounts.get(q.concept) || 0) + 1);
  cardCounts.set(q.card, (cardCounts.get(q.card) || 0) + 1);
  [q.stem, ...q.opts, q.trap].forEach((field) => fragments(field).forEach((fragment) => {
    fragmentCount += 1;
    assert(!fragment.includes('<'), 'Raw HTML-significant < is forbidden in TeX: ' + q.id + ' — ' + fragment);
    assert.doesNotThrow(() => katex.renderToString(fragment, { throwOnError: true }), 'Invalid TeX in ' + q.id + ': ' + fragment);
  }));
});
assert.strictEqual(conceptCounts.size, 70, 'Slides 20–35 should cover 70 independently tracked concepts');
conceptCounts.forEach((count, concept) => assert.strictEqual(count, 2, 'Exactly two distinct questions expected for ' + concept));
assert.strictEqual(cardCounts.size, 52, 'Every theory card c53–c104 must be linked');
for (let n = 53; n <= 104; n += 1) {
  const id = 'lim-c' + String(n).padStart(4, '0');
  assert(cardCounts.has(id), 'Missing question coverage for card ' + id);
  assert(cardCounts.get(id) >= 2, 'Every card should have at least two questions: ' + id);
}

const minusInfinity = questions.find((q) => q.id === 'lim-test-fn-011');
assert(minusInfinity.opts[0].includes('\\Delta(\\varepsilon)'), 'The x -> -infinity threshold must be a positive epsilon-dependent magnitude');
const c66 = questions.filter((q) => q.card === 'lim-c0066' && q.concept === 'bounded-away-over-infinitesimal');
assert.strictEqual(c66.length, 2);
assert(c66[1].stem.includes('|f(x)/g(x)|'), 'Conclusion must be about the modulus of the quotient');
assert(c66.every((q) => q.stem.includes('|f(x)|>M>0') || q.opts[0].includes('|f(x)|>M>0')), 'Lower bound must match strict inequality on slide 24');
const c71 = questions.filter((q) => q.card === 'lim-c0071');
assert.strictEqual(c71.length, 2);
assert(c71.every((q) => q.opts[0].includes('x\\to+\\infty')), 'The second remarkable limit must retain x -> +infinity');
const c95 = questions.find((q) => q.id === 'lim-test-fn-122');
assert(c95.stem.includes('разрыв второго рода'), 'Monotone discontinuity question should ask about a second-kind discontinuity');

assert(fragmentCount > 450, 'Expected comprehensive KaTeX coverage; got ' + fragmentCount);
const indexHtml = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
assert.strictEqual(indexHtml.split('./data/tests-functions.js').length - 1, 1, 'The final test bank must load exactly once');
console.log('PASS: Limits test batch 3/3 — 140 questions, 70 concepts, 52 theory cards, mappings and ' + fragmentCount + ' KaTeX fragments validated.');
