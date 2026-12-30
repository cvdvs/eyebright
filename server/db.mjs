// The database: one SQLite file in your Eyebright folder, opened with Node's own SQLite.
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { HOME } from './home.mjs';
import { LOOKS, taxonomy } from './taxonomy.mjs';

export const db = new DatabaseSync(path.join(HOME, 'library.db'));
db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;`);
db.exec('PRAGMA busy_timeout = 15000'); // the app and Claude can write at the same time: wait, don't fail

db.exec(`
CREATE TABLE IF NOT EXISTS libraries (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, position INTEGER DEFAULT 0,
  sample INTEGER NOT NULL DEFAULT 0,        -- the pictures that come with the app; they don't count as found
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS saves (
  id TEXT PRIMARY KEY,
  library_id TEXT NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'image',       -- image | video
  file_ext TEXT NOT NULL,
  has_thumb INTEGER NOT NULL DEFAULT 0, has_strip INTEGER NOT NULL DEFAULT 0,
  title TEXT, description TEXT, notes TEXT,
  source_url TEXT, source_text TEXT,        -- where it came from, and what that page said
  original_name TEXT,                       -- the name it came with: a file name or a page title
  width INTEGER, height INTEGER, file_size INTEGER, palette TEXT,
  content_hash TEXT,
  viewed_at INTEGER, deleted_at INTEGER, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS saves_by_library ON saves (library_id, created_at DESC);
CREATE INDEX IF NOT EXISTS saves_by_hash ON saves (content_hash);

CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY, library_id TEXT NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
  name TEXT NOT NULL, position INTEGER DEFAULT 0, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS collection_items (
  collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE,
  added_at INTEGER NOT NULL, PRIMARY KEY (collection_id, save_id)
);
CREATE INDEX IF NOT EXISTS items_by_save ON collection_items (save_id);

CREATE TABLE IF NOT EXISTS save_tags (
  save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE,
  name TEXT NOT NULL, PRIMARY KEY (save_id, name)
);
CREATE INDEX IF NOT EXISTS tags_by_name ON save_tags (name);

-- Which technique a picture uses, what carries it, and who said so. A label you take
-- off stays here as "rejected", so the history is kept and Claude won't add it again.
CREATE TABLE IF NOT EXISTS save_techniques (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  save_id TEXT NOT NULL REFERENCES saves(id) ON DELETE CASCADE,
  technique_id TEXT NOT NULL, operation_id TEXT NOT NULL, domain_id TEXT NOT NULL,
  carrier TEXT, confidence REAL,
  source TEXT NOT NULL,                     -- you | claude
  status TEXT NOT NULL DEFAULT 'active',    -- active | rejected
  taxonomy_version TEXT, created_at INTEGER NOT NULL, updated_at INTEGER
);
CREATE INDEX IF NOT EXISTS labels_by_save ON save_techniques (save_id);
CREATE INDEX IF NOT EXISTS labels_by_technique ON save_techniques (technique_id, status);

-- One row per picture somebody has looked at, also when no technique was found:
-- "nothing here" is an answer, "never looked" isn't.
CREATE TABLE IF NOT EXISTS checks (
  save_id TEXT PRIMARY KEY REFERENCES saves(id) ON DELETE CASCADE,
  found INTEGER NOT NULL, note TEXT, source TEXT NOT NULL, checked_at INTEGER NOT NULL
);

-- How a picture looks, each field from a fixed list, so they work as filters.
CREATE TABLE IF NOT EXISTS save_looks (
  save_id TEXT PRIMARY KEY REFERENCES saves(id) ON DELETE CASCADE,
  medium TEXT, angle TEXT, framing TEXT, lighting TEXT, source TEXT NOT NULL, updated_at INTEGER NOT NULL
);

-- A brief worked through the taxonomy, kept so the path can be read again.
CREATE TABLE IF NOT EXISTS briefs (
  id TEXT PRIMARY KEY, brief TEXT NOT NULL, reading TEXT, scope TEXT,
  paths TEXT NOT NULL,                      -- [{technique, operation, domain, why, refs: [save id]}]
  considered TEXT NOT NULL DEFAULT '[]',    -- [{technique, why_not}]
  outcome TEXT, source TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER
);

CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT);

CREATE VIRTUAL TABLE IF NOT EXISTS saves_fts USING fts5(
  save_id UNINDEXED, title, description, notes, tags, techniques, source,
  tokenize = 'unicode61 remove_diacritics 2'
);
`);

const prepared = new Map();
export const q = (sql) => { let s = prepared.get(sql); if (!s) { s = db.prepare(sql); prepared.set(sql, s); } return s; };
export const all = (sql, ...a) => q(sql).all(...a);
export const one = (sql, ...a) => q(sql).get(...a);
export const run = (sql, ...a) => q(sql).run(...a);

let depth = 0;
export function together(fn) {
  if (depth) return fn();
  db.exec('BEGIN IMMEDIATE'); depth = 1;
  try { const out = fn(); db.exec('COMMIT'); return out; } catch (err) { db.exec('ROLLBACK'); throw err; } finally { depth = 0; }
}

export const now = () => Date.now();
export const uid = () => crypto.randomUUID();
export const json = (s, or) => { try { return JSON.parse(s) ?? or; } catch { return or; } };

export const setting = (k, or = null) => one(`SELECT v FROM settings WHERE k = ?`, k)?.v ?? or;
export const setSetting = (k, v) => run(`INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v`, k, String(v));

// Everything searchable about one picture, techniques by name and with what carries them.
export function reindex(id) {
  run(`DELETE FROM saves_fts WHERE save_id = ?`, id);
  const s = one(`SELECT * FROM saves WHERE id = ?`, id);
  if (!s) return;
  const t = taxonomy(), look = one(`SELECT * FROM save_looks WHERE save_id = ?`, id) || {};
  const words = [
    ...all(`SELECT technique_id, carrier FROM save_techniques WHERE save_id = ? AND status = 'active'`, id).map((l) => `${t.techniques.get(l.technique_id)?.name || l.technique_id} ${l.carrier || ''}`),
    ...LOOKS.filter((k) => look[k]).map((k) => t.raw.scene_fields[k].values.find((v) => v.id === look[k])?.label || look[k])
  ];
  run(`INSERT INTO saves_fts (save_id, title, description, notes, tags, techniques, source) VALUES (?,?,?,?,?,?,?)`,
    id, s.title || '', s.description || '', s.notes || '', all(`SELECT name FROM save_tags WHERE save_id = ?`, id).map((r) => r.name).join(' '), words.join(' · '), [s.source_url, s.source_text, s.original_name].filter(Boolean).join(' '));
}
export const matchOf = (text) => text.trim().split(/\s+/).map((w) => `"${w.replace(/"/g, '')}"*`).join(' ');
