// What the sample scenes share. They keep their own colors, so they stay as they are
// when the app changes its theme.
import { write } from '../brand/type/draw.mjs';
import { Pix, bayer } from '../web/js/pixels.js';

export { Pix, bayer };
export const noise = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// Colors from one to the next, mixed with ordered dots where they meet. v goes from 0 to 1.
export const mix = (colors, v, x, y) => { const k = clamp(v, 0, 0.9999) * (colors.length - 1), i = Math.floor(k); return k - i > bayer(x, y) ? colors[i + 1] : colors[i]; };
export const fade = (p, colors, y0 = 0, y1 = p.h) => p.area(() => true, (x, y) => mix(colors, (y - y0) / (y1 - y0), x, y), 0, y0, p.w, y1);
export const wave = (...parts) => (x) => parts.reduce((s, [size, long, at = 0]) => s + Math.sin(x / long + at) * size, 0);
export const under = (p, f, c) => p.area((x, y) => y >= f(x), c);
export const inOval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

// Something turned on a wheel: a jug, a pear, a vase. half(y) is half its width at that height.
export const turned = (p, cx, y0, y1, half, colors, from = -1) => p.area((x, y) => y >= y0 && y <= y1 && Math.abs(x - cx) <= half(y), (x, y) => mix(colors, ((x - cx) / (half(y) || 1)) * -from * 0.5 + 0.5, x, y), 0, y0, p.w, y1 + 1);
// A smooth line through points given as [y, value].
export const through = (pts) => (y) => {
  if (y <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i], t = (1 - Math.cos((Math.PI * (y - a)) / (b - a))) / 2; return va + (vb - va) * t; }
  return pts.at(-1)[1];
};
export const outlined = (p, line, draw) => { const q = new Pix(p.w, p.h); draw(q); const c = [...new Set(q.p.filter(Boolean))]; q.outline(line, c); return p.put(q, 0, 0); };

// Capitals from the app's own typeface, for the lettering in the scenes. y is their top.
export const letter = (p, text, x, y, c, k = 1) => write(p, text, x, y + 10 * k, c, { k, bold: true, gap: 1 });
