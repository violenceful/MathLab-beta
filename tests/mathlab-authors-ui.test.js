'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

const home = read('index.html');
const homeCss = read('assets/css/mathlab-home.css');
const algebra = read('trainers/algebra/index.html');
const integration = read('trainers/integration/index.html');
const readme = read('README.md');
const limits = read('trainers/limits/index.html');
const limitsCss = read('trainers/limits/styles.css');

// The author acknowledgement is available from the catalogue, not from either course header.
assert.match(home, /id="authors-button"[^>]*aria-haspopup="dialog"[^>]*aria-controls="authors-dialog"/);
assert.match(home, /<dialog id="authors-dialog"[^>]*aria-labelledby="authors-dialog-title"/);
assert.match(home, /Спасибо, что пользуетесь тренажерами!/);
assert.match(home, /Предложения по улучшению:[\s\S]*?mailto:violenceful@gmail\.com/);
assert.match(home, /authors-dialog-close/);
assert.match(home, /dialog\.showModal\(\)/);
assert.match(home, /dialog\.close\(\)/);
assert.match(homeCss, /\.ml-author-button\s*\{[^}]*background:\s*var\(--ml-accent\)[^}]*color:\s*var\(--accT\)/s);
assert.match(homeCss, /\.ml-authors-dialog::backdrop/);

// The old controls, content panels and navigation hooks must be fully removed from course pages.
for (const [label, page] of [['Higher Algebra', algebra], ['Integration', integration]]) {
  assert.doesNotMatch(page, /От авторов|authors-view|aview|showing-authors|id="authors"|\$\(['"]authors['"]\)/,
    `${label}: author button/content/navigation must be absent`);
  assert.match(page, /\.hdr h1\s*\{[^}]*left:\s*50%[^}]*transform:\s*translate\(-50%,-50%\)/s,
    `${label}: title must be centered relative to the header`);
  assert.match(page, /\.course-mark\s*\{[^}]*width:\s*44px[^}]*height:\s*44px/s,
    `${label}: replacement mark should occupy a balanced header slot`);
}
assert.match(algebra, /aria-label="Множество действительных чисел">ℝ<\/span>/);
assert.match(integration, /aria-label="Интеграл">∫<\/span>/);

// The project release label and cleaned-up documentation inventory are synchronized.
assert.ok(home.includes('MathLab · версия 1.1.2'));
assert.ok(!home.includes('ml-card-modes'));
assert.ok(!/учебн(?:ых|ых) режимов|Конспект · Формулировки · Тест/.test(home));
assert.ok(readme.includes('# MathLab v1.1.2'));
const projectInstructions = read('docs/PROJECT_INSTRUCTIONS_v2.2.md');
const sourceMap = read('docs/TRAINER_SOURCES.md');
for (const planned of ['Производные', 'Ряды', 'Тригонометрия']) {
  assert.ok(projectInstructions.includes(planned), `Project instructions must cover ${planned}`);
  assert.ok(sourceMap.includes(planned), `Source map must cover ${planned}`);
}
for (const obsolete of [
  'README_STAGE2.md', 'README_STAGE3.md', 'README_STAGE5.md',
  'README_MathLab_Limits_Test_Batch2.md', 'README_MathLab_Limits_Test_Batch3.md',
  'MANIFEST_BATCH2.json', 'MANIFEST_BATCH3.json', 'LIMITS_PROGRESS.md',
  'FINAL_AUDIT_V1.0.md', 'FINAL_AUDIT_V1.0.1.md'
]) {
  assert.ok(!fs.existsSync(path.join(root, obsolete)) && !fs.existsSync(path.join(root, 'docs', obsolete)),
    `Obsolete staged documentation must be removed: ${obsolete}`);
}
assert.ok(fs.existsSync(path.join(root, 'docs/PROJECT_INSTRUCTIONS_v2.2.md')));
assert.ok(fs.existsSync(path.join(root, 'docs/TRAINER_TEMPLATE_v2.2.md')));
assert.ok(!fs.existsSync(path.join(root, 'docs/PROJECT_INSTRUCTIONS_v2.1.md')));
assert.ok(!fs.existsSync(path.join(root, 'docs/TRAINER_TEMPLATE_v2.1.md')));
assert.ok(fs.existsSync(path.join(root, 'docs/TRAINER_SOURCES.md')));
assert.ok(fs.existsSync(path.join(root, 'docs/LIMITS_FINAL_AUDIT.md')));
assert.match(limits, /<span class="limits-header-side"[^>]*>lim<\/span>/);
assert.match(limitsCss, /\.limits-header-side\s*\{[^}]*width:\s*44px[^}]*height:\s*44px[^}]*border:[^;]*var\(--line\)[^}]*border-radius:\s*50%[^}]*background:\s*var\(--surf\)/s);
assert.match(limitsCss, /\.limits-header-side\s*\{[^}]*border-radius:\s*50%/s);

console.log('PASS: author UI relocation, course icon headers, centered titles and documentation cleanup.');
