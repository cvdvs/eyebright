// The plate: an eyebright in flower, the linnet on a leaf and its nest underneath.
// It grows to any size you ask for.
import { Pix, bayer } from './pixels.js';
import { egg, flower, linnet } from './art.js';
import { OP_COLORS } from './sprites.js';

// A toothed leaf, the way the real plant has them. dir: 1 right, -1 left.
function leaf(p, x, y, len, dir, droop = 0.18) {
  const at = (u) => [x + dir * u * len, y - Math.sin(u * 2.4) * len * 0.2 + u * u * len * droop], half = (u) => Math.sin(Math.min(1, u * 1.08) * Math.PI) ** 0.8 * len * 0.24 * (0.86 + 0.24 * ((u * 7) % 1));
  const inside = (i, j, more = 0) => { const u = ((i - x) * dir) / len; if (u < 0 || u > 1.02) return 0; const [, m] = at(u), d = j - m; return Math.abs(d) <= half(u) + more ? (d < 0 ? 1 : 2) : 0; };
  const x0 = Math.min(x, x + dir * len) - 2, x1 = Math.max(x, x + dir * len) + 3, y0 = y - len * 0.6, y1 = y + len * 0.6;
  p.area((i, j) => inside(i, j, 1), 'ink', x0, y0, x1, y1);
  p.area((i, j) => inside(i, j) === 1, 'leaf', x0, y0, x1, y1);
  p.area((i, j) => inside(i, j) === 2, (i, j) => (((i - x) * dir) / len < 0.9 - bayer(i, j) * 0.7 ? 'leaf-deep' : 'leaf'), x0, y0, x1, y1);
  let last = [x, y];
  for (let u = 0.05; u < 0.92; u += 0.05) { p.line(...last, ...at(u), 'ink'); last = at(u); }
  for (let u = 0.2; u < 0.8; u += 0.17) { const [a, b] = at(u); p.line(a, b, a + dir * len * 0.1, b - half(u) * 0.7, 'leaf-deep'); }
}
function bud(p, x, y, r, dir) {
  p.oval(x, y, r + 1, r * 1.25 + 1, 'ink').oval(x, y, r, r * 1.25, 'lilac').area((i, j) => ((i - x) / r) ** 2 + ((j - y) / (r * 1.25)) ** 2 <= 1 && (i - x) * dir < -r * 0.1, 'lilac-deep');
  p.poly([[x - r - 1, y + r * 0.4], [x - r * 0.3, y + r * 0.9], [x, y + r * 0.3], [x + r * 0.3, y + r * 0.9], [x + r + 1, y + r * 0.4], [x + r * 0.6, y + r * 1.7], [x - r * 0.6, y + r * 1.7]], 'leaf-deep');
}
function nest(p, x, y, w) {
  const h = w * 0.36, tall = Math.min(9, w * 0.2);
  for (const [dx, t] of [[-0.24, -0.35], [0.24, 0.3], [0, 0]]) egg(p, x + dx * w, y - tall * 0.45 + (dx ? 1 : -1), tall, { tilt: t });
  p.area((i, j) => { const u = (i - x) / (w / 2), v = (j - y) / h; return j >= y - 1 - Math.abs(u) * 2 && u * u + v * v <= 1; }, (i, j) => { const k = Math.sin(i * 0.9 + j * 2.1) + Math.sin(i * 0.31 - j * 1.3); return k > 0.7 ? 'stone' : k > -0.5 ? 'speckle' : 'ink'; }, x - w / 2, y - 6, x + w / 2 + 1, y + h + 1);
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; p.line(x + a * w * 0.5, y + 1 + (i % 3), x + a * w * 0.5 + (i % 2 ? 7 : -6), y - 4 + (i % 4), i % 2 ? 'speckle' : 'ink'); }
}

export function plate(w, h) {
  const p = new Pix(w, h, 'paper'), cx = w * 0.5, s = Math.max(12, Math.min(w * 0.2, h * 0.13)), top = h * 0.24, ground = h - Math.max(14, h * 0.13);
  // the sky, a sun, two hills
  p.shade((x, y) => 0.72 - y / (h * 0.55), 'lilac');
  p.area((x, y) => Math.hypot(x - cx, y - top) < s * 2.05, 'white').shade((x, y) => { const d = Math.hypot(x - cx, y - top) / s; return d > 2.05 && d < 2.9 ? 0.75 - (d - 2.05) * 0.9 : 0; }, 'eye');
  p.area((x, y) => y > ground - h * 0.1 - Math.sin(x / (w * 0.16) + 1) * h * 0.02, 'sky').area((x, y) => y > ground - h * 0.03 - Math.sin(x / (w * 0.2) + 3) * h * 0.022, 'leaf').shade((x, y) => (y - ground + h * 0.02) / (h * 0.11), 'leaf-deep', 0, ground - h * 0.06, w, h);
  // the stem and its leaves, in crossed pairs
  const sway = (y) => cx + Math.sin((y - top) / (h * 0.16)) * w * 0.018;
  for (let y = Math.round(top); y < h; y++) p.rect(sway(y) - 2, y, 5, 1, 'ink').rect(sway(y) - 1, y, 3, 1, 'leaf-deep').dot(sway(y) - 1, y, 'leaf');
  const steps = Math.max(3, Math.round((ground - top) / (s * 1.75)));
  for (let i = steps; i >= 1; i--) {
    const y = top + s * 1.05 + ((ground - top - s) * (i - 0.35)) / steps, long = Math.min(w * 0.42, s * (1.25 + i * 0.32));
    leaf(p, sway(y) + 1, y, long, 1, 0.12 + i * 0.03); leaf(p, sway(y) - 1, y + 2, long, -1, 0.12 + i * 0.03);
  }
  // side flowers and buds, then the big one
  for (const [dx, dy, k] of [[-1.62, 1.25, 0.56], [1.66, 0.95, 0.6]]) { p.curve([sway(top + s * 2.2), top + s * 2.2], [cx + dx * s * 0.7, top + s * 2], [cx + dx * s, top + dy * s + s * k * 0.5], 'ink', 3).curve([sway(top + s * 2.2), top + s * 2.2], [cx + dx * s * 0.7, top + s * 2], [cx + dx * s, top + dy * s + s * k * 0.5], 'leaf-deep'); flower(p, cx + dx * s, top + dy * s, s * k); }
  bud(p, cx - s * 0.95, top - s * 1.12, s * 0.2, 1); p.line(cx - s * 0.95, top - s * 0.8, cx - s * 0.3, top - s * 0.2, 'ink'); bud(p, cx + s * 1.02, top - s * 1.02, s * 0.17, -1); p.line(cx + s * 1.02, top - s * 0.76, cx + s * 0.3, top - s * 0.2, 'ink');
  flower(p, cx, top, s);
  // the linnet and its eggs
  const perch = top + s * 1.05 + ((ground - top - s) * 1.65) / steps, reach = Math.min(w * 0.42, s * 1.89);
  linnet(p, Math.round(sway(perch) + reach * 0.42), Math.round(perch - reach * 0.36 - 13), { flip: true });
  nest(p, cx - w * 0.22, ground + h * 0.035, Math.min(w * 0.42, 56));
  for (let i = 0; i < w; i += 3) { const n = Math.sin(i * 12.9) * 0.5 + 0.5, x = i + n * 2; p.line(x, h, x + (n - 0.5) * 7, h - 4 - n * h * 0.045, n > 0.6 ? 'ink' : n > 0.3 ? 'leaf-deep' : 'dusk'); }
  return p;
}

// The app in miniature, 60 by 42, for choosing its colors. petal: the color its first library wears.
export function spread(petal) {
  const p = new Pix(60, 42, 'desk');
  p.shade((x, y) => (x > 5 && x < 59 && y > 5 && y < 41 ? 0.5 : 0), 'stone').pill(2, 2, 55, 37, 'ink', 2).rect(4, 4, 51, 33, 'paper');
  p.rect(4, 4, 51, 5, 'sand').rect(4, 4, 9, 5, 'paper').rect(6, 6, 5, 1, 'ink').rect(15, 6, 5, 1, 'dusk').rect(22, 6, 4, 1, 'dusk').rect(4, 9, 51, 1, 'ink');
  p.rect(6, 12, 9, 2, 'ink').rect(5, 16, 12, 4, 'eye').rect(6, 18, 6, 1, 'ink');
  for (const [y, w] of [[22, 8], [25, 5], [28, 7], [31, 4]]) p.rect(6, y, w, 1, 'dusk');
  p.rect(18, 10, 1, 27, 'stone').rect(19, 10, 20, 27, 'white').rect(39, 10, 1, 27, 'stone');
  p.rect(28, 24, 2, 13, 'leaf-deep').poly([[29, 34], [23, 29], [24, 34]], 'leaf-deep').poly([[29, 32], [35, 28], [34, 32]], 'leaf-deep');
  flower(p, 28.5, 19, 7, { petal, vein: `${petal}-deep` });
  Object.values(OP_COLORS).forEach(({ hot, pale }, i) => { const y = 10 + i * 7; p.rect(40, y, 15, i < 3 ? 7 : 6, pale).pill(42, y + 1, 4, 4, hot).rect(48, y + 2, 5, 1, 'ink'); });
  return p;
}
