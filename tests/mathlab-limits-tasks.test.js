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

const context = { window: {}, console, Math, JSON, Object, Array, String, Number };
vm.createContext(context);
['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js', 'tasks.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});
const data = context.window.MathLabLimitsTasksData;
assert(data && Array.isArray(data.tasks) && Array.isArray(data.blocks));
assert.strictEqual(data.tasks.length, 47, 'The task bank should contain 47 curated exercises');
assert.strictEqual(data.blocks.length, 5, 'Tasks are separated into five topical blocks');
assert.strictEqual(Array.from(data.blocks, (block) => block.id).join(','), 'sequences,function-limits,remarkable-limits,asymptotics,continuity');
assert.strictEqual(new Set(data.blocks.map((block) => block.id)).size, data.blocks.length, 'Block IDs must be unique');
assert.strictEqual(new Set(data.tasks.map((task) => task.id)).size, data.tasks.length, 'Task IDs must be unique');

const cards = new Set(context.window.MathLabLimitsData.sections.flatMap((section) => section.items.map((card) => card.id)));
data.tasks.forEach((task) => {
  assert(task.id.startsWith('lim-task-dem-'), 'Task IDs must be stable and scoped to the Limits trainer');
  assert(data.blocks.some((block) => block.id === task.block), task.id + ' must reference a known block');
  assert(task.dn && task.src === 'Демидович, № ' + task.dn, task.id + ' must preserve its source exercise number');
  assert(task.stem && task.ans && task.sol && task.chk && task.checkTitle, task.id + ' needs a complete problem, answer, solution and independent check');
  assert(Array.isArray(task.hints) && task.hints.length >= 1, task.id + ' needs progressive hints');
  assert(Array.isArray(task.cards) && task.cards.length >= 1, task.id + ' must link to at least one theory card');
  task.cards.forEach((cardId) => assert(cards.has(cardId), task.id + ' links to missing card ' + cardId));
});

// Validate every inline/display TeX expression with the local KaTeX build.
const katex = require(path.join(ROOT, 'assets', 'vendor', 'katex', 'katex.min.js'));
let mathCount = 0;
data.tasks.forEach((task) => {
  const fields = [task.stem, task.ans, task.sol, task.chk].concat(task.hints);
  fields.forEach((value) => {
    const matches = value.matchAll(/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g);
    for (const match of matches) {
      mathCount += 1;
      const tex = match[1] !== undefined ? match[1] : match[2];
      assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true }), 'Invalid KaTeX in ' + task.id + ': ' + tex);
      assert(!/[<>]/.test(tex), 'Raw HTML comparison characters must not occur in TeX in ' + task.id);
    }
  });
});
assert(mathCount > 300, 'The task bank must provide substantial mathematically formatted content');

const requiredIds = [
  'limits-task-topic-picker', 'limits-task-summary', 'limits-task-reset', 'limits-task-source', 'limits-task-stem',
  'limits-task-hints', 'limits-task-controls', 'limits-task-hint', 'limits-task-show', 'limits-task-restart',
  'limits-task-result', 'limits-task-answer', 'limits-task-solution', 'limits-task-check-title', 'limits-task-check',
  'limits-task-result-source', 'limits-task-unsolved', 'limits-task-solved', 'limits-task-next'
];
requiredIds.forEach((id) => assert(html.includes('id="' + id + '"'), 'Task mode is missing #' + id));
assert(html.indexOf('./data/tasks.js') < html.indexOf('./tasks.js'), 'Task data must load before its controller');
assert(html.indexOf('./tasks.js') < html.indexOf('./app.js'), 'Task controller must load before app bootstrap');
assert(app.includes('MathLabLimitsTasks.attach'), 'The app must attach the task controller');
assert(styles.includes('#limits-view-task .limits-task-stem'), 'Task presentation must be scoped to the Limits task view');
assert(!html.includes('Задачи для пределов будут подготовлены'), 'The old task placeholder must be removed');

console.log('MathLab Limits tasks: ' + data.tasks.length + ' tasks, ' + data.blocks.length + ' blocks, ' + mathCount + ' KaTeX fragments — PASS');
