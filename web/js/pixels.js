// A small pixel drawing kit. Everything Eyebright draws goes through it: the technique
// drawings, the flower, the linnet, squinted pictures and the sample library.
// A color is a name from the theme ("ink", "hot") or a hex value; names are looked up
// when the drawing is painted, so a new theme recolors every drawing.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

// Three by five letters for the drawings.
const TINY = {
  A: '75755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152',
  K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222',
  U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71122', 8: '75757', 9: '75716',
  '!': '22202', '?': '61202', '.': '00002', ',': '00024', '-': '00700', '+': '02720', '=': '07070', ':': '02020', "'": '22000', '/': '11244', '%': '51245'
};

export class Pix {
  constructor(w, h, fill = null) {
    this.w = w; this.h = h;
    this.p = new Array(w * h).fill(fill);
    this.mask = null;
  }

  dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || c === undefined) return this;
    if (this.mask && !this.mask(x, y)) return this;
    this.p[y * this.w + x] = c;
    return this;
  }
  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? undefined : this.p[y * this.w + x]; }

  // Draws only where the test says yes.
  only(test, draw) {
    const before = this.mask;
    this.mask = before ? (x, y) => before(x, y) && test(x, y) : test;
    draw(this);
    this.mask = before;
    return this;
  }

  rect(x, y, w, h, c) {
    for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) this.dot(i, j, c);
    return this;
  }
  box(x, y, w, h, c, t = 1) {
    return this.rect(x, y, w, t, c).rect(x, y + h - t, w, t, c).rect(x, y, t, h, c).rect(x + w - t, y, t, h, c);
  }
  // A rectangle with its corners cut, the way a pixel button is round.
  pill(x, y, w, h, c, r = 1) {
    for (let j = 0; j < h; j++) {
      const cut = Math.max(0, r - Math.min(j, h - 1 - j));
      this.rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
    return this;
  }

  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (t === 1) this.dot(x, y, c);
      else this.rect(Math.round(x - (t - 1) / 2), Math.round(y - (t - 1) / 2), t, t, c);
    }
    return this;
  }
  path(pts, c, t = 1) {
    for (let i = 1; i < pts.length; i++) this.line(...pts[i - 1], ...pts[i], c, t);
    return this;
  }
  // Every few steps along a line.
  dots(x0, y0, x1, y1, c, gap = 3, t = 1) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / gap));
    for (let i = 0; i <= n; i++) this.rect(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, t, t, c);
    return this;
  }
  curve(a, b, d, c, t = 1) {
    const n = 40;
    let last = a;
    for (let i = 1; i <= n; i++) {
      const k = i / n, q = 1 - k;
      const next = [q * q * a[0] + 2 * q * k * b[0] + k * k * d[0], q * q * a[1] + 2 * q * k * b[1] + k * k * d[1]];
      this.line(...last, ...next, c, t);
      last = next;
    }
    return this;
  }

  // Fills every pixel whose center passes the test; `c` can be a color or a function of the pixel.
  area(test, c, x0 = 0, y0 = 0, x1 = this.w, y1 = this.h) {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, y1); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, x1); x++) {
        if (test(x, y)) this.dot(x, y, typeof c === 'function' ? c(x, y) : c);
      }
    }
    return this;
  }
  oval(cx, cy, rx, ry, c) {
    return this.area((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c, cx - rx, cy - ry, cx + rx + 1, cy + ry + 1);
  }
  ring(cx, cy, rx, ry, c, t = 1) {
    const out = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    const inn = (x, y) => rx > t && ry > t && ((x - cx) / (rx - t)) ** 2 + ((y - cy) / (ry - t)) ** 2 <= 1;
    return this.area((x, y) => out(x, y) && !inn(x, y), c, cx - rx, cy - ry, cx + rx + 1, cy + ry + 1);
  }
  poly(pts, c) {
    const ys = pts.map((q) => q[1]), xs = pts.map((q) => q[0]);
    const inside = (x, y) => {
      let hit = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    return this.area((x, y) => inside(x + 0.01, y + 0.01), c, Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1);
  }

  // Ordered dots: `c` lands where amount(x, y), from 0 to 1, beats the pattern.
  shade(amount, c, x0 = 0, y0 = 0, x1 = this.w, y1 = this.h) {
    const f = typeof amount === 'function' ? amount : () => amount;
    return this.area((x, y) => f(x, y) > bayer(x, y), c, x0, y0, x1, y1);
  }

  // Rows of characters; `map` says which color each one is. A space or a dot is empty.
  stamp(rows, x, y, map, flip = false) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = map[row[flip ? row.length - 1 - i : i]];
        if (c !== undefined) this.dot(x + i, y + j, c);
      }
    });
    return this;
  }
  put(other, x, y) {
    for (let j = 0; j < other.h; j++) for (let i = 0; i < other.w; i++) { const c = other.at(i, j); if (c) this.dot(x + i, y + j, c); }
    return this;
  }
  // Tiny capitals, 3 by 5, or a whole multiple of that.
  text(str, x, y, c, k = 1) {
    for (const ch of String(str).toUpperCase()) {
      const g = TINY[ch];
      if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((g[j] >> (2 - i)) & 1) this.rect(x + i * k, y + j * k, k, k, c);
      x += 4 * k;
    }
    return this;
  }
  // One pixel of outline around everything of the given colors.
  outline(c, colors) {
    const src = this.p.slice(), hit = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && colors.includes(src[y * this.w + x]);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!colors.includes(src[y * this.w + x]) && (hit(x - 1, y) || hit(x + 1, y) || hit(x, y - 1) || hit(x, y + 1))) this.dot(x, y, c);
    }
    return this;
  }
}

// ---------- painting on screen ----------
const rgb = new Map();
export function toRgb(hex) {
  let v = rgb.get(hex);
  if (!v) {
    const h = hex.replace('#', '');
    const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    v = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
    rgb.set(hex, v);
  }
  return v;
}

// The theme's colors, read from the stylesheet once per theme.
let themeColors = null;
export const dropThemeColors = () => { themeColors = null; };
export function theme() {
  if (themeColors) return themeColors;
  const css = getComputedStyle(document.documentElement);
  themeColors = {};
  for (const n of ['ink', 'dusk', 'paper', 'sand', 'stone', 'white', 'desk', 'egg', 'egg-shade', 'speckle', 'eye', 'eye-deep', 'rose', 'rose-deep', 'leaf', 'leaf-deep', 'sky', 'sky-deep', 'lilac', 'lilac-deep', 'warm', 'cool']) {
    themeColors[n] = css.getPropertyValue(`--${n}`).trim() || '#ff00ff';
  }
  return themeColors;
}

// Paints a drawing onto a canvas at one canvas pixel per drawn pixel; the stylesheet scales it up.
export function paint(pix, names = {}, canvas = document.createElement('canvas')) {
  const colors = { ...theme(), ...names };
  canvas.width = pix.w; canvas.height = pix.h;
  const ctx = canvas.getContext('2d'), img = ctx.createImageData(pix.w, pix.h);
  pix.p.forEach((c, i) => {
    if (!c) return;
    let v = colors[c] || c;
    if (colors[v]) v = colors[v];
    const [r, g, b] = toRgb(v);
    img.data.set([r, g, b, 255], i * 4);
  });
  ctx.putImageData(img, 0, 0);
  return canvas;
}
