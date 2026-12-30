// A library: what is in it on the left, the pictures in the middle, how they work on the right.
import { LOOKS, api, app, get, lookLabel, post } from '../api.js';
import { ask, copy, drawing, editable, go, h, icon, key, opMark, plural, toast, tool } from '../dom.js';
import { openDrawer } from '../save.js';
import { wall } from '../wall.js';
import { ofOperation, part, says, technique } from './parts.js';

const NAMES = { loose: 'Unsorted', unlabeled: 'Not labeled yet', plain: 'No technique', trash: 'Trash' };
export const lists = new Map(); // what the wall last showed, so a picture knows its neighbors
export const listKey = (id, query) => `${id}?${new URLSearchParams(Object.entries(query).filter(([k]) => k !== 'library'))}`;
export async function listOf(id, query, fresh) {
  const k = listKey(id, query);
  if (fresh || !lists.has(k)) { lists.clear(); lists.set(k, (await get('/saves', { ...query, library: id })).items); }
  return lists.get(k);
}

export async function library({ id, query, refresh }) {
  const [lib, items] = await Promise.all([get(`/libraries/${id}`), listOf(id, query, true)]);
  const all = [{ id: 'all', name: 'Everything' }, ...app.home.libraries], at = all.findIndex((l) => l.id === id), many = app.home.libraries.filter((l) => !l.sample).length > 1;
  const turnTo = (step) => { let i = at; do i = (i + step + all.length) % all.length; while (all[i].id === 'all' && !many); go(`/library/${all[i].id}`); };
  const link = (change) => { const q = new URLSearchParams(query); for (const [k, v] of Object.entries(change)) if (v === null || q.get(k) === v) q.delete(k); else q.set(k, v); return `#/library/${id}${q.size ? `?${q}` : ''}`; };
  const only = (change) => `#/library/${id}${change ? `?${new URLSearchParams(change)}` : ''}`;
  const bare = !Object.keys(query).filter((k) => k !== 'sort').length, col = lib.collections.find((c) => c.id === query.collection);

  // ---------- left: what is in it ----------
  const row = (label, count, href, on, extra) => h('div.line', h('a.row', { href, 'aria-current': on ? 'true' : null }, h('span', label), h('i', count.toLocaleString('en-US'))), extra);
  const chip = (label, count, href, on) => h('a.chip', { href, 'aria-pressed': String(on) }, label, count > 0 && h('i', count));
  const looks = LOOKS.map((k) => [k, Object.entries(lib.looks[k]).sort((a, b) => b[1] - a[1])]).filter(([, v]) => v.length);
  const left = [
    h('div.switch', tool('left', 'The library before', () => turnTo(-1)), id === 'all' || lib.sample ? h('h1', lib.name) : h('h1', editable(lib.name, async (name) => { if (name) await api('PATCH', `/libraries/${id}`, { name }); refresh(); }, { label: 'Library name' })), tool('right', 'The next library', () => turnTo(1))),
    h('nav.rows', row('All pictures', lib.total, only(), bare), id !== 'all' && row('Unsorted', lib.loose, only({ tab: 'loose' }), query.tab === 'loose'), row('Not labeled yet', lib.unlabeled, only({ tab: 'unlabeled' }), query.tab === 'unlabeled'), lib.trash > 0 && row('Trash', lib.trash, only({ tab: 'trash' }), query.tab === 'trash')),
    id !== 'all' && part('Collections', tool('plus', 'New collection', newCollection),
      lib.collections.length ? h('nav.rows', lib.collections.map((c) => row(c.name, c.count, only({ collection: c.id }), c.id === query.collection, c.id === query.collection && h('span.row-tools', tool('pencil', 'Rename', () => rename(c)), tool('trash', 'Remove the collection', () => drop(c)))))) : h('p.quiet', 'Sort pictures into collections: one for each project, room, or idea.')),
    looks.length > 0 && part('How they look', null, looks.map(([k, v]) => h('div.look', h('h4', app.tax.scene_fields[k].label), h('div.chips', v.map(([value, n]) => chip(lookLabel(k, value), n, link({ [k]: value }), query[k] === value)))))),
    lib.tags.length > 0 && part('Tags', null, h('div.chips', lib.tags.slice(0, 40).map((t) => chip(t.name, t.count, link({ tag: t.name }), query.tag === t.name)))),
    id !== 'all' && h('div.foot', key(lib.sample ? 'Remove the sample library' : 'Remove this library', removeLibrary, { small: true }))
  ];
  async function newCollection() { const name = await ask({ title: 'Name the collection', input: { placeholder: 'For the café project' }, yes: 'Make it' }); if (name) go(`/library/${id}?collection=${(await post('/collections', { library: id, name })).id}`); }
  async function rename(c) { const name = await ask({ title: 'Rename the collection', input: { value: c.name }, yes: 'Rename' }); if (name) { await api('PATCH', `/collections/${c.id}`, { name }); refresh(); } }
  async function drop(c) { if (await ask({ title: `Remove “${c.name}”?`, text: 'Its pictures stay in the library.', yes: 'Remove it' })) { await api('DELETE', `/collections/${c.id}`); location.hash = only(); } }
  async function removeLibrary() {
    if (lib.sample) { await api('DELETE', '/samples'); return go('/'); }
    if (await ask({ title: `Remove “${lib.name}”?`, text: lib.total ? `Its ${plural(lib.total, 'picture')} leave Eyebright with it. The files move to the trash folder inside your Eyebright folder.` : 'It is empty.', yes: 'Remove it' })) { await api('DELETE', `/libraries/${id}`); localStorage.removeItem('library'); go('/'); }
  }

  // ---------- middle: the pictures ----------
  const chosen = new Set(), head = h('header.head'), here = new URLSearchParams({ ...query, library: id });
  const w = wall(items, { href: (s) => `#/picture/${s.id}?${here}`, chosen, onchoose: drawHead });
  const filters = Object.entries(query).filter(([k]) => ['technique', 'operation', 'tag', 'q', 'kind', ...LOOKS].includes(k));
  const filterName = (k, v) => (k === 'technique' ? technique(v)?.name || v : k === 'operation' ? app.operations.get(v)?.name || v : k === 'q' ? `“${v}”` : LOOKS.includes(k) ? lookLabel(k, v) : `#${v}`);
  const title = col?.name || NAMES[query.tab] || (filters.length ? 'Found' : 'All pictures');
  const send = async (what) => { const { text, count } = await post('/copy', what); copy(text, `${plural(count, 'picture')} copied for Claude. Paste it in a chat.`); };
  async function each(what, value, said) { const ids = [...chosen], { done } = await post(`/many/${what}`, { ids, value }); toast(said(done), what === 'trash' ? { label: 'Undo', run: async () => { await post('/many/restore', { ids }); refresh(); } } : null); refresh(); }
  const none = () => { chosen.clear(); w.pick(false); drawHead(); };
  function drawHead() {
    const n = chosen.size, trash = query.tab === 'trash';
    if (n) {
      head.className = 'head picking';
      head.replaceChildren(h('b', `${n} selected`), h('div.tools',
        trash ? [tool('restore', 'Put back', () => each('restore', null, (d) => `${plural(d, 'picture')} put back.`)), tool('trash', 'Delete for good', async () => { if (await ask({ title: `Delete ${plural(n, 'picture')} for good?`, text: "The files are deleted too. This can't be undone.", yes: 'Delete' })) each('remove', null, (d) => `${plural(d, 'picture')} deleted.`); })] : [
          tool('copy', 'Copy for Claude', () => send({ ids: [...chosen] }), { key: 'C' }),
          id !== 'all' && tool('folder', 'Add to a collection', toCollection), tool('tag', 'Tag them', async () => { const t = await ask({ title: `Tag ${plural(n, 'picture')}`, input: { placeholder: 'light' }, yes: 'Tag' }); if (t) each('tag', t, (d) => `${plural(d, 'picture')} tagged.`); }),
          many && tool('library', 'Move to another library', toLibrary), tool('trash', 'Move to trash', () => each('trash', null, (d) => `${plural(d, 'picture')} moved to trash.`))],
        tool('close', 'Select none', none, { key: 'Esc' })));
      return;
    }
    head.className = 'head';
    head.replaceChildren(h('h2', title), h('span.count', items.length.toLocaleString('en-US')),
      h('div.chips', filters.map(([k, v]) => h('a.chip.off', { href: link({ [k]: null }), title: 'Take this filter off' }, filterName(k, v), icon('x')))),
      h('div.tools', items.length > 0 && h('span.touch', tool('check', 'Select', () => { w.pick(true); toast('Tap the pictures you want.'); })), items.length > 1 && tool('sort', query.sort === 'oldest' ? 'Oldest first' : 'Newest first', () => { location.hash = link({ sort: query.sort === 'oldest' ? null : 'oldest' }); }, { on: query.sort === 'oldest' }),
        query.tab === 'trash' ? items.length > 0 && tool('trash', 'Empty the trash', async () => { if (await ask({ title: `Delete ${plural(items.length, 'picture')} for good?`, text: "The files are deleted too. This can't be undone.", yes: 'Empty the trash' })) { await post('/trash/empty', { library: id === 'all' ? null : id }); refresh(); } })
          : items.length > 0 && tool('copy', 'Copy for Claude', copyShown, { key: 'C' })));
  }
  const copyShown = () => send(chosen.size ? { ids: [...chosen] } : col && filters.length === 0 ? { collection: col.id } : bare && id !== 'all' ? { library: id } : { ids: items.map((s) => s.id) });
  async function toCollection() { const name = await ask({ title: 'Add to which collection?', text: lib.collections.length ? `You have: ${lib.collections.map((c) => c.name).join(', ')}. A new name makes a new one.` : 'This makes your first one.', input: { value: lib.collections[0]?.name || '' }, yes: 'Add' }); if (name) { const c = await post('/collections', { library: id, name }); each('collect', c.id, (d) => `${plural(d, 'picture')} added to ${c.name}.`); } }
  async function toLibrary() { const others = app.home.libraries.filter((l) => l.id !== id && !l.sample), name = await ask({ title: 'Move to which library?', text: `You have: ${others.map((l) => l.name).join(', ')}.`, input: { value: others[0]?.name || '' }, yes: 'Move' }), to = name && others.find((l) => l.name.toLowerCase() === name.toLowerCase()); if (to) each('move', to.id, (d) => `${plural(d, 'picture')} moved to ${to.name}.`); else if (name) toast(`No library is called ${name}.`); }
  drawHead();
  const middle = [head, items.length ? w.el : h('div.empty', says(lib.total ? 'Nothing matches. Take a filter off, or look in another collection.' : 'Nothing in here yet. Drop a picture anywhere on this page.'), !lib.total && id !== 'all' && key('Save something', () => openDrawer(), { main: true, icon: 'save' }))];

  // ---------- right: how they work ----------
  const looked = lib.total - lib.unlabeled, most = Math.max(1, ...Object.values(lib.operations));
  const right = [
    h('header.head', h('h2', 'How they work')),
    lib.total > 0 && h('div.progress', h('p', looked === lib.total ? `All ${plural(lib.total, 'picture')} labeled.` : `${looked} of ${plural(lib.total, 'picture')} labeled.`), h('div.meter', { style: { '--full': `${(looked / lib.total) * 100}%` } }), lib.unlabeled > 0 && key('Label the next one', next, { main: true, title: 'Label the next one (L)' })),
    looked === 0 && lib.total > 0 && says('Labeling a picture means answering one question: what makes it work? I ask, you point.', h('p', h('a', { href: '#/start' }, 'How it goes'))),
    app.tax.operations.map((o) => {
      const used = ofOperation(o.id).filter((t) => lib.counts[t.id]).sort((a, b) => lib.counts[b.id] - lib.counts[a.id]), n = lib.operations[o.id] || 0;
      return h('section.op', { 'data-op': o.id },
        h('a.op-head', { href: link({ operation: o.id, technique: null }), 'aria-pressed': String(query.operation === o.id) }, h('span.badge', opMark(o.id)), h('div', h('b', o.name), h('p', o.question)), h('i', n)),
        h('div.bar', { style: { '--full': `${(n / most) * 100}%` } }),
        used.length > 0 && h('div.uses', used.map((t) => h('a.use', { href: link({ technique: t.id, operation: null }), 'aria-pressed': String(query.technique === t.id), title: t.definition }, drawing(t.id, 1), h('span', t.name.replace(/(\w{8})(\w{8,})/, '$1\u00AD$2')), h('i', lib.counts[t.id])))));
    })
  ];
  async function next() { const [s] = (await get('/saves', { library: id, tab: 'unlabeled', limit: 1 })).items; if (s) go(`/picture/${s.id}?library=${id}&tab=unlabeled`); }

  return {
    name: 'library', key: `library ${id}`, title: lib.name, columns: [left, middle, right], panes: ['Shelves', 'Pictures', 'How they work'],
    keys: { c: copyShown, l: next, Escape: none, '[': () => turnTo(-1), ']': () => turnTo(1) },
    shown() { w.start(); }, done() { w.stop(); }
  };
}
