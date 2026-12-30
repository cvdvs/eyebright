// The sample library: small scenes drawn by code (samples/build.mjs), most of them labeled,
// a few left for practice, and one brief worked through with them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mediaFile } from './home.mjs';
import { now, one, run, together, uid } from './db.mjs';
import { addCollection, addLibrary, addPicture, check, label, library, removeLibrary, saveBrief, setLook, tag } from './pictures.mjs';

const FROM = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'samples');

const samples = () => JSON.parse(fs.readFileSync(path.join(FROM, 'samples.json'), 'utf8'));
export const sampleLibrary = () => one(`SELECT * FROM libraries WHERE sample = 1`) || null;
// The app's own answer to a practice picture.
export const answerTo = (s) => (s.library_id === sampleLibrary()?.id && samples().pictures.find((x) => x.file === s.original_name)?.answer) || null;
export function loadSamples() {
  const have = sampleLibrary();
  if (have) return have;
  const { pictures, brief } = samples(), made = [], ids = {};
  try {
    return together(() => {
      const lib = addLibrary('Sample library', 1), start = now();
      pictures.forEach((s, i) => {
        const id = uid(), file_ext = path.extname(s.file).slice(1), to = mediaFile({ id, file_ext });
        fs.copyFileSync(path.join(FROM, s.file), to); made.push(to); ids[s.file] = id;
        addPicture({ id, library_id: lib.id, file_ext, title: s.title, description: s.description, original_name: s.file, width: s.width, height: s.height, file_size: fs.statSync(to).size,
          collection: s.collection && addCollection(lib.id, s.collection).id, created_at: start - i * 1000 });
        for (const t of s.tags) tag(id, t);
        for (const t of s.techniques) label(id, { technique: t.id, carrier: t.carrier, confidence: t.confidence, source: 'sample' });
        if (s.plain) check(id, { found: 0, note: s.plain, source: 'sample' });
        setLook(id, s.look, 'sample');
      });
      saveBrief({ ...brief, scope: lib.name, paths: brief.paths.map((p) => ({ ...p, refs: p.refs.map((f) => ids[f]) })), source: 'sample' });
      return library(lib.id);
    });
  } catch (err) { made.forEach((f) => fs.rmSync(f, { force: true })); throw err; }
}
export function dropSamples() {
  const lib = sampleLibrary();
  if (!lib) return;
  removeLibrary(lib.id, { keepFiles: false });
  run(`DELETE FROM briefs WHERE source = 'sample'`);
}
