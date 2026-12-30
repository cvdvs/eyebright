// The shell: the bar on top, the columns under it, the address and the keyboard.
import { app, load } from './api.js';
import { bird, go, h, icon, tool } from './dom.js';
import { catchUp } from './darkroom.js';
import { dropThemeColors, theme } from './pixels.js';
import { closeDrawer, drawerOpen, openDrawer, takeDrops } from './save.js';
import { home } from './views/home.js';
import { library } from './views/library.js';
import { picture } from './views/picture.js';
import { guide } from './views/guide.js';
import { briefs } from './views/briefs.js';
import { start } from './views/start.js';
import { settings } from './views/settings.js';

const VIEWS = { home, library, picture, guide, briefs, start, settings };
const TABS = [['library', 'Library'], ['guide', 'Field guide'], ['briefs', 'Briefs'], ['start', 'Start here']];
const page = document.getElementById('page'), bar = document.getElementById('bar');
let turn = 0, now = null;

// #/library/ID?technique=glow → { name: 'library', id: 'ID', query: { technique: 'glow' } }
export function where() {
  const [path, search = ''] = location.hash.replace(/^#\/?/, '').split('?'), [name, id] = path.split('/');
  return { name: name || 'home', id: id || null, query: Object.fromEntries(new URLSearchParams(search)) };
}
const myLibrary = () => localStorage.getItem('library') || app.home.libraries.find((l) => !l.sample)?.id;

// The colors and the typeface from Settings. Drawings on canvas look their colors up again.
function dress({ theme: name, type }) {
  const root = document.documentElement.dataset;
  root.type = type;
  if (root.theme !== name) { root.theme = name; dropThemeColors(); }
  document.querySelector('meta[name="theme-color"]').content = theme().desk;
}

async function render() {
  const mine = ++turn, at = where();
  try {
    await load();
    if (at.name === 'library' && !at.id) { const id = myLibrary(); at.id = app.home.libraries.some((l) => l.id === id) ? id : app.home.libraries[0].id; }
    dress(app.home.settings);
    const next = await (VIEWS[at.name] || home)({ ...at, refresh: render });
    if (mine !== turn) return next.done?.();
    if (at.name === 'library' && at.id !== 'all') localStorage.setItem('library', at.id);
    show(next, at);
  } catch (err) {
    if (mine !== turn) return;
    if (!err.shown) console.error(err);
    show({ name: 'lost', key: 'lost', title: 'Not here', whole: h('div.empty', bird(3), h('h1', err.shown ? err.message : 'Something went wrong on this page.'), h('p', h('a', { href: '#/' }, 'Back to your libraries'))) }, at);
  }
}

function show(next, at) {
  const same = now?.key === next.key, tops = same ? [...page.querySelectorAll('.col')].map((c) => c.scrollTop) : [], pane = same ? page.dataset.pane : next.pane ?? 1;
  now?.done?.();
  now = next;
  page.className = next.name;
  page.dataset.pane = pane;
  if (next.whole) page.replaceChildren(next.whole);
  else {
    const names = ['left', 'middle', 'right'];
    page.replaceChildren(
      h('div.panes', { role: 'tablist' }, next.panes.map((label, i) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(String(i) === String(pane)), onclick: (e) => { page.dataset.pane = i; e.currentTarget.parentNode.childNodes.forEach((b) => b.setAttribute('aria-selected', String(b === e.currentTarget))); next.pane = i; next.shown?.(); } }, label))),
      ...next.columns.map((c, i) => h(`section.col.${names[i]}`, { 'aria-label': next.panes[i] }, c))
    );
    tops.forEach((t, i) => { page.querySelectorAll('.col')[i].scrollTop = t; });
  }
  document.title = next.title ? `${next.title} · Eyebright` : 'Eyebright';
  drawBar(at);
  next.shown?.();
}

function drawBar(at) {
  const on = at.name === 'picture' ? 'library' : at.name, before = bar.querySelector('.find');
  const find = before || h('input.find', { type: 'search', placeholder: 'Search', 'aria-label': 'Search your pictures', oninput: search, onkeydown: (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.target.value = ''; search(); e.target.blur(); } } });
  if (document.activeElement !== find) find.value = at.name === 'library' ? at.query.q || '' : '';
  const tab = (name, label, hash = `#/${name}`) => h('a.tab', { href: hash, 'aria-current': on === name ? 'page' : null }, icon(name), h('span', label));
  const parts = [h('a.tab.grid', { href: '#/', 'aria-label': 'All libraries', title: 'All libraries', 'aria-current': on === 'home' ? 'page' : null }, icon('home')),
    ...TABS.map(([name, label]) => tab(name, label)), h('span.gap'), h('label.search', icon('search'), find),
    h('div.tools', tool('save', 'Save something', () => (drawerOpen() ? closeDrawer() : openDrawer()), { key: 'N' }), h('a.tool', { href: '#/settings', title: 'Settings', 'aria-label': 'Settings', 'aria-current': on === 'settings' ? 'page' : null }, icon('gear')))];
  const typing = document.activeElement === find;
  bar.replaceChildren(...parts);
  if (typing) find.focus();
}
let soon;
function search() {
  clearTimeout(soon);
  soon = setTimeout(() => {
    const at = where(), q = bar.querySelector('.find').value.trim(), inside = at.name === 'library', next = new URLSearchParams(inside ? at.query : {});
    if (q) next.set('q', q); else next.delete('q');
    if (!inside && !q) return;
    const hash = `#/library/${inside ? at.id || myLibrary() : 'all'}${next.size ? `?${next}` : ''}`;
    if (inside) { history.replaceState(null, '', hash); render(); } else go(hash);
  }, 220);
}

document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea, select, dialog') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape' && drawerOpen()) return closeDrawer();
  if (e.key === '/') { e.preventDefault(); return bar.querySelector('.find').focus(); }
  if (e.key.toLowerCase() === 'n') { e.preventDefault(); return drawerOpen() ? closeDrawer() : openDrawer(); }
  const act = now?.keys?.[e.key] || now?.keys?.[e.key.toLowerCase()];
  if (act) { e.preventDefault(); act(e); }
});
addEventListener('hashchange', render);
addEventListener('unhandledrejection', (e) => { if (e.reason?.shown) e.preventDefault(); });
// The windows on the first page need small pictures, so it is drawn again once they are made.
const develop = async () => { if (await catchUp() && now?.name === 'home') render(); };
document.addEventListener('saved', () => { render(); develop(); });
takeDrops(where);
render().then(develop);
