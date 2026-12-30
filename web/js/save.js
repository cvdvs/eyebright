// The save point: a drawer at the bottom that takes pictures, folders and links.
import { app, get, post } from './api.js';
import { day, h, icon, key, nameOf, plural, toast, tool } from './dom.js';
import { develop, thumb } from './darkroom.js';

const drawer = document.getElementById('drawer');
let target = { library: null, collection: '' }, running = { done: 0, all: 0, twice: 0 }, just = [];
export const drawerOpen = () => !drawer.hidden;
export function closeDrawer() { drawer.hidden = true; }

const libraryNow = (at) => (at?.name === 'library' && at.id && at.id !== 'all' ? at.id : localStorage.getItem('library'));
function aim(at) {
  const mine = app.home.libraries.filter((l) => !l.sample), here = libraryNow(at);
  if (!mine.some((l) => l.id === target.library)) target = { library: null, collection: '' };
  target.library = mine.some((l) => l.id === here) ? here : target.library || mine[0]?.id;
  if (at?.name === 'library') target.collection = at.query.collection || '';
}

export async function openDrawer(link = '') {
  aim(whereNow());
  drawer.hidden = false;
  await fill(link);
  if (link) drawer.querySelector('form').requestSubmit(); else drawer.querySelector('.link input').focus();
}
async function fill(link = '') {
  const list = target.library ? (await get(`/libraries/${target.library}`)).collections : [];
  const pick = h('input', { type: 'file', multiple: true, accept: 'image/*,video/*,.heic', hidden: true, onchange: (e) => take([...e.target.files]) });
  const pickFolder = h('input', { type: 'file', webkitdirectory: true, hidden: true, onchange: (e) => take([...e.target.files], e.target.files[0]?.webkitRelativePath.split('/')[0]) });
  const field = h('input.field', { type: 'text', inputmode: 'url', placeholder: 'https://', 'aria-label': 'A link to a picture, a video or a page', value: link, onkeydown: (e) => { e.stopPropagation(); if (e.key === 'Escape') closeDrawer(); } });
  drawer.replaceChildren(
    h('header', h('h2', icon('save'), 'Save point'), tool('close', 'Close', closeDrawer, { key: 'Esc' })),
    h('div.cells',
      h('div.cell.drop', { onclick: () => pick.click() }, icon('drop', 3), h('p', h('b', 'Drop pictures or videos'), h('br'), 'anywhere on this page, or paste one'), h('div.row', key('Choose files', (e) => { e.stopPropagation(); pick.click(); }, { small: true }), key('A whole folder', (e) => { e.stopPropagation(); pickFolder.click(); }, { small: true })), pick, pickFolder),
      h('form.cell.link', { onsubmit: (e) => { e.preventDefault(); saveLinks(field.value); } }, h('h3', 'From a link'), field, h('p', 'Paste a link to a picture or to a page with one. Pinterest pins and most websites work.'), key('Save it', null, { main: true, submit: true, icon: 'link' })),
      h('div.cell', h('h3', 'Goes into'),
        h('select.field', { 'aria-label': 'Library', onchange: (e) => { target = { library: e.target.value, collection: '' }; fill(field.value); } }, app.home.libraries.filter((l) => !l.sample).map((l) => h('option', { value: l.id, selected: l.id === target.library }, l.name))),
        h('select.field', { 'aria-label': 'Collection', onchange: (e) => { target.collection = e.target.value; } }, h('option', { value: '' }, 'No collection'), list.map((c) => h('option', { value: c.id, selected: c.id === target.collection }, c.name)))),
      h('div.cell.just', h('h3', 'Just saved'), h('div.strip')))
  );
  strip();
}
function strip() {
  const el = drawer.querySelector('.just .strip'); if (!el) return;
  const note = running.all ? h('p', `${running.done} of ${running.all}`) : null;
  el.replaceChildren(...[note, ...just.slice(0, 8).map((s) => h('a.mini', { href: `#/picture/${s.id}?library=${s.library_id}`, title: nameOf(s) }, thumb(s) ? h('img', { src: thumb(s), alt: nameOf(s) }) : icon('picture'))), !just.length && !running.all && h('p.quiet', 'What you save shows up here.')].filter(Boolean));
}
document.addEventListener('developed', (e) => { const s = just.find((x) => x.id === e.detail.id); if (s) { Object.assign(s, e.detail); strip(); } });

const keep = (s) => { just = [s, ...just.filter((x) => x.id !== s.id)].slice(0, 12); strip(); };
function finish() {
  const { all, twice } = running, saved = all - twice - running.failed;
  running = { done: 0, all: 0, twice: 0, failed: 0 };
  strip();
  if (saved || twice) toast([saved && `${plural(saved, 'picture')} saved.`, twice && `${twice === 1 ? 'One was' : `${twice} were`} already here.`].filter(Boolean).join(' '));
  if (saved || twice) document.dispatchEvent(new CustomEvent('saved'));
}

const KEEPS = /\.(jpe?g|png|gif|webp|avif|svg|bmp|heic|heif|tiff?|mp4|m4v|webm|mov)$/i;
export async function take(files, folder) {
  const list = files.filter((f) => KEEPS.test(f.name) || /^(image|video)\//.test(f.type));
  if (!list.length) return toast('Eyebright keeps pictures and videos, and there were none in there.');
  aim(whereNow());
  if (drawer.hidden) { drawer.hidden = false; await fill(); }
  let { library, collection } = target;
  if (folder) collection = (await post('/collections', { library, name: folder })).id;
  running = { done: 0, all: (running.all || 0) + list.length, twice: running.twice || 0, failed: running.failed || 0 };
  strip();
  const queue = [...list];
  await Promise.all([1, 2, 3].map(async () => {
    for (let f = queue.shift(); f; f = queue.shift()) {
      const name = /\.\w+$/.test(f.name) ? f.name : `picture.${f.type.split('/')[1]?.replace('jpeg', 'jpg').replace(/\+.*/, '') || 'png'}`;
      try {
        const r = await fetch(`/api/upload?${new URLSearchParams({ library, collection: collection || '', name })}`, { method: 'POST', body: f }), s = await r.json();
        if (!r.ok) throw new Error(s.error);
        if (s.duplicate) running.twice++; else await develop(s, /\.(heic|heif|tiff?)$/i.test(name) ? null : f);
        keep(s.duplicate ? s : { ...s, has_thumb: 1 });
      } catch (err) { running.failed++; toast(`${f.name}: ${err.message}`); }
      running.done++; strip();
    }
  }));
  if (running.done >= running.all) finish();
}
async function saveLinks(text) {
  const links = text.split(/\s+/).filter(Boolean);
  if (!links.length) return;
  running = { done: 0, all: links.length, twice: 0, failed: 0 }; strip();
  for (const url of links) {
    try {
      const s = await post('/save-link', { url, library: target.library, collection: target.collection || null });
      if (s.ask === 'x') { running = { done: 0, all: 0, twice: 0, failed: 0 }; strip(); return askX(text); }
      if (s.duplicate) running.twice++; keep(s);
    } catch { running.failed++; }
    running.done++; strip();
  }
  const field = drawer.querySelector('.link input'); if (field && !running.failed) field.value = '';
  finish();
}
// X answers nobody but browsers, so its links go through a helper, after a yes.
function askX(text) {
  drawer.querySelector('.link').replaceChildren(h('h3', 'About links to X'), h('p', 'X only shows posts to browsers. FxTwitter, a free public service, can look a post up for Eyebright. It gets the number of the post and nothing about you.'),
    h('div.row', key('Use FxTwitter for X links', async () => { await fetch('/api/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"x_links":"yes"}' }); await fill(text); saveLinks(text); }, { main: true }), key('No', () => fill())));
}

// ---------- dropping and pasting anywhere ----------
let whereNow = () => null;
async function filesIn(entry) {
  if (entry.isFile) return [await new Promise((ok, no) => { entry.file(ok, no); })];
  const reader = entry.createReader(), all = [];
  for (;;) { const some = await new Promise((ok, no) => { reader.readEntries(ok, no); }); if (!some.length) break; for (const e of some) all.push(...await filesIn(e)); }
  return all;
}
export function takeDrops(where) {
  whereNow = where;
  let inside = 0;
  const over = (on) => document.body.classList.toggle('dropping', on), outside = (e) => [...(e.dataTransfer?.types || [])].some((t) => t === 'Files' || t === 'text/uri-list');
  addEventListener('dragenter', (e) => { if (outside(e)) { inside++; over(true); } });
  addEventListener('dragleave', () => { inside = Math.max(0, inside - 1); if (!inside) over(false); });
  addEventListener('dragover', (e) => { if (outside(e)) e.preventDefault(); });
  addEventListener('drop', async (e) => {
    if (!outside(e)) return;
    e.preventDefault(); inside = 0; over(false);
    const url = e.dataTransfer.getData('text/uri-list').split('\n').find((l) => l && l[0] !== '#'), html = e.dataTransfer.getData('text/html');
    const entries = [...e.dataTransfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean), loose = [...e.dataTransfer.files];
    if (entries.some((x) => x.isDirectory)) { for (const x of entries) await take(await filesIn(x), x.isDirectory ? x.name : null); return; }
    if (loose.length) return take(loose);
    const src = /<img[^>]+src="(https?:[^"]+)"/i.exec(html)?.[1]?.replace(/&amp;/g, '&');
    if (src || url) openDrawer(src || url);
  });
  addEventListener('paste', (e) => {
    if (e.target.closest?.('input, textarea')) return;
    // Browsers call every copied picture image.png, so those get the day as their name.
    const files = [...(e.clipboardData?.files || [])].map((f) => (f.name === 'image.png' ? new File([f], `Pasted ${day(Date.now())}.png`, { type: f.type }) : f)), text = e.clipboardData?.getData('text').trim();
    if (files.length) take(files); else if (/^https?:\/\/\S+$/.test(text)) openDrawer(text);
  });
}
