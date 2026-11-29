const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const algebra = read('trainers/algebra/index.html');
const integration = read('trainers/integration/index.html');
const components = read('assets/css/mathlab-components.css');

// Higher Algebra: prevent horizontal width jumps when the active panel changes;
// disable scroll anchoring inside the changing content stage.
assert.match(algebra, /overflow-y\s*:\s*scroll\s*;?[^}]*scrollbar-gutter\s*:\s*stable\s*;?\s*\}/i);
assert.match(algebra, /\.view-stage\s*\{[^}]*overflow-anchor\s*:\s*none\s*;?\s*\}/is);
assert.doesNotMatch(algebra, /\.chapter-picker\.open\s*(?:\n\s*)+#recall-order/,
  'No orphaned picker selector may be merged into the next CSS rule');

// Integration: keep the common spacing and button design tokens.
assert.match(integration, /#mview\s*>\s*#mmenu\s*>\s*\.chapter-picker\s*,\s*#pview\s*>\s*\.chapter-picker\s*\{\s*margin-bottom\s*:\s*10px\s*;\s*\}/);
assert.match(components, /\.order-chip\s*\{[^}]*min-height\s*:\s*34px[^}]*padding\s*:\s*0\s+11px[^}]*font-size\s*:\s*13px/is);
assert.match(integration, /id="xorder"[^>]*aria-pressed="false"[^>]*>Порядок: случайно<\/button>/);
assert.match(integration, /var\s+testOrder\s*=\s*'random'/);
assert.match(integration, /testQueue\s*=\s*testOrder\s*===\s*'ordered'\s*\?\s*filteredQuestions\.slice\(\)\s*:\s*recallShuffle\(filteredQuestions\)/);
assert.match(integration, /Порядок: по порядку/);
assert.match(integration, /Порядок: случайно/);
assert.match(integration, /Изменить порядок и начать тест заново\?/);
assert.match(integration, /aria-pressed/);

console.log('PASS: MathLab v0.11 scroll stability, Integration selector spacing and test-order toggle.');
