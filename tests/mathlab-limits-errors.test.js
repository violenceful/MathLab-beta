'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const TRAINER = path.join(ROOT, 'trainers', 'limits');
const html = fs.readFileSync(path.join(TRAINER, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(TRAINER, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(TRAINER, 'styles.css'), 'utf8');
const controller = fs.readFileSync(path.join(TRAINER, 'errors.js'), 'utf8');

assert(html.includes('id="limits-view-mist" data-view="mist"'), 'Errors must be registered as a trainer-shell tab');
for (const id of [
  'limits-errors-menu', 'limits-errors-topic-picker', 'limits-errors-summary', 'limits-errors-start',
  'limits-errors-list', 'limits-errors-clear', 'limits-errors-train', 'limits-errors-progress',
  'limits-errors-source', 'limits-errors-stem', 'limits-errors-options', 'limits-errors-check',
  'limits-errors-result', 'limits-errors-result-head', 'limits-errors-result-trap',
  'limits-errors-result-body', 'limits-errors-result-source', 'limits-errors-grade',
  'limits-errors-known', 'limits-errors-unknown', 'limits-errors-next', 'limits-errors-stop'
]) assert(html.includes('id="' + id + '"'), 'Errors markup must include #' + id);
assert(html.includes('../../assets/js/mathlab-error-badge.js'), 'Errors tab must load the shared counter badge');
assert(html.includes('./errors.js'), 'Errors controller must load before app.js');
assert(app.includes('MathLabLimitsErrors.attach'), 'The app must initialize the Errors controller');
assert(app.includes('testData: global.MathLabLimitsTestData'), 'Errors must resolve mistakes against the current test bank');
assert(controller.includes("'mathlab-limits-mistakes-v1'"), 'Errors must use the existing Limits-only mistake namespace');
assert(controller.includes("key.indexOf('t:') === 0"), 'Test errors must resolve using t:<question-id> keys');
assert(controller.includes("key.indexOf('c:') === 0"), 'Recall errors must resolve using c:<card-id> keys');
assert(controller.includes('delete mistakes[key];'), 'A correct review must remove the item from the active mistakes list');
assert(controller.includes('mathlab-limits-mistakes-change'), 'The Errors view must listen for same-page mistake-store updates');
assert(controller.includes("'Нажмите ещё раз, чтобы очистить всё'"), 'Clearing all mistakes must use the reference two-step confirmation');
assert(css.includes('#limits-view-mist .limits-errors-row'), 'Errors styles must be scoped to the Limits mode');
console.log('MathLab Limits Errors static contract: markup, module wiring, isolated store, immediate resolution and scoped styles — PASS');
