// One drawing for each of the ninety techniques, 32 by 32, all with the same subject:
// the linnet's egg. "hot" and "pale" are the colors of the technique's operation, and
// they mark the part of the picture that does the work.
import { Pix, bayer } from './pixels.js';
import { egg, eggShape, linnet, smallLinnet } from './art.js';

const C = 15.5;
const HEART = ['.hh...hh.', 'hhhh.hhhh', 'hhhhhhhhh', 'hhhhhhhhh', '.hhhhhhh.', '..hhhhh..', '...hhh...', '....h....'];
const SKULL = ['..kkkkkkk..', '.kwwwwwwwk.', 'kwwwwwwwwwk', 'kwwwwwwwwwk', 'kwkkwwwkkwk', 'kwkkwwwkkwk', 'kwwwwkwwwwk', '.kkwwwwwkk.', '..kwkwkwk..', '..kwkwkwk..', '..kkkkkkk..'];
const HAND = ['....kkkkk......', 'kkkkhhhhkkkkkk.', 'khhhhhhhhhhhhhk', 'khhhhhhhkkkkkk.', 'khhhhhhhhk.....', 'khhhhhhhk......', 'khhhhhhk.......', 'kkkkkkk........'];

const noise = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const plain = { fill: 'white', shade: null, spots: false, glint: false };
const hot = { fill: 'hot', shade: null, spots: false, glint: false };

function cup(p, cx, y, fill = 'white', line = 'ink') {
  p.poly([[cx - 6, y], [cx + 6, y], [cx + 4, y + 6], [cx - 4, y + 6]], line).rect(cx - 5, y + 1, 11, 1, fill).rect(cx - 4, y + 2, 9, 2, fill).rect(cx - 3, y + 4, 7, 1, fill);
  return p.rect(cx - 1, y + 6, 3, 2, line).pill(cx - 4, y + 8, 9, 2, line);
}
const crack = (p, x, y, w, c = 'ink') => { for (let i = 0; i < w; i++) p.dot(x + i, y + [0, 1, 2, 1][i % 4], c); return p; };
const yolk = (p, cx, cy, r, c = 'eye') => p.oval(cx, cy, r + 0.2, r + 0.2, c).dot(cx - r * 0.4, cy - r * 0.4, 'white');
const white = (p, cx, cy, s) => {
  const blob = (k, c) => { for (const [x, y, r] of [[0, 0, 1], [-0.7, 0.3, 0.6], [0.7, -0.2, 0.65], [0.3, 0.6, 0.6], [-0.4, -0.5, 0.55]]) p.oval(cx + x * s, cy + y * s, r * s + k, r * s + k, c); };
  blob(1, 'ink'); blob(0, 'white');
  return p;
};
const grid = (xs, ys, draw) => ys.forEach((y, j) => xs.forEach((x, i) => draw(x, y, i, j)));

export const SPRITES = {
  // ---------- what is different here? ----------
  chiaroscuro(p) {
    p.rect(0, 0, 32, 32, 'ink').area(eggShape(C, 16.5, 12), (x, y) => {
      const t = (x - 6) / 15 + (y - 8) / 60 + bayer(x, y) * 0.28;
      return t < 0.42 ? 'white' : t < 0.7 ? 'pale' : t < 1 ? 'hot' : 'ink';
    });
  },
  'rim-light'(p) {
    const a = eggShape(C, 16.5, 12), b = eggShape(C - 1.7, 17.8, 12);
    p.rect(0, 0, 32, 32, 'ink').area(a, 'dusk').area((x, y) => a(x, y) && !b(x, y), 'pale');
  },
  silhouette(p) { p.rect(0, 0, 32, 32, 'pale').oval(C, 14, 13, 13, 'white').rect(0, 26, 32, 2, 'hot').rect(24, 23, 2, 3, 'hot').rect(26, 21, 3, 2, 'hot'); const b = new Pix(18, 16); linnet(b, 0, 0); b.p = b.p.map((c) => c && 'hot'); p.put(b, 8, 10); },
  'pop-out'(p) { grid([4, 12, 20, 28], [4, 12, 20, 28], (x, y, i, j) => egg(p, x - 0.5, y - 0.5, 3.4, i === 2 && j === 1 ? hot : { ...plain, line: 'stone' })); },
  'saturation-accent'(p) {
    p.rect(0, 0, 32, 32, 'sand').rect(0, 22, 32, 10, 'stone');
    for (const x of [8, 23]) egg(p, x, 16, 7, { fill: 'white', shade: 'stone', spots: false, glint: false, line: 'dusk' });
    egg(p, C, 17, 7.5, hot);
    p.area((x, y) => ((x - C) / 14) ** 2 + ((y - 19) / 9) ** 2 <= 1 && y > 19, (x, y) => ((x + y) % 3 ? 'stone' : 'dusk'));
  },
  'warm-cool-split'(p) {
    p.rect(0, 0, 32, 32, 'cool').shade((x, y) => (y - 16) / 20, 'sky-deep').oval(C, 28, 11, 2, 'sky-deep');
    egg(p, C, 16, 11, { fill: 'warm', shade: 'rose-deep', spots: false }); p.oval(11.5, 10.5, 1.5, 2.5, 'eye');
  },
  'complementary-pairing'(p) { p.rect(0, 0, 32, 32, 'lilac-deep'); egg(p, C, 16, 8, { fill: 'eye', shade: 'eye-deep', spots: false, line: null }); },
  'simultaneous-contrast'(p) { p.rect(0, 0, 16, 32, 'ink').rect(16, 0, 16, 32, 'white'); for (const x of [7.5, 23.5]) egg(p, x, 16, 7, { fill: 'stone', shade: null, spots: false, glint: false, line: null }); },
  'scale-disparity'(p) { p.rect(0, 29, 32, 3, 'sand'); egg(p, 20.5, 15.5, 14.5); smallLinnet(p, 0, 21, false, { r: 'hot', p: 'pale' }); },
  'texture-against-flat'(p) {
    p.rect(0, 0, 32, 32, 'pale').area(eggShape(C, 16, 12), (x, y) => ((x + y) % 4 === 0 || (x - y + 32) % 4 === 0 ? 'ink' : 'hot'));
    p.area((x, y) => eggShape(C, 16, 13)(x, y) && !eggShape(C, 16, 12)(x, y), 'ink');
  },
  'selective-focus'(p) {
    p.rect(0, 0, 32, 32, 'sand');
    for (const [x, y] of [[4, 11], [28, 9], [27, 27]]) p.shade((i, j) => 1.1 - Math.hypot((i - x) / 7, (j - y) / 8), 'stone');
    egg(p, 15, 17, 10, hot);
  },
  glow(p) {
    const d = (x, y) => Math.hypot(x - C, (y - C) * 0.92);
    p.rect(0, 0, 32, 32, 'ink').shade((x, y) => 1.25 - d(x, y) / 14, 'hot').shade((x, y) => 1.5 - d(x, y) / 7.5, 'pale'); egg(p, C, C, 5.5, { ...plain, line: null });
  },
  exaggeration(p) { cup(p, 15, 22); egg(p, 15, 12, 12.5, { ...hot, rx: 4.6 }); p.rect(13, 4, 1, 9, 'pale'); p.rect(9, 21, 13, 2, 'ink'); },
  'isolation-in-void'(p) { p.rect(0, 0, 32, 32, 'pale'); p.oval(21, 14.5, 2.5, 0.8, 'rose-deep'); egg(p, 21, 11, 3.2, hot); },
  'center-placement'(p) {
    p.dots(C, 1, C, 30, 'stone', 3).dots(1, C, 30, C, 'stone', 3).dots(1, 1, 30, 30, 'stone', 4).dots(30, 1, 1, 30, 'stone', 4);
    p.oval(C, C, 10, 10, 'paper'); egg(p, C, C, 8, hot);
  },
  'frame-within-frame'(p) {
    p.rect(0, 0, 32, 32, 'dusk'); for (let y = 3; y < 32; y += 6) { p.rect(0, y, 32, 1, 'ink'); for (let x = (y % 12 < 6 ? 2 : 8); x < 32; x += 12) p.rect(x, y - 5, 1, 5, 'ink'); }
    p.oval(C, 13, 10, 10, 'hot').rect(6, 13, 20, 19, 'hot').oval(C, 13, 7, 7, 'white').rect(9, 13, 14, 19, 'white').rect(9, 25, 14, 7, 'sand'); egg(p, C, 20, 6);
  },
  'split-comparison'(p) { p.rect(16, 0, 16, 32, 'sand'); egg(p, 7, 16, 8); egg(p, 24, 16, 8); crack(p, 19, 14, 11); crack(p, 21, 17, 5); p.rect(15, 0, 2, 32, 'hot'); },
  'pattern-break'(p) { grid([4, 12, 20, 28], [6, 16, 26], (x, y, i, j) => (i === 1 && j === 1 ? egg(p, x - 0.5, y, 4, { ...hot, tilt: 1.57 }) : egg(p, x - 0.5, y, 4, plain))); },
  'direct-gaze'(p) {
    egg(p, C, 16, 14.5);
    p.oval(C, 15, 9, 6, 'ink').oval(C, 15, 8, 5, 'white').oval(C, 15, 4.4, 4.6, 'hot').oval(C, 15, 2, 2.2, 'ink').rect(13, 12, 2, 2, 'white');
  },
  'semantic-contrast'(p) { p.rect(16, 0, 16, 32, 'ink'); egg(p, 7.5, 16, 7); p.stamp(SKULL, 19, 10, { k: 'ink', w: 'hot' }); },
  'highlight-and-mute'(p) { [10, 15, 24, 12, 18].forEach((h, i) => p.rect(2 + i * 6, 28 - h, 4, h, i === 2 ? 'hot' : 'stone')); p.rect(0, 28, 32, 1, 'ink'); },
  'common-baseline'(p) { [15, 23, 9, 18].forEach((w, i) => { p.rect(6, 3 + i * 7, w, 5, 'egg').box(6, 3 + i * 7, w, 5, 'ink'); }); p.rect(4, 0, 2, 32, 'hot'); },
  'color-scale'(p) {
    const mix = [['white', 'white'], ['white', 'pale'], ['pale', 'pale'], ['pale', 'hot'], ['hot', 'hot'], ['hot', 'ink'], ['ink', 'ink']];
    grid([1, 9, 17, 25], [1, 9, 17, 25], (x, y, i, j) => { const [a, b] = mix[Math.min(6, i + j)]; p.rect(x, y, 7, 7, a).area((u, v) => u >= x && u < x + 7 && v >= y && v < y + 7 && (u + v) % 2 === 0, b); });
  },
  viewpoint(p) {
    p.rect(0, 0, 32, 32, 'sand').oval(C, C, 14.5, 14.5, 'ink').oval(C, C, 13.5, 13.5, 'white').ring(C, C, 10, 10, 'stone', 1);
    p.oval(C, C, 7.5, 7.5, 'ink').oval(C, C, 6.5, 6.5, 'hot').oval(C, C, 4.6, 4.6, 'egg').rect(13, 13, 2, 2, 'white').dot(17, 16, 'speckle').dot(15, 18, 'speckle');
  },
  'frame-break'(p) { p.rect(0, 0, 32, 32, 'sand').rect(3, 11, 20, 18, 'white').box(3, 11, 20, 18, 'ink'); p.rect(5, 24, 16, 1, 'stone').rect(5, 26, 10, 1, 'stone'); egg(p, 21, 11, 9, hot); },
  'size-encoding'(p) { egg(p, 4, 18, 2.6, hot); egg(p, 11.5, 15.5, 5.2, hot); egg(p, 23.5, 11.5, 9.5, hot); p.rect(0, 22, 32, 1, 'ink').text('1', 3, 25, 'ink').text('4', 10, 25, 'ink').text('9', 22, 25, 'ink'); },
  'halo-framing'(p) { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.line(C + Math.cos(a) * 11, C + Math.sin(a) * 11, C + Math.cos(a) * 15.5, C + Math.sin(a) * 15.5, 'hot'); } p.oval(C, C, 10, 10, 'hot').oval(C, C, 9, 9, 'pale'); egg(p, C, C, 6.5); },
  'value-accent'(p) { p.rect(0, 0, 32, 32, 'dusk'); grid([5, 15.5, 26], [6, 16, 26], (x, y, i, j) => egg(p, x, y, 4.4, { fill: i === 2 && j === 0 ? 'white' : 'ink', shade: null, spots: false, glint: false, line: null })); },

  // ---------- what belongs together? ----------
  'color-blocking'(p) { p.rect(0, 0, 19, 20, 'hot').rect(19, 0, 13, 13, 'eye').rect(19, 13, 13, 19, 'pale').rect(0, 20, 19, 12, 'ink'); egg(p, 19, 16, 8.5, { ...plain, line: null }); },
  similarity(p) {
    egg(p, 7, 8, 6.5, { ...hot, fill: 'S' }); cup(p, 23, 3, 'S'); p.rect(2, 20, 9, 10, 'S').box(2, 20, 9, 10, 'ink').box(10, 22, 4, 5, 'ink');
    p.oval(23.5, 24.5, 6, 5, 'ink').oval(23.5, 24.5, 5, 4, 'S').area((x, y) => p.at(x, y) === 'S', (x, y) => (y % 3 ? 'pale' : 'hot'));
  },
  'value-massing'(p) {
    p.rect(0, 0, 32, 32, 'pale').area((x, y) => y > 15 - Math.sin(x / 6) * 3, 'hot').area((x, y) => y > 25 - x * 0.22 + Math.sin(x / 5) * 1.5, 'ink');
    egg(p, 20, 15, 8, { fill: 'ink', shade: null, spots: false, glint: false });
  },
  proximity(p) { for (const [x, y] of [[4, 5], [11, 4], [5, 13], [12, 12]]) egg(p, x - 0.5, y - 0.5, 3.6, hot); for (const [x, y] of [[27, 19], [21, 26], [28, 28]]) egg(p, x - 0.5, y - 0.5, 3.6, hot); },
  repetition(p) { grid([4, 12, 20, 28], [4, 12, 20, 28], (x, y) => egg(p, x - 0.5, y - 0.5, 3.4, hot)); },
  'common-region'(p) { p.pill(0, 5, 17, 22, 'hot', 3).pill(2, 7, 13, 18, 'pale', 2); grid([4.5, 11.5, 20.5, 27.5], [11.5, 20.5], (x, y) => egg(p, x, y, 3.4, plain)); },
  connection(p) { p.line(C, 0, C, 8, 'hot').rect(5, 8, 22, 1, 'hot').line(5, 8, 5, 15, 'hot').line(26, 8, 26, 11, 'hot').line(C, 8, C, 20, 'hot'); egg(p, 5, 19, 5); egg(p, C, 25, 5.5); egg(p, 26, 16, 5); },
  'good-continuation'(p) { const at = (t) => [3 + 26 * t, 26 - 20 * t + 5 * Math.sin(t * 6.3)]; for (let i = 0; i <= 40; i++) p.dot(...at(i / 40), 'hot'); for (let i = 0; i < 6; i++) { const [x, y] = at(i / 5); egg(p, Math.round(x) + 0.5, Math.round(y) + 0.5, 3.4, hot); } },
  symmetry(p) {
    p.dots(C, 0, C, 31, 'stone', 3); egg(p, C, 18, 6);
    for (const s of [-1, 1]) { p.curve([C + s * 2, 27], [C + s * 14, 24], [C + s * 12, 5], 'ink'); for (const [x, y] of [[8, 5], [14, 9], [9, 12], [14.5, 17], [11, 24]]) p.oval(C + s * x, y, 2.5, 2, 'hot'); }
  },
  'self-similarity'(p) { [15, 10.8, 7, 4].forEach((r, i) => egg(p, C, 16 + i * 1.1, r, { ...hot, fill: i % 2 ? 'pale' : 'hot' })); },
  'face-schema'(p) { p.rect(0, 0, 32, 32, 'sand').oval(C, C, 15, 15, 'ink').oval(C, C, 14, 14, 'egg'); white(p, 9.5, 12, 4); white(p, 21.5, 12, 4); yolk(p, 9.5, 12, 2); yolk(p, 21.5, 12, 2); p.curve([7, 20], [C, 29], [24, 20], 'ink', 4).curve([7, 20], [C, 29], [24, 20], 'hot', 2); },
  'small-multiples'(p) {
    grid([1, 17], [1, 17], (x, y, i, j) => { const n = j * 2 + i; p.rect(x, y, 14, 14, 'white').box(x, y, 14, 14, 'hot'); egg(p, x + 6.5, y + 7, 5.2); if (n > 0) crack(p, x + 3, y + 6, n * 2 + 1); if (n > 2) crack(p, x + 5, y + 9, 5); });
  },
  'direct-labeling'(p) { p.path([[1, 20], [6, 14], [11, 16], [16, 7]], 'hot', 2).text('EGG', 20, 4, 'hot').path([[1, 28], [6, 24], [11, 26], [16, 20]], 'ink', 2).text('TEA', 20, 18, 'ink'); },
  'categorical-hue'(p) { [[5, 5, 0], [12, 8, 0], [6, 14, 0], [20, 5, 1], [28, 8, 1], [22, 14, 1], [9, 25, 2], [16, 20, 2], [17, 28, 2], [27, 23, 0]].forEach(([x, y, k]) => egg(p, x - 0.5, y - 0.5, 3.4, { ...hot, fill: ['leaf-deep', 'rose-deep', 'sky-deep'][k] })); },
  'common-fate'(p) { for (const [x, y] of [[7, 12], [10, 24]]) egg(p, x - 0.5, y - 0.5, 3.6, { ...plain, line: 'stone' }); for (const [x, y] of [[21, 5], [28, 15], [23, 26]]) { p.rect(x - 11, y - 2, 6, 1, 'hot').rect(x - 9, y + 1, 4, 1, 'hot'); egg(p, x - 0.5, y - 0.5, 3.6, hot); } },
  'density-emergence'(p) { const e = eggShape(C, 16, 14); p.area((x, y) => noise(x, y) < (e(x, y) ? 0.8 - 0.42 * Math.hypot((x - C) / 12, (y - 16) / 15) : 0.025), 'hot'); },
  'tone-on-tone'(p) { p.rect(0, 0, 32, 32, 'leaf-deep').area((x, y) => (x + y) % 6 < 1, 'leaf').rect(0, 25, 32, 7, 'leaf').shade(0.4, 'leaf-deep', 0, 25, 32, 32); egg(p, C, 16, 11, { fill: 'leaf', shade: 'leaf-deep', spots: false, glint: false, line: null }); },

  // ---------- where do I look next? ----------
  'size-hierarchy'(p) { p.text('EGG', 2, 2, 'hot', 2).text('BOILED', 2, 15, 'ink').rect(2, 23, 24, 1, 'stone').rect(2, 26, 27, 1, 'stone').rect(2, 29, 16, 1, 'stone'); egg(p, 28, 7, 3.4, { ...plain, line: null, fill: 'paper' }); },
  'leading-lines'(p) { p.rect(0, 0, 32, 14, 'pale').rect(0, 14, 32, 18, 'sand').line(14, 14, 1, 31, 'hot', 2).line(17, 14, 30, 31, 'hot', 2); for (let i = 0; i < 4; i++) p.rect(C, 16 + i * 4, 1, 2, 'hot'); egg(p, C, 8, 6); },
  'depth-layering'(p) {
    p.area((x, y) => y > 12 - Math.sin(x / 5) * 2.5, 'pale'); egg(p, 19, 13, 8);
    p.area((x, y) => y > 19 + Math.sin(x / 6 + 1) * 2, 'hot').area((x, y) => y > 26 - Math.sin(x / 7) * 2, 'ink');
  },
  'gaze-cue'(p) { p.rect(0, 28, 32, 1, 'ink'); linnet(p, 0, 12); p.dots(17, 16, 22, 19, 'hot', 2.5); egg(p, 27, 23, 4.6); },
  'body-vector'(p) { p.stamp(HAND, 1, 11, { k: 'ink', h: 'hot' }); egg(p, 26, 14, 5.5); },
  'reading-path'(p) { p.dots(9, 5, 22, 5, 'hot', 3, 2).dots(23, 9, 8, 22, 'hot', 3, 2).dots(9, 26, 22, 26, 'hot', 3, 2); for (const [x, y] of [[4, 5], [27, 5], [4, 26], [27, 26]]) egg(p, x, y, 3.8); },
  pointer(p) { egg(p, 7, 16, 6.5); p.poly([[15, 16], [23, 8], [23, 25]], 'hot').rect(23, 14, 9, 5, 'hot'); },
  'layering-separation'(p) { for (let i = 2; i < 32; i += 5) p.rect(i, 0, 1, 32, 'sand').rect(0, i, 32, 1, 'sand'); p.path([[1, 26], [8, 18], [14, 21], [21, 9], [30, 12]], 'hot', 3); egg(p, 21, 8, 3.4); },
  annotation(p) { p.path([[1, 28], [8, 22], [14, 24], [21, 15], [30, 18]], 'ink', 2).line(14, 10, 20, 14, 'hot').rect(2, 2, 17, 9, 'hot').rect(4, 4, 13, 1, 'white').rect(4, 6, 10, 1, 'white').rect(4, 8, 6, 1, 'white'); egg(p, 21, 15, 3.4); },
  'temporal-synthesis'(p) { [['sand', 5, 26, -0.6], ['stone', 9, 17, -0.2], ['pale', 16, 10, 0.3], ['hot', 25, 9, 0.8]].forEach(([c, x, y, t]) => egg(p, x, y, 5.5, { ...hot, fill: c, tilt: t, line: c === 'hot' ? 'ink' : null })); },
  staging(p) { p.rect(0, 0, 32, 32, 'ink').poly([[13, 0], [19, 0], [29, 27], [3, 27]], 'pale').oval(C, 27, 13, 3, 'pale').rect(11, 0, 10, 2, 'hot').oval(C, 26, 5, 1, 'hot'); egg(p, C, 19, 6.5); },
  'progressive-reveal'(p) {
    const ring = (x, c) => { const a = eggShape(x, 16, 7, 4.4), b = eggShape(x, 16, 6, 3.4); p.area((i, j) => a(i, j) && !b(i, j) && (i + j) % 2 === 0, c); };
    ring(5, 'stone'); ring(15.5, 'stone'); p.only((x, y) => y > 15, () => egg(p, 15.5, 16, 7, { ...hot, rx: 4.4 })); egg(p, 26, 16, 7, { ...hot, rx: 4.4 });
  },
  'panel-rhythm'(p) {
    for (const [x, y, w, h, c] of [[1, 1, 30, 10, 'white'], [1, 13, 6, 8, 'hot'], [9, 13, 6, 8, 'hot'], [17, 13, 6, 8, 'hot'], [25, 13, 6, 8, 'hot'], [1, 23, 30, 8, 'white']]) p.rect(x, y, w, h, c).box(x, y, w, h, 'ink');
    egg(p, 7, 6, 3.4, { tilt: 0.8 }); [3.5, 11.5, 19.5, 27.5].forEach((x, i) => p.rect(x - 0.5, 15 + i, 2, 2, 'white')); p.oval(24, 28, 3, 1, 'eye').dot(20, 27, 'ink').dot(27, 27, 'ink');
  },

  // ---------- what does this mean beyond what I see? ----------
  closure(p) { const a = eggShape(C, 16, 13), b = eggShape(C, 16, 10.6); p.area((x, y) => a(x, y) && !b(x, y) && ((Math.atan2(y - 16, x - C) / 6.283 + 1) * 5) % 1 > 0.36, 'hot'); },
  'figure-ground-reversal'(p) {
    const w = [12, 12, 11, 10, 10, 10, 10, 10, 9, 10, 10, 9, 8, 7, 6, 5, 5, 8, 8, 6, 7, 6, 8, 7, 6, 7, 9, 11, 12, 12, 11, 10];
    p.rect(0, 0, 32, 32, 'hot').area((x, y) => Math.abs(x - C) < w[y], 'white');
  },
  'crop-at-edge'(p) { p.rect(0, 0, 32, 32, 'pale'); egg(p, 25, 24, 19, hot); p.oval(17, 14, 2, 3.5, 'pale'); },
  occlusion(p) { egg(p, 13, 13, 11.5, hot); p.rect(13, 14, 17, 16, 'white').box(13, 14, 17, 16, 'ink').rect(16, 18, 11, 1, 'stone').rect(16, 21, 11, 1, 'stone').rect(16, 24, 7, 1, 'stone'); },
  'forced-perspective'(p) {
    p.rect(0, 26, 32, 6, 'sand').rect(0, 26, 32, 1, 'stone'); egg(p, 21, 15, 10.5, hot);
    p.oval(5, 13.5, 1.8, 1.8, 'ink').rect(4, 16, 3, 7, 'ink').line(4, 23, 3, 29, 'ink').line(6, 23, 8, 29, 'ink').line(6, 17, 12, 12, 'ink').line(6, 19, 12, 17, 'ink');
  },
  transparency(p) { egg(p, 13, 15, 11.5); p.area((x, y) => x >= 14 && x < 30 && y >= 8 && y < 27, (x, y) => ({ ink: 'lilac-deep', egg: 'hot', 'egg-shade': 'hot', white: 'pale', speckle: 'ink' })[p.at(x, y)] || 'pale').box(14, 8, 16, 19, 'hot'); },
  anthropomorphism(p) { egg(p, C, 14, 10.5, { spots: false }); p.rect(12, 12, 2, 3, 'ink').rect(18, 12, 2, 3, 'ink').curve([12, 17], [C, 20], [19, 17], 'ink'); p.path([[7, 16], [3, 12], [3, 7]], 'hot', 2).path([[24, 16], [28, 19], [28, 24]], 'hot', 2).path([[12, 24], [12, 29], [9, 29]], 'hot', 2).path([[19, 24], [19, 29], [22, 29]], 'hot', 2); },
  'side-by-side-analogy'(p) { egg(p, 6, 16, 6.5); for (const y of [13, 18]) p.path([[12, y + 1], [14, y - 1], [17, y + 1], [19, y - 1]], 'hot', 2); p.oval(26, 16, 5, 5, 'ink').oval(26, 16, 4, 4, 'eye'); for (const [x, y] of [[26, 8], [26, 24], [20.6, 11], [31, 11], [31, 21], [20.6, 21]]) p.dot(x, y, 'eye-deep'); },
  fusion(p) { egg(p, C, 11.5, 11.5, { tilt: Math.PI }); p.area((x, y) => eggShape(C, 11.5, 10.6, undefined, Math.PI)(x, y) && Math.abs(x - C) % 6 < 2.6 && Math.abs(x - C) > 1, 'hot').line(12, 21, 13, 27, 'ink').line(19, 21, 18, 27, 'ink').rect(12, 26, 8, 5, 'hot').box(12, 26, 8, 5, 'ink'); },
  'form-substitution'(p) { p.rect(0, 27, 32, 5, 'leaf').rect(0, 27, 32, 1, 'leaf-deep').poly([[15, 21], [23, 21], [20, 23], [20, 28], [18, 28], [18, 23]], 'hot'); egg(p, 19, 14, 7.5); p.line(2, 0, 7, 24, 'ink').poly([[6, 22], [12, 24], [12, 27], [6, 27]], 'dusk'); },
  'contextual-metaphor'(p) { p.rect(11, 16, 10, 16, 'hot').rect(1, 21, 10, 11, 'pale').rect(21, 24, 10, 8, 'pale').text('1', 14, 20, 'white').text('2', 4, 24, 'hot').text('3', 24, 26, 'hot'); egg(p, C, 9, 6.6); for (const [x, y, c] of [[4, 4, 'hot'], [8, 11, 'eye-deep'], [26, 5, 'eye-deep'], [28, 13, 'hot'], [23, 10, 'hot'], [3, 14, 'eye-deep']]) p.rect(x, y, 2, 1, c); },
  anchorage(p) { p.rect(3, 1, 26, 20, 'white').box(3, 1, 26, 20, 'ink'); egg(p, C, 11, 7.5); crack(p, 11, 9, 4); p.text('SOON', 8, 25, 'hot'); },
  'genre-quotation'(p) { p.rect(0, 0, 32, 32, 'stone').rect(3, 1, 26, 30, 'paper').box(3, 1, 26, 30, 'dusk').dot(C, 2, 'ink').text('WANTED', 5, 4, 'hot').text('ALIVE', 6, 25, 'hot'); egg(p, C, 17, 6.4); },
  'visual-quotation'(p) { p.rect(0, 0, 32, 32, 'sky').oval(4, 7, 4, 2, 'white').oval(28, 13, 4, 2, 'white').poly([[2, 32], [7, 26], [24, 26], [29, 32]], 'ink'); egg(p, C, 17, 9.5); p.pill(9, 2, 14, 7, 'ink', 2).rect(6, 8, 20, 2, 'ink').oval(C, 17, 4.2, 4, 'hot').line(16, 13, 18, 11, 'ink').rect(18, 11, 2, 1, 'leaf-deep'); },
  'visible-facture'(p) { const e = eggShape(C, 16, 13); for (let k = 0; k < 9; k++) { const y = 4 + k * 3; let a = 32, b = 0; for (let x = 0; x < 32; x++) if (e(x, y)) { a = Math.min(a, x); b = Math.max(b, x); } a -= 1 + noise(k, 1) * 4; b += noise(k, 2) * 5; for (let x = Math.round(a); x < b; x++) for (let j = 0; j < 3; j++) if (noise(x, y + j) > (x > b - 5 || x < a + 2 ? 0.45 : 0.06)) p.dot(x, y + j, ['hot', 'pale', 'hot', 'lilac'][(k + (j === 1 ? 1 : 0)) % 4]); } },
  'arbitrary-color'(p) { p.rect(0, 0, 32, 32, 'sand'); white(p, C, 16, 9); yolk(p, 16, 15, 5, 'hot'); p.ring(16, 15, 6, 6, 'ink', 1); },
  'learned-symbol'(p) { egg(p, C, 16, 14.5, { spots: false }); HEART.forEach((r, y) => [...r].forEach((c, x) => c === 'h' && p.rect(7 + x * 2, 9 + y * 2, 2, 2, 'hot'))); },
  'sound-lettering'(p) { const star = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283 - 1.57, r = i % 2 ? 10.5 : 16; star.push([16 + Math.cos(a) * r, 15 + Math.sin(a) * r * 0.86]); } p.poly(star, 'pale').path([...star, star[0]], 'hot').text('CRACK', 7, 10, 'ink').text('!', 15, 17, 'hot'); p.poly([[5, 32], [7, 27], [9, 29], [11, 27], [13, 29], [14, 32]], 'egg').path([[5, 31], [7, 27], [9, 29], [11, 27], [13, 29], [14, 31]], 'ink'); },
  'pictorial-units'(p) { grid([3, 9.5, 16, 22.5, 29], [9, 22], (x, y, i, j) => egg(p, x, y, 4.4, { ...(j * 5 + i < 7 ? hot : { ...plain, line: 'stone' }), rx: 2.8 })); },
  'gutter-closure'(p) {
    for (const x of [0, 18]) p.rect(x, 4, 14, 24, 'white').box(x, 4, 14, 24, 'ink');
    p.rect(1, 17, 8, 2, 'ink').rect(3, 19, 1, 8, 'ink'); egg(p, 8.5, 12.5, 4, { tilt: 0.5 });
    p.rect(19, 25, 12, 1, 'stone').oval(25, 24, 4.5, 1.6, 'eye').oval(22, 22, 1.5, 1, 'ink').rect(27, 21, 2, 2, 'egg'); for (let y = 5; y < 28; y += 4) p.rect(C, y, 1, 2, 'hot');
  },
  'implied-motion'(p) { p.rect(0, 27, 32, 1, 'ink'); egg(p, 21.5, 17, 9, { tilt: 0.6 }); p.rect(1, 9, 9, 2, 'hot').rect(4, 15, 7, 2, 'hot').rect(0, 21, 11, 2, 'hot'); },
  'pregnant-moment'(p) { p.rect(0, 18, 18, 3, 'ink').rect(3, 21, 2, 11, 'ink'); egg(p, 18.5, 11.5, 6.8, { ...hot, tilt: 0.6 }); p.dots(25, 16, 29, 29, 'stone', 3); },
  'match-cut'(p) { p.rect(0, 4, 16, 24, 'white').rect(16, 4, 16, 24, 'ink').only((x) => x < 16, () => egg(p, C, 16, 9)).only((x) => x > 15, () => { egg(p, C, 16, 9, { ...hot, line: null }); p.oval(19, 13, 1.5, 1.5, 'pale').oval(18, 19, 1, 1, 'pale'); }); for (const [x, y] of [[27, 7], [29, 15], [26, 24]]) p.dot(x, y, 'white'); p.box(0, 4, 16, 24, 'ink'); },
  'hidden-image'(p) { const e = eggShape(C, 16, 12); p.rect(0, 0, 32, 32, 'pale').area((x, y) => (e(x, y) ? (x - y + 64) % 4 < 2 : (x + y) % 4 < 2), 'hot'); },
  'viewer-stand-in'(p) { p.rect(0, 0, 32, 32, 'pale').oval(C, 11, 10.5, 11, 'hot').rect(0, 21, 32, 11, 'stone').oval(C, 17.5, 2.9, 3.3, 'ink').poly([[11, 32], [11, 23], [13, 21], [19, 21], [21, 23], [21, 32]], 'ink'); },
  rebus(p) { p.oval(5, 16, 5, 3.6, 'ink').oval(5, 16, 4, 2.6, 'white').oval(5, 16, 1.6, 1.8, 'ink').stamp(HEART, 11, 12, { h: 'hot' }); egg(p, 26, 16, 5.5); },
  'word-as-image'(p) { [['EG', 12], ['GEGG', 8], ['EGGEGG', 4], ['GEGGEGG', 2], ['GGEGGE', 4], ['EGGE', 8]].forEach(([t, x], i) => p.text(t, x, 1 + i * 5 + (i > 2 ? 0 : 0), 'hot')); },
  'first-person-view'(p) {
    p.rect(0, 0, 32, 20, 'white').rect(0, 20, 32, 12, 'sand'); egg(p, C, 14, 10);
    for (const s of [0, 1]) {
      const at = (x, w) => (s ? 32 - x - w : x), pill = (x, y, w, h, c) => p.pill(at(x, w), y, w, h, c);
      p.poly(s ? [[32, 32], [32, 19], [26, 17], [22, 24], [22, 32]] : [[0, 32], [0, 19], [6, 17], [10, 24], [10, 32]], 'hot');
      for (const [x, y] of [[4, 11], [3, 15], [4, 19]]) { pill(x, y, 8, 4, 'ink'); pill(x + 1, y + 1, 6, 2, 'hot'); }
      p.line(s ? 21 : 10, 24, s ? 21 : 10, 31, 'ink');
    }
  },
  'graphic-overlay'(p) {
    p.rect(0, 0, 32, 32, 'stone').area(eggShape(C, 16, 11), (x, y) => ((x - C) / 14 + (y - 16) / 18 + bayer(x, y) * 0.7 < 0.3 ? 'white' : 'dusk'));
    p.rect(0, C, 32, 1, 'hot').rect(C, 0, 1, 32, 'hot').ring(C, 16, 13.6, 13.6, 'hot', 1).text('8', 27, 2, 'hot');
  },
  'cast-light-pattern'(p) { p.rect(0, 0, 32, 32, 'hot'); for (const [x, y] of [[6, 1], [17, 1], [2, 15], [13, 15]]) p.poly([[x + 4, y], [x + 13, y], [x + 9.5, y + 12], [x + 0.5, y + 12]], 'pale'); egg(p, 24, 22, 7, { fill: 'lilac-deep', shade: 'ink', spots: false, glint: false }); p.only(eggShape(24, 22, 6), () => p.poly([[19, 15], [23, 15], [20.5, 27], [16, 27]], 'white')); },
  'warped-grid'(p) {
    const pull = (x, y) => { const dx = x - C, dy = y - C, k = 1 - 0.5 * Math.exp(-(dx * dx + dy * dy) / 110); return [C + dx * k, C + dy * k]; };
    for (let i = -2.5; i <= 34; i += 6) for (let t = -2; t < 34; t += 0.4) p.dot(...pull(i, t), 'hot').dot(...pull(t, i), 'hot');
    egg(p, C, C, 4.6);
  },
  'implied-presence'(p) {
    p.poly([[2, 22], [4, 19], [6, 22], [8, 18], [11, 22], [13, 19], [14, 24], [12, 29], [5, 29], [2, 26]], 'egg').path([[2, 23], [4, 19], [6, 22], [8, 18], [11, 22], [13, 19], [14, 24], [12, 29], [5, 29], [2, 26], [2, 23]], 'ink');
    for (const [x, y] of [[16, 22], [20, 25], [21, 16], [26, 19], [24, 8], [29, 11], [26, 1]]) p.stamp(['h.h', 'hhh', '.h.', '.h.'], x, y, { h: 'hot' });
  }
};

// The four operations and the eight domains, 16 by 16, one color. ".": empty.
export const MARKS = {
  differentiate(p) { for (const x of [0, 6, 12]) for (const y of [0, 6, 12]) { p.pill(x, y, 4, 4, 'c'); if (x !== 6 || y !== 6) p.rect(x + 1, y + 1, 2, 2, null); } },
  group(p) { p.pill(0, 0, 10, 16, 'c', 3).pill(1, 1, 8, 14, null, 2); for (const x of [3, 12]) for (const y of [3, 9]) p.pill(x, y, 4, 4, 'c'); },
  sequence(p) { p.rect(0, 7, 2, 2, 'c').pill(3, 6, 4, 4, 'c').stamp(['.##....', '####...', '#####..', '######.', '#######', '#######', '######.', '#####..', '####...', '.##....'], 9, 3, { '#': 'c' }); },
  infer(p) { p.area((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); return d < 7.3 && (x < 8 || (d > 6.2 && (x + y) % 2 === 0)); }, 'c'); },
  feature(p) { p.ring(7.5, 7.5, 7, 7, 'c', 1).area((x, y) => Math.hypot(x - 7.5, y - 7.5) < 7 && x > 7, 'c'); },
  space(p) { p.pill(1, 1, 14, 14, 'c', 3).pill(2, 2, 12, 12, null, 2).pill(8, 4, 4, 4, 'c'); },
  gestalt(p) { p.pill(1, 1, 5, 5, 'c').pill(10, 1, 5, 5, 'c').pill(5, 10, 5, 5, 'c').line(3, 6, 6, 10, 'c').line(12, 6, 9, 10, 'c').line(6, 3, 10, 3, 'c'); },
  social(p) { p.ring(7.5, 7.5, 7.4, 7.4, 'c', 1).rect(4, 5, 2, 3, 'c').rect(10, 5, 2, 3, 'c').rect(5, 11, 6, 1, 'c').dot(4, 10, 'c').dot(11, 10, 'c'); },
  semantic(p) { p.pill(0, 1, 16, 11, 'c', 3).pill(1, 2, 14, 9, null, 2).rect(4, 5, 8, 1, 'c').rect(4, 7, 5, 1, 'c').rect(4, 12, 3, 1, 'c').rect(4, 13, 2, 1, 'c').dot(4, 14, 'c'); },
  cultural(p) { p.stamp(['.##.............', '####............', '.##..###........', '.#######....##..', '.#############..', '.#############..', '.#############..', '.#############..', '.######.######..', '.####.....###...', '.#..............', '.#..............', '.#..............', '.#..............', '.#..............'], 1, 0, { '#': 'c' }); },
  time(p) { p.stamp(['.############.', '##############', '.############.', '..#........#..', '..##########..', '...########...', '....######....', '......##......', '.....#..#.....', '...##.##.##...', '..#...##...#..', '..#.######.#..', '.############.', '##############', '.############.'], 1, 0, { '#': 'c' }); },
  encoding(p) { p.pill(0, 9, 4, 6, 'c').pill(6, 5, 4, 10, 'c').pill(12, 1, 4, 14, 'c'); }
};

const FALLBACK = (p) => egg(p, C, 16, 10);
export function sprite(id) {
  const p = new Pix(32, 32, 'paper');
  (SPRITES[id] || FALLBACK)(p);
  return p;
}
export function markPix(id) {
  const p = new Pix(16, 16);
  MARKS[id]?.(p);
  return p;
}
// Which theme colors stand in for "hot" and "pale" under each operation.
export const OP_COLORS = {
  differentiate: { hot: 'rose-deep', pale: 'rose' }, group: { hot: 'leaf-deep', pale: 'leaf' },
  sequence: { hot: 'sky-deep', pale: 'sky' }, infer: { hot: 'lilac-deep', pale: 'lilac' }
};
