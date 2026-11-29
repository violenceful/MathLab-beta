const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const textExt = new Set(['.html', '.js', '.css', '.md', '.txt', '.json', '.svg']);
const from = codes => String.fromCodePoint(...codes);
const stems = [
  from([0x421, 0x432, 0x435, 0x442, 0x43e, 0x432]),
  from([0x424, 0x43e, 0x43c, 0x438, 0x43d, 0x44b, 0x445]),
  from([0x53, 0x76, 0x65, 0x74, 0x6f, 0x76]),
  from([0x46, 0x6f, 0x6d, 0x69, 0x6e, 0x79, 0x6b, 0x68])
];
const patterns = stems.map(stem => new RegExp(stem + '[\\p{L}]*', 'giu'));
const hits = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['.git', 'node_modules'].includes(entry.name)) continue;
      walk(full);
    } else if (textExt.has(path.extname(entry.name).toLowerCase())) {
      const content = fs.readFileSync(full, 'utf8');
      for (const re of patterns) {
        re.lastIndex = 0;
        let match;
        while ((match = re.exec(content))) {
          const before = content.slice(0, match.index);
          const line = before.split('\n').length;
          hits.push(`${path.relative(root, full)}:${line}:${match[0]}`);
        }
      }
    }
  }
}
walk(root);
assert.deepStrictEqual(hits, [], `Personal source attributions remain:\n${hits.join('\n')}`);
console.log('PASS: no lecturer/author personal attributions in project text files.');
