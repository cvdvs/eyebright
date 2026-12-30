// A wall of pictures: columns of equal width, each picture goes in the shortest one.
// Only what is near the screen is in the page, so a library of thousands stays quick.
import { h, icon, nameOf } from './dom.js';
import { thumb } from './darkroom.js';

const GAP = 16;
export function wall(items, { href, wide = 210, chosen = new Set(), onchoose, caption, under = 26 }) {
  const el = h('div.wall'), tiles = new Map();
  let boxes = [], last = null, room = 0, picking = false;

  function choose(i, e) {
    if (e.shiftKey && last !== null) for (let k = Math.min(i, last); k <= Math.max(i, last); k++) chosen.add(items[k].id);
    else if (chosen.has(items[i].id)) chosen.delete(items[i].id); else chosen.add(items[i].id);
    last = i;
    mark(); onchoose();
  }
  const mark = () => { el.classList.toggle('choosing', picking || chosen.size > 0); for (const [i, t] of tiles) { const on = chosen.has(items[i].id); t.classList.toggle('on', on); t.querySelector('.tick')?.setAttribute('aria-checked', String(on)); } };
  function tile(i) {
    const s = items[i], src = thumb(s);
    return h('div.tile', { 'data-id': s.id },
      h('a.shot', { href: href(s), title: nameOf(s), onclick: (e) => { if (onchoose && (picking || chosen.size || e.shiftKey)) { e.preventDefault(); choose(i, e); } } }, src ? h('img', { src, alt: nameOf(s), draggable: 'false' }) : h('span.wait', icon(s.kind === 'video' ? 'film' : 'picture', 2)), s.kind === 'video' && src && h('span.kind', icon('film'))),
      onchoose && h('button.tick', { type: 'button', role: 'checkbox', 'aria-checked': 'false', 'aria-label': `Select ${nameOf(s)}`, onclick: (e) => choose(i, e) }, icon('check')),
      caption ? caption(s) : h('div.under', h('span.name', nameOf(s)), h('span.pips', [...new Set(s.ops)].map((op) => h('i', { 'data-op': op })))));
  }
  const place = (t, b) => { t.style.transform = `translate(${b.x}px, ${b.y}px)`; t.style.width = `${b.w}px`; t.firstChild.style.height = `${b.h}px`; };
  function paint() {
    const box = el.closest('.col'); if (!box) return;
    const top = box.scrollTop - el.offsetTop - 700, end = top + box.clientHeight + 1400;
    boxes.forEach((b, i) => {
      const near = b.y + b.h > top && b.y < end;
      if (near && !tiles.has(i)) { const t = tile(i); place(t, b); tiles.set(i, t); el.append(t); } else if (!near && tiles.has(i)) { tiles.get(i).remove(); tiles.delete(i); }
    });
    mark();
  }
  function layout() {
    const w = el.clientWidth; if (!w || w === room) return;
    room = w;
    const n = Math.max(2, Math.round((w + GAP) / (wide + GAP))), cw = Math.floor((w - GAP * (n - 1)) / n), tops = Array(n).fill(0);
    boxes = items.map((s) => {
      const c = tops.indexOf(Math.min(...tops)), b = { x: c * (cw + GAP), y: tops[c], w: cw, h: Math.round(cw * Math.min(2.4, Math.max(0.35, s.width ? s.height / s.width : 1))) };
      tops[c] += b.h + under + GAP;
      return b;
    });
    el.style.height = `${Math.max(0, ...tops)}px`;
    for (const [i, t] of tiles) place(t, boxes[i]);
    paint();
  }
  // A small picture that was just made takes its place without redrawing the wall.
  const developed = (e) => { const i = items.findIndex((s) => s.id === e.detail.id); if (i < 0) return; Object.assign(items[i], e.detail); tiles.get(i)?.remove(); tiles.delete(i); room = 0; layout(); };
  const watch = new ResizeObserver(layout);
  let box = null;
  return {
    el, mark,
    pick(on) { picking = on; mark(); }, // on a phone, where nothing hovers, choosing starts with a button
    start() { box = el.closest('.col'); box?.addEventListener('scroll', paint, { passive: true }); watch.observe(el); document.addEventListener('developed', developed); layout(); },
    stop() { box?.removeEventListener('scroll', paint); watch.disconnect(); document.removeEventListener('developed', developed); }
  };
}
