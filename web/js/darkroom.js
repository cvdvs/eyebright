// The browser is the darkroom. It makes every small picture (thumbnails, palettes, six moments
// of a video, squints and dithered covers), so there is nothing to install for it.
import { api, get } from './api.js';
import { bayer, theme, toRgb } from './pixels.js';

export const media = (s) => `/media/${s.id}.${s.file_ext}`;
export const thumb = (s) => (s.has_thumb ? `/thumbs/${s.id}.jpg` : null);

const loaded = (el, ok, src) => new Promise((yes, no) => {
  const late = setTimeout(() => no(new Error('It took too long to open.')), 20000);
  el.addEventListener(ok, () => { clearTimeout(late); yes(el); }, { once: true });
  el.addEventListener('error', () => { clearTimeout(late); no(new Error('This browser cannot open it.')); }, { once: true });
  if (src) el.src = src;
});
export const image = (src) => loaded(new Image(), 'load', src);
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const jpeg = (c, q) => new Promise((done) => { c.toBlob(done, 'image/jpeg', q); });
function shrink(src, w, h, sw, sh, sx = 0, sy = 0) {
  const c = canvas(w, h), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c;
}
const pixels = (c) => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);

// ---------- palette ----------
// Distances between colors are measured in OKLab, where equal steps look equal.
function oklab([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [R, G, B] = [f(r), f(g), f(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const hex = (c) => c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

// The few colors a picture is made of: start from the most common, add the ones furthest
// from what's there, then let each settle in the middle of the pixels nearest to it.
export function palette(src, w, h, n = 5) {
  const { data } = pixels(shrink(src, 40, 40, w, h)), px = [];
  for (let i = 0; i < data.length; i += 4) { const c = [data[i], data[i + 1], data[i + 2]]; px.push({ c, lab: oklab(c) }); }
  const bins = new Map();
  for (const p of px) { const k = p.c.map((v) => v >> 5).join(); const b = bins.get(k) || { n: 0, p }; b.n++; bins.set(k, b); }
  const common = [...bins.values()].sort((a, b) => b.n - a.n), seeds = [common[0].p.lab];
  while (seeds.length < n) {
    const next = common.map((b) => [Math.min(...seeds.map((s) => far(s, b.p.lab))) * Math.sqrt(b.n), b.p.lab]).sort((a, b) => b[0] - a[0])[0];
    if (!next || next[0] < 1e-4) break;
    seeds.push(next[1]);
  }
  let groups;
  for (let round = 0; round < 8; round++) {
    groups = seeds.map(() => ({ n: 0, lab: [0, 0, 0], c: [0, 0, 0] }));
    for (const p of px) {
      let best = 0;
      for (let i = 1; i < seeds.length; i++) if (far(seeds[i], p.lab) < far(seeds[best], p.lab)) best = i;
      const g = groups[best]; g.n++;
      for (let i = 0; i < 3; i++) { g.lab[i] += p.lab[i]; g.c[i] += p.c[i]; }
    }
    groups.forEach((g, i) => { if (g.n) seeds[i] = g.lab.map((v) => v / g.n); });
  }
  return groups.filter((g) => g.n).sort((a, b) => b.n - a.n).map((g) => hex(g.c.map((v) => v / g.n)));
}

// ---------- developing what was just saved ----------
const FRAMES = 6;
async function film(src) {
  const v = Object.assign(document.createElement('video'), { muted: true, preload: 'auto', playsInline: true });
  await loaded(v, 'loadeddata', src);
  const at = async (t) => { const there = loaded(v, 'seeked'); v.currentTime = t; await there; };
  const w = v.videoWidth, h = v.videoHeight, long = Number.isFinite(v.duration) ? v.duration : 0;
  await at(Math.min(1, long * 0.2));
  const still = shrink(v, w, h, w, h), cw = Math.min(400, w), ch = (cw * h) / w, across = w > h ? 2 : 3, strip = canvas(cw * across, ch * (FRAMES / across));
  for (let i = 0; i < FRAMES && long; i++) { await at((long * (i + 0.5)) / FRAMES); strip.getContext('2d').drawImage(v, (i % across) * cw, Math.floor(i / across) * ch, cw, ch); }
  v.removeAttribute('src'); v.load();
  return { still, w, h, strip: long ? strip : null };
}
export async function develop(s, file) {
  const url = file ? URL.createObjectURL(file) : media(s);
  try {
    let src, w, h, strip;
    if (s.kind === 'video') ({ still: src, w, h, strip } = await film(url));
    else { src = await image(url); w = src.naturalWidth || 800; h = src.naturalHeight || 800; }
    const k = Math.min(1, 640 / w, 2400 / h), colors = palette(src, w, h);
    await api('PUT', `/saves/${s.id}/thumb?width=${w}&height=${h}&palette=${colors.join(',')}`, await jpeg(shrink(src, w * k, h * k, w, h), 0.84));
    if (strip) await api('PUT', `/saves/${s.id}/strip`, await jpeg(strip, 0.8));
    document.dispatchEvent(new CustomEvent('developed', { detail: { ...s, has_thumb: 1, width: w, height: h, palette: colors.map((c) => `#${c}`) } }));
    return true;
  } catch (err) { console.warn(`No small picture for ${s.id}: ${err.message}`); return false; } finally { if (file) URL.revokeObjectURL(url); }
}

// Pictures the server saved on its own (from links, or by the sample library) wait here.
const failed = new Set();
let busy = false;
export async function catchUp() {
  if (busy) return 0;
  busy = true;
  let made = 0;
  try {
    for (;;) {
      const next = (await get('/darkroom')).filter((s) => !failed.has(s.id));
      if (!next.length) break;
      for (let i = 0; i < next.length; i += 4) await Promise.all(next.slice(i, i + 4).map(async (s) => { if (await develop(s)) made++; else failed.add(s.id); }));
    }
  } finally { busy = false; }
  return made;
}

// ---------- seeing less ----------
// Squinting: a picture in few big blocks. Two steps keep its own colors, the third leaves
// only light and dark. What you can still read is what carries the picture.
export const SQUINTS = [null, { blocks: 56, name: 'Half closed' }, { blocks: 24, name: 'Nearly closed' }, { blocks: 24, tones: true, name: 'Light and dark' }];
export function squint(img, w, h, level, colors) {
  const { blocks, tones } = SQUINTS[level], k = blocks / Math.max(w, h);
  const c = shrink(img, Math.max(2, w * k), Math.max(2, h * k), w, h), data = pixels(c), d = data.data;
  if (tones) {
    const light = []; for (let i = 0; i < d.length; i += 4) light.push(oklab([d[i], d[i + 1], d[i + 2]])[0]);
    const sorted = [...light].sort((a, b) => a - b), lo = sorted[Math.floor(sorted.length * 0.02)], hi = sorted[Math.floor(sorted.length * 0.98)] || 1;
    const t = theme(), steps = [t.ink, t.dusk, t.stone, t.white].map(toRgb);
    light.forEach((l, i) => d.set(steps[Math.max(0, Math.min(3, Math.floor(((l - lo) / (hi - lo || 1)) * 4)))], i * 4));
  } else {
    const set = colors.map((x) => { const rgb = toRgb(x); return { rgb, lab: oklab(rgb) }; });
    for (let i = 0; i < d.length; i += 4) {
      const lab = oklab([d[i], d[i + 1], d[i + 2]]);
      d.set(set.reduce((a, b) => (far(b.lab, lab) < far(a.lab, lab) ? b : a)).rgb, i);
    }
  }
  c.getContext('2d').putImageData(data, 0, 0);
  return c;
}

// A picture in a handful of the theme's tones, dark to light, mixed with ordered dots.
export function dither(img, w, h, tones, dot = 3) {
  const cw = Math.max(1, Math.round(w / dot)), ch = Math.max(1, Math.round(h / dot)), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const k = Math.max(cw / iw, ch / ih), sw = cw / k, sh = ch / k;
  const c = shrink(img, cw, ch, sw, sh, (iw - sw) / 2, (ih - sh) * 0.35), data = pixels(c), d = data.data, set = tones.map(toRgb);
  const light = new Float32Array(cw * ch);
  for (let i = 0; i < light.length; i++) light[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  const sorted = [...light].sort((a, b) => a - b), lo = sorted[Math.floor(sorted.length * 0.03)], hi = sorted[Math.floor(sorted.length * 0.97)];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = y * cw + x, v = Math.max(0, Math.min(1, (light[i] - lo) / (hi - lo || 1))) * (set.length - 1);
    d.set(set[Math.min(set.length - 1, Math.floor(v) + (v % 1 > bayer(x, y) ? 1 : 0))], i * 4);
  }
  c.getContext('2d').putImageData(data, 0, 0);
  return c;
}
