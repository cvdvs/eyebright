// The three things Eyebright draws again and again: the flower, the linnet and the linnet's egg.
import { Pix, bayer } from './pixels.js';

const SPOTS = [[-0.3, 0.3], [0.28, 0.02], [0.02, 0.58], [0.42, 0.4], [-0.5, -0.05], [0.12, -0.28], [-0.12, 0.05], [0.24, 0.66]];

export const eggShape = (cx, cy, ry, rx = ry * 0.8, tilt = 0) => {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  return (x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = (dy * c - dx * s) / ry;
    return Math.abs(v) < 0.985 && Math.abs(u) <= rx * Math.sqrt(1 - v * v) * (1 + 0.15 * v) + 0.02;
  };
};

const SMALL_EGG = ['..kk..', '.kffk.', '.kgfk.', 'kgfffk', 'kffffk', 'kffffk', '.kkkk.'];

// The subject of every technique drawing.
export function egg(p, cx, cy, ry, o = {}) {
  const { rx = ry * 0.8, tilt = 0, fill = 'egg', shade = fill === 'egg' ? 'egg-shade' : null, line = 'ink', spots = fill === 'egg', glint = fill === 'egg' } = o;
  if (ry > 3 && ry < 4.5 && !tilt && !o.rx && line) return p.stamp(SMALL_EGG, Math.round(cx - 2.5), Math.round(cy - 3), { k: line, f: fill, g: glint ? 'white' : fill });
  const inside = eggShape(cx, cy, ry, rx, tilt);
  const edge = (x, y) => inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1));
  const at = (x, y) => [(x - cx) / rx, (y - cy) / ry];
  p.area(inside, fill);
  if (shade) p.area((x, y) => { const [u, v] = at(x, y); return inside(x, y) && u + v * 0.8 > 0.45 + bayer(x, y) * 0.5; }, shade);
  if (glint && ry > 4) p.area((x, y) => { const [u, v] = at(x, y); return inside(x, y) && (u + 0.42) ** 2 * 5 + (v + 0.42) ** 2 * 3 < 0.16; }, 'white');
  if (spots && ry > 4) for (const [u, v] of SPOTS.slice(0, ry > 7 ? 8 : 4)) p.dot(cx + u * rx * Math.cos(tilt) - v * ry * Math.sin(tilt), cy + v * ry * Math.cos(tilt) + u * rx * Math.sin(tilt), 'speckle');
  if (line) p.area(edge, line);
  return p;
}

// A linnet, looking right.
const BIRD = [
  '.....kkkkk........',
  '....krrrrrk.......',
  '...kgggrrrrk......',
  '...kggggwegkk.....',
  '...kggggeegggook..',
  '..kbbggggggkkk....',
  '.kbbbbggrrrk......',
  'kbbbbbbrrrrrk.....',
  'kbbbbbbrrrrrk.....',
  'kwbbbbwrrrrrk.....',
  '.kwwbwwrrrrpk.....',
  'kkkkwwwwpppk......',
  'bbkk.kkpppk.......',
  'kkk....kkk........',
  '.......l.l........',
  '......ll.ll.......'
];
const BIRD_COLORS = { k: 'ink', r: 'rose-deep', g: 'stone', w: 'white', e: 'ink', b: 'speckle', o: 'dusk', p: 'paper', l: 'speckle' };
export const BIRD_W = 16, BIRD_H = 16;
export function linnet(p, x, y, { flip = false, colors = {}, blink = false } = {}) {
  p.stamp(BIRD, x, y, { ...BIRD_COLORS, ...colors }, flip);
  if (blink) { const ex = flip ? x + 18 - 1 - 9 : x + 9; p.dot(ex, y + 3, 'stone').dot(ex + (flip ? 1 : -1), y + 3, 'stone'); }
  return p;
}
export const SMALL_BIRD = ['..kk....', '.krrk...', '.kgekoo.', 'kbbrrk..', 'kbbrrk..', '.kbrpk..', 'kk.kk...', '...ll...'];
export const smallLinnet = (p, x, y, flip = false, colors = {}) => p.stamp(SMALL_BIRD, x, y, { ...BIRD_COLORS, ...colors }, flip);

// The flower: two petals up, three down, and the yellow spot with an eye in it.
export function flower(p, cx, cy, s, o = {}) {
  const { petal = 'lilac', vein = 'lilac-deep', line = 'ink', center = 'eye', deep = 'eye-deep', pupil = 'ink' } = o;
  const petals = [[-0.42, -0.5, 0.42, 0.46], [0.42, -0.5, 0.42, 0.46], [-0.56, 0.26, 0.44, 0.42], [0.56, 0.26, 0.44, 0.42], [0, 0.58, 0.44, 0.46]];
  for (const [x, y, rx, ry] of petals) {
    const px = cx + x * s, py = cy + y * s, out = Math.hypot(x, y);
    p.oval(px, py, rx * s + 1, ry * s + 1, line).oval(px, py, rx * s, ry * s, petal);
    // the three lower petals are notched at the tip
    if (y > 0 && s > 8 && s < 16) p.oval(cx + (x / out) * (out + 0.46) * s, cy + (y / out) * (out + 0.46) * s, 0.07 * s, 0.07 * s, line);
    if (vein) for (const a of [-0.3, 0, 0.3]) {
      const dx = (x / out) * Math.cos(a) - (y / out) * Math.sin(a), dy = (x / out) * Math.sin(a) + (y / out) * Math.cos(a);
      p.line(cx + dx * 0.3 * s, cy + dy * 0.3 * s, cx + dx * (a ? 0.62 : 0.74) * s, cy + dy * (a ? 0.62 : 0.74) * s, vein);
    }
  }
  const r = 0.35 * s, ey = cy + 0.04 * s;
  p.oval(cx, ey, r + 1, r + 1, line).oval(cx, ey, r, r, center);
  p.area((x, y) => ((x - cx) / r) ** 2 + ((y - ey) / r) ** 2 <= 1 && y > ey + 0.16 * s, deep);
  if (pupil && s > 16) { const k = Math.round(s * 0.3), x = Math.round(cx - k / 2), y = Math.round(ey - k / 2); p.pill(x, y, k, k, pupil, k > 6 ? 2 : 1).rect(x + Math.round(k * 0.22), y + Math.round(k * 0.2), Math.ceil(k * 0.25), Math.ceil(k * 0.25), 'white'); }
  else if (pupil && s > 9) p.pill(Math.round(cx - 1.5), Math.round(ey - 1.5), 4, 4, pupil).dot(Math.round(cx - 1.5) + 1, Math.round(ey - 1.5) + 1, 'white');
  else if (pupil) p.rect(Math.round(cx - 0.5), Math.round(ey - 0.5), s > 5 ? 2 : 1, s > 5 ? 2 : 1, pupil);
  return p;
}

// The app's mark on its own ground, 32 by 32.
export function mark() {
  const p = new Pix(32, 32);
  p.pill(0, 0, 32, 32, 'leaf', 4);
  p.shade((x, y) => (y - 12) / 26, 'leaf-deep', 0, 0, 32, 32);
  flower(p, 15.5, 15, 13);
  // keep the corners cut
  const cut = new Pix(32, 32).pill(0, 0, 32, 32, 'x', 4);
  cut.p.forEach((c, i) => { if (!c) p.p[i] = null; });
  return p;
}
