// What you can do with pictures, labels and briefs. The app's pages and Claude's connector
// both go through here, so the same rules hold for both.
import fs from 'node:fs';
import path from 'node:path';
import { DIRS, mediaFile, stripFile, thumbFile } from './home.mjs';
import { all, json, matchOf, now, one, q, reindex, run, together, uid } from './db.mjs';
import { LOOKS, MOST, findPath, findTechnique, suggest, taxonomy } from './taxonomy.mjs';

export class Refused extends Error {} // something the person or Claude can fix; its message is shown

const need = (row, what) => { if (!row) throw new Refused(`That ${what} isn't here any more.`); return row; };
const clean = (s, most = 400) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, most);

// ---------- libraries ----------
const CHECKED = `EXISTS (SELECT 1 FROM checks k WHERE k.save_id = s.id)`;
export function libraries() {
  const rows = all(`SELECT l.*, COUNT(s.id) AS count, COALESCE(SUM(${CHECKED}), 0) AS checked, MAX(s.created_at) AS newest
    FROM libraries l LEFT JOIN saves s ON s.library_id = l.id AND s.deleted_at IS NULL GROUP BY l.id ORDER BY l.sample, l.position, l.created_at`);
  return rows.map((l) => ({
    ...l,
    covers: all(`SELECT id FROM saves WHERE library_id = ? AND deleted_at IS NULL AND has_thumb = 1 ORDER BY created_at DESC LIMIT 4`, l.id).map((r) => r.id),
    collections: all(`SELECT name FROM collections WHERE library_id = ? ORDER BY position, created_at LIMIT 6`, l.id).map((r) => r.name)
  }));
}
export const library = (id) => need(one(`SELECT * FROM libraries WHERE id = ?`, id), 'library');
export function addLibrary(name, sample = 0) {
  const id = `library_${uid().slice(0, 12)}`, position = (one(`SELECT MAX(position) p FROM libraries`).p ?? 0) + 1;
  run(`INSERT INTO libraries (id, name, position, sample, created_at) VALUES (?,?,?,?,?)`, id, clean(name, 80) || 'New library', position, sample, now());
  return library(id);
}
export function renameLibrary(id, name) { if (clean(name, 80)) run(`UPDATE libraries SET name = ? WHERE id = ?`, clean(name, 80), id); return library(id); }
// The rows go; the picture files move to the trash folder, where you can still get them back by hand.
export function removeLibrary(id, { keepFiles = true } = {}) {
  if (!library(id).sample && one(`SELECT COUNT(*) n FROM libraries WHERE sample = 0`).n < 2) throw new Refused('This is your only library. Make another one first.');
  const gone = all(`SELECT * FROM saves WHERE library_id = ?`, id);
  together(() => { for (const s of gone) run(`DELETE FROM saves_fts WHERE save_id = ?`, s.id); run(`DELETE FROM libraries WHERE id = ?`, id); });
  gone.forEach(keepFiles ? stash : dropFiles);
  return { removed: gone.length };
}

const dropFiles = (s) => { for (const f of [mediaFile(s), thumbFile(s.id), stripFile(s.id)]) fs.rmSync(f, { force: true }); };
function stash(s) {
  for (const f of [mediaFile(s), thumbFile(s.id)]) { try { if (fs.existsSync(f)) fs.renameSync(f, path.join(DIRS.trash, path.basename(f))); } catch { /* it stays where it was */ } }
  fs.rm(stripFile(s.id), { force: true }, () => {});
}

// Everything means your own pictures. The samples stand in for them until you have some.
const own = () => `sample = ${one(`SELECT 1 FROM saves s JOIN libraries l ON l.id = s.library_id WHERE l.sample = 0 LIMIT 1`) ? 0 : 1}`;

// ---------- pictures ----------
const COLS = ['id', 'library_id', 'kind', 'file_ext', 'has_thumb', 'has_strip', 'title', 'original_name', 'width', 'height', 'palette', 'created_at', 'deleted_at'].map((c) => `s.${c}`).join(', ');
const OPS = `(SELECT group_concat(operation_id) FROM save_techniques t WHERE t.save_id = s.id AND t.status = 'active') AS ops`;
const shape = (r) => ({ ...r, palette: json(r.palette, []), ops: r.ops ? r.ops.split(',') : [], checked: !!r.checked });

function where(o) {
  const w = [], a = [];
  const add = (sql, ...v) => { w.push(sql); a.push(...v); };
  if (o.library && o.library !== 'all') add('s.library_id = ?', o.library);
  else add(`s.library_id IN (SELECT id FROM libraries WHERE ${own()})`);
  add(o.tab === 'trash' ? 's.deleted_at IS NOT NULL' : 's.deleted_at IS NULL');
  if (o.tab === 'loose') add('NOT EXISTS (SELECT 1 FROM collection_items i WHERE i.save_id = s.id)');
  if (o.tab === 'unlabeled') add(`NOT ${CHECKED}`);
  if (o.tab === 'plain') add(`EXISTS (SELECT 1 FROM checks k WHERE k.save_id = s.id AND k.found = 0)`);
  if (o.collection) add('EXISTS (SELECT 1 FROM collection_items i WHERE i.save_id = s.id AND i.collection_id = ?)', o.collection);
  if (o.technique) add(`EXISTS (SELECT 1 FROM save_techniques t WHERE t.save_id = s.id AND t.status = 'active' AND t.technique_id = ?)`, o.technique);
  if (o.operation) add(`EXISTS (SELECT 1 FROM save_techniques t WHERE t.save_id = s.id AND t.status = 'active' AND t.operation_id = ?)`, o.operation);
  if (o.tag) add('EXISTS (SELECT 1 FROM save_tags g WHERE g.save_id = s.id AND g.name = ?)', o.tag);
  if (o.kind) add('s.kind = ?', o.kind);
  for (const k of LOOKS) if (o[k]) add(`EXISTS (SELECT 1 FROM save_looks l WHERE l.save_id = s.id AND l.${k} = ?)`, o[k]);
  if (o.q?.trim()) add('s.id IN (SELECT save_id FROM saves_fts WHERE saves_fts MATCH ?)', matchOf(o.q));
  return [w.join(' AND '), a];
}
export function pictures(o = {}) {
  const [w, a] = where(o), order = o.sort === 'oldest' ? 's.created_at ASC' : 's.created_at DESC';
  const limit = Math.min(Number(o.limit) || 5000, 20000), offset = Number(o.offset) || 0;
  return {
    total: one(`SELECT COUNT(*) n FROM saves s WHERE ${w}`, ...a).n,
    items: all(`SELECT ${COLS}, ${OPS}, ${CHECKED} AS checked FROM saves s WHERE ${w} ORDER BY ${order}, s.id LIMIT ? OFFSET ?`, ...a, limit, offset).map(shape)
  };
}

export const save = (id) => need(one(`SELECT * FROM saves WHERE id = ?`, id), 'picture');
export function picture(id) {
  const s = save(id);
  return {
    ...s, palette: json(s.palette, []),
    library: library(s.library_id).name,
    collections: all(`SELECT c.id, c.name FROM collections c JOIN collection_items i ON i.collection_id = c.id WHERE i.save_id = ? ORDER BY c.name`, id),
    tags: all(`SELECT name FROM save_tags WHERE save_id = ? ORDER BY name`, id).map((r) => r.name),
    labels: labels(id),
    look: one(`SELECT medium, angle, framing, lighting, source FROM save_looks WHERE save_id = ?`, id) || {},
    check: one(`SELECT found, note, source, checked_at FROM checks WHERE save_id = ?`, id) || null
  };
}
export function addPicture(s) {
  const row = { id: uid(), kind: 'image', title: null, source_url: null, source_text: null, original_name: null, width: null, height: null, file_size: null, content_hash: null, palette: null, description: null, notes: null, created_at: now(), ...s };
  run(`INSERT INTO saves (id, library_id, kind, file_ext, title, source_url, source_text, original_name, width, height, file_size, content_hash, palette, description, notes, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    row.id, row.library_id, row.kind, row.file_ext, row.title, row.source_url, row.source_text, row.original_name, row.width, row.height, row.file_size, row.content_hash, row.palette, row.description, row.notes, row.created_at);
  if (s.collection) collect(row.id, s.collection);
  reindex(row.id);
  return save(row.id);
}
export function edit(id, o) {
  const s = save(id), set = (k, v) => run(`UPDATE saves SET ${k} = ? WHERE id = ?`, v, id);
  for (const k of ['title', 'description', 'notes', 'source_url']) if (o[k] !== undefined) set(k, String(o[k] ?? '').trim().slice(0, 8000) || null);
  for (const k of ['width', 'height']) if (Number(o[k]) > 0) set(k, Math.round(o[k]));
  if (Array.isArray(o.palette)) set('palette', JSON.stringify(o.palette.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8)));
  if (o.library_id && o.library_id !== s.library_id) { library(o.library_id); together(() => { run(`DELETE FROM collection_items WHERE save_id = ?`, id); set('library_id', o.library_id); }); }
  reindex(id);
  return picture(id);
}
export const seen = (id) => run(`UPDATE saves SET viewed_at = ? WHERE id = ?`, now(), id);
export const trash = (id) => run(`UPDATE saves SET deleted_at = ? WHERE id = ?`, now(), id);
export const restore = (id) => run(`UPDATE saves SET deleted_at = NULL WHERE id = ?`, id);
export function removeForever(id) {
  const s = save(id);
  if (!s.deleted_at) throw new Refused('Put the picture in the trash first.');
  together(() => { run(`DELETE FROM saves_fts WHERE save_id = ?`, id); run(`DELETE FROM saves WHERE id = ?`, id); });
  dropFiles(s);
}

// ---------- collections and tags ----------
export const collections = (libraryId) => all(`SELECT c.*, (SELECT COUNT(*) FROM collection_items i JOIN saves s ON s.id = i.save_id WHERE i.collection_id = c.id AND s.deleted_at IS NULL) AS count
  FROM collections c WHERE c.library_id = ? ORDER BY c.position, c.created_at`, libraryId);
export function addCollection(libraryId, name) {
  library(libraryId);
  const label = clean(name, 80) || 'New collection', same = one(`SELECT * FROM collections WHERE library_id = ? AND name = ? COLLATE NOCASE`, libraryId, label);
  if (same) return same;
  const id = uid();
  run(`INSERT INTO collections (id, library_id, name, position, created_at) VALUES (?,?,?,?,?)`, id, libraryId, label, (one(`SELECT MAX(position) p FROM collections WHERE library_id = ?`, libraryId).p ?? 0) + 1, now());
  return one(`SELECT * FROM collections WHERE id = ?`, id);
}
export const renameCollection = (id, name) => { if (clean(name, 80)) run(`UPDATE collections SET name = ? WHERE id = ?`, clean(name, 80), id); return one(`SELECT * FROM collections WHERE id = ?`, id); };
export const removeCollection = (id) => run(`DELETE FROM collections WHERE id = ?`, id); // the pictures stay
export function collect(id, collectionId) {
  const c = need(one(`SELECT * FROM collections WHERE id = ?`, collectionId), 'collection');
  if (save(id).library_id !== c.library_id) throw new Refused('That collection is in another library.');
  run(`INSERT OR IGNORE INTO collection_items (collection_id, save_id, added_at) VALUES (?,?,?)`, collectionId, id, now());
}
export const uncollect = (id, collectionId) => run(`DELETE FROM collection_items WHERE collection_id = ? AND save_id = ?`, collectionId, id);

export const tags = (libraryId) => all(`SELECT g.name, COUNT(*) AS count FROM save_tags g JOIN saves s ON s.id = g.save_id JOIN libraries l ON l.id = s.library_id
  WHERE ${libraryId ? 's.library_id = ?' : own()} AND s.deleted_at IS NULL GROUP BY g.name ORDER BY count DESC, g.name LIMIT 60`, ...(libraryId ? [libraryId] : []));
export function tag(id, name) {
  const t = clean(name, 40).replace(/^#+/, '').toLowerCase();
  if (t) { save(id); run(`INSERT OR IGNORE INTO save_tags (save_id, name) VALUES (?,?)`, id, t); reindex(id); }
}
export const untag = (id, name) => { run(`DELETE FROM save_tags WHERE save_id = ? AND name = ?`, id, name); reindex(id); };

// ---------- labels: which technique, and what carries it ----------
const withName = (l) => ({ ...l, name: taxonomy().techniques.get(l.technique_id)?.name || l.technique_id });
export const labels = (id) => all(`SELECT id, technique_id, operation_id, domain_id, carrier, confidence, source, created_at FROM save_techniques WHERE save_id = ? AND status = 'active' ORDER BY confidence DESC, id`, id).map(withName);

export function label(id, { technique, path: p, carrier, confidence, source = 'you' }) {
  save(id);
  const t = findTechnique(technique);
  if (!t) throw new Refused(`There's no technique called "${technique}".${suggest(technique).length ? ` Close ones: ${suggest(technique).join(', ')}.` : ''}`);
  const way = findPath(t, p);
  if (!way) throw new Refused(`${t.name} doesn't work through "${p}". It can be ${t.paths.map((x) => `${x.operation}/${x.domain}`).join(' or ')}.`);
  const have = labels(id), same = have.find((l) => l.technique_id === t.id);
  if (same?.source === 'you' && source !== 'you') return have; // your own label stands
  if (!same && have.length >= MOST) throw new Refused(`A picture holds ${MOST} techniques at most. Take one off first.`);
  const sure = source === 'you' ? 1 : Number(confidence);
  if (source !== 'you' && !(sure >= 0.5 && sure <= 0.9)) throw new Refused(`${t.name}: confidence goes from 0.5 to 0.9. Under 0.5, leave the technique out.`);
  if (source !== 'you' && one(`SELECT 1 FROM save_techniques WHERE save_id = ? AND technique_id = ? AND status = 'rejected' AND source = 'claude'`, id, t.id)) throw new Refused(`${t.name} was taken off this picture before, so it stays off.`);
  together(() => {
    if (same) run(`UPDATE save_techniques SET operation_id = ?, domain_id = ?, carrier = ?, confidence = ?, source = ?, updated_at = ? WHERE id = ?`, way.operation, way.domain, clean(carrier) || same.carrier, sure, source, now(), same.id);
    else run(`INSERT INTO save_techniques (save_id, technique_id, operation_id, domain_id, carrier, confidence, source, taxonomy_version, created_at) VALUES (?,?,?,?,?,?,?,?,?)`, id, t.id, way.operation, way.domain, clean(carrier) || null, sure, source, taxonomy().version, now());
    check(id, { found: 1, source });
  });
  reindex(id);
  return labels(id);
}
export function editLabel(labelId, { carrier, path: p }) {
  const l = need(one(`SELECT * FROM save_techniques WHERE id = ?`, labelId), 'label');
  if (carrier !== undefined) run(`UPDATE save_techniques SET carrier = ?, updated_at = ? WHERE id = ?`, clean(carrier) || null, now(), labelId);
  const way = p && findPath(findTechnique(l.technique_id), p);
  if (way) run(`UPDATE save_techniques SET operation_id = ?, domain_id = ?, updated_at = ? WHERE id = ?`, way.operation, way.domain, now(), labelId);
  reindex(l.save_id);
  return labels(l.save_id);
}
export function unlabel(labelId) {
  const l = need(one(`SELECT * FROM save_techniques WHERE id = ?`, labelId), 'label');
  run(`UPDATE save_techniques SET status = 'rejected', updated_at = ? WHERE id = ?`, now(), labelId);
  if (!labels(l.save_id).length) run(`DELETE FROM checks WHERE save_id = ?`, l.save_id); // back to "not looked at yet"
  reindex(l.save_id);
  return labels(l.save_id);
}
export const check = (id, { found = 0, note = null, source = 'you' } = {}) => run(`INSERT INTO checks (save_id, found, note, source, checked_at) VALUES (?,?,?,?,?)
  ON CONFLICT (save_id) DO UPDATE SET found = excluded.found, note = excluded.note, source = excluded.source, checked_at = excluded.checked_at`, id, found ? 1 : 0, clean(note) || null, source, now());
export const uncheck = (id) => run(`DELETE FROM checks WHERE save_id = ?`, id);

export function setLook(id, o, source = 'you') {
  save(id);
  const fields = taxonomy().raw.scene_fields, next = { ...(one(`SELECT * FROM save_looks WHERE save_id = ?`, id) || {}) };
  for (const k of LOOKS) {
    if (o[k] === undefined) continue;
    if (o[k] && !fields[k].values.some((v) => v.id === o[k])) throw new Refused(`${k}: "${o[k]}" isn't on its list. The list: ${fields[k].values.map((v) => v.id).join(', ')}.`);
    next[k] = o[k] || null;
  }
  run(`INSERT OR REPLACE INTO save_looks (save_id, medium, angle, framing, lighting, source, updated_at) VALUES (?,?,?,?,?,?,?)`, id, ...LOOKS.map((k) => next[k] ?? null), source, now());
  reindex(id);
}

// ---------- the field guide ----------
// Counts for each technique and look, and the clearest pictures for each technique.
export function guide(libraryId = null) {
  const which = libraryId ? 's.library_id = ?' : own(), a = libraryId ? [libraryId] : [];
  const from = `FROM save_techniques t JOIN saves s ON s.id = t.save_id JOIN libraries l ON l.id = s.library_id WHERE t.status = 'active' AND s.deleted_at IS NULL`;
  const counts = Object.fromEntries(all(`SELECT t.technique_id id, COUNT(DISTINCT s.id) n ${from} AND ${which} GROUP BY t.technique_id`, ...a).map((r) => [r.id, r.n]));
  const operations = Object.fromEntries(all(`SELECT t.operation_id id, COUNT(DISTINCT s.id) n ${from} AND ${which} GROUP BY t.operation_id`, ...a).map((r) => [r.id, r.n]));
  const looks = {};
  for (const k of LOOKS) looks[k] = Object.fromEntries(all(`SELECT k.${k} id, COUNT(*) n FROM save_looks k JOIN saves s ON s.id = k.save_id JOIN libraries l ON l.id = s.library_id WHERE s.deleted_at IS NULL AND k.${k} IS NOT NULL AND ${which} GROUP BY k.${k}`, ...a).map((r) => [r.id, r.n]));
  return { counts, operations, looks };
}
// Your own pictures first, then the samples; the surest first in each.
export const examples = (techniqueId, limit = 60) => all(`SELECT ${COLS}, ${OPS}, 1 AS checked, l.name AS library, l.sample, t.carrier, t.confidence, t.source AS said
  FROM save_techniques t JOIN saves s ON s.id = t.save_id JOIN libraries l ON l.id = s.library_id
  WHERE t.status = 'active' AND s.deleted_at IS NULL AND t.technique_id = ? ORDER BY l.sample, (t.source = 'you') DESC, t.confidence DESC, s.created_at DESC LIMIT ?`, techniqueId, limit).map(shape);

// ---------- briefs ----------
const readBrief = (b) => ({ ...b, paths: json(b.paths, []), considered: json(b.considered, []) });
export const briefs = () => all(`SELECT * FROM briefs ORDER BY COALESCE(updated_at, created_at) DESC`).map(readBrief);
export function brief(id) {
  const b = readBrief(need(one(`SELECT * FROM briefs WHERE id = ?`, id), 'brief'));
  const ids = [...new Set(b.paths.flatMap((p) => p.refs))];
  for (const p of b.paths) p.carriers = Object.fromEntries(p.refs.map((r) => [r, labels(r).find((l) => l.technique_id === p.technique)?.carrier]));
  return { ...b, pictures: ids.map((i) => q(`SELECT ${COLS}, ${OPS}, 1 AS checked FROM saves s WHERE s.id = ?`).get(i)).filter(Boolean).map(shape) };
}
export function saveBrief({ id, brief: text, reading, scope, paths = [], considered = [], outcome, source = 'you' }) {
  if (!clean(text)) throw new Refused('Write the brief first, even one line.');
  const chosen = paths.map((p) => {
    const t = findTechnique(p.technique);
    if (!t) throw new Refused(`There's no technique called "${p.technique}".`);
    const way = findPath(t, p.operation && p.domain ? `${p.operation}/${p.domain}` : p.operation) || t.paths[0];
    return { technique: t.id, ...way, why: clean(p.why, 1000), refs: (p.refs || []).filter((r) => one(`SELECT 1 FROM saves WHERE id = ?`, r)) };
  });
  const dropped = considered.map((c) => ({ technique: findTechnique(c.technique)?.id || clean(c.technique, 60), why_not: clean(c.why_not, 1000) }));
  const row = [String(text).trim().slice(0, 8000), clean(reading, 1000) || null, clean(scope, 200) || null, JSON.stringify(chosen), JSON.stringify(dropped), String(outcome || '').trim().slice(0, 8000) || null];
  if (id) { need(one(`SELECT 1 FROM briefs WHERE id = ?`, id), 'brief'); run(`UPDATE briefs SET brief = ?, reading = ?, scope = ?, paths = ?, considered = ?, outcome = ?, updated_at = ? WHERE id = ?`, ...row, now(), id); return brief(id); }
  const fresh = uid();
  run(`INSERT INTO briefs (brief, reading, scope, paths, considered, outcome, id, source, created_at) VALUES (?,?,?,?,?,?,?,?,?)`, ...row, fresh, source, now());
  return brief(fresh);
}
export const removeBrief = (id) => run(`DELETE FROM briefs WHERE id = ?`, id);

// ---------- copy for Claude ----------
// First a line the connector opens as a scope, then one line per picture with a file Claude
// can also open directly: the picture, or a video's six moments.
const LINES = 60;
const readable = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
export function fileToShow(s) {
  const first = s.kind === 'video' ? [stripFile(s.id), thumbFile(s.id)] : readable.includes(s.file_ext) ? [mediaFile(s)] : [thumbFile(s.id)];
  return first.find((f) => fs.existsSync(f)) || mediaFile(s);
}
export const nameOf = (s) => clean(s.title, 80) || clean(s.original_name, 80).replace(/\.\w{2,4}$/, '').replace(/[_-]+/g, ' ') || 'untitled';
export function copyText({ ids, collection, library: lib, brief: briefId }) {
  const list = (rows) => [...rows.slice(0, LINES).map((s) => `- ${nameOf(s)}${s.kind === 'video' ? ' (video)' : ''}: ${fileToShow(s)}`), ...(rows.length > LINES ? [`…and ${rows.length - LINES} more, which the eyebright connector shows.`] : [])];
  const count = (n) => `${n} picture${n === 1 ? '' : 's'} from Eyebright`;
  if (briefId) {
    const b = brief(briefId), t = taxonomy();
    return { count: b.pictures.length, text: [`A brief from Eyebright: ${b.brief}`, ...(b.reading ? [`What the viewer has to do: ${b.reading}`] : []),
      ...b.paths.flatMap((p) => { const x = t.techniques.get(p.technique); return ['', `${x?.name || p.technique} (${p.operation} through ${p.domain})${p.why ? `: ${p.why}` : ''}`, ...(x ? [`  It works when: ${x.use_when}`, `  It fails when: ${x.fails_when}`] : []), ...list(b.pictures.filter((s) => p.refs.includes(s.id)).map((s) => save(s.id)))]; })].join('\n') };
  }
  if (collection || lib) {
    const c = collection ? need(one(`SELECT c.*, l.name lib FROM collections c JOIN libraries l ON l.id = c.library_id WHERE c.id = ?`, collection), 'collection') : library(lib);
    const rows = collection ? all(`SELECT s.* FROM saves s JOIN collection_items i ON i.save_id = s.id WHERE i.collection_id = ? AND s.deleted_at IS NULL ORDER BY i.added_at DESC`, collection) : all(`SELECT * FROM saves WHERE library_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`, lib);
    return { count: rows.length, name: c.name, text: [`eb-${collection ? 'collection' : 'library'}:${c.id} — “${c.name}”${c.lib ? ` (${c.lib})` : ''}, ${count(rows.length)}`, ...list(rows)].join('\n') };
  }
  const rows = (ids || []).slice(0, 500).map((i) => one(`SELECT * FROM saves WHERE id = ? AND deleted_at IS NULL`, i)).filter(Boolean);
  if (!rows.length) throw new Refused('Nothing is selected.');
  return { count: rows.length, text: [`eb:${rows.map((s) => s.id.slice(0, 13)).join(',')} — ${count(rows.length)}`, ...list(rows)].join('\n') };
}
