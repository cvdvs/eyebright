import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICONS, PAINTS, drawn } from '../web/js/icons.js';

const WEB = fileURLToPath(new URL('../web/', import.meta.url));
const files = fs.readdirSync(path.join(WEB, 'js'), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join(WEB, 'js', f));
const exportsOf = (text) => new Set([...text.matchAll(/^export (?:async )?(?:const|let|function|class) (\w+)/gm)].map((m) => m[1]).concat([...text.matchAll(/^export \{([^}]+)\}/gm)].flatMap((m) => m[1].split(',').map((n) => n.trim().split(' as ').pop()))));

test('pages import only what is there, and use what they import', () => {
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    for (const [line, names, from] of text.matchAll(/^import \{([^}]+)\} from '([^']+)';$/gm)) {
      const there = exportsOf(fs.readFileSync(path.join(path.dirname(f), from), 'utf8'));
      for (const n of names.split(',').map((x) => x.trim())) {
        assert.ok(there.has(n), `${path.basename(f)} imports ${n} from ${from}`);
        assert.ok(new RegExp(`\\b${n}\\b`).test(text.replaceAll(line, '')), `${path.basename(f)} doesn't use ${n}`);
      }
    }
  }
});
test('every class in the pages has a style, or is a hook a script looks for', () => {
  const css = fs.readFileSync(path.join(WEB, 'css', 'app.css'), 'utf8'), all = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const used = new Set([...all.matchAll(/\bh\('(?:\w+)?((?:\.[\w-]+)+)/g)].flatMap((m) => m[1].slice(1).split('.')));
  assert.deepEqual([...used].filter((c) => !new RegExp(`\\.${c}(?![\\w-])`).test(css) && !new RegExp(`querySelector(?:All)?\\([^)]*\\.${c}\\b`).test(all)), []);
});
test('colors in the pages come from the theme', () => {
  const css = fs.readFileSync(path.join(WEB, 'css', 'app.css'), 'utf8');
  assert.deepEqual(css.match(/#[0-9a-f]{3,8}\b(?=[^{]*\})/gi)?.filter((c) => !/^#(bar|page|screen|bezel|shade|drawer|toast)$/.test(c)) || [], []);
});
test('every icon the pages ask for is drawn, 16 by 16, in colors of the theme', () => {
  for (const n of ICONS) { const rows = drawn.get(n); assert.ok(rows.length === 16 && rows.every((r) => r.length === 16 && [...r].every((c) => c === '.' || PAINTS[c])), n); }
  const all = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n'), asked = [...all.matchAll(/(?:\bicon\(|\btool\(|icon: )'(\w+)'/g)].map((m) => m[1]);
  assert.deepEqual([...new Set([...asked, 'library', 'guide', 'briefs', 'start'])].filter((n) => !ICONS.includes(n)), []);
  assert.deepEqual(ICONS.filter((n) => !all.includes(`'${n}'`)), [], 'and nothing is drawn for nobody');
});
