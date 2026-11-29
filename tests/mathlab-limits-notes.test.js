'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');
const DATA_DIR = path.join(TRAINER, 'data');
const context = { window: {} };
vm.createContext(context);

['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js'].forEach((file) => {
  const source = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
  vm.runInContext(source, context, { filename: file });
});

const data = context.window.MathLabLimitsData;
assert(data, 'MathLabLimitsData must be initialized');
assert.strictEqual(data.examQuestions.length, 23, 'All 23 exam questions must be present');
assert.strictEqual(JSON.stringify(Array.from(data.examQuestions, (q) => q.id)), JSON.stringify(Array.from({ length: 23 }, (_, i) => i + 1))); 
assert.strictEqual(data.sections.length, 17, 'The notes should be grouped into the current 17 thematic groups');

const cards = data.sections.flatMap((section) => section.items);
assert(cards.length > 0, 'Notes must contain cards');
const ids = cards.map((card) => card.id);
assert.strictEqual(new Set(ids).size, ids.length, 'Card IDs must be unique');
assert(ids.every((id) => /^lim-c\d{4}$/.test(id)), 'Every card ID must use the lim-cNNNN format');

const usedSlides = new Set();
const coveredQuestions = new Set();
for (const section of data.sections) {
  assert(section.id && section.title && Array.isArray(section.items), 'Each section needs id/title/items');
  for (const card of section.items) {
    assert(card.title && card.html && /^Слайд (?:[2-9]|[12]\d|3[0-5])$/.test(card.src), `Card ${card.id} needs a valid title, content, and slide source`);
    const slide = Number(card.src.match(/\d+/)[0]);
    usedSlides.add(slide);
    assert(Array.isArray(card.q), `Card ${card.id} must have an exam-question array`);
    card.q.forEach((question) => {
      assert(Number.isInteger(question) && question >= 1 && question <= 23, `Card ${card.id} contains invalid exam question ${question}`);
      coveredQuestions.add(question);
    });
  }
}
assert.deepStrictEqual([...usedSlides].sort((a, b) => a - b), Array.from({ length: 34 }, (_, i) => i + 2), 'Every slide from 2 through 35 must be represented');
assert.deepStrictEqual([...coveredQuestions].sort((a, b) => a - b), Array.from({ length: 23 }, (_, i) => i + 1), 'Every exam question 1–23 must be connected to at least one card');

const html = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
const tabNames = ['Конспект', 'Формулировки', 'Тест', 'Таблица', 'Ошибки', 'Задачи'];
for (const name of tabNames) assert(html.includes('>' + name + '</button>'), `Missing tab ${name}`);
assert.strictEqual((html.match(/data-tab="/g) || []).length, 6, 'The trainer must show exactly six modes');
assert.strictEqual((html.match(/data-view="/g) || []).length, 6, 'Each tab needs a matching panel');
assert.strictEqual((html.match(/<main\b/gi) || []).length, 1, 'The notes should not introduce nested main landmarks');
for (const name of tabNames) {
  const tab = html.match(new RegExp('<button[^>]*data-tab=\"[^\"]+\"[^>]*>' + name + '</button>'));
  assert(tab, `Missing accessible tab markup for ${name}`);
  const panelId = tab[0].match(/aria-controls=\"([^\"]+)/);
  assert(panelId && html.includes('id=\"' + panelId[1] + '\"'), `Tab ${name} must control an existing panel`);
}

const allCardText = cards.map((card) => card.html).join(' ');
assert(!/\beventual\b/i.test(allCardText), 'Card text must not contain stray English wording');
const resourcePaths = [];
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const value = match[1];
  if (/^(?:https?:|mailto:|#)/i.test(value)) continue;
  if (value.startsWith('../../') || value.startsWith('./')) resourcePaths.push(path.resolve(TRAINER, value));
}
for (const resource of resourcePaths) assert(fs.existsSync(resource), `Missing local trainer resource: ${path.relative(ROOT, resource)}`);
assert(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').includes('trainers/limits/index.html'), 'Main catalog must link to the limits trainer');

const katex = require(path.join(ROOT, 'assets', 'vendor', 'katex', 'katex.min.js'));
let mathFragments = 0;
for (const card of cards) {
  for (const [pattern, displayMode] of [[/\\\((.*?)\\\)/g, false], [/\\\[(.*?)\\\]/g, true]]) {
    let match;
    while ((match = pattern.exec(card.html))) {
      mathFragments += 1;
      assert(!match[1].includes('<'), `Raw '<' inside HTML-inserted TeX must be HTML-escaped in ${card.id}: ${match[1]}`);
      const tex = match[1].replace(/&lt;/g, '<');
      assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true, displayMode }), `KaTeX parse failed in ${card.id}: ${tex}`);
    }
  }
}
assert(mathFragments > 0, 'The notes need mathematical fragments');

console.log(`MathLab limits notes: ${cards.length} cards, ${data.sections.length} groups, ${data.examQuestions.length} exam questions, ${usedSlides.size} source slides, ${mathFragments} KaTeX fragments — PASS`);
