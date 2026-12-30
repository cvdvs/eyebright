// The page to read first: what this is, how to look, and how to work with it.
import { app } from '../api.js';
import { copy, h, icon, key, opMark } from '../dom.js';
import { paint } from '../pixels.js';
import { plate } from '../scenes.js';
import { band } from './parts.js';

const ASKS = ['Label the next ten pictures in my library.', 'Here is a brief. Work it through the taxonomy and show me which of my references do it best.', 'Which techniques do I keep coming back to, and which ones have I never saved?'];

export async function start() {
  // a line is text, a list of text and links, or something already made
  const text = (...lines) => h('div.read', lines.map((l) => (l.nodeType ? l : h('p', l))));
  const to = (name, label) => h('a', { href: `#/${name}` }, label);
  const left = [
    band('What this is'), text('You save a picture because something in it works on you. Eyebright helps you say what, so you can do it yourself.',
      'Every picture asks something of whoever looks at it. There are only four things it can ask:',
      h('ul.plain', app.tax.operations.map((o) => h('li', { 'data-op': o.id }, h('span.badge', opMark(o.id)), h('div', h('b', o.question), h('p', o.name))))),
      ['It asks through something: light and color, empty space, faces, meaning, time. And it uses one thing to do it, a technique. There are ninety, and the ', to('guide', 'Field guide'), ' draws each of them with the same egg.']),
    band('How to look'), h('ol.steps', [
      ['Save what you keep going back to.', 'Ten pictures are enough to begin.'],
      ['Open one and look for a second.', 'Then press S and squint. Small things disappear. What is left is usually what carries it.'],
      ['Answer the questions on the right.', 'One or two techniques for a picture, never more than three.'],
      ['Name the thing that does the work.', 'The one lit face. The gap between the letters. If you can take it away and the picture still stands, keep looking.'],
      ['None is a good answer.', 'Plenty of pictures are plain, and knowing which ones is part of seeing.']
    ].map(([a, b]) => h('li', h('p', h('b', a), ' ', b))))
  ];
  const window_ = h('div.window');
  const right = [
    band('When you have a brief'), text('A brief is a list of wishes. Under it there is usually one thing it needs people to do: notice something, see things as one family, follow an order, or get an idea.',
      ['Find that first. Then choose two or three techniques that do it, look at your own pictures that use them, and design. ', to('briefs', 'Briefs'), ' keeps the path, so in a year you still know why.']),
    band('With Claude'), text('Claude can look through your library, label pictures by the same rules, and choose references for a brief. It says which picture is behind each decision.',
      ['Connect it once in ', to('settings', 'Settings'), '. After that, press C on any page to copy what you are looking at, paste it in a chat, and ask:'],
      h('ul.asks', ASKS.map((a) => h('li', h('button', { type: 'button', title: 'Copy', onclick: () => copy(a) }, h('span', a), icon('copy')))))),
    band('Why the bird'), text('Eyebright is a small meadow flower people once used for their eyes. An old story says a bird showed it to them first: the linnet, who used it to clear her own sight.',
      'So she shows you around here, and every technique in the field guide is drawn with her egg.'),
    band('Where the ninety come from'), text(['They are the ', h('a', { href: 'https://github.com/cvdvs/visual-technique-taxonomy', target: '_blank', rel: 'noreferrer' }, 'Visual Technique Taxonomy'), ' by GoodGlyph Studio, put together from a century of writing on how pictures work. The guide names who described each one. You can use and change it, with credit.'])
  ];
  let size = '', soon;
  const watch = new ResizeObserver(() => { const { clientWidth: w, clientHeight: tall } = window_, now = `${w} ${tall}`; if (now === size || !w || !tall) return; size = now; clearTimeout(soon); soon = setTimeout(() => window_.replaceChildren(paint(plate(Math.ceil(w / 3), Math.ceil(tall / 3)))), 40); });
  return { name: 'start', key: 'start', title: 'Start here', columns: [left, window_, right], panes: ['Look', 'The plate', 'Work'], pane: 0, shown() { watch.observe(window_); }, done() { watch.disconnect(); } };
}
