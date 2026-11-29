'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');
const html = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(TRAINER, 'app.js'), 'utf8');
const styles = fs.readFileSync(path.join(TRAINER, 'styles.css'), 'utf8');

assert(html.includes('id="limits-table-topic-picker"'), 'Table needs a topic picker');
assert(html.includes('id="limits-table-hide"'), 'Table needs the hide/show answers control');
assert(html.includes('id="limits-table-summary"'), 'Table needs a summary region');
assert(html.includes('id="limits-table-body"'), 'Table needs a formula container');
assert(!html.includes('Справочная таблица пределов и эквивалентностей будет подготовлена'), 'Old placeholder must be removed');
assert(html.indexOf('./data/limits-table.js') < html.indexOf('./table.js'), 'Table data must load before table logic');
assert(html.indexOf('./table.js') < html.indexOf('./app.js'), 'Table logic must load before app bootstrap');
assert(app.includes('MathLabLimitsTable.attach'), 'The table controller must be attached by the trainer app');
assert(styles.includes('#limits-view-table .limits-table-formula'), 'Table styles must be scoped to the Limits table view');

const context = { window: {}, console, Math };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', 'limits-table.js'), 'utf8'), context, { filename: 'limits-table.js' });
const groups = context.window.MathLabLimitsTableData.groups;
assert.strictEqual(groups.length, 2, 'Only the two user-approved groups are included');
assert.strictEqual(groups[0].title, 'Замечательные пределы');
assert.strictEqual(groups[0].items.length, 7, 'Slide 26 plus the two requested trigonometric corollaries');
assert.strictEqual(groups[1].title, 'Эквивалентные бесконечно малые');
assert.strictEqual(groups[1].items.length, 6, 'Only the first six equivalents with x are included');
const items = groups.flatMap((group) => group.items);
assert.strictEqual(items.length, 13);
assert.strictEqual(new Set(items.map((item) => item.id)).size, 13, 'Formula IDs must be unique');
const tableQuestionIds = groups.flatMap((group) => group.questionIds || []);
assert.strictEqual(new Set(tableQuestionIds).size, 16, 'The Table test filter must use unique question links');
assert(tableQuestionIds.includes('lim-test-fn-053') && tableQuestionIds.includes('lim-test-fn-062'), 'Remarkable-limit questions must be linked to the Table filter');
assert(tableQuestionIds.includes('lim-test-fn-081') && tableQuestionIds.includes('lim-test-fn-090'), 'Equivalent-infinitesimal questions must be linked to the Table filter');
assert.strictEqual(items.map((item) => item.id).join(','), [
  'lim-table-r01', 'lim-table-r02', 'lim-table-r03', 'lim-table-r04', 'lim-table-r05', 'lim-table-r06', 'lim-table-r07',
  'lim-table-e01', 'lim-table-e02', 'lim-table-e03', 'lim-table-e04', 'lim-table-e05', 'lim-table-e06'
].join(','));
assert(items.every((item) => item.left && item.relation && item.right && item.src), 'Every formula needs an expression, relation, answer and source');
assert(groups[0].items[4].conditions.includes('a>0'), 'Parameterized logarithm limit must state a > 0');
assert.strictEqual(groups[0].items[5].right, '1', 'The tangent consequence of the first remarkable limit must be included');
assert.strictEqual(groups[0].items[6].right, '\\frac12', 'The cosine consequence of the first remarkable limit must be included');
assert.strictEqual(groups[1].items[0].right, 'x');
assert.strictEqual(groups[1].items[5].left, 'e^x-1');

// Check the TeX payloads with the locally bundled KaTeX parser.
const katex = require(path.join(ROOT, 'assets', 'vendor', 'katex', 'katex.min.js'));
items.forEach((item) => {
  const tex = item.left + ' ' + item.relation + ' ' + item.right;
  assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true }), 'Invalid TeX in ' + item.id);
  if (item.conditions) {
    const fragments = Array.from(item.conditions.matchAll(/\\\((.*?)\\\)/g), (match) => match[1]);
    fragments.forEach((fragment) => assert.doesNotThrow(() => katex.renderToString(fragment, { throwOnError: true }), 'Invalid condition TeX in ' + item.id));
  }
});

// Small DOM harness for the table's interactive filter and hide/reveal behavior.
const nodes = new Map();
const listeners = Object.create(null);
const pickerConfigs = [];
let mathRenderCount = 0;
function makeNode(id) {
  if (!nodes.has(id)) {
    const node = {
      id, innerHTML: '', textContent: '', hidden: false, attributes: {},
      addEventListener(type, handler) { listeners[id + ':' + type] = handler; },
      removeEventListener(type) { delete listeners[id + ':' + type]; },
      setAttribute(name, value) { this.attributes[name] = value; },
      getAttribute(name) { return this.attributes[name]; },
      querySelectorAll(selector) {
        if (selector !== '.limits-table-reveal') return [];
        const ids = Array.from(this.innerHTML.matchAll(/class="btn alt limits-table-reveal" type="button" data-id="([^"]+)"/g), (match) => match[1]);
        return ids.map((itemId) => ({
          getAttribute() { return itemId; },
          addEventListener(type, handler) { listeners['reveal:' + itemId + ':' + type] = handler; }
        }));
      }
    };
    nodes.set(id, node);
  }
  return nodes.get(id);
}
const root = { querySelector(selector) { return makeNode(selector.replace(/^#/, '')); } };
context.window.renderMathInElement = function () { mathRenderCount += 1; };
context.window.MathLabChapterPicker = {
  attach(config) {
    pickerConfigs.push(config);
    return { setValue(value) { this.value = value; }, destroy() {} };
  }
};
vm.runInContext(fs.readFileSync(path.join(TRAINER, 'table.js'), 'utf8'), context, { filename: 'table.js' });
const controller = context.window.MathLabLimitsTable.attach({ root, data: context.window.MathLabLimitsTableData });
const summary = makeNode('limits-table-summary');
const body = makeNode('limits-table-body');
const hide = makeNode('limits-table-hide');
assert(summary.textContent.includes('13 формул в 2 разделах'));
assert.strictEqual((body.innerHTML.match(/<article class="card limits-table-card">/g) || []).length, 13);
assert(mathRenderCount > 0, 'Rendered table formulas must be passed to KaTeX');

listeners['limits-table-hide:click']();
assert.strictEqual(hide.attributes['aria-pressed'], 'true');
assert.strictEqual((body.innerHTML.match(/limits-table-reveal/g) || []).length, 13, 'Hide answers must create one reveal control per formula');
listeners['reveal:lim-table-r01:click']();
assert(controller.getState().revealed.includes('lim-table-r01'), 'Revealing one formula marks that answer as visible');
assert(body.innerHTML.includes('\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1'), 'The first remarkable limit answer must be restored');

pickerConfigs[0].onChange('remarkable');
assert(summary.textContent.includes('7 формул'));
assert.strictEqual((body.innerHTML.match(/<article class="card limits-table-card">/g) || []).length, 7);
pickerConfigs[0].onChange('equivalents');
assert(summary.textContent.includes('6 формул'));
assert(body.innerHTML.includes('arcsin'));
assert(body.innerHTML.includes('arctan'));

console.log('MathLab limits table: 2 groups, 13 formulas, KaTeX, filters, hide/reveal — PASS');
