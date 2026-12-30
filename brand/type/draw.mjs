// Writes with the app's own typeface into a drawing: for the sheets in docs/ and for the
// lettering in the sample scenes.
import fs from 'node:fs';

const cut = (name) => new Map(fs.readFileSync(new URL(`${name}.txt`, import.meta.url), 'utf8').split(/^= /m).slice(1).map((g) => {
  const [head, ...lines] = g.trimEnd().split('\n'), [char, below = 0] = head.split(' '), rows = lines.filter((r) => /^[.#]+$/.test(r));
  return [char, { rows, top: rows.length + Number(below) }];
}));
const CUTS = { regular: cut('regular'), bold: cut('bold') };

// y is the line the letters stand on. Gives back where the text ends.
export function write(p, text, x, y, c, { k = 1, bold = false, gap = 2 } = {}) {
  for (const ch of text) {
    const g = CUTS[bold ? 'bold' : 'regular'].get(ch);
    if (!g) { x += 4 * k; continue; }
    g.rows.forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') p.rect(x + i * k, y + (j - g.top) * k, k, k, c); }));
    x += (g.rows[0].length + gap) * k;
  }
  return x - gap * k;
}
