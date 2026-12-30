import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { themeColors } from '../brand/png.mjs';
import { toRgb } from '../web/js/pixels.js';

const css = fs.readFileSync(new URL('../web/css/tokens.css', import.meta.url), 'utf8');
const themes = [...css.matchAll(/\[data-theme='([\w-]+)'\]/g)].map((m) => m[1]);

// How far apart two colors are for reading, from 1 to 21 (WCAG).
const light = (hex) => { const [r, g, b] = toRgb(hex).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const apart = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test('every theme names every color', () => {
  assert.ok(themes.length >= 4);
  for (const t of themes) assert.deepEqual(Object.keys(themeColors(t)), Object.keys(themeColors('meadow')), t);
});

test('every theme can be read', () => {
  for (const t of themes) {
    const c = themeColors(t);
    for (const under of ['paper', 'sand', 'white', 'rose', 'leaf', 'sky', 'lilac', 'eye']) for (const text of ['ink', 'dusk']) assert.ok(apart(c[text], c[under]) >= 4.5, `${t}: ${text} on ${under} is ${apart(c[text], c[under]).toFixed(2)}, it needs 4.5`);
    for (const deep of ['rose', 'leaf', 'sky', 'lilac']) assert.ok(apart(c.white, c[`${deep}-deep`]) >= 3, `${t}: a white sign on ${deep}-deep needs 3`);
  }
});
