const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const algebra = fs.readFileSync(path.join(root, 'trainers/algebra/index.html'), 'utf8');
const integration = fs.readFileSync(path.join(root, 'trainers/integration/index.html'), 'utf8');
const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function parseBlock(text, pattern, label) {
  const match = text.match(pattern);
  assert.ok(match, `${label} data block must exist`);
  return JSON.parse(match[1]);
}
assert.ok(homepage.includes('MathLab · версия 1.1.2'));
assert.ok(!homepage.includes('версия 0.5'));
assert.ok(!homepage.includes('версия 1.0</span>'));
const docsIndex = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
assert.ok(docsIndex.includes('PROJECT_INSTRUCTIONS_v2.2.md'));
assert.ok(docsIndex.includes('TRAINER_TEMPLATE_v2.2.md'));
assert.ok(!docsIndex.includes('PROJECT_INSTRUCTIONS_v2.0.md'));
const algebraSections = parseBlock(algebra, /const SECTIONS\s*=\s*(\[.*?\]);\s*\nconst ALL_ITEMS/s, 'Algebra sections');
const algebraBank = parseBlock(algebra, /const TEST_BANK\s*=\s*(\{.*?\});\s*\n/s, 'Algebra test bank');
const integrationSections = parseBlock(integration, /var SECTIONS\s*=\s*(\[.*?\]);\s*\nvar \$/s, 'Integration sections');
const tableSections = parseBlock(integration, /var TABLE_SECTIONS\s*=\s*(\[.*?\]);\s*\nvar tableSec/s, 'Integration table');
const integrationTests = parseBlock(integration, /var TESTS\s*=\s*(\[.*?\]);\s*\nvar testSec/s, 'Integration tests');
const tasks = parseBlock(integration, /var TASKS\s*=\s*(\[.*?\]);\s*\nvar TASK_KEY/s, 'Integration tasks');

const algebraCards = algebraSections.flatMap(s => s.items);
const integrationCards = integrationSections.flatMap(s => s.items);
const tableCards = tableSections.flatMap(s => s.items);
const unique = (values, label) => assert.strictEqual(new Set(values).size, values.length, `${label} must be unique`);
assert.strictEqual(algebraSections.length, 16);
assert.strictEqual(algebraCards.length, 321);
assert.strictEqual(Object.values(algebraBank).reduce((n, q) => n + q.length, 0), 291);
assert.strictEqual(integrationSections.length, 10);
assert.strictEqual(integrationCards.length, 79);
assert.strictEqual(tableSections.length, 8);
assert.strictEqual(tableCards.length, 33);
assert.strictEqual(integrationTests.length, 119);
assert.strictEqual(tasks.length, 128);
unique(algebraCards.map(x => x.id), 'Algebra theory IDs');
unique(integrationCards.map(x => x.id), 'Integration theory IDs');
unique(tableCards.map(x => x.id), 'Table IDs');
unique(integrationTests.map(x => x.id), 'Integration test IDs');
unique(tasks.map(x => x.id), 'Task IDs');

const algebraIds = new Set(algebraCards.map(x => x.id));
const algebraQuestionIds = [];
for (const [chapter, questions] of Object.entries(algebraBank)) {
  for (const q of questions) {
    algebraQuestionIds.push(q.id);
    assert.ok(algebraIds.has(q.sourceId), `${q.id} sourceId exists`);
    assert.strictEqual(q.options.length, 4, `${q.id} has 4 options`);
    assert.deepStrictEqual(q.options.map(x => x.value), ['A', 'B', 'C', 'D'], `${q.id} option values`);
    assert.strictEqual(q.options.filter(x => x.value === q.correct).length, 1, `${q.id} has a single keyed option`);
    for (const o of q.options) assert.ok(o.label.trim() && o.feedback.trim(), `${q.id} option has label and feedback`);
  }
}
unique(algebraQuestionIds, 'Algebra test IDs');
const allIntegrationCardIds = new Set([...integrationCards, ...tableCards].map(x => x.id));
for (const q of integrationTests) {
  assert.ok(allIntegrationCardIds.has(q.card), `${q.id} card reference exists`);
  assert.ok(q.stem.trim() && q.trap.trim(), `${q.id} has stem and explanation`);
  assert.strictEqual(q.opts.length, 4, `${q.id} has 4 options`);
  assert.strictEqual(new Set(q.opts).size, 4, `${q.id} options are distinct`);
}
for (const task of tasks) {
  for (const field of ['stem', 'hints', 'sol', 'ans', 'chk', 'src']) assert.ok(task[field], `${task.id} has ${field}`);
  assert.ok(Array.isArray(task.hints) && task.hints.length > 0, `${task.id} has hints`);
}

const getAlgebraCard = id => algebraCards.find(x => x.id === id);
const hyperplane = getAlgebraCard('sl18');
assert.ok(hyperplane.body.includes('любой элемент из \\(M\\)'));
assert.ok(hyperplane.body.includes('любой фиксированный элемент из \\(V\\)'));
assert.ok(hyperplane.body.includes('y=x_0+x'));
assert.ok(hyperplane.body.includes('результатом сдвига подпространства'));
assert.ok(hyperplane.body.includes('гиперплоскостью'));
const gramSchmidt = getAlgebraCard('eu13_16');
assert.ok(gramSchmidt.body.includes('ортогональные линейной оболочке предыдущих'));
assert.ok(!gramSchmidt.body.includes('Орфография'));
assert.ok(!gramSchmidt.body.includes('безисного'));
const complexProduct = getAlgebraCard('ev14_23');
assert.ok(complexProduct.body.includes('\\overline X^{\\,T}Y'));
assert.ok(!complexProduct.body.includes('доказательства теоремы'));
const qf = getAlgebraCard('qf15_01');
assert.ok(qf.body.includes('однородным многочленом второй степени'));
const ellipse = getAlgebraCard('c16_06');
assert.ok(ellipse.body.includes('вещественный эллипс, либо мнимый эллипс'));
const parabola = getAlgebraCard('c16_15');
assert.ok(parabola.body.includes('p=-\\frac{\\widetilde a_1}{\\lambda_2}'));
assert.ok(parabola.body.includes('p=-\\widetilde a_2/\\lambda_1'));
const bounded = integrationCards.find(x => x.id === 'o01');
assert.ok(bounded.html.includes('Множество \\(X\\) неограничено'));
assert.ok(!bounded.html.includes('Мн–во'));
const d1826 = tasks.find(x => x.id === 'D1826');
assert.ok(d1826.sol.includes('<br>'));
assert.ok(!d1826.sol.includes('&lt;br>'));

// The course's stored content must not include theorem proofs.
const educationalData = JSON.stringify({algebraCards, algebraBank, integrationCards, tableCards, integrationTests, tasks});
for (const forbidden of ['Доказательство', 'Докажем', 'доказательства теоремы']) {
  assert.ok(!educationalData.toLowerCase().includes(forbidden.toLowerCase()), `No theorem-proof content: ${forbidden}`);
}
for (const [name, text] of [['algebra', algebra], ['integration', integration]]) {
  for (const typo of ['по крайне мере', 'безисного', 'Орфография', '&lt;br>']) {
    if (name === 'integration' && typo === 'безисного') continue;
    if (name === 'algebra' && typo === 'по крайне мере') continue;
    assert.ok(!text.includes(typo), `${name} no stale typo/markup: ${typo}`);
  }
}
console.log('PASS: MathLab v1.1.2 preserves v1.0.1 fixed content counts, IDs, answer keys, source links, no theorem proofs and final editorial fixes.');
