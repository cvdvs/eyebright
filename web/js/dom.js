// Small helpers for building the page. Text always goes in as text, never as markup.
import { Pix } from './pixels.js';
import { iconPix } from './icons.js';
import { markPix, sprite } from './sprites.js';
import { flower, linnet, mark } from './art.js';

// h('button.key', { onclick: save }, 'Save')
export function h(what, props, ...kids) {
  const [tag, ...classes] = what.split('.'), el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (props === null || typeof props !== 'object' || props.nodeType || Array.isArray(props)) { kids.unshift(props); props = {}; }
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [name, x] of Object.entries(v)) el.style.setProperty(name, x);
    else if (k === 'value' || k === 'checked') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false));
  return el;
}

// A drawing as an SVG, one path per color. Colors stay names from the theme, so a new
// theme recolors every drawing on its own. "hot" and "pale" follow the nearest data-op.
const NS = 'http://www.w3.org/2000/svg';
function paths(pix) {
  const used = new Uint8Array(pix.p.length), out = new Map();
  for (let y = 0; y < pix.h; y++) for (let x = 0; x < pix.w; x++) {
    const c = pix.at(x, y);
    if (!c || used[y * pix.w + x]) continue;
    const free = (i, j) => pix.at(i, j) === c && !used[j * pix.w + i];
    let w = 1, tall = 1;
    while (free(x + w, y)) w++;
    while (Array.from({ length: w }, (_, i) => free(x + i, y + tall)).every(Boolean)) tall++;
    for (let j = 0; j < tall; j++) used.fill(1, (y + j) * pix.w + x, (y + j) * pix.w + x + w);
    out.set(c, `${out.get(c) || ''}M${x} ${y}h${w}v${tall}h-${w}z`);
  }
  return [...out];
}
export function draw(pix, scale = 1, cls = '') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${pix.w} ${pix.h}`);
  svg.setAttribute('width', pix.w * scale); svg.setAttribute('height', pix.h * scale);
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', `px ${cls}`.trim());
  for (const [c, d] of pix.paths ||= paths(pix)) {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    path.style.fill = c === 'c' ? 'currentColor' : c[0] === '#' ? c : `var(--${c})`;
    svg.append(path);
  }
  return svg;
}
const kept = new Map();
const keep = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
export const icon = (name, scale = 1) => draw(keep(`i:${name}`, () => iconPix(name)), scale, 'icon');
export const opMark = (id, scale = 1) => draw(keep(`m:${id}`, () => markPix(id)), scale, 'icon');
export const drawing = (id, scale = 2) => draw(keep(`s:${id}`, () => sprite(id)), scale, 'drawing');
export const appMark = (scale = 1) => draw(keep('mark', mark), scale);
export const bloom = (scale = 2) => draw(keep('bloom', () => flower(new Pix(32, 34), 15.5, 15.5, 14)), scale);
export const bird = (scale = 2, o = {}) => draw(keep(`bird:${JSON.stringify(o)}`, () => linnet(new Pix(18, 16), 0, 0, o)), scale, 'bird');

// ---------- small parts used everywhere ----------
export const key = (label, onclick, o = {}) => h(`button.key${o.main ? '.main' : ''}${o.small ? '.small' : ''}`, { type: o.submit ? 'submit' : 'button', onclick, title: o.title, disabled: o.disabled, 'data-key': o.key }, o.icon && icon(o.icon), label && h('span', label));
export const tool = (name, label, onclick, o = {}) => h('button.tool', { type: 'button', onclick, title: o.key ? `${label} (${o.key})` : label, 'aria-label': label, 'aria-pressed': o.on === undefined ? null : String(o.on), disabled: o.disabled }, icon(name));
export const go = (hash) => { location.hash = hash; };
export const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
export const day = (ms) => new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const bytes = (n) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
export const nameOf = (s) => s.title || String(s.original_name || '').replace(/\.\w{2,4}$/, '').replace(/[_-]+/g, ' ').trim() || 'Untitled';

// A line of text you can change in place. Enter or leaving it saves; Escape puts it back.
export function editable(value, save, { placeholder = '', many = false, cls = '', label = placeholder } = {}) {
  let last = value || '';
  const el = h(`textarea.edit${cls && `.${cls}`}`, { rows: 1, placeholder, 'aria-label': label, spellcheck: 'false', value: last });
  const fit = () => { if (CSS.supports('field-sizing', 'content')) return; el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; };
  el.addEventListener('input', fit);
  el.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { el.value = last; fit(); el.blur(); }
    if (e.key === 'Enter' && (!many || e.metaKey || e.ctrlKey)) { e.preventDefault(); el.blur(); }
  });
  el.addEventListener('blur', () => { const v = el.value.trim(); if (v !== last) { last = v; save(v); } });
  new ResizeObserver(fit).observe(el);
  return el;
}

// ---------- what the app says back ----------
let gone;
export function toast(text, action, picture) {
  const box = document.getElementById('toast');
  clearTimeout(gone);
  box.replaceChildren(...[picture, h('p', text), action && key(action.label, () => { box.hidden = true; action.run(); }, { small: true })].filter(Boolean));
  box.hidden = false;
  gone = setTimeout(() => { box.hidden = true; }, action || picture ? 8000 : 3500);
}
export async function copy(text, said = 'Copied.') {
  try { await navigator.clipboard.writeText(text); toast(said); } catch {
    const t = h('textarea', { value: text }); // pages opened over http from another device
    document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); toast(said);
  }
}
// A question in the app's own window. Resolves to the text, true, or null.
export function ask({ title, text, input, yes = 'OK', no = 'Cancel' }) {
  return new Promise((done) => {
    const field = input && h('input.field', { value: input.value || '', placeholder: input.placeholder || '', 'aria-label': title });
    const box = h('dialog.ask', { onclose: () => { box.remove(); done(box.returnValue === 'yes' ? (field ? field.value.trim() || null : true) : null); } },
      h('form', { method: 'dialog' }, h('h2', title), text && h('p', text), field,
        h('div.row', h('button.key.main', { value: 'yes' }, h('span', yes)), no && h('button.key', { value: 'no', formnovalidate: true }, h('span', no)))));
    document.body.append(box); box.showModal(); field?.select();
  });
}
