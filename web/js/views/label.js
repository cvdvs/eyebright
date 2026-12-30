// Labeling a picture by answering questions. Each answer leaves fewer of the ninety
// techniques to choose from; the last one names the thing that does the work.
import { api, app, get, post } from '../api.js';
import { drawing, h, icon, key, opMark, toast } from '../dom.js';
import { ofOperation, says } from './parts.js';

// What each operation feels like from the viewer's side.
const FELT = {
  differentiate: 'I noticed one thing before everything else.',
  group: 'I saw many parts as one set.',
  sequence: 'My eye was led from one place to the next.',
  infer: 'I had to finish the meaning myself.'
};
const domainsOf = (op) => [...app.domains.values()].map((d) => [d, ofOperation(op).filter((t) => t.paths.some((p) => p === `${op}/${d.id}`))]).filter(([, l]) => l.length);

export function labeling(s, { done, cancel, first }) {
  const el = h('div.asking');
  const show = (...kids) => { el.replaceChildren(...kids.flat().filter(Boolean)); el.closest('.col')?.scrollTo(0, 0); };
  const back = (to) => h('button.back', { type: 'button', onclick: to }, icon('back'), h('span', 'Back'));
  const choice = (mark, title, text, onclick, attrs = {}) => h('button.choice', { type: 'button', onclick, ...attrs }, mark, h('div', h('b', title), text && h('p', text)));
  // After you answer: on a practice picture the bird tells its own answer, on yours it says
  // when a technique is new to your field guide.
  async function tell(t) {
    const mine = first && s.answer && app.techniques.get(s.answer.id), art = (x) => h('span', { 'data-op': x.operation }, drawing(x.id, 2));
    if (mine) return toast(mine === t ? `${t.name}. I said the same.` : `I said ${mine.name}: ${s.answer.carrier}.${t ? ' If you can point at yours, yours is right too.' : ''}`, null, art(mine));
    const { counts } = await get('/guide');
    if (counts[t?.id] === 1) toast(`New in your field guide: ${t.name}. ${Object.keys(counts).length} of ${app.techniques.size} found.`, null, art(t));
  }
  const techniques = (list, to) => list.map((t) => choice(drawing(t.id, 2), t.name, t.spot, () => carrier(t, to), { 'data-op': t.operation }));

  function feel() {
    const results = h('div.choices'), find = h('input.field', { placeholder: 'I know its name', 'aria-label': 'Find a technique by name', oninput: () => {
      const q = find.value.trim().toLowerCase();
      results.replaceChildren(...(q ? techniques([...app.techniques.values()].filter((t) => t.name.toLowerCase().includes(q)).slice(0, 8), feel) : asked));
    } });
    const asked = [...app.operations.values()].map((o) => choice(h('span.badge', opMark(o.id)), FELT[o.id], `${o.name}. ${o.question}`, () => through(o), { 'data-op': o.id }));
    if (first) asked.push(choice(h('span.badge', icon('close')), 'None of these. It is a plain picture.', 'A good answer too. Plenty of pictures are.', async () => { await api('PUT', `/saves/${s.id}/check`, { found: false }); tell(); done(); }));
    results.append(...asked);
    show(!first && back(cancel), says('Look for a moment, then look away. What did it make you do?', h('p.quiet', 'Not sure? Squint first.')), results, find);
  }
  function through(o) {
    const domains = domainsOf(o.id);
    show(back(feel), says('And what does it do that with?'), h('div.choices', { 'data-op': o.id }, domains.map(([d, l]) => choice(h('span.badge', opMark(d.id)), d.name, d.definition, () => which(o, l, d)))), key(`Show all ${ofOperation(o.id).length}`, () => which(o, ofOperation(o.id)), { small: true }));
  }
  function which(o, list, d) {
    show(back(() => through(o)), says(list.length === 1 ? 'There is one way to do that. Is this it?' : 'Which of these do you see?'), h('div.choices', { 'data-op': o.id }, techniques(list, () => which(o, list, d))));
  }
  function carrier(t, to) {
    const field = h('textarea.field', { rows: 3, placeholder: 'the one lit face, the gap between the letters…', 'aria-label': 'What carries it', onkeydown: (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); save(); } } });
    const save = async () => {
      if (!field.value.trim()) return field.focus();
      await post(`/saves/${s.id}/labels`, { technique: t.id, carrier: field.value.trim() });
      tell(t); done();
    };
    show(back(to), h('div.picked', { 'data-op': t.operation }, drawing(t.id, 4), h('div', h('h2', t.name), h('p', t.definition))),
      says('Name the thing that does the work. If you took it away, would the picture still stand?'), field, key('That is it', save, { main: true, icon: 'check' }));
    field.focus();
  }
  feel();
  return el;
}
