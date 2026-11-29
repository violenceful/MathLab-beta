const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const theme = read('assets/css/mathlab-theme.css');
const components = read('assets/css/mathlab-components.css');
assert.match(theme, /--error-badge:\s*#416d79\s*;/i);
assert.match(components, /\.mathlab-error-badge[\s\S]*?background:\s*var\(--error-badge,\s*#416d79\)/i);

for (const [file, tabs, panels] of [
  ['trainers/algebra/index.html', ['ref', 'recall', 'test'], ['ref', 'recall', 'test']],
  ['trainers/integration/index.html', ['ref', 'recall', 'test', 'table', 'mist', 'task'], ['ref', 'recall', 'test', 'table', 'mist', 'task']]
]) {
  const html = read(file);
  assert.ok(html.includes('mathlab-trainer-shell.js'), `${file}: shared trainer shell is loaded`);
  assert.ok(html.includes('mathlab-chapter-picker.js'), `${file}: shared chapter picker is loaded`);
  assert.ok(html.includes('MathLabTrainerShell.bindTabs'), `${file}: shared tabs controller is initialized`);
  assert.ok(html.includes('MathLabChapterPicker.attach'), `${file}: shared chapter picker adapter is used`);
  const tabIds = [...html.matchAll(/data-tab="([^"]+)"/g)].map((m) => m[1]);
  const panelIds = [...html.matchAll(/data-view="([^"]+)"/g)].map((m) => m[1]);
  for (const id of tabs) assert.ok(tabIds.includes(id), `${file}: missing tab ${id}`);
  for (const id of panels) assert.ok(panelIds.includes(id), `${file}: missing panel ${id}`);
  assert.ok(html.includes('aria-controls='), `${file}: tab panels are linked accessibly`);
}

const integration = read('trainers/integration/index.html');
assert.match(integration, /toggleSelected:\s*true/, 'Integration picker retains tap-selected-to-clear behavior');
const algebra = read('trainers/algebra/index.html');
assert.ok(!/document\.addEventListener\(['"]click['"],[\s\S]{0,160}chapter-picker/.test(algebra), 'Algebra does not retain old global picker click handlers');
assert.ok(!/document\.addEventListener\(['"]keydown['"],[\s\S]{0,160}chapter-picker/.test(algebra), 'Algebra does not retain old global picker Escape handlers');

console.log('PASS: #416d79 badge token and migration of both existing trainers to shared tabs and chapter-picker components.');
