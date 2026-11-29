const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'trainers/algebra/index.html'), 'utf8');
const secMatch = html.match(/const SECTIONS\s*=\s*(\[.*?\]);\s*\nconst ALL_ITEMS/s);
const bankMatch = html.match(/const TEST_BANK\s*=\s*(\{.*?\});\s*\n/s);
assert.ok(secMatch && bankMatch, 'Both data blocks must exist');
const sections = JSON.parse(secMatch[1]);
const bank = JSON.parse(bankMatch[1]);
const cards = sections.flatMap(s => s.items);
const byId = new Map(cards.map(c => [c.id, c]));
assert.strictEqual(cards.length, 321, 'Theory card count must stay unchanged');

const expectedSources = {
  ch12: ['sl01','sl02','sl03','sl04','sl05','sl09','sl10','sl11','sl16','sl18'],
  ch13: ['eu13_01','eu13_04','eu13_05','eu13_07','eu13_08','eu13_11','eu13_12','eu13_13','eu13_14','eu13_15','eu13_16','eu13_17','eu13_19','eu13_22','eu13_23','eu13_24','eu13_25'],
  ch14: ['ev14_01','ev14_02','ev14_03','ev14_04','ev14_05','ev14_07','ev14_08','ev14_09','ev14_10','ev14_11','ev14_12','ev14_13','ev14_14','ev14_15','ev14_16','ev14_17','ev14_18','ev14_20','ev14_21','ev14_22','ev14_23','ev14_24','ev14_25','ev14_26'],
  ch15: ['qf15_01','qf15_02','qf15_03','qf15_04','qf15_05','qf15_06','qf15_07','qf15_08','qf15_09','qf15_10','qf15_11','qf15_12','qf15_13','qf15_14'],
  ch16: ['c16_01','c16_02','c16_04','c16_05','c16_06','c16_07','c16_08','c16_09','c16_10','c16_11','c16_12','c16_13','c16_14','c16_15','c16_16']
};
const expectedCounts = {ch12:10, ch13:19, ch14:24, ch15:15, ch16:15};
const allQuestionIds = new Set();
for (const [chapter, questions] of Object.entries(bank)) {
  for (const q of questions) {
    assert.ok(!allQuestionIds.has(q.id), `Question ID ${q.id} must be globally unique`);
    allQuestionIds.add(q.id);
  }
}
let added = 0;
for (const [chapter, sources] of Object.entries(expectedSources)) {
  assert.ok(Array.isArray(bank[chapter]), `${chapter} test bank is present`);
  assert.strictEqual(bank[chapter].length, expectedCounts[chapter], `${chapter} question count`);
  const covered = new Set(bank[chapter].map(q => q.sourceId));
  for (const source of sources) assert.ok(covered.has(source), `${chapter} must test ${source}`);
  for (const q of bank[chapter]) {
    added++;
    assert.ok(byId.has(q.sourceId), `${q.id} source exists`);
    assert.ok(q.options.length === 4, `${q.id} has four options`);
    assert.deepStrictEqual(q.options.map(o => o.value), ['A','B','C','D']);
    assert.ok(q.options.some(o => o.value === q.correct), `${q.id} correct key exists`);
    for (const option of q.options) {
      assert.ok(option.label.trim() && option.feedback.trim(), `${q.id}/${option.value} has text`);
    }
  }
}
assert.strictEqual(added, 83, '83 new questions should cover chapters 12–16');
const total = Object.values(bank).reduce((n, qs) => n + qs.length, 0);
assert.strictEqual(total, 291, 'Total algebra question bank count must be 291');
console.log(`PASS: ${added} new questions cover chapters 12–16; ${total} questions total.`);
