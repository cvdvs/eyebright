// The field guide: ninety techniques, drawn with the same egg. Each fills in once a
// picture in your library uses it.
import { app, get } from '../api.js';
import { drawing, go, h, opMark } from '../dom.js';
import { wall } from '../wall.js';
import { band, explain, ofOperation, part, related, route, says, technique } from './parts.js';

export async function guide({ id }) {
  const { counts } = await get('/guide'), t = id && technique(id), order = app.tax.operations.flatMap((o) => ofOperation(o.id)), found = Object.keys(counts).length, mine = app.home.libraries.some((l) => !l.sample && l.count);
  const left = [
    h('header.head', h('h2', h('a', { href: '#/guide' }, 'Ninety techniques'))),
    h('div.progress', h('p', !found ? 'A technique fills in when a picture of yours uses it.' : mine ? `You have found ${found} of ${order.length}.` : `The samples use ${found} of ${order.length}. Save a picture of your own and the count starts over, with yours.`), h('div.meter', { style: { '--full': `${(found / order.length) * 100}%` } })),
    app.tax.operations.map((o) => h('section.op', { 'data-op': o.id }, band(o.name), h('nav.rows', ofOperation(o.id).map((x) => h('a.row', { href: `#/guide/${x.id}`, class: counts[x.id] ? 'row' : 'row faint', 'aria-current': x.id === id ? 'true' : null }, h('span', x.name), counts[x.id] && h('i', counts[x.id]))))))
  ];

  if (!t) {
    const middle = [h('header.head', h('h2', 'Field guide')), app.tax.operations.map((o) => h('section.plates', { 'data-op': o.id },
      h('header', h('span.badge', opMark(o.id, 2)), h('div', h('h1', o.question), h('p', `${o.name}. ${o.definition}`))),
      h('div.slots', ofOperation(o.id).map((x) => h('a.slot', { href: `#/guide/${x.id}`, class: counts[x.id] ? 'slot' : 'slot faint', title: x.definition }, drawing(x.id, 2), h('span', x.name))))))];
    const right = [h('header.head', h('h2', 'How it is put together')),
      h('div.pad', says('Every picture asks something of whoever looks at it. Start with the question, and end with the one thing that does the work.')),
      part('The question', null, h('div.pad', h('p', app.tax.levels.operation), h('ul.plain', app.tax.operations.map((o) => h('li', { 'data-op': o.id }, h('span.badge', opMark(o.id)), h('div', h('b', o.name), h('p', o.question))))))),
      part('What it works through', null, h('div.pad', h('p', app.tax.levels.domain), h('ul.plain', app.tax.domains.map((d) => h('li', h('span.badge', opMark(d.id)), h('div', h('b', d.name), h('p', d.definition))))))),
      part('The technique', null, h('div.pad', h('p', app.tax.levels.technique), h('p', app.tax.levels.execution))),
      part('Where it comes from', null, h('div.pad', h('p', `${app.tax.title} ${app.tax.version}, by GoodGlyph Studio. Free to use and change with credit (CC BY 4.0).`), h('p', h('a', { href: 'https://github.com/cvdvs/visual-technique-taxonomy', target: '_blank', rel: 'noreferrer' }, 'The whole taxonomy on GitHub'))))];
    return { name: 'guide', key: 'guide', title: 'Field guide', columns: [left, middle, right], panes: ['Index', 'Drawings', 'Explained'] };
  }

  const pictures = await get(`/techniques/${id}`), at = order.indexOf(t), step = (n) => go(`/guide/${order[(at + n + order.length) % order.length].id}`);
  const w = wall(pictures, { href: (s) => `#/picture/${s.id}?library=${s.library_id}&technique=${id}`, under: 70, caption: (s) => h('p.does', { title: s.carrier }, s.carrier || s.title || '') });
  const middle = [h('header.head', h('h2', t.name), h('span.count', pictures.length || '')), h('div.plate', { 'data-op': t.operation }, drawing(t.id, 8), h('div', h('h1', t.name), h('p', t.definition))),
    pictures.length ? w.el : h('div.pad', says(`None of your pictures are labeled with this yet. What to look for: ${t.spot}`))];
  const right = [h('header.head', h('h2', 'How it works')), h('div', { 'data-op': t.operation }, route(t), explain(t),
    t.paths.length > 1 && part('Other ways it is used', null, h('div.pad', h('p', t.paths.slice(1).map((p) => { const [o, d] = p.split('/'); return `${app.operations.get(o).name} through ${app.domains.get(d).name}`; }).join('. ')))),
    t.related?.length > 0 && part('Close to it', null, related(t)), part('Who described it', null, h('div.pad', h('p', t.foundation))))];
  return {
    name: 'guide', key: `guide ${id}`, title: t.name, columns: [left, middle, right], panes: ['Index', 'Examples', 'Explained'], keys: { ArrowLeft: () => step(-1), ArrowRight: () => step(1), Escape: () => go('/guide') },
    shown() { if (pictures.length) w.start(); document.querySelector('.left [aria-current]')?.scrollIntoView({ block: 'center' }); }, done() { w.stop(); }
  };
}
