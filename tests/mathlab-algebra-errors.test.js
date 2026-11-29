const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'trainers/algebra/index.html'), 'utf8');

function block(pattern, label) {
  const match = html.match(pattern);
  assert.ok(match, `${label} block must exist`);
  return JSON.parse(match[1]);
}
const sections = block(/const SECTIONS\s*=\s*(\[.*?\]);\s*\nconst ALL_ITEMS/s, 'Algebra sections');
const bank = block(/const TEST_BANK\s*=\s*(\{.*?\});\s*\nconst ALL_TESTS/s, 'Algebra test bank');
const cards = sections.flatMap(section => section.items.map(item => ({ ...item, sectionId: section.id })));
const questions = Object.values(bank).flat();
const ids = value => new Set(value);

assert.strictEqual(sections.length, 16, 'All algebra chapters remain present');
assert.strictEqual(cards.length, 321, 'Theory-card count remains unchanged');
assert.strictEqual(questions.length, 291, 'Test-question count remains unchanged');
assert.strictEqual(ids(cards.map(card => card.id)).size, cards.length, 'Card identifiers remain unique');
assert.strictEqual(ids(questions.map(question => question.id)).size, questions.length, 'Question identifiers remain unique');

const recallPanel = html.match(/<section id="recall-view"[\s\S]*?<\/section>/)?.[0];
assert.ok(recallPanel, 'Formulations panel must exist');
assert.ok(/<button id="recall-next"[^>]*>Следующая<\/button>\s*<\/section>/.test(recallPanel), 'Следующая must be the last button in Formulations');
assert.ok(/function nextRecall\(\)\s*\{\s*\$\('recall-next'\)\.disabled=true;/.test(html), 'Next button must be disabled when there is no active card');
assert.ok(/\$\('recall-next'\)\.addEventListener\('click',[\s\S]*?recallSkipped\+\+;nextRecall\(\)/.test(html), 'Next must skip the current card without marking it as learned');

assert.ok(/data-tab="errors"/.test(html), 'Errors tab must be present');
assert.ok(/id="mistakes-view"[^>]*data-view="errors"/.test(html), 'Errors panel must be connected to the tab shell');
for (const id of ['mistakes-chapter-picker','mistakes-summary','mistakes-start','mistakes-list','mistakes-clear','mistakes-progress','mistakes-question','mistakes-options','mistakes-check','mistakes-result','mistakes-next','mistakes-stop']) {
  assert.ok(html.includes(`id="${id}"`), `Errors panel control ${id} must exist`);
}
assert.ok(html.includes("const MISTAKE_KEY = 'higher-algebra-mistakes-v1'"), 'Algebra error storage must be separate from Integration');
assert.ok(html.includes("else mistakeAdd('t:'+question.id)"), 'Wrong test answers must enter the errors list');
assert.ok(html.includes("mistakeAdd('c:'+recallCurrent.id)"), 'Formulations marked Не знал must enter the errors list');
assert.ok(html.includes('const MISTAKE_STEPS = [1, 3, 7]'), 'Errors must use the same spaced-repetition intervals as Integration');
assert.ok(html.includes("mistakeReviewController=window.MathLabQuiz.bindSingleChoice({"), 'Test errors must use the shared single-choice interaction');

const allIds = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]).filter(id => !id.includes('${'));
const duplicates = allIds.filter((id, index) => allIds.indexOf(id) !== index);
assert.deepStrictEqual([...new Set(duplicates)], [], 'HTML element IDs must remain unique');
for (const question of questions) {
  assert.ok(cards.some(card => card.id === question.sourceId), `${question.id} source card must resolve`);
}

console.log('PASS: algebra Next control placement/skip behavior, Errors tab/panel, separate mistake storage, spaced repetition, unique IDs, and unchanged curriculum counts.');
