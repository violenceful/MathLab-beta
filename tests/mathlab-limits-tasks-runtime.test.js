'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');

class MockNode {
  constructor(id) {
    this.id = id;
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this._innerHTML = '';
  }
  set innerHTML(value) { this._innerHTML = String(value); this.children = []; }
  get innerHTML() { return this._innerHTML; }
  addEventListener(type, handler) { this.listeners[type] = handler; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  appendChild(node) { this.children.push(node); }
  fire(type) { if (this.listeners[type]) this.listeners[type]({}); }
}

const nodes = new Map();
function getNode(id) {
  if (!nodes.has(id)) nodes.set(id, new MockNode(id));
  return nodes.get(id);
}
const root = { querySelector(selector) { return getNode(selector.replace(/^#/, '')); } };
const storage = new Map();
const pickerConfigs = [];
let mathRenderCount = 0;
const document = {
  createElement(tag) { return new MockNode(tag); }
};
const window = {
  confirm() { return true; },
  localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); }
  },
  renderMathInElement() { mathRenderCount += 1; },
  MathLabChapterPicker: {
    attach(config) {
      pickerConfigs.push(config);
      return { setValue(value) { this.value = value; }, destroy() {} };
    }
  }
};
const context = { window, document, console, Math, Date, JSON, Object, Array, String, Number };
vm.createContext(context);
['registry.js', 'foundations.js', 'sequences.js', 'function-limits.js', 'continuity.js', 'tasks.js'].forEach((file) => {
  vm.runInContext(fs.readFileSync(path.join(TRAINER, 'data', file), 'utf8'), context, { filename: file });
});
vm.runInContext(fs.readFileSync(path.join(TRAINER, 'tasks.js'), 'utf8'), context, { filename: 'tasks.js' });

const controller = window.MathLabLimitsTasks.attach({ root, courseData: window.MathLabLimitsData, taskData: window.MathLabLimitsTasksData });
let state = controller.getState();
assert.strictEqual(state.total, 47);
assert(state.currentId, 'A task should render immediately');
assert.strictEqual(pickerConfigs.length, 1);
assert.strictEqual(pickerConfigs[0].sections.length, 5);
assert(getNode('limits-task-source').textContent.startsWith('Демидович, № '));
assert(getNode('limits-task-stem').innerHTML.length > 0);
assert(mathRenderCount > 0, 'Problem statements should render their mathematics');

// Reveal hints progressively, then reveal a complete checked solution.
const firstTask = window.MathLabLimitsTasksData.tasks.find((task) => task.id === state.currentId);
getNode('limits-task-hint').fire('click');
state = controller.getState();
assert.strictEqual(state.hints, 1);
assert.strictEqual(getNode('limits-task-hints').children.length, 1);
while (controller.getState().hints < firstTask.hints.length) getNode('limits-task-hint').fire('click');
assert.strictEqual(getNode('limits-task-hint').textContent, 'Все подсказки показаны');
assert.strictEqual(getNode('limits-task-hint').disabled, true);
getNode('limits-task-show').fire('click');
state = controller.getState();
assert.strictEqual(state.answerShown, true);
assert.strictEqual(getNode('limits-task-result').hidden, false);
assert.strictEqual(getNode('limits-task-controls').hidden, true);
assert(getNode('limits-task-answer').innerHTML.length > 0);
assert(getNode('limits-task-solution').innerHTML.length > 0);
assert(getNode('limits-task-check').innerHTML.length > 0);

// Marking a revealed task as solved persists only the Limits tasks key.
const firstId = state.currentId;
getNode('limits-task-solved').fire('click');
state = controller.getState();
assert.strictEqual(state.solved, 1);
assert.notStrictEqual(state.currentId, firstId);
const saved = JSON.parse(storage.get('mathlab-limits-tasks-v1'));
assert.strictEqual(saved.done[firstId], true);
assert.strictEqual(storage.has('mathlab-limits-mistakes-v1'), false, 'Task completion must not touch the test-mistake storage');

// A fresh controller restores completed tasks and omits them from the queue.
const secondRootNodes = new Map();
const secondRoot = { querySelector(selector) {
  const id = selector.replace(/^#/, '');
  if (!secondRootNodes.has(id)) secondRootNodes.set(id, new MockNode(id));
  return secondRootNodes.get(id);
} };
const restored = window.MathLabLimitsTasks.attach({ root: secondRoot, courseData: window.MathLabLimitsData, taskData: window.MathLabLimitsTasksData });
assert.strictEqual(restored.getState().solved, 1);
assert.strictEqual(restored.getState().total, 47);
assert.strictEqual(restored.getState().queued, 46, 'The completed task must be omitted from the restored queue');

// Topic selection resets the queue to the requested topical block.
pickerConfigs[0].onChange('continuity');
state = controller.getState();
assert.strictEqual(state.block, 'continuity');
const solvedContinuity = window.MathLabLimitsTasksData.tasks.some((task) => task.id === firstId && task.block === 'continuity') ? 1 : 0;
const remainingContinuity = 9 - solvedContinuity;
assert.strictEqual(state.total, 9);
assert.strictEqual(state.queued, remainingContinuity, 'The block queue should omit a completed task only when it belongs to that block');
assert(state.currentId, 'The selected task block should have an active task');

// Skip advances without incorrectly recording a solution.
const beforeSkip = state.currentId;
getNode('limits-task-next').fire('click');
state = controller.getState();
assert.strictEqual(state.index, 1);
assert.strictEqual(state.skipped, 1);
assert.strictEqual(state.solved, solvedContinuity);
assert.notStrictEqual(state.currentId, beforeSkip);

// Unsolved tasks are moved later in the queue, not marked complete.
getNode('limits-task-show').fire('click');
const unsolvedId = controller.getState().currentId;
getNode('limits-task-unsolved').fire('click');
state = controller.getState();
assert.strictEqual(state.solved, solvedContinuity);
assert.notStrictEqual(state.currentId, unsolvedId, 'An unsolved item should be deferred behind other queued exercises');

// Global reset clears the task-only persistence while preserving other localStorage namespaces.
getNode('limits-task-reset').fire('click');
assert.strictEqual(JSON.parse(storage.get('mathlab-limits-tasks-v1')).done && Object.keys(JSON.parse(storage.get('mathlab-limits-tasks-v1')).done).length, 0);
restored.destroy();
controller.destroy();
console.log('MathLab Limits task runtime: hints, solution reveal, solved persistence, block picker, skip, defer and reset — PASS');
