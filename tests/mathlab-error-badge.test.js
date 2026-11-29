const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.attributes = {};
    this.className = '';
    this.hidden = false;
    this.textContent = tagName === 'button' ? 'Ошибки' : '';
    this.parentNode = null;
  }
  querySelector(selector) {
    return this.children.find((child) => selector === '.mathlab-error-badge' && child.className === 'mathlab-error-badge') || null;
  }
  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }
  removeChild(child) {
    this.children = this.children.filter((item) => item !== child);
    child.parentNode = null;
    return child;
  }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  removeAttribute(name) { delete this.attributes[name]; }
  getAttribute(name) { return this.attributes[name] ?? null; }
}

const button = new FakeElement('button');
const document = {
  querySelector(selector) { return selector === '#mistakes-tab' ? button : null; },
  createElement(tagName) { return new FakeElement(tagName); }
};
const window = {};
const source = fs.readFileSync(require.resolve('../assets/js/mathlab-error-badge.js'), 'utf8');
vm.runInNewContext(source, { window, document });

let count = 3;
const controller = window.MathLabErrorBadge.attach({
  button: '#mistakes-tab',
  label: 'Ошибки',
  getCount: () => count
});
const badge = button.querySelector('.mathlab-error-badge');
assert.ok(badge, 'The helper creates a badge if none exists');
assert.strictEqual(badge.hidden, false);
assert.strictEqual(badge.textContent, '3');
assert.strictEqual(button.getAttribute('aria-label'), 'Ошибки: 3');
assert.strictEqual(button.getAttribute('data-error-count'), '3');

controller.update(0);
assert.strictEqual(badge.hidden, true, 'Zero count hides the badge');
assert.strictEqual(button.getAttribute('aria-label'), 'Ошибки');

controller.update(124);
assert.strictEqual(badge.hidden, false);
assert.strictEqual(badge.textContent, '99+', 'Large counts are compactly displayed');
assert.strictEqual(button.getAttribute('data-error-count'), '124', 'Exact count remains in data');
assert.strictEqual(button.getAttribute('aria-label'), 'Ошибки: 124', 'Exact count remains accessible');

count = 8;
controller.refresh();
assert.strictEqual(badge.textContent, '8', 'Refresh reads the trainer-provided count');

controller.destroy();
assert.strictEqual(button.querySelector('.mathlab-error-badge'), null);
assert.strictEqual(button.getAttribute('data-error-count'), null);
assert.strictEqual(button.getAttribute('aria-label'), 'Ошибки');

console.log('PASS: shared error badge creation, count updates, zero state, 99+, accessibility, refresh and destroy.');
