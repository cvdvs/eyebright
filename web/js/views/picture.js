// One picture, as a spread: details on the left, how it works on the right.
import { LOOKS, api, app, get, post } from '../api.js';
import { ask, bytes, copy, day, drawing, editable, go, h, icon, key, nameOf, toast, tool } from '../dom.js';
import { SQUINTS, media, squint } from '../darkroom.js';
import { listOf, lists } from './library.js';
import { labeling } from './label.js';
import { alike, explain, part, related, route, says, technique } from './parts.js';

const WHO = { you: 'You said so.', claude: 'Claude said so.', sample: 'Comes with the sample library.' };

export async function picture({ id, query, refresh }) {
  const s = await get(`/saves/${id}`), libraryId = query.library || s.library_id, items = await listOf(libraryId, query), at = items.findIndex((x) => x.id === id);
  const back = new URLSearchParams(query); back.delete('library');
  const up = `#/library/${libraryId}${back.size ? `?${back}` : ''}`, to = (i) => { const n = items[(i + items.length) % items.length]; if (n) go(`/picture/${n.id}?${new URLSearchParams({ ...query, library: libraryId })}`); };
  const collections = await get(`/libraries/${s.library_id}`).then((l) => l.collections);
  api('POST', `/saves/${id}/view`);
  const change = (body) => api('PATCH', `/saves/${id}`, body).then(() => { const x = items[at]; if (x) Object.assign(x, body); });

  // ---------- left: what it is ----------
  const fact = (label, value) => value && h('div.fact', h('dt', label), h('dd', value));
  const host = (() => { try { return new URL(s.source_url).hostname.replace(/^www\./, ''); } catch { return null; } })();
  const chip = (label, off) => h('span.chip', label, h('button', { type: 'button', 'aria-label': `Take off ${label}`, onclick: off }, icon('x')));
  const left = [
    h('div.title', h('h1', editable(s.title, (title) => change({ title }), { placeholder: nameOf(s), label: 'Title' })),
      editable(s.description, (description) => change({ description }), { placeholder: 'What is in it? Describe it to someone who cannot see it.', many: true, label: 'Description' })),
    part('Your notes', null, h('div.pad', editable(s.notes, (notes) => change({ notes }), { placeholder: 'Why did you save it?', many: true, label: 'Your notes' }))),
    s.palette.length > 0 && part('Colors', null, h('div.swatches', s.palette.map((c) => h('button', { type: 'button', style: { background: c }, title: `Copy ${c}`, 'aria-label': `Copy ${c}`, onclick: () => copy(c, `${c} copied.`) })))),
    part('How it looks', null, h('div.pad.selects', LOOKS.map((k) => { const f = app.tax.scene_fields[k]; return h('label', h('span', f.label), h('select.field', { onchange: (e) => api('PUT', `/saves/${id}/look`, { [k]: e.target.value || null }) }, h('option', { value: '' }, '–'), f.values.map((v) => h('option', { value: v.id, selected: s.look[k] === v.id, title: v.hint }, v.label)))); }))),
    part('Collections', null, h('div.chips', s.collections.map((c) => chip(c.name, async () => { await post('/many/uncollect', { ids: [id], value: c.id }); refresh(); })),
      h('select.field.small', { 'aria-label': 'Add to a collection', onchange: async (e) => { let c = e.target.value; if (c === '+') { const name = await ask({ title: 'Name the collection', input: {}, yes: 'Make it' }); if (!name) return refresh(); c = (await post('/collections', { library: s.library_id, name })).id; } await post('/many/collect', { ids: [id], value: c }); refresh(); } },
        h('option', { value: '' }, 'Add to…'), collections.filter((c) => !s.collections.some((x) => x.id === c.id)).map((c) => h('option', { value: c.id }, c.name)), h('option', { value: '+' }, 'A new one')))),
    part('Tags', null, h('div.chips', s.tags.map((t) => chip(t, async () => { await post('/many/untag', { ids: [id], value: t }); refresh(); })),
      h('input.field.small', { placeholder: 'Add a tag', 'aria-label': 'Add a tag', onkeydown: async (e) => { e.stopPropagation(); if (e.key === 'Enter' && e.target.value.trim()) { await post('/many/tag', { ids: [id], value: e.target.value }); await refresh(); document.querySelector('.left input.small')?.focus(); } } }))),
    part('The file', null, h('dl.facts', fact('Kind', s.kind === 'video' ? 'Video' : 'Picture'), fact('Size', s.width ? `${s.width} × ${s.height}` : null), fact('File', `${s.file_ext.toUpperCase()}, ${bytes(s.file_size)}`), fact('Saved', day(s.created_at)), fact('From', host && h('a', { href: s.source_url, target: '_blank', rel: 'noreferrer' }, host)), fact('It says', s.source_text)))
  ];

  // ---------- middle: the picture ----------
  const shot = s.kind === 'video' ? h('video', { src: media(s), controls: true, loop: true, playsinline: true }) : h('img', { src: media(s), alt: nameOf(s) });
  const stage = h('div.stage', { onclick: (e) => { if (e.target === shot && s.kind === 'image' && !level) stage.classList.toggle('whole'); } }, shot);
  let level = 0;
  function closer(n = level + 1) {
    level = n % SQUINTS.length;
    stage.querySelector('canvas')?.remove();
    stage.classList.toggle('squinting', level > 0); if (level) stage.classList.remove('whole');
    const w = shot.naturalWidth || shot.videoWidth || s.width || 1, tall = shot.naturalHeight || shot.videoHeight || s.height || 1;
    if (level) { shot.pause?.(); const c = squint(shot, w, tall, level, s.palette.length ? s.palette : ['#000000', '#ffffff']); c.style.aspectRatio = `${w} / ${tall}`; stage.append(c); }
    squinter.setAttribute('aria-pressed', String(level > 0));
    squinter.lastChild.textContent = level ? SQUINTS[level].name : 'Squint';
  }
  const squinter = h('button.key', { type: 'button', title: 'Squint: see it in fewer, bigger pieces (S)', 'aria-pressed': 'false', onclick: () => closer() }, icon('squint'), h('span', 'Squint'));
  const send = async () => copy((await post('/copy', { ids: [id] })).text, 'Copied for Claude. Paste it in a chat.');
  const bin = async () => { await post(`/many/${s.deleted_at ? 'restore' : 'trash'}`, { ids: [id] }); lists.clear(); toast(s.deleted_at ? 'Put back.' : 'Moved to trash.', s.deleted_at ? null : { label: 'Undo', run: async () => { await post('/many/restore', { ids: [id] }); lists.clear(); go(`/picture/${id}?library=${libraryId}`); } }); if (s.deleted_at || items.length < 2) location.hash = up; else to(at === items.length - 1 ? at - 1 : at + 1); };
  const middle = [
    h('header.head', h('a.tool', { href: up, title: 'Back to the library (Esc)', 'aria-label': 'Back to the library' }, icon('library')),
      h('div.turner', tool('left', 'The one before', () => to(at - 1), { key: '←', disabled: items.length < 2 }), h('span', at < 0 ? '' : `${at + 1} of ${items.length}`), tool('right', 'The next one', () => to(at + 1), { key: '→', disabled: items.length < 2 })),
      squinter, h('div.tools', tool('copy', 'Copy for Claude', send, { key: 'C' }), h('a.tool', { href: media(s), target: '_blank', title: 'Open the file', 'aria-label': 'Open the file' }, icon('open')), tool(s.deleted_at ? 'restore' : 'trash', s.deleted_at ? 'Put back' : 'Move to trash', bin))),
    stage
  ];

  // ---------- right: how it works ----------
  const right = h('div.how'), waiting = query.tab === 'unlabeled' && items.length > 1;
  const on = () => { if (waiting) to(at + 1); else refresh(); };
  async function card(l, open) {
    const t = technique(l.technique_id); if (!t) return null;
    const body = h('div.card-body'), box = h('article.card', { 'data-op': l.operation_id });
    const fill = async () => body.replaceChildren(...[route(t, l.operation_id, l.domain_id), explain(t), await alike(t.id, id).then((a) => a && part('More like this', null, a)), t.related?.length > 0 && part('Close to it', null, related(t)),
      h('div.foot', h('p.quiet', WHO[l.source]), key('Take this off', async () => { await api('DELETE', `/labels/${l.id}`); refresh(); }, { small: true }))].filter(Boolean));
    const flip = async (yes) => { box.classList.toggle('open', yes); header.setAttribute('aria-expanded', String(yes)); if (yes && !body.childNodes.length) await fill(); };
    const header = h('button.card-top', { type: 'button', 'aria-expanded': 'false', onclick: () => flip(!box.classList.contains('open')) }, drawing(t.id, 3), h('div', h('h2', t.name), h('p', app.operations.get(l.operation_id).question)));
    box.append(header, h('div.here', h('h4', 'Here it is'), editable(l.carrier, (carrier) => api('PATCH', `/labels/${l.id}`, { carrier }), { placeholder: 'the thing that does the work', label: 'What carries it' })), body);
    if (open) await flip(true);
    return box;
  }
  async function explained() {
    right.replaceChildren(...[h('header.head', h('h2', 'How it works')),
      ...await Promise.all(s.labels.map((l, i) => card(l, i === 0))),
      !s.labels.length && h('div.pad', says(s.check?.note ? `No technique here. ${s.check.note}` : 'You looked, and no technique does the work here. Plenty of good pictures are like that.')),
      h('div.foot', s.labels.length < 3 && key(s.labels.length ? 'Add another' : 'Look again', () => asking(false), { icon: 'plus' }), waiting && key('Next picture', () => to(at + 1), { main: true }))].filter(Boolean));
  }
  function asking(first) { right.replaceChildren(h('header.head', h('h2', first ? 'How does it work?' : 'What else?')), labeling(s, { first, done: first ? on : refresh, cancel: explained })); }
  if (s.check || s.labels.length) await explained(); else asking(true);

  return {
    name: 'picture', key: `picture ${id}`, title: nameOf(s), columns: [left, middle, right], panes: ['Details', 'Picture', 'How it works'], pane: 2,
    keys: { ArrowLeft: () => items.length > 1 && to(at - 1), ArrowRight: () => items.length > 1 && to(at + 1), Escape: () => { if (level) closer(0); else location.hash = up; }, s: () => closer(), c: send, l: async () => { const [n] = (await get('/saves', { library: libraryId, tab: 'unlabeled', limit: 1 })).items; if (n) go(`/picture/${n.id}?library=${libraryId}&tab=unlabeled`); else toast('Every picture here is labeled.'); } }
  };
}
