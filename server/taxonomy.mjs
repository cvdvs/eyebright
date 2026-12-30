// The taxonomy of visual techniques is one JSON file. This loads it and answers the
// questions the app and Claude's connector ask of it. Put your own taxonomy.json in
// your Eyebright folder to use a version you've changed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOME } from './home.mjs';

const SHIPPED = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'taxonomy', 'taxonomy.json');
const OWN = path.join(HOME, 'taxonomy.json');

export const LOOKS = ['medium', 'angle', 'framing', 'lighting'];
export const MOST = 3; // techniques per picture

let cache = null, stamp = '';
export function taxonomy() {
  const file = fs.existsSync(OWN) ? OWN : SHIPPED;
  const now = `${file}:${fs.statSync(file).mtimeMs}`;
  if (cache && now === stamp) return cache;
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  const techniques = new Map(raw.techniques.map((t) => {
    const paths = t.paths.map((p) => { const [operation, domain] = p.split('/'); return { operation, domain }; });
    return [t.id, { ...t, paths, operation: paths[0].operation, domain: paths[0].domain }];
  }));
  cache = { raw, version: raw.version, techniques, operations: new Map(raw.operations.map((o) => [o.id, o])), domains: new Map(raw.domains.map((d) => [d.id, d])) };
  stamp = now;
  return cache;
}

const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Takes an id or a name: "Warm–cool split" finds warm-cool-split.
export function findTechnique(idOrName) {
  const key = plain(idOrName), all = taxonomy().techniques;
  return all.get(key) || [...all.values()].find((t) => plain(t.name) === key) || null;
}
export function suggest(idOrName, n = 3) {
  const words = plain(idOrName).split('-').filter((w) => w.length > 2);
  return [...taxonomy().techniques.values()].map((t) => [t.id, words.filter((w) => t.id.includes(w)).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
}

// "differentiate/feature", or just "differentiate". Falls back to the technique's main path
// and returns null when the technique can't be read that way.
export function findPath(technique, text) {
  if (!text) return technique.paths[0];
  const [operation, domain] = String(text).toLowerCase().split('/').map((s) => s.trim());
  return technique.paths.find((p) => p.operation === operation && (!domain || p.domain === domain)) || null;
}

export function checkTaxonomy() {
  const t = taxonomy(), wrong = [];
  for (const x of t.raw.techniques) {
    for (const f of ['id', 'name', 'paths', 'definition', 'why', 'varies', 'spot', 'use_when', 'fails_when']) if (!x[f]?.length) wrong.push(`${x.id}: no ${f}`);
    for (const p of x.paths) { const [o, d] = p.split('/'); if (!t.operations.has(o) || !t.domains.has(d)) wrong.push(`${x.id}: unknown path ${p}`); }
    for (const r of x.related || []) if (!t.techniques.has(r)) wrong.push(`${x.id}: related to ${r}, which isn't there`);
  }
  return wrong;
}
