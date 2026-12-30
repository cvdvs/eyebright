// Briefs, worked through the taxonomy: the brief on the left, the references in the middle,
// the techniques and the reasons on the right.
import { api, app, get, post } from '../api.js';
import { ask, copy, day, drawing, go, h, icon, key, nameOf, opMark, plural, tool } from '../dom.js';
import { thumb } from '../darkroom.js';
import { ofOperation, part, says, technique } from './parts.js';

export async function briefs({ id, refresh }) {
  if (id === 'new') return write({ brief: '', reading: '', scope: '', paths: [], considered: [], outcome: '' });
  if (id) { const b = await get(`/briefs/${id}`); return new URLSearchParams(location.hash.split('?')[1]).has('edit') ? write(b) : read(b, refresh); }

  const list = await get('/briefs');
  const left = [h('header.head', h('h2', 'Briefs')), h('div.pad.stack', says('Bring a brief. We work out what it asks people to do, then find who already does it well in your library.'), key('Start a brief', () => go('/briefs/new'), { main: true, icon: 'plus' }))];
  const middle = [h('header.head', h('h2', 'Worked through'), h('span.count', list.length || '')), list.length ? h('div.papers', list.map((b) => h('a.paper', { href: `#/briefs/${b.id}` },
    h('header', h('span', day(b.created_at)), h('span', b.source === 'claude' ? 'with Claude' : '')), h('div.drawn', b.paths.slice(0, 4).map((p) => h('span', { 'data-op': p.operation }, drawing(p.technique, 2)))), h('p', b.brief),
    h('footer', h('span', b.paths.map((p) => technique(p.technique)?.name).join(', ')), h('span', plural(b.paths.reduce((n, p) => n + p.refs.length, 0), 'reference')))))) : h('div.pad', h('p.quiet', 'No briefs yet. The first one you work through is kept here, with the reasons behind it.'))];
  const right = [h('header.head', h('h2', 'From a brief to a design')), h('ol.steps', app.tax.brief_method.map((t) => h('li', h('p', t))))];
  return { name: 'briefs', key: 'briefs', title: 'Briefs', columns: [left, middle, right], panes: ['Start', 'Briefs', 'The steps'] };
}

const shots = (list, each) => h('div.shots', list.map((s) => each(s, h('img', { src: thumb(s) || '', alt: nameOf(s), loading: 'lazy' }))));

function read(b, refresh) {
  const of = (p) => b.pictures.filter((s) => p.refs.includes(s.id));
  const left = [
    h('header.head', h('a.tool', { href: '#/briefs', title: 'All briefs', 'aria-label': 'All briefs' }, icon('briefs')), h('h2', 'The brief'), h('div.tools', tool('copy', 'Copy for Claude', send, { key: 'C' }), h('a.tool', { href: `#/briefs/${b.id}?edit=1`, title: 'Change it', 'aria-label': 'Change it' }, icon('pencil')), tool('trash', 'Delete', async () => { if (await ask({ title: 'Delete this brief?', text: "The pictures stay. The brief and its reasons can't be brought back.", yes: 'Delete' })) { await api('DELETE', `/briefs/${b.id}`); go('/briefs'); } }))),
    h('div.pad', h('p.big', b.brief)), b.reading && part('What it asks people to do', null, h('div.pad', h('p', b.reading))), b.scope && part('Looked in', null, h('div.pad', h('p', b.scope))), b.outcome && part('What came of it', null, h('div.pad', h('p', b.outcome))),
    h('p.quiet.pad', `${day(b.created_at)}${b.source === 'claude' ? ', worked out with Claude' : ''}`)
  ];
  const middle = [h('header.head', h('h2', 'The references'), h('span.count', b.pictures.length || '')), b.paths.map((p) => h('section.lead', { 'data-op': p.operation }, h('header', drawing(p.technique, 1), h('b', technique(p.technique)?.name)), of(p).length ? h('div.refs', of(p).map((s) => h('a.ref', { href: `#/picture/${s.id}?library=${s.library_id}`, title: nameOf(s) }, h('img', { src: thumb(s) || '', alt: nameOf(s) }), h('p', p.carriers[s.id] || nameOf(s))))) : h('p.quiet', 'No references picked for this one.')))];
  const right = [h('header.head', h('h2', 'The reasons')), b.paths.map((p) => { const t = technique(p.technique); return h('article.reason', { 'data-op': p.operation }, h('a.card-top', { href: `#/guide/${p.technique}` }, drawing(p.technique, 2), h('div', h('h2', t?.name || p.technique), h('p', `${app.operations.get(p.operation)?.name} through ${app.domains.get(p.domain)?.name.toLowerCase()}`))), h('p', p.why || t?.use_when), t && h('p.quiet', `Fails when: ${t.fails_when}`)); }),
    b.considered.length > 0 && part('Looked at and dropped', null, h('ul.dropped', b.considered.map((c) => h('li', h('b', technique(c.technique)?.name || c.technique), h('p', c.why_not)))))];
  async function send() { copy((await post('/copy', { brief: b.id })).text, 'Copied for Claude. Paste it in a chat.'); }
  return { name: 'briefs', key: `brief ${b.id}`, title: 'Brief', columns: [left, middle, right], panes: ['Brief', 'References', 'Reasons'], keys: { c: send, Escape: () => go('/briefs') } };
}

function write(b) {
  const d = { ...b, paths: b.paths.map((p) => ({ ...p, refs: new Set(p.refs) })), considered: b.considered.map((c) => ({ ...c })) }, ops = new Set(d.paths.map((p) => p.operation));
  const left = h('div'), middle = h('div'), right = h('div'), examples = new Map();
  const heard = (o) => o.brief_words.filter((w) => d.brief.toLowerCase().includes(w));
  const area = (label, field, rows, placeholder) => h('label.ask-for', h('span', label), h('textarea.field', { rows, placeholder, value: d[field] || '', onkeydown: (e) => e.stopPropagation(), oninput: (e) => { d[field] = e.target.value; if (field === 'brief') listen(); } }));

  // Step one: what does it need people to do? The words in the brief give it away.
  const choices = h('div.choices');
  const listen = () => choices.replaceChildren(...app.tax.operations.map((o) => { const words = heard(o); return h('button.choice', { type: 'button', 'data-op': o.id, 'aria-pressed': String(ops.has(o.id)), onclick: () => { if (ops.has(o.id)) ops.delete(o.id); else ops.add(o.id); listen(); drawRight(); } }, h('span.badge', opMark(o.id)), h('div', h('b', o.name), h('p', o.definition), h('p.quiet', words.length ? h('mark', `Your brief says “${words[0]}”`) : `Briefs say: ${o.brief_words.slice(0, 3).join(', ')}`))); }));
  left.append(h('header.head', h('h2', b.id ? 'Change the brief' : 'A new brief')), h('div.pad.stack', area('The brief', 'brief', 5, 'A poster for a small night market. People should feel it is warm in there.'), h('div.ask-for', h('span', 'What does it need people to do? One, sometimes two.'), choices), area('What came of it', 'outcome', 3, 'Fill this in later.'),
    h('div.row', key('Save the brief', save, { main: true, icon: 'save' }), key('Cancel', () => go(b.id ? `/briefs/${b.id}` : '/briefs')))));

  async function pick(t) {
    d.considered = d.considered.filter((c) => c.technique !== t.id);
    d.paths.push({ technique: t.id, operation: t.paths.map((p) => p.split('/')[0]).find((o) => ops.has(o)) || t.operation, why: '', refs: new Set() });
    drawRight(); await drawMiddle();
  }
  function drawRight() {
    const chosen = d.paths.map((p, i) => { const t = technique(p.technique); return h('article.reason', { 'data-op': p.operation }, h('div.card-top', drawing(t.id, 2), h('div', h('h2', t.name), h('p', t.use_when))),
      h('textarea.field', { rows: 2, placeholder: 'Why does it fit this brief?', value: p.why, 'aria-label': `Why ${t.name}`, onkeydown: (e) => e.stopPropagation(), oninput: (e) => { p.why = e.target.value; } }),
      key('Drop it', async () => { const why = await ask({ title: `Why not ${t.name}?`, text: 'A reason written down now helps later. Leave it empty to just take it off.', input: { placeholder: 'Too loud for this one' }, yes: 'Drop it' }); d.paths.splice(i, 1); if (why) d.considered.push({ technique: t.id, why_not: why }); drawRight(); drawMiddle(); }, { small: true })); });
    const open = [...ops].map((o) => h('section.op', { 'data-op': o }, h('header.band', h('h3', app.operations.get(o).name)), h('div.uses.tall', ofOperation(o).filter((t) => !d.paths.some((p) => p.technique === t.id)).map((t) => h('button.use', { type: 'button', title: t.definition, onclick: () => pick(t) }, drawing(t.id, 1), h('span', h('b', t.name), h('small', t.use_when)), icon('plus'))))));
    right.replaceChildren(...[h('header.head', h('h2', 'Techniques'), h('span.count', d.paths.length || '')), chosen, !ops.size && !chosen.length && h('div.pad', says('First say what the brief needs people to do. Then two or three techniques to choose from is plenty.')), open,
      d.considered.length > 0 && part('Looked at and dropped', null, h('ul.dropped', d.considered.map((c) => h('li', h('b', technique(c.technique)?.name || c.technique), h('p', c.why_not)))))].flat().filter(Boolean));
  }
  async function drawMiddle() {
    for (const p of d.paths) if (!examples.has(p.technique)) examples.set(p.technique, await get(`/techniques/${p.technique}`));
    middle.replaceChildren(h('header.head', h('h2', 'References')), ...(d.paths.length ? d.paths.map((p) => { const found = examples.get(p.technique); return h('section.lead', { 'data-op': p.operation }, h('header', drawing(p.technique, 1), h('b', technique(p.technique).name), h('span.count', p.refs.size ? `${p.refs.size} picked` : '')),
      found.length ? shots(found, (s, img) => h('button', { type: 'button', title: s.carrier || nameOf(s), 'aria-pressed': String(p.refs.has(s.id)), onclick: (e) => { if (p.refs.has(s.id)) p.refs.delete(s.id); else p.refs.add(s.id); e.currentTarget.setAttribute('aria-pressed', String(p.refs.has(s.id))); e.currentTarget.closest('.lead').querySelector('.count').textContent = p.refs.size ? `${p.refs.size} picked` : ''; } }, img, icon('check'))) : h('p.quiet', 'None of your pictures use this one yet.')); })
      : [h('div.pad', says('Your own pictures show up here as you choose techniques. Pick the ones that do it the way this brief needs.'))]));
  }
  async function save() {
    const body = { ...d, paths: d.paths.map((p) => ({ ...p, refs: [...p.refs] })), reading: d.reading || [...ops].map((o) => app.operations.get(o).definition).join(' ') };
    const done = b.id ? await api('PUT', `/briefs/${b.id}`, body) : await post('/briefs', body);
    go(`/briefs/${done.id}`);
  }
  listen(); drawRight(); drawMiddle();
  return { name: 'briefs writing', key: `write ${b.id || 'new'}`, title: 'A brief', columns: [left, middle, right], panes: ['Brief', 'References', 'Techniques'], pane: 0 };
}
