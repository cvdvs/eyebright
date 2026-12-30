import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HOME = process.env.EYEBRIGHT_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'eyebright-samples-'));
const { answerTo, dropSamples, loadSamples, sampleLibrary } = await import('../server/samples.mjs');
const { taxonomy } = await import('../server/taxonomy.mjs');
const { db } = await import('../server/db.mjs');
const { addLibrary, addPicture, briefs, collections, guide, libraries, picture, pictures, removeLibrary, saveBrief } = await import('../server/pictures.mjs');
const media = () => fs.readdirSync(path.join(HOME, 'media'));
after(() => { db.close(); fs.rmSync(HOME, { recursive: true, force: true }); }); // Windows won't delete an open file

test('the samples come labeled, with a few left to practice on', () => {
  const lib = loadSamples(), all = pictures({ library: lib.id }), first = picture(all.items[0].id);
  assert.equal(all.total, 27);
  assert.equal(media().length, 27);
  const practice = pictures({ library: lib.id, tab: 'unlabeled' }).items.map((x) => answerTo(picture(x.id)));
  assert.equal(practice.length, 4);
  for (const a of practice) assert.ok(taxonomy().techniques.has(a.id) && a.carrier, a?.id);
  assert.equal(answerTo(first), null);
  assert.deepEqual([first.title, first.labels[0].technique_id, first.labels[0].source, first.look.lighting], ['One window still lit', 'pop-out', 'sample', 'night']);
  const [plain] = pictures({ library: lib.id, tab: 'plain' }).items;
  assert.match(picture(plain.id).check.note, /evenly lit/);
  for (const c of collections(lib.id)) assert.ok(c.count > 3, c.name);
  for (const { id } of all.items) { const s = picture(id); assert.ok(s.description && s.tags.length > 1 && s.width <= 640 && s.look.medium, s.title); }
  assert.equal(loadSamples().id, lib.id, 'loading twice changes nothing');
});
test('the sample brief points at sample pictures', () => {
  const [b] = briefs();
  assert.equal(b.source, 'sample');
  assert.deepEqual(b.paths.map((p) => p.refs.length), [1, 1]);
});
test('they stand in for your pictures until you have one', () => {
  assert.equal(pictures({ library: 'all' }).total, 27);
  assert.ok(guide().counts.chiaroscuro);
  const mine = addLibrary('Mine');
  addPicture({ id: 'mine', library_id: mine.id, file_ext: 'png' });
  assert.deepEqual(pictures({ library: 'all' }).items.map((s) => s.id), ['mine']);
  assert.deepEqual(guide().counts, {});
  assert.throws(() => removeLibrary(mine.id), /only library/);
});
test('removing them leaves your own things alone', () => {
  saveBrief({ brief: 'My own' });
  dropSamples();
  assert.equal(sampleLibrary(), null);
  assert.deepEqual(libraries().map((l) => l.name), ['Mine']);
  assert.deepEqual(briefs().map((b) => b.brief), ['My own']);
  assert.deepEqual(media(), []);
});
