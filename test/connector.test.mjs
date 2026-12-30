import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'eyebright-claude-'));
process.env.EYEBRIGHT_HOME = HOME;
const { addLibrary, addPicture, addCollection, label, labels, picture, unlabel } = await import('../server/pictures.mjs');
const { mediaFile } = await import('../server/home.mjs');
const { db } = await import('../server/db.mjs');
const { png } = await import('../brand/png.mjs');
const { Pix } = await import('../web/js/pixels.js');

let child, lines, n = 0, ids;
const waiting = new Map();
const ask = (method, params) => new Promise((ok) => { const id = ++n; waiting.set(id, ok); child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`); });
const call = async (name, args) => { const { result } = await ask('tools/call', { name, arguments: args }); return { ...result, text: result.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n'), images: result.content.filter((c) => c.type === 'image') }; };

before(() => {
  const lib = addLibrary('Night work'), c = addCollection(lib.id, 'Lamps');
  ids = ['rose', 'sky', 'leaf'].map((color, i) => {
    const s = addPicture({ library_id: lib.id, file_ext: 'png', original_name: `${color}-lamp.png`, collection: i ? null : c.id, created_at: 1000 - i });
    fs.writeFileSync(mediaFile(s), png(new Pix(4, 4, color)));
    return s.id;
  });
  child = spawn(process.execPath, [fileURLToPath(new URL('../connector/eyebright.mjs', import.meta.url))], { env: { ...process.env, EYEBRIGHT_HOME: HOME }, stdio: ['pipe', 'pipe', 'inherit'] });
  lines = readline.createInterface({ input: child.stdout });
  lines.on('line', (l) => { const m = JSON.parse(l); waiting.get(m.id)?.(m); });
});
after(async () => { child.kill(); await once(child, 'exit'); db.close(); fs.rmSync(HOME, { recursive: true, force: true }); });

test('it introduces itself and lists its tools', async () => {
  const { result } = await ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  assert.equal(result.protocolVersion, '2025-06-18');
  assert.equal(result.serverInfo.name, 'eyebright');
  const { result: { tools } } = await ask('tools/list');
  assert.ok(tools.length >= 10);
  for (const t of tools) { assert.equal(t.inputSchema.type, 'object'); assert.ok(t.description.length > 30, t.name); }
  assert.equal((await ask('nope')).error.code, -32601);
});

test('a copied line opens what it names', async () => {
  assert.match((await call('open', { what: `eb:${ids[1].slice(0, 13)},${ids[2].slice(0, 13)} — 2 pictures from Eyebright` })).text, /selected pictures, 2 pictures/);
  assert.match((await call('list', {})).text, /1\. sky lamp/);
  assert.match((await call('open', { what: 'lamps' })).text, /Open: Lamps, 1 picture\b/);
  assert.match((await call('open', { what: 'Nothing here' })).text, /Nothing is called/);
  assert.match((await call('open', { what: 'Night Work' })).text, /3 pictures/);
});

test('it sees pictures, by number and by id', async () => {
  const r = await call('look', { pictures: ['1', ids[2].slice(0, 8)] });
  assert.equal(r.images.length, 2);
  assert.equal(r.images[0].mimeType, 'image/png');
  assert.equal((await call('look', { pictures: ['99'] })).isError, true);
});

test('it labels by the rules, and never over yours', async () => {
  label(ids[0], { technique: 'glow', carrier: 'my own words' });
  const next = await call('next_to_label', { how_many: 5 });
  assert.match(next.text, /How to label/);
  assert.equal(next.images.length, 2);
  const w = await call('write_labels', { pictures: [
    { id: ids[0], title: 'A Rose Lamp', techniques: [{ id: 'glow', carrier: 'claude words', confidence: 0.9 }] },
    { id: ids[1], title: 'A Sky Lamp', description: 'One lamp.', tags: ['Lamp'], techniques: [{ id: 'chiaroscuro', carrier: 'the lit edge', confidence: 0.7 }, { id: 'made-up', carrier: 'x', confidence: 0.7 }, { id: 'silhouette', carrier: 'the shade', confidence: 0.2 }], look: { medium: 'photo', lighting: 'sideways' } },
    { id: ids[2], techniques: [] }
  ] });
  assert.match(w.text, /made-up/);
  assert.match(w.text, /0\.5 to 0\.9/);
  assert.match(w.text, /sideways/);
  assert.equal(labels(ids[0])[0].carrier, 'my own words');
  const s = picture(ids[1]);
  assert.deepEqual([s.title, s.tags, s.labels.length, s.labels[0].source], ['A Sky Lamp', ['lamp'], 1, 'claude']);
  assert.equal(picture(ids[2]).check.found, 0);
  assert.match((await call('next_to_label', {})).text, /Every picture/);
  unlabel(s.labels[0].id);
  assert.match((await call('write_labels', { pictures: [{ id: ids[1], techniques: [{ id: 'chiaroscuro', carrier: 'again', confidence: 0.9 }] }] })).text, /taken off this picture before/);
});

test('it explains the taxonomy and saves a brief', async () => {
  assert.match((await call('taxonomy', {})).text, /90 techniques/);
  assert.match((await call('taxonomy', { technique: 'Rim light' })).text, /How to spot it/);
  const g = await call('with_technique', { technique: 'glow' });
  assert.match(g.text, /my own words/);
  assert.equal(g.images.length, 1);
  const b = await call('save_brief', { brief: 'A quiet launch', paths: [{ technique: 'glow', why: 'It pulls the eye without shouting', refs: [ids[0].slice(0, 8)] }] });
  assert.match(b.text, /Saved/);
  assert.match((await call('briefs', {})).text, /A quiet launch/);
});
