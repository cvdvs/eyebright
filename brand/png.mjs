// Writes drawings from web/js/pixels.js as PNG files, with nothing but Node.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { toRgb } from '../web/js/pixels.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// The colors of a theme, read from the stylesheet the app itself uses. `first` is the name of one of them.
export function themeColors(name = 'meadow') {
  const css = fs.readFileSync(path.join(ROOT, 'web/css/tokens.css'), 'utf8');
  const block = css.slice(css.indexOf(`[data-theme='${name}']`));
  return Object.fromEntries([...block.slice(0, block.indexOf('}')).matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,6}|[a-z]+)/gi)].map((m) => [m[1], m[2]]));
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};

// Up to 255 colors go out as an indexed picture, so big flat scenes stay small files.
export function png(pix, { scale = 1, names = {}, colors = themeColors() } = {}) {
  const all = { ...colors, ...names }, look = (c) => { let v = all[c] || c; if (all[v]) v = all[v]; return v; };
  const palette = new Map([[null, 0]]), W = pix.w * scale, H = pix.h * scale;
  const rows = Buffer.alloc((W + 1) * H);
  for (let y = 0; y < pix.h; y++) {
    const row = Buffer.alloc(W + 1);
    for (let x = 0; x < pix.w; x++) {
      const c = pix.p[y * pix.w + x], hex = c ? look(c) : null;
      if (!palette.has(hex)) palette.set(hex, palette.size);
      row.fill(palette.get(hex), 1 + x * scale, 1 + (x + 1) * scale);
    }
    for (let k = 0; k < scale; k++) row.copy(rows, (y * scale + k) * (W + 1));
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head.set([8, 3, 0, 0, 0], 8);
  const list = [...palette.keys()];
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head),
    chunk('PLTE', Buffer.from(list.flatMap((h) => (h ? toRgb(h) : [0, 0, 0])))), chunk('tRNS', Buffer.from([0])),
    chunk('IDAT', zlib.deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))
  ]);
}
