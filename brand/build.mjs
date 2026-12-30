// Draws the app's icons and, in docs/, the header, the sheets and the card: `node brand/build.mjs`.
import fs from 'node:fs';
import { egg, linnet, mark } from '../web/js/art.js';
import { ICONS, iconPix } from '../web/js/icons.js';
import { Pix } from '../web/js/pixels.js';
import { plate } from '../web/js/scenes.js';
import { MARKS, OP_COLORS, markPix, sprite } from '../web/js/sprites.js';
import { png, themeColors } from './png.mjs';
import { write } from './type/draw.mjs';

const out = (file, pix, scale) => fs.writeFileSync(new URL(`../${file}`, import.meta.url), png(pix, { scale, names: { c: 'ink' } }));
const as = (pix, colors) => { pix.p = pix.p.map((c) => colors[c] || c); return pix; };
const badge = (p, id, x, y) => p.pill(x, y, 22, 22, 'ink', 2).pill(x + 1, y + 1, 20, 20, OP_COLORS[id]?.hot || 'dusk').put(as(markPix(id), { c: 'white' }), x + 3, y + 3);
const drawing = (p, id, op, x, y) => p.pill(x - 1, y - 1, 34, 34, 'ink', 1).put(as(sprite(id), OP_COLORS[op]), x, y);
// The app's window: an ink frame with cut corners and a hard shadow, on the mauve desk.
function screen(w, h) {
  const p = new Pix(w, h, 'desk'), steps = [[4, 0], [2, 1], [1, 2], [0, 4]], cut = (x, y, W, H, c) => { for (const [a, b] of steps) p.rect(x + a, y + b, W - a * 2, H - b * 2, c); };
  p.shade(0.5, 'stone', 12, 12, w - 3, h - 3); cut(8, 8, w - 16, h - 16, 'ink'); cut(10, 10, w - 20, h - 20, 'paper');
  return p;
}
const band = (p, text, x, y, w) => { p.rect(x, y, w, 1, 'stone').rect(x, y + 17, w, 1, 'stone'); write(p, text, x + 8, y + 12, 'dusk'); };

// ---------- the app's icons ----------
for (const size of [64, 192, 512]) out(`web/icon-${size}.png`, mark(), size / 32);

// ---------- every small sign ----------
const COLS = 7, W = 34, H = 32, rows = Math.ceil(ICONS.length / COLS), signs = new Pix(COLS * W + 12, rows * H + 72, 'paper');
ICONS.forEach((n, i) => { const x = 6 + (i % COLS) * W, y = 9 + Math.floor(i / COLS) * H; signs.put(iconPix(n), x + 9, y).text(n, Math.round(x + 17.5 - n.length * 2), y + 19, 'dusk'); });
signs.rect(0, rows * H + 5, signs.w, 1, 'stone');
Object.keys(MARKS).forEach((k, i) => badge(signs, k, 13 + (i % 6) * 39, rows * H + 12 + Math.floor(i / 6) * 28));
out('docs/icons.png', signs, 5);

// ---------- the brand on one page ----------
{
  const p = screen(500, 336), y0 = 10, tall = 316, l = 10, m = 168, r = 332, w = 157;
  p.put(plate(r - m, tall), m, y0).rect(m, y0, 1, tall, 'stone').rect(r - 1, y0, 1, tall, 'stone');
  for (const [a, b] of [[4, 0], [2, 1], [1, 2]]) p.rect(l, y0 + tall - 1 - b, a, 1, 'ink'); // the frame's lower corner stays cut

  write(p, 'Eyebright', l + 8, 38, 'ink', { k: 2, bold: true });
  write(p, 'Save a picture.', l + 8, 57, 'ink'); write(p, 'Find out how it works.', l + 8, 72, 'ink');
  band(p, 'The typeface', l, 84, w);
  write(p, 'Eye', l + 8, 151, 'ink', { k: 4, bold: true });
  ['abcdefghijklm', 'nopqrstuvwxyz', '0123456789 ?&!'].forEach((t, i) => { write(p, t, l + 8, 178 + i * 15, 'ink', { gap: 3 }); });
  write(p, 'Bold for titles', l + 8, 226, 'ink', { bold: true });
  band(p, 'The bird and her egg', l, 238, w);
  const bird = linnet(new Pix(18, 16), 0, 0); for (let y = 0; y < 16; y++) for (let x = 0; x < 18; x++) if (bird.at(x, y)) p.rect(l + 10 + x * 3, 264 + y * 3, 3, 3, bird.at(x, y));
  egg(p, l + 88, 288, 22); egg(p, l + 128, 299, 11);

  const icon = mark(); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (icon.at(x, y)) p.rect(r + 9 + x * 2, 20 + y * 2, 2, 2, icon.at(x, y));
  p.put(icon, r + 84, 52).put(iconPix('home'), r + 128, 68);
  band(p, 'Four questions', r, 96, w);
  Object.entries(OP_COLORS).forEach(([op, { hot, pale }], i) => {
    const x = r + 9 + i * 36; badge(p, op, x + 3, 122);
    p.pill(x, 150, 28, 14, 'ink').rect(x + 1, 151, 26, 12, pale).pill(x, 166, 28, 14, 'ink').rect(x + 1, 167, 26, 12, hot);
  });
  band(p, 'One egg, ninety ways', r, 190, w);
  [['pop-out', 'differentiate'], ['repetition', 'group'], ['gaze-cue', 'sequence'], ['implied-presence', 'infer']].forEach(([id, op], i) => drawing(p, id, op, r + 8 + i * 36, 216));
  band(p, 'Paper, ink and yellow', r, 260, w);
  ['ink', 'dusk', 'stone', 'sand', 'paper', 'white', 'desk', 'eye'].forEach((c, i) => p.pill(r + 8 + i * 18, 286, 15, 28, 'ink').rect(r + 9 + i * 18, 287, 13, 26, c));
  out('docs/brand.png', p, 3);
}

// ---------- the ninety techniques, in the order of the four questions ----------
{
  const { techniques } = JSON.parse(fs.readFileSync(new URL('../taxonomy/taxonomy.json', import.meta.url), 'utf8'));
  const order = Object.keys(OP_COLORS), op = (t) => t.paths[0].split('/')[0], all = [...techniques].sort((a, b) => order.indexOf(op(a)) - order.indexOf(op(b)));
  const cols = 15, step = 38, p = screen(cols * step + 28, Math.ceil(all.length / cols) * step + 28);
  all.forEach((t, i) => drawing(p, t.id, op(t), 17 + (i % cols) * step, 17 + Math.floor(i / cols) * step));
  out('docs/techniques.png', p, 4);
}

// ---------- the top of the README: a plant for each theme, in that theme's colors ----------
{
  const w = 480, h = 134, pane = 72, r = w - 10, p = screen(w, h);
  ['meadow', 'lime', 'mallow', 'flax'].forEach((name, i) => {
    const c = themeColors(name), x = r - (4 - i) * pane;
    p.put(as(plate(pane - 1, h - 20), { ...c, lilac: c[c.first], 'lilac-deep': c[`${c.first}-deep`] }), x + 1, 10).rect(x, 10, 1, h - 20, 'ink');
  });
  for (const [a, b] of [[4, 0], [2, 1], [1, 2]]) p.rect(r - a, 10 + b, a, 1, 'ink').rect(r - a, h - 11 - b, a, 1, 'ink'); // the frame's corners stay cut
  write(p, 'Eyebright', 22, 62, 'ink', { k: 2, bold: true });
  write(p, 'Save a picture.', 23, 84, 'ink'); write(p, 'Find out how it works.', 23, 99, 'ink');
  out('docs/header.png', p, 5);
}

// ---------- the picture people see when the link is shared ----------
{
  const p = screen(320, 160);
  p.put(plate(128, 140), 182, 10).rect(182, 10, 1, 140, 'stone');
  write(p, 'Eyebright', 24, 58, 'ink', { k: 2, bold: true });
  write(p, 'Save a picture.', 25, 84, 'ink'); write(p, 'Find out how it works.', 25, 100, 'ink');
  Object.keys(OP_COLORS).forEach((op, i) => badge(p, op, 24 + i * 28, 116));
  out('docs/card.png', p, 4);
}
