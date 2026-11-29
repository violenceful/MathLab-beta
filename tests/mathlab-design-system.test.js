const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const theme = read('assets/css/mathlab-theme.css');
const components = read('assets/css/mathlab-components.css');
const template = read('templates/trainer-template/index.html');
const guide = read('docs/TRAINER_TEMPLATE_v2.2.md');

assert.match(theme, /--error-badge:\s*#416d79\s*;/i, 'The requested error-badge color token must be defined');
assert.match(components, /\.mathlab-error-badge[\s\S]*?background:\s*var\(--error-badge(?:,\s*#416d79)?\)/i,
  'The error badge must use the shared #416d79 token');
assert.match(theme, /--good:\s*#1a7f4b\s*;/i, 'The positive-state green must remain independent');

for (const resource of [
  '../../assets/vendor/katex/katex.min.css',
  '../../assets/css/mathlab-theme.css',
  '../../assets/css/mathlab-components.css',
  '../../assets/css/mathlab-shell.css',
  '../../assets/js/mathlab-theme.js',
  '../../assets/js/mathlab-quiz.js',
  '../../assets/js/mathlab-error-badge.js',
  '../../assets/js/mathlab-trainer-shell.js',
  '../../assets/js/mathlab-chapter-picker.js',
  '../../assets/vendor/katex/katex.min.js',
  '../../assets/vendor/katex/contrib/auto-render.min.js'
]) {
  const resolved = path.resolve(root, 'templates/trainer-template', resource);
  assert.ok(fs.existsSync(resolved), `Template resource is missing: ${resource}`);
}

for (const token of [
  'data-mathlab-theme-toggle',
  'MathLabTrainerShell.bindTabs',
  'MathLabChapterPicker.attach',
  'MathLabQuiz.bindSingleChoice',
  'MathLabErrorBadge.attach',
  'Проверить ответ',
  'mathlab-error-badge'
]) {
  assert.ok(template.includes(token), `Template must include ${token}`);
}

assert.ok(guide.includes('templates/trainer-template/index.html'));
assert.ok(guide.includes('--good'));

console.log('PASS: shared green token, badge color binding, starter template resources and shared component hooks.');
