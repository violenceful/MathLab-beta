const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'trainers/algebra/index.html'), 'utf8');
const match = html.match(/const SECTIONS\s*=\s*(\[.*?\]);\s*\nconst ALL_ITEMS/s);
assert.ok(match, 'SECTIONS data block must be present');
const sections = JSON.parse(match[1]);
const cards = sections.flatMap(section => section.items);
const byId = new Map(cards.map(card => [card.id, card]));
assert.strictEqual(cards.length, 321, 'Theory card count must remain stable');
assert.strictEqual(byId.size, cards.length, 'Theory card IDs must remain unique');

const affine = byId.get('sl18');
assert.ok(affine && affine.body.includes('любой элемент из'));
assert.ok(affine.body.includes('любой фиксированный элемент'));
assert.ok(affine.body.includes('y=x_0+x'));
assert.ok(affine.body.includes('или <b>гиперплоскостью</b>'));

const affineProperties = byId.get('sl19');
assert.ok(affineProperties.body.includes('Если \\(x_0\\in M\\)'));
assert.ok(affineProperties.body.includes('не является векторным пространством'));
assert.ok(!affineProperties.body.includes('r(A)=1'));

const ellipse = byId.get('c16_06');
assert.ok(ellipse.body.includes('вещественный эллипс, либо мнимый эллипс'));
assert.ok(ellipse.body.includes('x^2+y^2+1=0'));
assert.ok(ellipse.body.includes('умножения уравнения на общий знак собственных значений'));

const parabola = byId.get('c16_15');
assert.ok(parabola.body.includes('p=-\\frac{\\widetilde a_1}{\\lambda_2}'));
assert.ok(parabola.body.includes('p=-\\widetilde a_2/\\lambda_1'));
assert.ok(!parabola.body.includes('\\n<p>'), 'No literal \\n sequence may appear before the added paragraph');


const gramSchmidt = byId.get('eu13_16');
assert.ok(gramSchmidt.body.includes('ортогональную систему'));
assert.ok(gramSchmidt.body.includes('ортогональные линейной оболочке предыдущих'));
assert.ok(!gramSchmidt.body.includes('Орфография'));
assert.ok(!gramSchmidt.body.includes('безисного'));
const unitaryProduct = byId.get('ev14_23');
assert.ok(unitaryProduct.body.includes('\\overline X^{\\,T}Y'));
assert.ok(unitaryProduct.body.includes('x^T\\overline Y'));
const bankMatch = html.match(/const TEST_BANK\s*=\s*(\{.*?\});\s*\n/s);
assert.ok(bankMatch, 'TEST_BANK data block must be present');
const bank = JSON.parse(bankMatch[1]);
assert.ok(!JSON.stringify(bank).includes('собственная величина'), 'Use the standard term «собственное значение».');
const matrixQuestion = bank.ch16.find(q => q.id === 'tq-c16-08');
assert.ok(matrixQuestion.question.includes(String.raw`\\a_{12}`), 'The TeX matrix must contain a proper row separator');
assert.ok(!/(?<!\\)\\a_\{12\}/.test(matrixQuestion.question), 'Malformed single-backslash matrix row separator must not remain');

console.log('PASS: higher-algebra source corrections, original hyperplane wording and preserved theory IDs/count.');
