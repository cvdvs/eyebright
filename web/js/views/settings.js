// Settings: how it looks, how Claude gets in, and where your files are.
import { api, app, post } from '../api.js';
import { appMark, ask, copy, draw, h, key, plural, toast } from '../dom.js';
import { spread } from '../scenes.js';
import { bringSamples, part } from './parts.js';

const KEYS = [['/', 'Search'], ['N', 'Save something'], ['← →', 'The picture before or after'], ['S', 'Squint, again to squint harder'], ['L', 'Label the next one'], ['C', 'Copy for Claude'], ['[ ]', 'Another library'], ['Esc', 'Back']];

// Every [data-theme] block in tokens.css is a theme, so a new one shows up here by itself.
const themes = () => [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).filter((rule) => rule.selectorText?.includes('[data-theme=')).map((rule) => ({ id: /theme=["']?([\w-]+)/.exec(rule.selectorText)[1], first: rule.style.getPropertyValue('--first').trim() || 'lilac' }));

export async function settings({ refresh }) {
  const { home } = app, c = home.connector;
  // The page is drawn again after a choice, so the chosen button takes the keyboard back.
  const set = async (body) => { await api('PATCH', '/settings', body); await refresh(); document.querySelector(`.choice${body.theme ? '.theme' : ':not(.theme)'}[aria-pressed="true"]`)?.focus(); };
  const type = (id, name, text) => h('button.choice', { type: 'button', 'aria-pressed': String(home.settings.type === id), onclick: () => set({ type: id }) }, h('div', { class: `sample-${id}` }, h('b', name), h('p', text)));
  const look = ({ id, first }) => h('button.choice.theme', { type: 'button', 'data-theme': id, 'aria-pressed': String(home.settings.theme === id), onclick: () => set({ theme: id }) }, draw(spread(first), 2), h('b', id[0].toUpperCase() + id.slice(1)));
  const left = [h('header.head', h('h2', 'How it looks')), h('div.choices.themes', themes().map(look)),
    part('Typeface', null, h('div.choices', type('pixel', 'Pixel', 'The face drawn for Eyebright, one square at a time.'), type('plain', 'Plain', 'Your computer’s own face, easier on tired eyes. Titles stay in pixels.'))),
    part('Keys', null, h('dl.keys', KEYS.map(([k, what]) => h('div', h('dt', k), h('dd', what)))))];

  // --env takes everything up to the next option, so it can't stand right before the name.
  const q = (s) => `"${s}"`, env = c.home ? `--env EYEBRIGHT_HOME=${q(c.home)} ` : '';
  const line = `claude mcp add ${env}--scope user eyebright -- ${q(c.node)} ${q(c.file)}`;
  const file = JSON.stringify({ mcpServers: { eyebright: { command: c.node, args: [c.file], ...(c.home && { env: { EYEBRIGHT_HOME: c.home } }) } } }, null, 2);
  const code = (text) => h('div.code', h('pre', text), key('Copy', () => copy(text), { small: true, icon: 'copy' }));
  const middle = [h('header.head', h('h2', 'Let Claude in')), h('div.read', h('p', 'With this, Claude can see your pictures, read the taxonomy, label what is not labeled and save briefs. It works on this computer only, and nothing is sent anywhere until you ask Claude something.')),
    part('In Claude Code', null, h('div.read', h('p', 'Paste this in a terminal once:'), code(line))),
    part('In the Claude app', null, h('div.read', h('p', 'Open Settings, Developer, Edit Config, and add this to the file. Then restart Claude.'), code(file))),
    part('Then ask', null, h('div.read', h('p', 'Press C on a picture, a collection or a library, paste it in a chat, and say what you need. A new chat is needed the first time.')))];

  const own = home.libraries.filter((l) => !l.sample), count = own.reduce((n, l) => n + l.count, 0);
  const right = [h('header.head', h('h2', 'Your files')), h('div.read', h('p', `${plural(count, 'picture')} in ${plural(own.length, 'library', 'libraries')}. Everything is in one folder on this computer:`), code(home.folder), h('p.quiet', 'To move Eyebright to another computer, close it and copy that folder.')),
    part('A copy of your labels', null, h('div.read', h('p', 'A snapshot keeps your titles, labels, notes and briefs as they are now. Pictures are files, so they are not in it.'), h('p.quiet', home.snapshots.length ? `The last one: ${home.snapshots[0]}` : 'None yet.'), key('Make a snapshot', async () => { await post('/snapshot'); toast('Snapshot made.'); refresh(); }, { icon: 'save' }))),
    part('Sample library', null, h('div.read', h('p', 'Small scenes drawn for Eyebright, already labeled.'), home.sample ? key('Remove it', async () => { await api('DELETE', '/samples'); toast('The sample library is gone.'); refresh(); }) : key('Load it', bringSamples))),
    home.trash > 0 && part('Trash', null, h('div.read', h('p', `${plural(home.trash, 'picture')} in the trash.`), key('Empty the trash', async () => { if (await ask({ title: `Delete ${plural(home.trash, 'picture')} for good?`, text: "The files are deleted too. This can't be undone.", yes: 'Empty the trash' })) { await post('/trash/empty'); refresh(); } }, { icon: 'trash' }))),
    home.settings.x_links === 'yes' && part('Links to X', null, h('div.read', h('p', 'Eyebright asks FxTwitter for posts on X.'), key('Stop doing that', () => set({ x_links: 'no' })))),
    h('div.about', appMark(2), h('p', h('b', `Eyebright ${home.version}`), h('br'), `Taxonomy ${home.taxonomy}, by GoodGlyph Studio, CC BY 4.0. The app is MIT.`))];
  return { name: 'settings', key: 'settings', title: 'Settings', columns: [left, middle, right], panes: ['Looks', 'Claude', 'Files'] };
}
