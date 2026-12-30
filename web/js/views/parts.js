// Pieces that several pages share, most of all the explanation of a technique.
import { app, get, post } from '../api.js';
import { bird, drawing, go, h, nameOf, opMark } from '../dom.js';
import { catchUp, thumb } from '../darkroom.js';

export const band = (title, ...right) => h('header.band', h('h3', title), right);
export const part = (title, right, ...kids) => h('section.part', band(title, right), kids);
export const says = (text, ...more) => h('div.says', bird(2), h('div.bubble', h('p', text), more));
export const technique = (id) => app.techniques.get(id);
export const bringSamples = async () => { go(`/library/${(await post('/samples')).id}`); catchUp(); };
export const ofOperation = (id) => [...app.techniques.values()].filter((t) => t.operation === id);

// How a picture gets from what it asks of you to the thing that does it, as three steps.
export function route(t, operation = t.operation, domain = t.paths[0].split('/')[1]) {
  const o = app.operations.get(operation), d = app.domains.get(domain);
  return h('ol.route', { 'data-op': operation },
    h('li', h('span.badge', opMark(o.id)), h('div', h('b', o.name), h('p', o.question))),
    h('li', h('span.badge', opMark(d.id)), h('div', h('b', d.name), h('p', `Works through ${d.definition.split(/[:.]/)[1 - !d.definition.includes(':')].trim().replace(/^./, (c) => c.toLowerCase())}.`))),
    h('li', h('span.badge.last'), h('div', h('b', t.name), h('p', t.definition))));
}

export function explain(t) {
  const say = (label, text) => text && h('div.say', h('h4', label), h('p', text));
  return h('div.explain', say('Why it works', t.why), say('How to spot it', t.spot),
    h('div.twin', say('Use it when', t.use_when), say('It fails when', t.fails_when)), say('Not to confuse with', t.distinct));
}
export const related = (t) => t.related?.length > 0 && h('div.kin', t.related.map((id) => technique(id)).filter(Boolean).map((r) => h('a', { href: `#/guide/${r.id}`, 'data-op': r.operation, title: r.definition }, drawing(r.id, 2), h('span', r.name))));

// Pictures that use a technique, small, newest thinking first.
export async function alike(id, but, n = 8) {
  const found = (await get(`/techniques/${id}`)).filter((s) => s.id !== but && s.has_thumb).slice(0, n);
  return found.length > 0 && h('div.alike', found.map((s) => h('a', { href: `#/picture/${s.id}?library=${s.library_id}&technique=${id}`, title: s.carrier ? `${nameOf(s)}: ${s.carrier}` : nameOf(s) }, h('img', { src: thumb(s), alt: nameOf(s), loading: 'lazy' }))));
}
