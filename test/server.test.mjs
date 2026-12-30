import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';

process.env.EYEBRIGHT_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'eyebright-test-'));
const { server } = await import('../server/index.mjs');
const { db } = await import('../server/db.mjs');
const { png } = await import('../brand/png.mjs');
const { Pix } = await import('../web/js/pixels.js');

let at, lib;
const api = async (method, url, body, headers = {}) => {
  const raw = Buffer.isBuffer(body), r = await fetch(`${at}/api${url}`, { method, headers: { ...(body && !raw && { 'Content-Type': 'application/json' }), ...headers }, body: raw ? body : body && JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};
const picture = (color, w = 8, h = 6) => png(new Pix(w, h, color));
const upload = (color, name = 'a-red-thing.png', more = '') => api('POST', `/upload?library=${lib}&name=${name}${more}`, picture(color));

before(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  at = `http://127.0.0.1:${server.address().port}`;
  lib = (await api('POST', '/libraries', { name: 'Test' })).id;
});
after(() => { server.close(); server.closeAllConnections(); db.close(); fs.rmSync(process.env.EYEBRIGHT_HOME, { recursive: true, force: true }); });

test('a picture is saved once, with its file', async () => {
  const s = await upload('rose');
  assert.equal(s.status, 200);
  assert.equal(s.kind, 'image');
  const file = await fetch(`${at}/media/${s.id}.png`);
  assert.equal(file.headers.get('content-type'), 'image/png');
  assert.match(file.headers.get('content-security-policy'), /sandbox/);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), picture('rose'));
  const twice = await upload('rose');
  assert.equal(twice.duplicate, true);
  assert.equal(twice.id, s.id);
  assert.equal((await api('GET', `/saves?library=${lib}`)).total, 1);
});

test('other files are refused with a reason, and leave nothing behind', async () => {
  const r = await api('POST', `/upload?library=${lib}&name=notes.exe`, Buffer.from('x'));
  assert.equal(r.status, 400);
  assert.match(r.error, /\.exe/);
  assert.match((await api('POST', `/upload?library=${lib}&name=empty.png`, Buffer.alloc(0))).error, /empty/);
  assert.equal(fs.readdirSync(path.join(process.env.EYEBRIGHT_HOME, 'media')).filter((f) => f.endsWith('.part')).length, 0);
});

test('videos can be read in pieces', async () => {
  const s = await upload('sky');
  const r = await fetch(`${at}/media/${s.id}.png`, { headers: { Range: 'bytes=1-3' } });
  assert.equal(r.status, 206);
  assert.equal(await r.text(), 'PNG');
  assert.equal((await fetch(`${at}/media/${s.id}.png`, { headers: { Range: 'bytes=999999-' } })).status, 416);
});

test('a label needs a real technique, holds three, and keeps its history', async () => {
  const { id } = await upload('leaf');
  assert.match((await api('POST', `/saves/${id}/labels`, { technique: 'chiaroscuroo' })).error, /no technique/);
  assert.match((await api('POST', `/saves/${id}/labels`, { technique: 'chiaroscuro', path: 'infer/time' })).error, /doesn't work through/);
  for (const t of ['chiaroscuro', 'Rim light', 'silhouette']) assert.equal((await api('POST', `/saves/${id}/labels`, { technique: t, carrier: 'the edge' })).status, 200);
  assert.match((await api('POST', `/saves/${id}/labels`, { technique: 'glow' })).error, /at most/);
  let s = await api('GET', `/saves/${id}`);
  assert.deepEqual(s.labels.map((l) => l.technique_id), ['chiaroscuro', 'rim-light', 'silhouette']);
  assert.equal(s.check.found, 1);
  assert.equal((await api('GET', `/saves?library=${lib}&technique=rim-light`)).total, 1);
  assert.equal((await api('GET', `/saves?library=${lib}&q=rim%20edge`)).total, 1);
  for (const l of s.labels) await api('DELETE', `/labels/${l.id}`);
  s = await api('GET', `/saves/${id}`);
  assert.equal(s.labels.length, 0);
  assert.equal(s.check, null);
});

test('looks come from their lists', async () => {
  const { id } = await upload('lilac');
  assert.match((await api('PUT', `/saves/${id}/look`, { medium: 'vibes' })).error, /isn't on its list/);
  await api('PUT', `/saves/${id}/look`, { medium: 'painting', lighting: 'night' });
  assert.equal((await api('GET', `/saves?library=${lib}&medium=painting`)).total, 1);
  assert.equal((await api('GET', `/libraries/${lib}`)).looks.lighting.night, 1);
});

test('collections, tags, search with accents, trash', async () => {
  const c = await api('POST', '/collections', { library: lib, name: 'Lights' });
  const { id } = await upload('eye', 'lamp.png', `&collection=${c.id}`);
  await api('PATCH', `/saves/${id}`, { title: 'Lumină în fereastră' });
  await api('POST', '/many/tag', { ids: [id], value: '#Warm ' });
  assert.equal((await api('GET', `/saves?library=${lib}&q=lumina`)).total, 1);
  assert.equal((await api('GET', `/saves?library=${lib}&tag=warm&collection=${c.id}`)).total, 1);
  assert.match((await api('POST', '/many/remove', { ids: [id] })).error, /trash first/);
  await api('POST', '/many/trash', { ids: [id] });
  assert.equal((await api('GET', `/saves?library=${lib}&tab=trash`)).total, 1);
  assert.equal((await api('POST', '/trash/empty', {})).removed, 1);
  assert.equal((await api('GET', `/saves/${id}`)).status, 400);
  assert.equal(fs.existsSync(path.join(process.env.EYEBRIGHT_HOME, 'media', `${id}.png`)), false);
});

test('small pictures come from the page and must be JPEGs', async () => {
  const { id } = await upload('ink');
  assert.ok((await (await fetch(`${at}/api/darkroom`)).json()).some((s) => s.id === id));
  assert.match((await api('PUT', `/saves/${id}/thumb`, picture('ink'))).error, /JPEG/);
  await api('PUT', `/saves/${id}/thumb?width=800&height=600&palette=26352f,f5efe0`, Buffer.from([255, 216, 255, 224, 0]));
  const s = await api('GET', `/saves/${id}`);
  assert.deepEqual([s.width, s.height, s.has_thumb, s.palette], [800, 600, 1, ['#26352f', '#f5efe0']]);
});

test('briefs keep the path, and copy for Claude tells it', async () => {
  const { id } = await upload('cool', 'one-lamp.png');
  const b = await api('POST', '/briefs', { brief: 'One product, unmissable', reading: 'See one thing first', paths: [{ technique: 'pop-out', why: 'One odd color', refs: [id, 'gone'] }], considered: [{ technique: 'glow', why_not: 'Too soft' }] });
  assert.equal(b.status, 200);
  assert.deepEqual(b.paths[0].refs, [id]);
  const { text } = await api('POST', '/copy', { brief: b.id });
  assert.match(text, /Pop-out/i);
  assert.match(text, /one lamp: /);
  assert.match((await api('POST', '/copy', { ids: [id] })).text, new RegExp(`^eb:${id.slice(0, 13)} — 1 picture from Eyebright\n- one lamp: `));
  assert.match((await api('POST', '/copy', { library: lib })).text, new RegExp(`^eb-library:${lib} — “Test”`));
});

test('requests from other websites are refused', async () => {
  const raw = (headers, method = 'POST', path = '/api/libraries') => new Promise((ok) => http.request(at + path, { method, headers }, (r) => { r.resume(); ok(r.statusCode); }).end());
  assert.equal(await raw({ Origin: 'https://example.com' }), 403);
  assert.equal(await raw({ 'Sec-Fetch-Site': 'cross-site' }), 403);
  assert.equal(await raw({ Host: 'evil.example' }), 403);
  assert.equal(await raw({ Host: 'evil.example' }, 'GET'), 403);
  assert.equal(await raw({ 'Sec-Fetch-Site': 'cross-site', 'Sec-Fetch-Mode': 'no-cors' }, 'GET', '/api/home'), 403);
  assert.equal(await raw({ 'Sec-Fetch-Site': 'cross-site', 'Sec-Fetch-Mode': 'navigate' }, 'GET', '/'), 200);
  assert.equal(await raw({ Origin: at }), 200);
});

test('the page arrives in the chosen theme', async () => {
  const page = async (theme) => { await api('PATCH', '/settings', { theme }); return (await fetch(at)).text(); };
  assert.match(await page('flax'), /<html data-theme="flax"/);
  assert.match(await page('"><script>x'), /<html data-theme="scriptx"/);
  await page('meadow');
});

test('nothing outside the web folder is served', async () => {
  const raw = (p) => new Promise((ok) => http.request({ host: '127.0.0.1', port: server.address().port, path: p }, (r) => { let t = ''; r.on('data', (d) => { t += d; }).on('end', () => ok([r.statusCode, t])); }).end());
  for (const p of ['/../package.json', '/%2e%2e/package.json', '/..%2fpackage.json', '/media/../library.db', '/media/%2e%2e%2flibrary.db']) assert.equal((await raw(p))[0], 404, p);
});

test('a link: the page says which picture, but never one on your own network', async () => {
  const { readPage } = await import('../server/incoming.mjs');
  const page = readPage(`<title>x</title><meta content="A &amp; B" property="og:title"><meta property='og:image' content='/pic.png'><meta name="description" content="It's here">`, 'https://a.example/post/1');
  assert.deepEqual(page, { title: 'A & B', description: "It's here", media: ['https://a.example/pic.png'] });
  assert.deepEqual(readPage('<meta property="og:image" content="http://192.168.1.1/x.png">', 'https://a.example/').media, []);
  assert.match((await api('POST', '/save-link', { library: lib, url: 'javascript:alert(1)' })).error, /look like a link/);
  assert.equal((await api('POST', '/save-link', { library: lib, url: 'https://x.com/a/status/123' })).ask, 'x');
});

test('a snapshot is a full copy', async () => {
  const { file } = await api('POST', '/snapshot');
  assert.ok(fs.statSync(file).size > 10000);
});
