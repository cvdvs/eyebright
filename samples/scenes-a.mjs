import { Pix, fade, inOval, mix, noise, outlined, through, turned, under } from './kit.mjs';

export function litWindow() {
  const p = new Pix(106, 150);
  fade(p, ['#15173a', '#24265a', '#4b3f7c', '#93608a']);
  for (let i = 0; i < 44; i++) p.dot(noise(i) * 106, noise(i, 2) * 80, i % 4 ? '#5f5f9a' : '#dcd8f2');
  for (const [x, y, w] of [[0, 98, 16], [92, 84, 14], [0, 116, 106]]) p.rect(x, y, w, 60, '#2b2758');
  p.rect(13, 20, 80, 130, '#262a55').rect(13, 20, 2, 130, '#3d4280').rect(90, 20, 3, 130, '#1c1f43');
  p.shade((x, y) => 1.15 - Math.hypot(x - 66, y - 73) / 20, '#5d4270', 15, 40, 90, 110).shade((x, y) => 0.8 - Math.hypot(x - 66, y - 73) / 17, '#94597a', 15, 40, 90, 110);
  p.rect(10, 17, 86, 3, '#3d4280').rect(10, 20, 86, 1, '#171935').rect(22, 7, 9, 10, '#1f2249').rect(21, 6, 11, 2, '#3d4280').rect(76, 11, 8, 6, '#1f2249');
  p.line(56, 2, 56, 16, '#171935').line(50, 5, 62, 5, '#171935').line(52, 8, 60, 8, '#171935');
  for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) {
    const x = 20 + c * 14, y = 27 + r * 14, lit = r === 3 && c === 3, n = noise(r * 7 + 1, c * 3);
    p.rect(x - 1, y - 1, 10, 11, '#15173a').rect(x, y, 8, 9, lit ? '#ffd267' : n > 0.62 ? '#30356d' : '#1e2250');
    if (!lit && n > 0.75) p.rect(x, y, 3, 9, '#434a8f'); else if (!lit && n < 0.2) p.rect(x, y, 8, 3, '#434a8f');
    if (lit) p.rect(x, y, 8, 3, '#fff3bf').rect(x + 2, y + 5, 3, 4, '#5a2b45').dot(x + 2, y + 4, '#5a2b45').dot(x + 4, y + 4, '#5a2b45').rect(x + 5, y + 7, 2, 2, '#5a2b45').rect(x + 7, y + 6, 1, 1, '#5a2b45'); else p.rect(x + 4, y, 1, 9, '#15173a');
    p.rect(x - 2, y + 10, 12, 1, lit ? '#ffe9a3' : '#3d4280');
  }
  p.rect(0, 146, 106, 4, '#101230').oval(4, 136, 12, 14, '#101230').oval(101, 140, 11, 12, '#101230');
  return p;
}

export function moon() {
  const p = new Pix(160, 100);
  fade(p, ['#173f4d', '#235a65', '#3f8283', '#7fb39d', '#c2d8b0'], 0, 84);
  p.rect(0, 84, 160, 16, '#1c4a58').shade((x, y) => (y - 82) / 24, '#123340', 0, 84, 160, 100);
  p.oval(116, 36, 7, 7, '#fbf4d2').only(inOval(116, 36, 7, 7), (q) => q.shade((x, y) => (x - 112 + (y - 36) * 0.6) / 14, '#dcd3a2', 105, 25, 125, 45));
  for (let y = 86; y < 99; y += 2) { const w = 3 + Math.round(noise(y) * 7); p.rect(116 - w / 2 + noise(y, 3) * 3 - 1, y, w, 1, y < 92 ? '#f0ecc6' : '#a9c7a6'); }
  return p;
}

export function candle() {
  const p = new Pix(128, 128, '#120d0c'), wood = '#2a1913';
  p.shade((x, y) => 1 - Math.hypot(x - 36, (y - 40) * 1.1) / 62, '#2b1a14').shade((x, y) => 0.75 - Math.hypot(x - 36, y - 40) / 40, '#54301c');
  p.rect(0, 94, 128, 34, wood).shade((x, y) => 0.95 - Math.hypot((x - 40) * 0.7, (y - 98) * 1.6) / 38, '#6b3f22', 0, 94, 128, 128).shade((x, y) => 0.6 - Math.hypot((x - 38) * 0.8, (y - 97) * 2) / 26, '#b87538', 0, 94, 128, 128);
  turned(p, 36, 90, 97, (y) => (y < 92 ? 4 : 13 - Math.abs(y - 95)), ['#f3cf7d', '#b8853a', '#5a3a1c']);
  turned(p, 36, 54, 91, (y) => (y < 57 ? 3 : 3.6), ['#fff4d2', '#f3dfae', '#c79a5e']); p.rect(39, 57, 2, 9, '#fff4d2').line(36, 50, 36, 54, '#3a2216');
  p.poly([[36, 34], [40, 44], [39, 50], [36, 52], [32, 50], [31, 44]], '#ffb43a').poly([[36, 39], [38, 45], [37, 50], [34, 50], [33, 45]], '#fff6cc');
  const half = through([[40, 9], [44, 7], [52, 7], [74, 23], [84, 21], [97, 13]]), dark = ['#ffe2ab', '#d9935a', '#8a4a2b', '#3d2018', '#1c110f', '#130e0d', '#120d0c'];
  p.curve([97, 48], [122, 50], [104, 76], '#24140f', 4);
  turned(p, 88, 40, 98, half, dark); p.rect(79, 40, 18, 1, '#8a4a2b').rect(79, 40, 7, 1, '#ffe2ab').poly([[80, 40], [74, 38], [80, 46]], '#e8a86a');
  p.shade((x, y) => 0.95 - Math.hypot((x - 99) * 0.55, (y - 101) * 2.2) / 14, '#120d0c', 70, 97, 128, 112);
  turned(p, 60, 85, 97, through([[85, 1], [88, 5], [93, 7], [97, 4]]), ['#fff0c4', '#e3a765', '#7d4526', '#2a1712']);
  return p;
}

export function giantFlower() {
  const p = new Pix(106, 150), cx = 52, cy = 48;
  fade(p, ['#ffe3cf', '#ffcfc4', '#f9b3b4', '#ef9aa8'], 0, 132);
  p.oval(84, 20, 13, 3, '#fff0e2').oval(76, 22, 10, 3, '#fff0e2').oval(14, 74, 13, 3, '#ffe3d6').oval(23, 76, 10, 2, '#ffe3d6');
  under(p, (x) => 118 + Math.sin(x / 18 + 1) * 4, '#7fae7a'); under(p, (x) => 128 - Math.sin(x / 30) * 5, '#3f7a57');
  outlined(p, '#24413a', (q) => {
    q.curve([55, 140], [46, 100], [cx, cy], '#4f9a62', 5);
    q.area((x, y) => { const u = (x - 53) / 36, m = 104 - Math.sin(u * 2.2) * 14; return u > 0 && u < 1 && Math.abs(y - m) < Math.sin(u * Math.PI) * 8; }, (x, y) => (y > 104 - Math.sin(((x - 53) / 36) * 2.2) * 14 ? '#3b7f52' : '#77bd77'));
    q.area((x, y) => { const u = (50 - x) / 32, m = 90 - Math.sin(u * 2.2) * 12; return u > 0 && u < 1 && Math.abs(y - m) < Math.sin(u * Math.PI) * 7; }, (x, y) => (y > 90 - Math.sin(((50 - x) / 32) * 2.2) * 12 ? '#3b7f52' : '#77bd77'));
  });
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + ring * 0.26, r = ring ? 21 : 27, c = Math.cos(a), s = Math.sin(a), L = ring ? 15 : 17;
    const at = (x, y) => { const dx = x - cx - c * r, dy = y - cy - s * r; return [(dx * c + dy * s) / L, (dy * c - dx * s) / 6.6]; };
    p.area((x, y) => { const [u, v] = at(x, y); return u * u + v * v <= 1.22; }, '#6e1d4d', 0, 0, 106, 110).area((x, y) => { const [u, v] = at(x, y); return u * u + v * v <= 1; }, (x, y) => { const [u] = at(x, y); return mix(ring ? ['#b72c67', '#e2507f', '#f57d97'] : ['#8d1f59', '#c8386f', '#e2507f'], u * 0.5 + 0.5, x, y); }, 0, 0, 106, 110);
  }
  p.oval(cx, cy, 13, 13, '#6e1d4d').oval(cx, cy, 12, 12, '#ffc94d').only(inOval(cx, cy, 12, 12), (q) => { q.shade((x, y) => (x - cx + y - cy + 6) / 26, '#e08f2c', 38, 34, 68, 64); for (let i = 0; i < 26; i++) q.dot(cx - 9 + noise(i) * 18, cy - 9 + noise(i, 5) * 18, '#8a4a1e'); });
  // a ladder, and somebody with a watering can
  p.line(30, 137, 45, 106, '#5b3a33').line(35, 138, 50, 107, '#5b3a33'); for (let i = 1; i < 7; i++) p.line(30 + i * 2.2, 137 - i * 4.5, 35 + i * 2.2, 138 - i * 4.5, '#5b3a33');
  p.rect(71, 125, 3, 3, '#f7cfa8').rect(70, 123, 5, 2, '#7c2f3b').rect(70, 128, 5, 5, '#2d4f9e').rect(70, 133, 2, 4, '#26304f').rect(73, 133, 2, 4, '#26304f').rect(67, 129, 3, 1, '#f7cfa8').rect(63, 128, 4, 3, '#e9eef0').line(61, 127, 63, 129, '#e9eef0');
  for (const [x, y] of [[60, 129], [59, 132], [61, 134], [58, 135]]) p.dot(x, y, '#d6f2f7');
  for (let i = 0; i < 106; i += 3) p.line(i, 150, i + noise(i) * 4 - 2, 143 - noise(i, 2) * 4, i % 2 ? '#2b5c45' : '#5f9d69');
  return p;
}

export function mushrooms() {
  const p = new Pix(128, 128, '#dfe3b4'), K = '#3b2630';
  p.shade((x, y) => 0.12 + noise(Math.floor(x / 9), Math.floor(y / 9)) * 0.12, '#cdd49c');
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const x = 16 + c * 24, y = 15 + r * 24, odd = r === 3 && c === 1;
    p.oval(x, y + 10, 9, 2, '#b9c386');
    p.pill(x - 4, y, 9, 11, K, 2).pill(x - 3, y, 7, 10, '#fff3da', 2).rect(x + 2, y + 1, 2, 7, '#e4cba9');
    p.area((i, j) => ((i - x) / 10) ** 2 + ((j - y - 1) / 10) ** 2 <= 1 && j <= y + 1, K).area((i, j) => ((i - x) / 9) ** 2 + ((j - y) / 9) ** 2 <= 1 && j <= y, (i, j) => (i - x > 3 + (y - j) * 0.3 ? '#a83c39' : '#d4574a'));
    p.rect(x - 5, y - 5, 3, 2, '#ffe2c4').rect(x + 2, y - 4, 2, 2, '#ffe2c4').rect(x - 1, y - 8, 2, 1, '#ffe2c4').rect(x - 7, y - 1, 2, 1, '#ffe2c4');
    if (odd) p.oval(x, y + 5, 5.4, 4, K).oval(x, y + 5, 4.4, 3, '#ffffff').rect(x - 1, y + 3, 3, 4, '#2f7f8f').rect(x, y + 4, 1, 2, K);
  }
  return p;
}

export function road() {
  const p = new Pix(106, 150), vx = 53, vy = 84;
  fade(p, ['#4a3268', '#8b4576', '#d6606a', '#f6925c', '#ffc877'], 0, 86);
  p.oval(vx, vy - 4, 21, 21, '#ffe7a6').shade((x, y) => { const d = Math.hypot(x - vx, y - vy + 4); return d > 21 ? 0.8 - (d - 21) / 14 : 0; }, '#ffd98d', 0, 40, 106, 86);
  for (const [y, w, x] of [[22, 34, 10], [30, 22, 74], [44, 26, 4], [52, 18, 84]]) p.pill(x, y, w, 2, '#e98a86', 1);
  under(p, (x) => vy - 5 - Math.abs(Math.sin(x / 13 + 2)) * 6 + (Math.abs(x - vx) < 9 ? 6 : 0), '#6b3a66'); 
  p.area((x, y) => y >= vy, (x, y) => { const k = (x - vx) / (y - vy + 1.5); return Math.floor(k * 2.6 + 100) % 2 ? '#6f4460' : '#835067'; });
  p.shade((x, y) => (y - vy - 20) / 70, '#4e2f4f', 0, vy, 106, 150);
  p.area((x, y) => y >= vy && Math.abs(x - vx) <= 1 + (y - vy) * 0.42, '#f5c596').area((x, y) => y >= vy && Math.abs(x - vx) > (y - vy) * 0.42 - 1 - (y - vy) * 0.03 && Math.abs(x - vx) <= 1 + (y - vy) * 0.42, '#fff0cf');
  for (let i = 0; i < 7; i++) { const a = vy + 2 + i * i * 1.45, b = a + 1 + i * 1.3; p.area((x, y) => y >= a && y < b && Math.abs(x - vx) <= 0.4 + (y - vy) * 0.03, '#b5695e'); }
  let last = null;
  for (let i = 0; i < 7; i++) { const d = 3 + i * i * 2.1, h = 4 + d * 0.62, t = Math.max(1, Math.round(d / 18)); for (const s of [-1, 1]) { const x = vx + s * (3 + d * 0.62), y = vy + d; p.rect(x, y - h, t, h, '#2c1a38').rect(x - t, y - h + t, t * 3, Math.max(1, t - 1), '#2c1a38'); if (last) p.line(x, y - h + t, vx + s * (3 + last.d * 0.62), vy + last.d - last.h + 1, '#2c1a38'); } last = { d, h }; }
  p.rect(vx - 4, vy - 30, 9, 31, '#2c1a38').rect(vx - 6, vy - 33, 13, 4, '#2c1a38').poly([[vx - 6, vy - 33], [vx + 0.5, vy - 46], [vx + 7, vy - 33]], '#2c1a38').rect(vx, vy - 26, 2, 3, '#ffe7a6');
  return p;
}

export function catBowl() {
  const p = new Pix(160, 110, '#efbd55'), K = '#271e33';
  for (let y = 5; y < 82; y += 11) for (let x = (y % 2 ? 4 : 11); x < 160; x += 14) p.rect(x, y, 2, 3, '#e2a83f').rect(x - 1, y + 1, 4, 1, '#e2a83f');
  p.rect(0, 84, 160, 26, '#a4553a').rect(0, 84, 160, 2, '#d07f55').rect(0, 86, 160, 1, '#86402d'); for (let i = 0; i < 16; i++) p.rect(noise(i) * 150, 90 + noise(i, 3) * 18, 6 + noise(i, 8) * 16, 1, '#94492f');
  const bx = 118, by = 63, r = 22, glass = inOval(bx, by, r, r);
  p.shade((x, y) => 0.9 - Math.hypot((x - bx) * 0.7, (y - 88) * 3) / 18, '#86402d', 90, 84, 150, 96);
  p.area((x, y) => glass(x, y) && y > by - 20, '#d9efe6').area((x, y) => glass(x, y) && y > by - 11, (x, y) => mix(['#9adbd9', '#6cc3cd', '#4299b0'], (y - by + 11) / 32, x, y));
  p.only(glass, (q) => { q.curve([bx - 9, 84], [bx - 16, 70], [bx - 8, 58], '#2f8f66', 2).curve([bx - 6, 84], [bx, 74], [bx - 5, 66], '#46ab74', 2); for (let i = 0; i < 26; i++) q.oval(bx - 18 + noise(i) * 36, 82 + noise(i, 4) * 3, 1.6, 1.3, ['#f4e3b8', '#e59a6b', '#c7d9c8'][i % 3]); q.rect(bx - 22, by - 11, 44, 1, '#f4fffa'); });
  p.ring(bx, by, r, r, '#fbfff7').rect(bx - 13, by - 22, 27, 3, '#fbfff7').rect(bx - 13, by - 20, 27, 1, '#b8d9cf').curve([bx - 17, by - 5], [bx - 19, by + 6], [bx - 12, by + 14], '#e8fbf5');
  p.poly([[bx + 8, 65], [bx + 15, 60], [bx + 13, 65], [bx + 15, 71]], '#d9481f').oval(bx + 3, 65, 7, 4.4, '#f56a30').poly([[bx + 2, 61], [bx + 7, 57], [bx + 7, 62]], '#d9481f').rect(bx - 2, 63, 2, 2, '#ffffff').dot(bx - 2, 64, K).dot(bx - 9, 57, '#f4fffa').dot(bx - 8, 53, '#f4fffa');
  const cat = (q) => {
    q.curve([26, 90], [0, 96], [6, 66], K, 6).oval(6, 65, 3.4, 3.4, K);
    q.oval(38, 70, 19, 25, K).rect(20, 80, 40, 12, K).pill(18, 86, 46, 7, K, 3).oval(47, 58, 11, 18, K);
    q.line(50, 64, 74, 56, K, 7).line(74, 56, 86, 50, K, 6).oval(88, 48, 4.4, 4, K);
    q.oval(56, 36, 16, 13, K).poly([[42, 32], [42, 13], [54, 25]], K).poly([[59, 25], [71, 13], [71, 33]], K);
  };
  outlined(p, '#f8d68c', cat);
  p.poly([[45, 27], [45, 19], [51, 25]], '#7d4a68').poly([[63, 25], [68, 19], [68, 27]], '#7d4a68');
  p.oval(54, 36, 4, 3.6, '#e9f27a').oval(66, 36, 4, 3.6, '#e9f27a').rect(56, 33, 2, 7, K).rect(68, 33, 2, 7, K).dot(55, 34, '#ffffff').dot(67, 34, '#ffffff');
  p.rect(61, 41, 3, 2, '#ef8f93').dot(62, 43, '#ef8f93'); for (const [x, y, a, b] of [[67, 42, 80, 39], [67, 44, 80, 45], [55, 42, 44, 40], [55, 44, 44, 46]]) p.line(x, y, a, b, '#8c7f9c');
  p.curve([28, 60], [20, 74], [26, 86], '#43375a').curve([40, 78], [46, 84], [44, 91], '#43375a').line(88, 47, 91, 49, '#5d4f78').line(86, 50, 89, 51, '#5d4f78');
  return p;
}

export function vase() {
  const p = new Pix(128, 128, '#f7c9a4'), half = through([[0, 46], [10, 46], [15, 36], [30, 25], [38, 24], [45, 27], [50, 24], [55, 19], [60, 12], [62, 12], [66, 21], [69, 19], [72, 15], [75, 20], [77, 20], [81, 16], [86, 22], [94, 17], [102, 21], [110, 38], [118, 46], [128, 48]]);
  p.area((x, y) => Math.abs(x - 63.5) > half(y), '#1f4a5e');
  p.rect(0, 0, 128, 8, '#1f4a5e').rect(0, 121, 128, 7, '#1f4a5e');
  return p;
}

export function arch() {
  const p = new Pix(106, 150, '#d27a55'), cx = 54, top = 58, inside = (r) => (x, y) => (y > top ? Math.abs(x - cx) <= r : (x - cx) ** 2 + (y - top) ** 2 <= r * r);
  p.shade((x, y) => 0.1 + noise(Math.floor(x / 5), Math.floor(y / 4)) * 0.3, '#c56b48').shade((x, y) => (12 - x) / 30, '#a9553a').shade((x, y) => (y - 120) / 60, '#b5603f');
  for (const [x, y] of [[8, 24], [15, 24], [11, 28], [18, 28], [84, 92], [91, 92], [88, 96], [95, 96], [91, 100], [6, 106], [13, 106], [9, 110]]) p.rect(x, y, 6, 3, '#b2573a').rect(x, y, 6, 1, '#e79a75');
  p.area(inside(31), '#8f4430').area(inside(30), (x) => (x < cx - 6 ? '#7a3728' : '#f6bd95'));
  p.only((x, y) => inside(25)(x + 1.5, y), (q) => {
    fade(q, ['#9fdcdc', '#cdeedd', '#f6f6d4'], 24, 96);
    q.oval(66, 46, 9, 3, '#ffffff').oval(60, 48, 7, 2, '#ffffff'); under(q, (x) => 86 + Math.sin(x / 7) * 3, '#9ccfa6');
    for (const [x, h] of [[35, 40], [41, 30], [72, 34]]) q.oval(x, 96 - h / 2, 3, h / 2, '#2f6f55').oval(x - 1, 96 - h / 2, 1.4, h / 2 - 2, '#4a9468');
    under(q, (x) => 95 + Math.sin(x / 11) * 1.5, '#7dbb5e'); under(q, () => 112, '#66a551');
    q.poly([[52, 97], [57, 97], [76, 150], [30, 150]], '#f9e7b8').poly([[52, 97], [54, 97], [44, 150], [30, 150]], '#ecd195');
    q.line(68, 112, 68, 92, '#6a4630', 3).oval(68, 84, 13, 11, '#2f7a4b').oval(65, 81, 9, 7, '#4b9d57'); for (const [x, y] of [[60, 84], [66, 78], [72, 86], [75, 80], [67, 90], [61, 90]]) q.oval(x, y, 1.6, 1.6, '#ff9330');
    for (let i = 0; i < 40; i++) { const x = 28 + noise(i) * 52, y = 104 + noise(i, 2) * 40; if (Math.abs(x - 54) > (y - 95) * 0.45) q.dot(x, y, ['#ffffff', '#ffd45c', '#f56f8c'][i % 3]); }
  });
  p.area((x, y) => y >= 141, (x, y) => ((Math.floor((x - y) / 12) + Math.floor(y / 5)) % 2 ? '#e9b98a' : '#dda677')).rect(0, 141, 106, 1, '#8f4430');
  p.poly([[30, 141], [78, 141], [98, 150], [38, 150]], '#ffe6b8');
  outlined(p, '#5a2a22', (q) => { q.poly([[4, 128], [19, 128], [17, 146], [6, 146]], '#3d7f8c').rect(3, 125, 18, 4, '#56a0a8'); for (const [x, y] of [[4, 112], [11, 106], [18, 113], [8, 118], [15, 119]]) q.curve([11, 126], [11, 116], [x, y], '#3f8a55', 2).oval(x, y, 3, 3, '#e8485a'); });
  return p;
}
