import { flower } from '../web/js/art.js';
import { Pix, fade, inOval, letter, mix, noise, outlined, under, wave } from './kit.mjs';

export function tree() {
  const p = new Pix(160, 100), K = '#1a0f22';
  fade(p, ['#3b1d52', '#84295f', '#d8434f', '#ff8a3c', '#ffd35f'], 0, 88);
  p.oval(100, 62, 23, 23, '#fff0a8').shade((x, y) => { const d = Math.hypot(x - 100, y - 62); return d > 23 ? 0.85 - (d - 23) / 16 : 0; }, '#ffe07a', 55, 20, 145, 88);
  under(p, (x) => 82 + Math.sin(x / 21 + 1) * 3, '#4b1a3c'); under(p, (x) => 87 + Math.sin(x / 34) * 3, K);
  const branch = (x, y, a, len, t, n) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; p.line(x, y, x2, y2, K, Math.max(1, Math.round(t)));
    if (n > 5) return p.oval(x2, y2, 2.4 + noise(x2, y2) * 2, 1.8 + noise(y2) * 1.4, K);
    branch(x2, y2, a - 0.3 - noise(x2, n) * 0.35, len * (0.72 + noise(y2, n) * 0.12), t * 0.64, n + 1); branch(x2, y2, a + 0.28 + noise(y2, n) * 0.35, len * (0.72 + noise(x2, n + 3) * 0.12), t * 0.64, n + 1);
  };
  branch(64, 90, -Math.PI / 2 + 0.06, 21, 7, 0);
  p.poly([[56, 91], [61, 80], [68, 80], [75, 91]], K);
  p.line(84, 44, 87, 76, K).line(89, 43, 92, 75, K).rect(85, 76, 10, 1, K).oval(92, 67, 2.4, 2.4, K).line(91, 69, 88, 75, K, 3).line(89, 75, 96, 73, K, 2).line(96, 73, 98, 77, K).line(91, 70, 87, 68, K);
  for (let i = 0; i < 160; i += 2) p.line(i, 92, i + noise(i) * 3 - 1, 83 - noise(i, 4) * 2 + Math.sin(i / 34) * 3, K);
  return p;
}

export function cutPaper() {
  const p = new Pix(106, 150, '#fff4df'), shape = (c, pts) => p.poly(pts, c);
  shape('#2c5fc0', [[0, 0], [58, 0], [61, 64], [0, 70]]); shape('#ffb52e', [[61, 0], [106, 0], [106, 52], [63, 49]]); shape('#f2637f', [[0, 73], [47, 70], [44, 150], [0, 150]]); shape('#17403f', [[50, 68], [106, 55], [106, 118], [48, 122]]); shape('#ff7f3e', [[48, 125], [106, 121], [106, 150], [47, 150]]);
  // leaves with fingers, the way scissors make them
  const weed = (x, y, h, lean, n, size, c) => { const at = (t) => [x + Math.sin(t * 2.4) * lean, y - h * t]; let last = at(0); for (let t = 0; t <= 1; t += 0.05) { const q = at(t); p.line(...last, ...q, c, 4); last = q; } for (let i = 0; i < n; i++) { const [a, b] = at((i + 0.4) / n), k = 1 - i / n * 0.45; for (const s of [-1, 1]) for (let d = 0; d <= 1; d += 0.12) p.oval(a + s * d * size * k, b - d * size * 0.55 * k - (s > 0 ? 2 : 0), 2.7 - d * 0.9, 2.3 - d * 0.6, c); } p.oval(...at(1), 3, 5, c); };
  weed(27, 64, 52, 5, 5, 15, '#fff4df'); weed(76, 116, 50, -6, 5, 14, '#f7a8c4'); weed(22, 144, 58, 4, 5, 13, '#1c2b4b');
  p.oval(84, 25, 13, 13, '#e8413c'); shape('#fff4df', [[80, 131], [84, 138], [92, 136], [86, 141], [90, 147], [82, 144], [76, 148], [77, 141], [70, 138], [78, 137]]);
  shape('#17403f', [[54, 134], [60, 129], [66, 135], [60, 145]]); p.oval(97, 64, 4, 4, '#ffb52e').oval(56, 112, 3, 3, '#ffb52e');
  return p;
}

export function ridges() {
  const p = new Pix(160, 100), far = ['#dfe6e4', '#c2d5dd', '#a0c0cf', '#7aa6bb', '#5289a4', '#2f6883', '#184a62', '#0c2c3e'];
  fade(p, ['#fbead8', '#f8d9cd', '#eed3d3'], 0, 60); p.oval(48, 21, 8, 8, '#fff8ea');
  far.forEach((c, i) => {
    const f = wave([5 - i * 0.2, 17 - i * 0.6, i * 2.1], [2.4, 6.5 + i * 0.4, i * 1.3], [0.9, 2.3, i]), y = 31 + i * 8.6;
    under(p, (x) => y + f(x), c); p.shade((x, y2) => { const d = y2 - y - f(x); return d > 3 && i < 7 ? (d - 3) / 16 : 0; }, far[Math.max(0, i - 1)], 0, y - 6, 160, 100);
  });
  for (let i = 0; i < 34; i++) { const x = noise(i, 1) * 160, h = 6 + noise(i, 7) * 10, y = 31 + 7 * 8.6 + wave([3.6, 12.8, 14.7], [2.4, 9.3, 9.1])(x) + 3; for (let j = 0; j < h; j++) p.rect(x - (j / h) * 2.6 * ((j % 3) / 3 + 0.6), y - h + j, Math.max(1, (j / h) * 5.2 * ((j % 3) / 3 + 0.6)), 1, '#0c2c3e'); }
  return p;
}

export function moth() {
  const p = new Pix(128, 128, '#f2e6cb'), cx = 63.5, K = '#3a2320';
  p.box(5, 5, 118, 118, '#cdb88d').box(7, 7, 114, 114, '#e0cfa8').shade((x, y) => 0.06, '#e0cfa8', 8, 8, 120, 120);
  const wing = (pts) => { const q = new Pix(64, 128); q.poly(pts, 'x'); return (x, y) => q.at(Math.floor(Math.abs(x - cx)), y) === 'x'; };
  const up = wing([[0, 50], [6, 40], [20, 26], [38, 20], [53, 22], [55, 28], [49, 38], [46, 50], [38, 60], [20, 66], [4, 64], [0, 62]]), low = wing([[0, 58], [16, 62], [32, 62], [42, 70], [42, 84], [34, 96], [25, 98], [20, 90], [12, 86], [4, 78], [0, 76]]);
  const deep = (test, x, y) => { let d = 0; while (d < 14 && test(x - d, y) && test(x + d, y) && test(x, y - d) && test(x, y + d)) d++; return d; };
  for (const [w, c] of [[low, ['#4b2a22', '#f3c777', '#8e3f2b', '#c96a3c', '#e08a4c']], [up, ['#4b2a22', '#f3c777', '#a6472c', '#d5733c', '#eb9a55']]]) {
    p.area((x, y) => w(x, y) || w(x - 1, y) || w(x + 1, y) || w(x, y - 1) || w(x, y + 1), K);
    p.area(w, (x, y) => { const d = deep(w, x, y); return d < 3 ? c[0] : d < 4 ? c[1] : d < 6 ? c[2] : mix([c[3], c[4]], (Math.abs(x - cx) - 4) / 34, x, y); });
  }
  for (const s of [-1, 1]) {
    for (const [x, y] of [[44, 29], [47, 40], [40, 52]]) p.line(cx + s * 6, 55, cx + s * x, y, '#8e3f2b');
    for (const [x, y] of [[36, 76], [32, 88], [22, 84]]) p.line(cx + s * 5, 66, cx + s * x, y, '#8e3f2b');
    p.oval(cx + s * 33, 40, 7, 7, K).oval(cx + s * 33, 40, 6, 6, '#f3c777').oval(cx + s * 33, 40, 4, 4, '#2f6f8a').oval(cx + s * 33, 40, 2, 2, K).dot(cx + s * 33 - 1, 39, '#ffffff');
    p.oval(cx + s * 29, 78, 5, 5, K).oval(cx + s * 29, 78, 4, 4, '#f3c777').oval(cx + s * 29, 78, 2, 2, '#2f6f8a');
    p.curve([cx + s * 2, 46], [cx + s * 7, 36], [cx + s * 17, 31], K); for (let i = 0; i < 7; i++) p.line(cx + s * (5 + i * 1.8), 40 - i * 1.4, cx + s * (4 + i * 1.8), 36 - i * 1.4, K);
  }
  p.oval(cx, 66, 5, 17, K).oval(cx, 52, 6, 7, K).oval(cx, 45, 3.6, 3.6, K); for (let y = 58; y < 82; y += 4) p.rect(cx - 3, y, 7, 2, '#c98a5c'); p.shade((x, y) => 0.55, '#8a5a44', 58, 47, 70, 57); p.rect(63, 50, 2, 2, '#ffffff');
  p.rect(46, 108, 36, 9, '#fffaf0').box(46, 108, 36, 9, '#cdb88d').text('NO 12', 54, 110, '#7a5a44');
  return p;
}

export function flock() {
  const p = new Pix(160, 100); fade(p, ['#fbf0c4', '#fbdca0', '#f3b28b', '#dd8f8f'], 0, 96);
  const BIRDS = [['..k', 'kk.', '.k.'], ['....k', '...kk', 'kkkk.', '.kkk.', '...k.'], ['......kk', '.....kk.', '....kkk.', 'kkkkkkk.', '.kkkkkk.', '...kkk..', '....k...', '....kk..']];
  const put = []; for (let i = 0; i < 4000 && put.length < 170; i++) {
    const t = noise(i, 1), wide = 5 + Math.sin(t * Math.PI) ** 1.5 * 46, x = 6 + t * 146, y = 40 + Math.sin(t * 5.6 + 2.7) * 18 + (noise(i, 2) - 0.5) * wide, k = noise(i, 3) > 0.86 ? 2 : noise(i, 4) > 0.5 ? 1 : 0;
    if (y < 4 || y > 78 || put.some((b) => Math.hypot(b.x + b.k * 2 - x - k * 2, b.y + b.k * 2 - y - k * 2) < 4.2 + (b.k + k) * 1.7)) continue; put.push({ x, y, k });
  }
  for (const b of put.sort((a, c) => a.k - c.k)) p.stamp(BIRDS[b.k], Math.round(b.x), Math.round(b.y), { k: ['#8c6f8f', '#54507f', '#2c2f5e'][b.k] });
  let x = 0; for (let i = 0; x < 160; i++) { const w = 9 + noise(i) * 13, h = 6 + noise(i, 3) * 10; p.rect(x, 100 - h, w + 1, h, '#4a3d63'); if (i % 3 === 0) p.poly([[x - 1, 100 - h], [x + w / 2, 94 - h], [x + w + 2, 100 - h]], '#4a3d63'); if (i % 2) p.rect(x + w - 5, 96 - h, 3, 5, '#4a3d63'); p.rect(x + 3, 103 - h, 2, 2, '#f7c98d'); x += w; }
  return p;
}

export function nightTrain() {
  const p = new Pix(106, 150, '#f6e8c8'), K = '#14182c', x0 = 6, y0 = 6, x1 = 100, y1 = 112;
  p.only((x, y) => x >= x0 && x < x1 && y >= y0 && y < y1, (q) => {
    fade(q, ['#101d3e', '#173a63', '#2a6b83', '#6fae9f'], 6, 84);
    for (let i = 0; i < 34; i++) q.dot(8 + noise(i) * 90, 8 + noise(i, 2) * 44, i % 3 ? '#8fb6c4' : '#ffffff');
    q.oval(76, 26, 11, 11, '#fbeaa8').oval(80, 23, 9, 9, '#163458');
    q.poly([[0, 86], [20, 56], [34, 72], [52, 46], [72, 78], [88, 62], [106, 84], [106, 112], [0, 112]], '#17304f').poly([[52, 46], [60, 59], [55, 57], [51, 62], [46, 57], [44, 57]], '#dceaea').poly([[20, 56], [26, 63], [21, 62], [16, 63]], '#dceaea').poly([[88, 62], [94, 69], [89, 68], [83, 68]], '#dceaea');
    under(q, () => 84, '#102440');
    // the carriages run away to the left, the engine comes at you
    const top = (x) => 84 - (x - 4) * 0.44, foot = (x) => 87 + (x - 4) * 0.36;
    q.area((x, y) => x < 64 && y >= top(x) && y <= foot(x), '#b93429').area((x, y) => x < 64 && y >= top(x) && y <= top(x) + 1 + (x - 4) * 0.05, '#e8604a').area((x, y) => x < 64 && y > foot(x) - (x - 4) * 0.13, '#6f1f2b').area((x, y) => { const h = foot(x) - top(x); return x < 64 && y > top(x) + h * 0.24 && y < top(x) + h * 0.52 && ((Math.log(x - 1) * 9.3) % 1) > 0.28; }, '#ffd873').area((x, y) => { const h = foot(x) - top(x), v = (y - top(x)) / h; return x < 64 && v > 0.62 && v < 0.68; }, '#f6e8c8');
    q.line(4, 88, 66, 112, '#8fa6b8').line(4, 90, 40, 112, '#8fa6b8');
    q.shade((x, y) => { const a = Math.atan2(y - 80, 77 - x); return y > 82 && Math.abs(a - 1.75) < 0.5 ? 0.62 - (y - 82) / 60 : 0; }, '#fbeaa8', 40, 82, 106, 112);
    q.pill(57, 47, 40, 58, K, 6).pill(58, 48, 38, 56, '#d8402f', 6).pill(58, 48, 38, 7, '#ef6a50', 5); q.rect(88, 56, 8, 44, '#a92c27');
    q.pill(62, 57, 13, 11, K, 2).pill(79, 57, 13, 11, K, 2).rect(64, 59, 9, 7, '#ffd873').rect(81, 59, 9, 7, '#ffd873').line(64, 65, 69, 59, '#fff3bf').line(81, 65, 86, 59, '#fff3bf');
    q.rect(58, 72, 38, 3, '#f6e8c8').rect(58, 88, 38, 3, '#f6e8c8').oval(77, 81, 8, 8, K).oval(77, 81, 6.6, 6.6, '#fff6cf').oval(75, 79, 2.6, 2.6, '#ffffff');
    q.poly([[56, 98], [98, 98], [102, 112], [52, 112]], '#3a2435'); for (let i = 0; i < 6; i++) q.line(60 + i * 7, 98, 57 + i * 8, 112, '#8b6a62'); q.rect(56, 97, 42, 2, '#f6e8c8');
  });
  p.box(5, 5, 96, 108, K).rect(6, 117, 94, 1, '#b93429').text('TO THE SEA BY MORNING', 11, 139, '#173a63').rect(6, 146, 94, 1, '#b93429'); letter(p, 'NIGHT TRAIN', 7, 123, '#b93429');
  return p;
}

export function islandMap() {
  const p = new Pix(160, 110, '#76c5c9'), K = '#4d3a33', cx = 78, cy = 54;
  for (let i = 0; i < 40; i++) { const x = 8 + noise(i) * 142, y = 9 + noise(i, 5) * 92; p.rect(x, y, 4, 1, '#a9e0da').rect(x + 4, y + 1, 3, 1, '#a9e0da'); }
  const R = (a) => 36 + Math.sin(a * 2 + 0.6) * 5 + Math.sin(a * 3 + 1) * 4.5 + Math.sin(a * 7) * 1.6, land = (k, dx = 0, dy = 0) => (x, y) => { const u = (x - cx - dx) / 1.42, v = y - cy - dy; return Math.hypot(u, v) <= R(Math.atan2(v, u)) * k; };
  p.area(land(1.14), '#b9ebdf').area(land(1.03), K).area(land(1), '#f7deA4'.toLowerCase()).area(land(0.8, 2, -1), '#a9cf77').area(land(0.55, 8, -4), '#7fb563');
  outlined(p, K, (q) => { for (const [x, y, s] of [[88, 32, 12], [99, 36, 14], [78, 37, 10], [111, 41, 10]]) q.poly([[x - s * 0.8, y + s], [x, y - s * 0.5], [x + s * 0.8, y + s]], '#c99a6b').poly([[x, y - s * 0.5], [x + s * 0.8, y + s], [x + s * 0.1, y + s]], '#9a6b4c').poly([[x - s * 0.22, y], [x, y - s * 0.5], [x + s * 0.22, y], [x, y + 1]], '#ffffff'); });
  for (const [x, y] of [[52, 66], [60, 74], [102, 72], [113, 66], [92, 80]]) p.line(x, y, x + 1, y - 8, K, 2).line(x + 1, y - 8, x - 5, y - 7, '#2f7d54', 2).line(x + 1, y - 8, x + 7, y - 7, '#2f7d54', 2).line(x + 1, y - 9, x - 3, y - 12, '#3f9a63', 2).line(x + 1, y - 9, x + 5, y - 12, '#3f9a63', 2);
  const route = [[24, 78], [34, 74], [44, 62], [57, 56], [68, 58], [76, 66], [86, 68], [98, 60], [112, 54], [124, 57]]; for (let i = 1; i < route.length; i++) p.dots(...route[i - 1], ...route[i], '#c8362f', 4, 2);
  p.line(124, 54, 131, 61, '#c8362f', 3).line(131, 54, 124, 61, '#c8362f', 3);
  outlined(p, K, (q) => q.poly([[12, 80], [30, 80], [26, 86], [15, 86]], '#b5623c').poly([[20, 62], [20, 78], [9, 78]], '#fff6e4').poly([[22, 65], [22, 78], [31, 78]], '#f1dfc2')); p.line(21, 60, 21, 80, K);
  p.oval(141, 90, 10, 10, '#b9ebdf').poly([[141, 79], [144, 90], [141, 101], [138, 90]], K).poly([[130, 90], [141, 87], [152, 90], [141, 93]], K).poly([[141, 79], [144, 90], [141, 90]], '#c8362f').text('N', 140, 73, K);
  for (const [x, y] of [[128, 18], [137, 15], [146, 18]]) p.ring(x, y + 2, 4.5, 5, '#2b7a86', 2).rect(x - 5, y + 3, 11, 6, '#76c5c9'); p.oval(121, 13, 3.4, 3, '#2b7a86').dot(120, 12, '#ffffff').rect(124, 15, 2, 6, '#2b7a86');
  for (let i = 0; i < 160; i += 8) p.rect(i, 0, 8, 4, (i / 8) % 2 ? '#fff1d2' : K).rect(i, 106, 8, 4, (i / 8) % 2 ? K : '#fff1d2'); for (let i = 4; i < 106; i += 8) p.rect(0, i, 4, 8, ((i - 4) / 8) % 2 ? K : '#fff1d2').rect(156, i, 4, 8, ((i - 4) / 8) % 2 ? '#fff1d2' : K);
  return p;
}

export function teapotHouse() {
  const p = new Pix(128, 128), K = '#1f2a55', cx = 60;
  fade(p, ['#7fd0d0', '#b5e4cf', '#f3eec1', '#ffd9a6'], 0, 104);
  p.oval(104, 78, 26, 16, '#a3cf9b').oval(14, 86, 26, 18, '#a3cf9b'); under(p, (x) => 97 - Math.cos((x - 60) / 40) * 5, '#5f9f5c'); p.shade((x, y) => (y - 104) / 30, '#3f7d4d', 0, 96, 128, 128);
  p.poly([[54, 104], [66, 104], [84, 128], [44, 128]], '#f3dfae').poly([[54, 104], [58, 104], [56, 128], [44, 128]], '#dcc188');
  outlined(p, K, (q) => {
    q.poly([[84, 72], [96, 62], [103, 44], [110, 46], [106, 68], [92, 88]], '#fffaf0').rect(101, 42, 11, 4, '#3565c4');
    q.ring(26, 70, 15, 17, '#3565c4', 5);
    q.oval(cx, 74, 34, 29, '#fffaf0').rect(cx - 20, 99, 41, 5, '#3565c4');
  });
  p.only(inOval(cx, 74, 33.6, 28.6), (q) => { q.shade((x, y) => (x - cx - 8 + (y - 74) * 0.5) / 44, '#c9d7ee', 26, 44, 96, 104); q.area((x, y) => Math.abs(y - 60 - ((x - cx) / 22) ** 2 * -2) < 1.2, '#3565c4').area((x, y) => Math.abs(y - 90 - ((x - cx) / 22) ** 2 * -3) < 1.2, '#3565c4'); for (let i = 0; i < 9; i++) flower(q, 30 + i * 8, 64 + Math.sin(i * 1.4) * 1, 2.4, { petal: '#3565c4', vein: null, line: '#fffaf0', center: '#ffd36b', deep: '#ffd36b', pupil: '#ffd36b' }); });
  outlined(p, K, (q) => q.poly([[33, 47], [44, 35], [76, 35], [87, 47]], '#e2574c').rect(31, 46, 58, 3, '#b53b3d').oval(60, 30, 5, 5, '#ffd36b')); for (let y = 37; y < 46; y += 4) for (let x = 36 + (y % 8 ? 0 : 3); x < 84; x += 6) if (x > 33 + (47 - y) * 0.9 && x < 84 - (47 - y) * 0.9) p.rect(x, y, 3, 1, '#b53b3d');
  outlined(p, K, (q) => q.area((x, y) => Math.abs(x - 60) <= 8 && y <= 103 && (y >= 82 || (x - 60) ** 2 + (y - 82) ** 2 <= 64), '#e2574c').oval(40, 78, 6, 6, '#ffd873').oval(80, 78, 6, 6, '#ffd873')); p.rect(60, 75, 1, 28, '#b53b3d').rect(63, 88, 2, 2, '#ffd36b'); for (const x of [40, 80]) p.rect(x, 73, 1, 11, K).rect(x - 5, 78, 11, 1, K);
  for (const [x, y, r] of [[108, 36, 4], [112, 27, 5], [107, 17, 6], [114, 7, 6]]) p.oval(x, y, r, r * 0.8, '#ffffff').shade((i, j) => ((i - x) + (j - y)) / (r * 2.4), '#dfe9ea', x - r, y - r, x + r, y + r);
  for (let i = 0; i < 6; i++) { const x = [8, 16, 24, 98, 106, 114][i]; p.rect(x, 101, 3, 12, '#fffaf0').dot(x + 1, 100, '#fffaf0'); } p.rect(5, 105, 25, 2, '#fffaf0').rect(95, 105, 25, 2, '#fffaf0');
  for (let i = 0; i < 26; i++) { const x = noise(i) * 126, y = 114 + noise(i, 3) * 12; if (Math.abs(x - 64) > 26) p.rect(x, y, 2, 2, ['#ffffff', '#ffd36b', '#f58aa0'][i % 3]).rect(x, y + 2, 1, 3, '#2f6b45'); }
  return p;
}

export function radio() {
  const p = new Pix(160, 100, '#f8cfc0'), K = '#213c40';
  for (let x = 0; x < 160; x += 16) p.rect(x, 0, 8, 80, '#f5c3b3');
  p.rect(0, 80, 160, 20, '#d9735a').rect(0, 80, 160, 2, '#f2a083').shade((x, y) => 0.95 - Math.hypot((x - 76) * 0.5, (y - 84) * 3) / 30, '#a94f45', 20, 80, 140, 96);
  outlined(p, K, (q) => {
    q.line(104, 24, 130, 4, '#d8dfd6', 2).oval(131, 4, 2.4, 2.4, '#ee5a4a'); q.area((x, y) => { const d = Math.hypot((x - 76) / 1.9, y - 26); return d < 15 && d > 11 && y < 24; }, '#e9b44c');
    q.pill(28, 23, 96, 58, '#46a093', 5).rect(38, 81, 10, 4, '#21514f').rect(104, 81, 10, 4, '#21514f');
  });
  p.pill(29, 24, 94, 6, '#7fcdb9', 4).rect(120, 30, 4, 46, '#2f7a72').pill(30, 74, 92, 6, '#2f7a72', 4);
  for (const x of [52, 100]) p.oval(x, 46, 13, 13, K).oval(x, 46, 11.6, 11.6, '#fff3d8').oval(x + 1, 47, 5.6, 5.6, K).rect(x - 2, 43, 3, 3, '#ffffff');
  for (let a = 0; a < 12; a++) for (const x of [52, 100]) p.dot(x + Math.cos((a / 6) * Math.PI) * 9.6, 46 + Math.sin((a / 6) * Math.PI) * 9.6, '#b98d5c');
  p.area((x, y) => y >= 60 && ((x - 76) / 22) ** 2 + ((y - 60) / 14) ** 2 <= 1, K).area((x, y) => y >= 62 && ((x - 76) / 20) ** 2 + ((y - 61) / 11.6) ** 2 <= 1, (x) => (x % 4 < 2 ? '#fff3d8' : '#e9b44c'));
  p.rect(74, 52, 5, 4, '#ee5a4a').box(73, 51, 7, 6, K).oval(38, 63, 4, 2.6, '#ee8a7a').oval(114, 63, 4, 2.6, '#ee8a7a');
  outlined(p, '#7a3d3a', (q) => q.poly([[138, 72], [154, 72], [152, 86], [140, 86]], '#fffaf0').ring(155, 78, 4, 4, '#fffaf0', 2)); p.rect(139, 73, 14, 2, '#8a4a34').curve([143, 68], [146, 62], [143, 57], '#fffaf0').curve([149, 68], [152, 62], [149, 56], '#fffaf0');
  letter(p, 'LA', 138, 22, '#ee5a4a'); letter(p, 'LA', 6, 40, '#ee5a4a');
  return p;
}
