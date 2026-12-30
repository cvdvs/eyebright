import { flower, linnet, smallLinnet } from '../web/js/art.js';
import { Pix, fade, inOval, letter, mix, noise, outlined, through, turned, under } from './kit.mjs';

export function armchair() {
  const p = new Pix(160, 120, '#2f5148'), K = '#1d2b2b';
  for (let x = 3; x < 160; x += 10) for (let y = 4; y < 88; y += 12) p.rect(x + (Math.floor(y / 12) % 2) * 5, y, 1, 3, '#3a6157').rect(x - 1 + (Math.floor(y / 12) % 2) * 5, y + 1, 3, 1, '#3a6157');
  p.rect(0, 86, 160, 3, '#24403a').rect(0, 89, 160, 31, '#6b4030'); for (let i = 0; i < 9; i++) p.line(-20 + i * 26, 89, -44 + i * 32, 120, '#5a3427');
  // the lamp throws a cone of light on the wall and the chair
  p.shade((x, y) => { const d = y - 34, half = 10 + d * 0.62; return d > 0 && Math.abs(x - 118) < half ? 0.72 - d / 110 - (Math.abs(x - 118) / half) * 0.28 : 0; }, '#7f9a68', 40, 34, 160, 88).shade((x, y) => { const d = 34 - y; return d > 0 && d < 24 && Math.abs(x - 118) < 8 + d * 0.5 ? 0.6 - d / 40 : 0; }, '#7f9a68', 90, 8, 150, 36);
  p.shade((x, y) => 1.05 - Math.hypot((x - 104) * 0.62, (y - 104) * 2) / 34, '#b57a46', 20, 89, 160, 120);
  outlined(p, K, (q) => q.rect(16, 14, 40, 44, '#e9dcc2').rect(19, 17, 34, 38, '#16294a').rect(35, 17, 2, 38, '#e9dcc2').rect(19, 35, 34, 2, '#e9dcc2').rect(13, 57, 46, 3, '#e9dcc2'));
  for (let i = 0; i < 16; i++) p.dot(20 + noise(i) * 14 + (i % 2) * 18, 18 + noise(i, 2) * 15, '#8fa8c9'); p.oval(46, 25, 4, 4, '#fbf0c4').oval(48, 24, 3.4, 3.4, '#16294a');
  p.oval(82, 107, 58, 9, '#d2a24f').oval(82, 107, 53, 7, '#9e3d38').oval(82, 107, 48, 5.4, '#d2a24f').oval(82, 107, 45, 4.4, '#b04a3f');
  outlined(p, K, (q) => {
    q.rect(117, 36, 2, 66, '#c98f3f').rect(109, 101, 18, 3, '#c98f3f').poly([[108, 16], [129, 16], [136, 36], [101, 36]], '#ffe29a');
    q.pill(48, 40, 48, 50, '#c9563f', 7).pill(40, 66, 14, 34, '#d86a4c', 4).pill(90, 66, 14, 34, '#d86a4c', 4).pill(52, 76, 40, 16, '#e07b58', 4).rect(54, 92, 36, 8, '#a83f35').rect(43, 100, 5, 5, '#4a2b24').rect(96, 100, 5, 5, '#4a2b24');
  });
  p.poly([[110, 18], [115, 18], [111, 35], [104, 35]], '#fff6d0').rect(102, 34, 34, 2, '#e9a94a');
  p.only((x, y) => p.at(x, y) === '#c9563f', (q) => q.shade((x, y) => (62 - x) / 24, '#9b3a35', 48, 40, 72, 76)).curve([62, 48], [72, 60], [82, 48], '#a8432f').shade((x, y) => 0.8 - Math.hypot(x - 72, (y - 81) * 1.6) / 14, '#b9553f', 52, 76, 92, 92);
  outlined(p, K, (q) => q.poly([[62, 78], [72, 81], [82, 77], [84, 83], [72, 87], [60, 84]], '#fffaf0')); p.line(72, 81, 72, 87, '#b9a98c').line(64, 81, 70, 83, '#a9b3b0').line(65, 83, 70, 85, '#a9b3b0').line(74, 83, 80, 81, '#a9b3b0');
  outlined(p, K, (q) => q.poly([[92, 62], [105, 62], [109, 96], [103, 90], [98, 97], [94, 86]], '#4f8f96')); for (let y = 66; y < 88; y += 5) p.rect(95, y, 10, 2, '#fff1cf');
  outlined(p, K, (q) => q.oval(20, 82, 14, 3, '#a06a44').rect(19, 84, 3, 22, '#7a4a34').rect(12, 105, 17, 2, '#7a4a34').poly([[13, 70], [25, 70], [23, 80], [15, 80]], '#fffaf0').ring(26, 74, 3, 3, '#fffaf0', 1)); p.rect(14, 71, 11, 1, '#8a5236').curve([17, 67], [20, 62], [17, 57], '#f4f1e4').curve([21, 67], [24, 61], [21, 54], '#f4f1e4').curve([18, 54], [20, 50], [18, 47], '#c9d4cb');
  outlined(p, K, (q) => q.oval(56, 112, 6, 2.4, '#e9c0a8').oval(70, 114, 6, 2.4, '#e9c0a8')); p.oval(58, 111, 3, 1.4, '#8a4a44').oval(72, 113, 3, 1.4, '#8a4a44');
  return p;
}

export function hats() {
  const p = new Pix(160, 112, '#f6ead2'), K = '#2b2a3f', R = '#df5a43', B = '#2f6b8f', Y = '#f3bb48', W = '#fffaf0', D = '#22506e', E = '#b8432f';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) p.oval(27 + c * 53, 47 + r * 52, 20, 2.4, '#e2d2b0');
  outlined(p, K, (q) => {
    // a woolly one, a top hat, a beret; one with ears, a wizard's, a straw one
    q.area((x, y) => ((x - 27) / 15) ** 2 + ((y - 36) / 18) ** 2 <= 1 && y <= 36, R).oval(27, 15, 4.6, 4.6, W).pill(10, 35, 35, 9, B, 2);
    q.rect(68, 12, 25, 27, B).oval(80, 41, 21, 4, B).rect(68, 31, 25, 6, R);
    q.oval(133, 33, 21, 11, Y).rect(120, 40, 26, 5, E).rect(131, 19, 4, 5, Y);
    q.area((x, y) => ((x - 27) / 14) ** 2 + ((y - 82) / 19) ** 2 <= 1 && y <= 82, B).pill(9, 80, 9, 17, B, 3).pill(37, 80, 9, 17, B, 3).pill(11, 76, 33, 11, W, 4);
    q.poly([[80, 60], [94, 93], [66, 93]], B).oval(80, 94, 21, 3.6, B).rect(68, 87, 25, 4, Y);
    q.area((x, y) => ((x - 133) / 13) ** 2 + ((y - 90) / 19) ** 2 <= 1 && y <= 91, Y).oval(133, 93, 21, 4, Y).rect(120, 85, 27, 5, R);
  });
  for (const x of [18, 24, 30, 36]) p.line(x, 24 + Math.abs(x - 27) * 0.4, x, 34, E); for (let x = 12; x < 44; x += 4) p.rect(x, 36, 2, 7, D);
  p.rect(86, 13, 6, 18, D).rect(71, 14, 2, 14, '#6da5c0').only((x, y) => p.at(x, y) === Y, (q) => q.shade((x, y) => (x - 128) / 40, '#d9972f', 112, 18, 155, 40)).oval(124, 29, 4, 1.4, '#ffe08f'); p.rect(120, 43, 26, 2, '#8f3226');
  for (let i = 0; i < 30; i++) p.dot(14 + noise(i) * 27, 78 + noise(i, 2) * 7, '#d9ccb4'); p.line(27, 64, 27, 75, D).line(20, 67, 18, 75, D).line(34, 67, 36, 75, D).rect(13, 97, 1, 5, K).rect(41, 97, 1, 5, K).pill(12, 89, 4, 6, D).pill(40, 89, 4, 6, D);
  for (const [x, y] of [[80, 70], [76, 80], [84, 82], [80, 76]]) p.rect(x, y, 2, 2, Y); p.poly([[84, 72], [92, 92], [88, 92]], D);
  for (let y = 74; y < 92; y += 3) for (let x = 121; x < 146; x += 4) if (((x - 133) / 12) ** 2 + ((y - 90) / 18) ** 2 <= 1 && (y < 84 || y > 90)) p.rect(x + (y % 2) * 2, y, 2, 1, '#d9972f'); p.rect(131, 86, 4, 3, W);
  return p;
}

export function bigFish() {
  const p = new Pix(160, 112, '#f7f0de'), K = '#1b2747', inside = (x, y) => x >= 28 && x < 120 && y >= 14 && y < 94;
  p.rect(26, 12, 96, 84, K).only(inside, (q) => { fade(q, ['#dff0e6', '#9ed3d6'], 14, 40); under(q, (x) => 36 + Math.sin(x / 5) * 2, '#3d7fb0'); under(q, (x) => 46 + Math.sin(x / 6 + 2) * 2, '#2d5f9a'); under(q, (x) => 70 + Math.sin(x / 7 + 1) * 2, '#234a82'); for (let i = 0; i < 26; i++) q.rect(30 + noise(i) * 86, 44 + noise(i, 2) * 46, 5, 1, i % 2 ? '#5d9cc4' : '#3d7fb0'); });
  outlined(p, K, (q) => {
    q.poly([[34, 46], [14, 26], [18, 48], [8, 66], [34, 60]], '#ef6b4e');
    q.area((x, y) => { const u = (x - 88) / 60; return Math.abs(u) <= 1 && Math.abs(y - 54 - u * u * 4 + 4) <= (u > 0 ? Math.sqrt(1 - u * u) * 27 : (1 - Math.abs(u) ** 1.7) * 25 + 3 * (1 + u)); }, '#ff8a5c');
    q.poly([[70, 28], [92, 8], [112, 26], [108, 32], [74, 34]], '#ef6b4e').poly([[78, 76], [88, 98], [100, 78]], '#ef6b4e');
  });
  const body = (x, y) => p.at(x, y) === '#ff8a5c'; const was = p.p.slice(), isBody = (x, y) => was[y * 160 + x] === '#ff8a5c'; if (!body(88, 54)) throw new Error('no fish');
  p.area((x, y) => isBody(x, y) && y > 60 + Math.sin(x / 9) * 2, (x, y) => mix(['#ffc48a', '#ffe3b4'], (y - 58) / 14, x, y));
  for (let y = 36; y < 62; y += 6) for (let x = 40 + (y % 12 ? 4 : 0); x < 112; x += 8) if (isBody(x + 3, y + 3) && isBody(x, y - 1)) p.curve([x + 5, y - 2], [x + 8, y + 1], [x + 5, y + 4], '#dd5a42');
  p.curve([116, 34], [108, 52], [117, 72], K).oval(130, 45, 6, 6, K).oval(130, 45, 5, 5, '#ffffff').oval(131, 46, 2.6, 2.6, K).dot(130, 44, '#ffffff'); p.curve([148, 58], [140, 64], [132, 62], K, 1).oval(122, 58, 3, 1.6, '#ff6f61');
  outlined(p, K, (q) => q.poly([[98, 56], [84, 62], [80, 74], [94, 70], [102, 62]], '#ef6b4e')); for (const [x, y] of [[18, 33], [16, 58], [88, 16], [98, 18], [80, 22], [90, 90]]) p.line(x, y, x + 5, y + (y < 40 ? 6 : -4), '#c9472f');
  for (const [x, y, r] of [[150, 40, 2], [154, 30, 1.6], [149, 22, 2.4]]) p.ring(x, y, r + 1, r + 1, K); for (const [x, y] of [[20, 78], [12, 84], [24, 90], [138, 92], [146, 84]]) p.rect(x, y, 2, 3, '#3d7fb0').dot(x + 1, y - 1, '#3d7fb0');
  return p;
}

export function saint() {
  const p = new Pix(106, 150, '#e8b844'), K = '#3b1f1f', cx = 52.5;
  p.shade((x, y) => 0.22 + noise(Math.floor(x / 3), Math.floor(y / 3)) * 0.28, '#d49a34').rect(0, 0, 106, 5, '#8c2f2e').rect(0, 145, 106, 5, '#8c2f2e').rect(0, 0, 5, 150, '#8c2f2e').rect(101, 0, 5, 150, '#8c2f2e'); for (let i = 7; i < 144; i += 6) p.rect(2, i, 1, 2, '#f5d77c').rect(103, i, 1, 2, '#f5d77c'); for (let i = 7; i < 100; i += 6) p.rect(i, 2, 2, 1, '#f5d77c').rect(i, 147, 2, 1, '#f5d77c'); p.box(6, 6, 94, 138, '#b87a28');
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; p.line(cx + Math.cos(a) * 32, 50 + Math.sin(a) * 32, cx + Math.cos(a) * (i % 2 ? 37 : 41), 50 + Math.sin(a) * (i % 2 ? 37 : 41), '#a8612a', 1); }
  p.oval(cx, 50, 31, 31, '#8c4a24').oval(cx, 50, 30, 30, '#fbe69a').ring(cx, 50, 27, 27, '#dba63c').ring(cx, 50, 24, 24, '#e9bf57'); for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; p.rect(cx + Math.cos(a) * 28.6, 50 + Math.sin(a) * 28.6, 1, 1, '#c2572f'); }
  outlined(p, K, (q) => {
    q.poly([[22, 145], [26, 104], [38, 86], [67, 86], [79, 104], [83, 145]], '#a8372f'); q.poly([[30, 145], [34, 108], [44, 88], [61, 88], [71, 108], [75, 145]], '#c9493b');
    q.area((x, y) => ((x - cx) / 21) ** 2 + ((y - 52) / 27) ** 2 <= 1 || (y > 56 && y < 96 && Math.abs(x - cx) < 17 + (y - 56) * 0.32), '#2b5488');
  });
  p.line(44, 98, 39, 144, '#8c2a28').line(61, 98, 66, 144, '#8c2a28').line(52, 112, 52, 144, '#a8372f').rect(24, 138, 58, 3, '#f0c659');
  p.area((x, y) => p.at(x, y) === '#2b5488' && (x < cx - 13 - (y > 60 ? (y - 60) * 0.25 : 0)), '#1f3f6d', 20, 24, 90, 98).curve([34, 80], [52, 100], [71, 80], '#f0c659');
  outlined(p, K, (q) => q.oval(cx, 50, 12.6, 17, '#efc49a').rect(48, 64, 10, 10, '#efc49a')); p.area((x, y) => p.at(x, y) === '#efc49a' && x < 47 - (y - 50) * 0.05, '#d99f73', 38, 30, 68, 76).rect(48, 68, 10, 2, '#d99f73');
  p.curve([42, 43], [46, 40], [50, 43], K).curve([55, 43], [59, 40], [63, 43], K); for (const x of [46, 59]) p.poly([[x - 4, 48], [x, 45], [x + 5, 48], [x, 50]], '#fffaf0').rect(x, 45, 2, 4, K).line(x - 4, 47, x, 45, K).line(x, 45, x + 4, 47, K); p.line(52, 44, 51, 56, '#b87a55').line(51, 56, 54, 56, '#b87a55').rect(50, 60, 6, 1, '#b8433a').rect(51, 61, 4, 1, '#d8695a').oval(43, 55, 2.4, 1.6, '#e8a383').oval(62, 55, 2.4, 1.6, '#e8a383');
  outlined(p, K, (q) => q.oval(46, 113, 8, 4, '#efc49a').oval(59, 113, 8, 4, '#efc49a')); p.line(52, 111, 52, 116, '#b87a55');
  const bird = { k: K, r: '#d6564a', g: '#b9a78c', w: '#fffaf0', e: K, b: '#8a5236', o: '#5a4632', p: '#f6e6c8', l: '#8a5236' };
  linnet(p, 45, 96, { colors: bird }); for (const [x, y, left] of [[11, 101, 0], [87, 101, 1], [11, 125, 0], [87, 125, 1]]) smallLinnet(p, x, y, !!left, bird);
  return p;
}

export function umbrellas() {
  const p = new Pix(128, 128, '#8e949b');
  p.area(() => true, (x, y) => { const r = Math.floor(y / 6), k = Math.floor((x + (r % 2) * 5) / 10); return y % 6 === 0 || (x + (r % 2) * 5) % 10 === 0 ? '#7b8188' : noise(k, r) > 0.72 ? '#9ba1a8' : noise(k, r) < 0.2 ? '#858b92' : '#8e949b'; });
  for (const [x, y, a, b] of [[30, 66, 15, 5], [98, 20, 12, 4], [84, 112, 18, 5]]) p.oval(x, y, a, b, '#b3bac1').oval(x + 2, y - 1, a * 0.6, b * 0.4, '#c9cfd4');
  const list = [[18, 16], [48, 10], [82, 18], [114, 12], [32, 40], [64, 36], [102, 42], [12, 58], [50, 66], [80, 62], [118, 70], [26, 88], [60, 94], [94, 88], [12, 114], [42, 118], [76, 120], [112, 112]];
  list.forEach(([x, y], n) => {
    const red = n === 9, r = red ? 12.4 : 10 + noise(n) * 2, turn = noise(n, 3), tones = red ? ['#f0453a', '#cf2b2a', '#8e1a22'] : [['#565c66', '#434852', '#23262e'], ['#656b75', '#4f555f', '#23262e'], ['#474b55', '#363a44', '#1b1d24']][n % 3];
    p.oval(x + 4, y + 5, r, r * 0.9, '#6c727a'); p.rect(x - 3 + turn * 4, y + r - 1, 2, 3, '#23262e').rect(x + 1 + turn * 4, y + r, 2, 3, '#23262e');
    const edge = (a) => r * (0.93 + 0.07 * Math.cos(a * 8)), at = (i, j) => [Math.hypot(i - x, j - y), Math.atan2(j - y, i - x) + turn * 2];
    p.area((i, j) => { const [d, a] = at(i, j); return d <= edge(a) + 1; }, tones[2], x - 15, y - 15, x + 16, y + 16).area((i, j) => { const [d, a] = at(i, j); return d <= edge(a); }, (i, j) => { const [, a] = at(i, j); return Math.floor((a / Math.PI) * 4 + 16) % 2 ? tones[0] : tones[1]; }, x - 15, y - 15, x + 16, y + 16);
    p.rect(x, y, 2, 2, red ? '#ffd9d2' : '#8a909a');
  });
  for (let i = 0; i < 90; i++) { const x = noise(i, 11) * 128, y = noise(i, 12) * 128; p.line(x, y, x - 1, y + 4, i % 3 ? '#b9c0c7' : '#d6dbe0'); }
  return p;
}

export function hares() {
  const p = new Pix(160, 84); fade(p, ['#e3f1da', '#cfe7cf', '#b9dcc4'], 0, 66);
  p.oval(132, 18, 8, 8, '#fff6d6'); under(p, (x) => 62 + Math.sin(x / 26 + 0.5) * 2, '#8fbf8a'); under(p, (x) => 70 + Math.sin(x / 19 + 2) * 2, '#6ba673');
  const hare = (cx, cy, tilt, reach, c, line) => outlined(p, line, (q) => {
    const co = Math.cos(tilt), si = Math.sin(tilt), at = (u, v) => [cx + u * co - v * si, cy + u * si + v * co], oval = (u, v, a, b, t = 0, col = c) => { const [x, y] = at(u, v), A = Math.cos(tilt + t), S = Math.sin(tilt + t); q.area((i, j) => (((i - x) * A + (j - y) * S) / a) ** 2 + (((j - y) * A - (i - x) * S) / b) ** 2 <= 1, col); };
    q.line(...at(-7, 2), ...at(-9 - reach * 0.9, 6 - reach * 0.35), c, 3).line(...at(-9 - reach * 0.9, 6 - reach * 0.35), ...at(-4 - reach * 1.5, 8 - reach * 0.3), c, 2).line(...at(7, 3), ...at(9 + reach * 0.8, 8 - reach * 0.4), c, 2).line(...at(5, 3), ...at(6 + reach * 0.7, 9 - reach * 0.3), c, 2);
    oval(0, 0, 11, 5.6); oval(-6, 0, 6.6, 6.4); oval(12, -5, 5, 4); oval(6, -12, 6.6, 1.7, 0.62); oval(9, -13, 6.6, 1.7, 0.9); oval(-13, -2, 2.4, 2.4, 0, '#fffaf0');
  });
  [[20, 55, -0.12, 0, '#dcd9b8', '#b9c39c'], [46, 40, -0.6, 6, '#d9bf94', '#a99a72'], [80, 27, -0.06, 11, '#c99a68', '#8a6a4a'], [113, 38, 0.52, 7, '#b0733f', '#6b4530'], [139, 55, 0.02, 0, '#8a4d2b', '#3b2320']].forEach((a) => hare(...a));
  p.rect(150, 49, 2, 2, '#1d1214').dot(150, 49, '#ffffff').rect(156, 51, 1, 1, '#1d1214');
  for (let i = 0; i < 160; i += 3) p.line(i, 84, i + noise(i) * 4 - 2, 77 - noise(i, 2) * 4, i % 2 ? '#4f8a5e' : '#8cc487'); for (const [x, y] of [[14, 74], [58, 72], [96, 75], [124, 74]]) flower(p, x, y, 2.6, { petal: '#ffffff', vein: null, line: '#6ba673', center: '#ffd36b', deep: '#ffd36b', pupil: '#ffd36b' });
  return p;
}

export function lastCake() {
  const p = new Pix(160, 88, '#fbf5e6'), K = '#2a2430';
  const room = (x) => p.only((i, j) => i >= x + 1 && i < x + 71 && j >= 7 && j < 81, (q) => { q.rect(x, 6, 72, 76, '#a5d8cc'); for (let i = 0; i < 9; i++) q.rect(x + 3 + i * 8, 6, 3, 50, '#98cdc1'); q.rect(x, 56, 72, 3, '#fff6e2').rect(x, 59, 72, 23, '#e9a3a9').rect(x, 58, 72, 1, K); for (let i = 0; i < 6; i++) q.poly([[x + i * 14, 59], [x + 7 + i * 14, 66], [x + 14 + i * 14, 59]], '#fff6e2'); });
  for (const x of [6, 82]) { p.box(x - 1, 5, 74, 78, K).box(x, 6, 72, 76, K); room(x); p.rect(x + 1, 6, 70, 1, K); }
  const stand = (q, x) => q.rect(x - 3, 50, 7, 5, '#fffaf0').rect(x - 9, 54, 19, 3, '#fffaf0').rect(x - 19, 46, 39, 4, '#fffaf0');
  outlined(p, K, (q) => { stand(q, 32); q.rect(18, 28, 29, 18, '#c98a55').pill(17, 24, 31, 9, '#f7a9c0', 3).rect(18, 37, 29, 3, '#fff6e2').rect(21, 32, 3, 5, '#f7a9c0').rect(30, 32, 3, 4, '#f7a9c0').rect(40, 32, 3, 6, '#f7a9c0').oval(32, 21, 3.4, 3.4, '#e23f3f'); }); p.dot(31, 20, '#ffffff').line(33, 17, 36, 14, '#4f8a4e');
  const fur = '#d89a55', dark = '#a8683a';
  p.only((x, y) => x < 77 && y < 58, () => outlined(p, K, (q) => q.oval(64, 47, 11, 10, fur).poly([[54, 42], [51, 54], [58, 50]], dark).poly([[73, 40], [78, 52], [71, 50]], dark))); p.oval(60, 45, 2.4, 2.8, '#ffffff').oval(67, 45, 2.4, 2.8, '#ffffff').rect(58, 45, 2, 2, K).rect(65, 45, 2, 2, K).oval(61, 53, 4.6, 3, '#f6dcb2').rect(58, 50, 4, 3, K); p.rect(53, 56, 6, 3, fur).rect(66, 56, 6, 3, fur).rect(53, 59, 6, 1, K).rect(66, 59, 6, 1, K);
  outlined(p, K, (q) => stand(q, 108)); for (let i = 0; i < 16; i++) p.rect(92 + noise(i) * 32, 44 + noise(i, 2) * 2, 1 + (i % 2), 1, i % 3 ? '#c98a55' : '#f7a9c0'); for (let i = 0; i < 9; i++) p.rect(124 + noise(i, 5) * 18, 54 + noise(i, 6) * 3, 2, 1, '#c98a55'); p.oval(98, 45, 1.4, 1.4, '#e23f3f');
  outlined(p, K, (q) => q.oval(134, 68, 16, 10, fur).oval(116, 66, 9, 8, fur).poly([[119, 60], [126, 64], [121, 73]], dark).rect(140, 76, 8, 3, fur).rect(124, 76, 8, 3, fur).line(149, 64, 153, 58, fur, 2)); p.oval(134, 71, 11, 6, '#f6dcb2').oval(111, 68, 4.6, 3.4, '#f6dcb2').rect(107, 65, 4, 3, K).curve([112, 62], [114, 64], [116, 62], K).curve([109, 71], [112, 73], [115, 71], K).rect(108, 63, 4, 2, '#f7a9c0').rect(113, 69, 2, 2, '#f7a9c0');
  return p;
}

export function neon() {
  const p = new Pix(160, 100, '#17102b'); for (let y = 0; y < 78; y += 5) for (let x = (y % 2 ? 0 : -6); x < 160; x += 12) p.rect(x, y, 11, 4, noise(x, y) > 0.6 ? '#1f1638' : '#1b1331');
  p.rect(0, 78, 160, 22, '#0e0a1c');
  const sign = new Pix(160, 100); letter(sign, 'NOODLES', 25, 22, 'pink', 2); const bowl = new Pix(160, 100);
  bowl.curve([58, 54], [60, 72], [80, 72], 'blue', 2).curve([80, 72], [100, 72], [102, 54], 'blue', 2).line(54, 54, 106, 54, 'blue', 2).line(72, 74, 88, 74, 'blue', 2).line(84, 52, 112, 44, 'gold', 2).line(88, 52, 114, 48, 'gold', 2);
  const near = (q, c) => { const pts = []; q.p.forEach((v, i) => { if (v === c) pts.push([i % 160, Math.floor(i / 160)]); }); return (x, y) => Math.min(...pts.map(([a, b]) => (a - x) ** 2 + (b - y) ** 2)) ** 0.5; };
  const pink = near(sign, 'pink'), blue = near(bowl, 'blue');
  p.shade((x, y) => (y < 78 ? 0.95 - pink(x, y) / 17 : 0), '#4a1850').shade((x, y) => (y < 78 ? 0.8 - pink(x, y) / 7 : 0), '#8f2468').shade((x, y) => (y < 78 ? 0.72 - blue(x, y) / 11 : 0), '#1c4a70').shade((x, y) => (y < 78 ? 0.6 - blue(x, y) / 5 : 0), '#237a94');
  outlined(p, '#ff3d8b', (q) => { q.put(sign, 0, 0); q.p.forEach((v, i) => { if (v) q.p[i] = '#ffd3e6'; }); }); bowl.p.forEach((v, i) => { if (v) p.p[i] = v === 'gold' ? '#ffe58a' : '#7ff5f0'; });
  for (let y = 79; y < 100; y++) for (let x = 0; x < 160; x++) { const up = 78 - (y - 78) * 2.6 + Math.sin(y * 1.7) * 1.5, c = p.at(Math.round(x + Math.sin(y * 0.9) * 1.6), Math.max(0, Math.round(up))); if (['#ff3d8b', '#ffd3e6'].includes(c)) p.dot(x, y, '#b32c70'); else if (c === '#7ff5f0') p.dot(x, y, '#2c93a6'); else if (c === '#8f2468' || c === '#4a1850') p.dot(x, y, '#35123f'); }
  p.rect(0, 78, 160, 1, '#2b1d45'); for (let i = 0; i < 60; i++) { const x = noise(i, 1) * 160, y = noise(i, 2) * 92; p.line(x, y, x - 1, y + 5, i % 3 ? '#3b2f5e' : '#6b5a96'); }
  return p;
}

export function pears() {
  const p = new Pix(160, 104); fade(p, ['#dfe6dc', '#d3dcd0'], 0, 70); p.rect(0, 68, 160, 36, '#b7c1b0').rect(0, 68, 160, 1, '#c9d1c1').shade((x, y) => (y - 74) / 60, '#a5b09f', 0, 68, 160, 104);
  [[46, 34, 0], [82, 30, 1], [116, 37, 2]].forEach(([x, y, n]) => {
    const bottom = 84 + (n === 1 ? 4 : 0), half = through([[y, 3], [y + 7, 6], [y + 20, 8], [bottom - 16, 16], [bottom - 8, 16], [bottom, 8]]);
    p.shade((i, j) => 0.9 - Math.hypot((i - x - 12) * 0.6, (j - bottom) * 2.6) / 16, '#8a9686', x - 24, bottom - 8, x + 48, bottom + 8);
    outlined(p, '#5a5a2c', (q) => { turned(q, x, y, bottom, half, n === 1 ? ['#8f8a34', '#b9ab42', '#d6c65a', '#e6da80'] : ['#7f8f3a', '#a7b04a', '#c4c862', '#dcdc8c'], 1); });
    p.line(x, y - 1, x + 2 - n * 2, y - 8, '#6b4a33', 2); for (let i = 0; i < 14; i++) p.dot(x - 11 + noise(i, n) * 22, bottom - 22 + noise(i, n + 4) * 18, '#8f7f3a');
  });
  p.poly([[83, 23], [94, 17], [98, 22], [88, 26]], '#6f9a5c');
  return p;
}
