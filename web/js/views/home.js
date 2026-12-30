// All libraries, each one a tall window with its newest picture in it.
import { app, post } from '../api.js';
import { ask, bird, day, go, h, icon, key, nameOf, plural } from '../dom.js';
import { dither, image, thumb } from '../darkroom.js';
import { paint, theme } from '../pixels.js';
import { openDrawer } from '../save.js';
import { plate } from '../scenes.js';
import { bringSamples } from './parts.js';

const TONES = ['lilac', 'leaf', 'rose', 'sky', 'eye'];

export async function home({ refresh }) {
  const { libraries, recent, sample } = app.home, mine = libraries.filter((l) => !l.sample), empty = !mine.some((l) => l.count);
  // A library keeps its place in the row of colors, and the theme says which one starts.
  const windows = [], first = Math.max(0, TONES.indexOf(getComputedStyle(document.documentElement).getPropertyValue('--first').trim()));
  const shelf = (l) => {
    const tone = TONES[(first + l.position - 1) % TONES.length], view = h('a.window', { href: `#/library/${l.id}`, 'aria-label': `Open ${l.name}` });
    windows.push({ l, tone, view });
    return h('article.shelf', { 'data-tone': tone },
      h('header', h('a', { href: `#/library/${l.id}` }, h('h2', l.name)),
        h('p', l.count ? `${plural(l.count, 'picture')}, ${l.checked === l.count ? 'all labeled' : `${l.checked} labeled`}.` : 'Empty for now.', l.sample ? ' They come with Eyebright, to look around in.' : l.collections.length > 0 && ` ${l.collections.join(', ')}.`)),
      view);
  };
  const add = h('button.shelf.new', { type: 'button', onclick: async () => { const name = await ask({ title: 'Name the new library', input: { placeholder: 'Posters, Rooms, Type…' }, yes: 'Make it' }); if (name) go(`/library/${(await post('/libraries', { name })).id}`); } }, icon('plus', 2), h('span', 'New library'));

  // A wide window holds several pictures side by side, a narrow one only the newest.
  async function hang() {
    for (const { l, tone, view } of windows) {
      const w = view.clientWidth, tall = view.clientHeight, n = Math.max(1, Math.min(l.covers.length, Math.round(w / 340))), each = Math.ceil(w / n); if (!w || !tall) continue;
      const t = theme(), tones = [t.ink, t[`${tone}-deep`], t[tone], t.white], dot = tall < 300 ? 2 : 3; // the plant needs finer dots in a low window
      const hung = await Promise.all(l.covers.slice(0, n).map(async (id) => { const src = `/thumbs/${id}.jpg`; try { return h('span.pane', dither(await image(src), each, tall, tones), h('img', { src, alt: '' })); } catch { return null; } }));
      view.replaceChildren(...(hung.some(Boolean) ? hung.filter(Boolean) : [h('span.pane', dither(paint(plate(Math.round(w / dot), Math.round(tall / dot))), w, tall, tones, dot))]));
    }
  }
  let size = '', soon;
  const watch = new ResizeObserver(() => { const s = windows.map((x) => x.view.clientWidth + x.view.clientHeight).join(); if (s === size) return; size = s; clearTimeout(soon); soon = setTimeout(hang, 60); });

  return {
    name: 'home', key: 'home', title: '',
    whole: h('div.house',
      h('div.recent',
        h('div.hello', bird(2), h('p', 'Eyebright keeps the pictures you learn from, and shows how each one works.')),
        empty ? h('div.first', h('p', h('b', 'Start with one picture.'), h('br'), 'Drop it anywhere on this page.'), key('Save something', () => openDrawer(), { main: true, icon: 'save' }), !sample && key('Load the sample library', bringSamples))
          : recent.map((s) => h('a.cell', { href: `#/picture/${s.id}?library=${s.library_id}`, title: nameOf(s) }, h('span.mini', thumb(s) ? h('img', { src: thumb(s), alt: '' }) : icon('picture')), h('b', nameOf(s)), h('span.quiet', `${day(s.created_at).split(',')[0]}, ${s.library}`)))),
      h('div.shelves', (empty && sample ? [...libraries].sort((a, b) => b.sample - a.sample) : libraries).map(shelf), add)),
    shown() { watch.observe(windows[0].view); },
    done() { watch.disconnect(); }
  };
}
