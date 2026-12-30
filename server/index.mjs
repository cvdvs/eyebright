// The web server: the app's pages, your pictures, and a small API between them.
// It listens on this computer only.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HOME, DIRS, stripFile, thumbFile } from './home.mjs';
import { all, db, one, run, setSetting, setting } from './db.mjs';
import { checkTaxonomy, taxonomy } from './taxonomy.mjs';
import { receive, saveLink } from './incoming.mjs';
import { answerTo, dropSamples, loadSamples, sampleLibrary } from './samples.mjs';
import * as p from './pictures.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), WEB = path.join(ROOT, 'web');
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

// Any website open in your browser can send requests to this address, so: it answers only to
// its own names and its own pages. A link from somewhere else can open the app, nothing more.
// Browsers say where a request comes from; scripts on this computer don't, and they still work.
const MORE_HOSTS = (process.env.EYEBRIGHT_HOSTS || '').toLowerCase().split(',').map((h) => h.trim()).filter(Boolean);
function welcome(req) {
  const port = req.socket.localPort, own = [`localhost:${port}`, `127.0.0.1:${port}`, ...MORE_HOSTS];
  if (!own.includes(String(req.headers.host).toLowerCase())) return false;
  const { origin, 'sec-fetch-site': site, 'sec-fetch-mode': mode } = req.headers;
  if (req.method === 'GET' && mode === 'navigate') return true;
  return origin ? own.some((h) => origin === `http://${h}` || origin === `https://${h}`) : !['cross-site', 'same-site'].includes(site);
}

// ---------- sending ----------
const TYPES = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8', woff2: 'font/woff2', ico: 'image/x-icon', webmanifest: 'application/manifest+json',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', bmp: 'image/bmp',
  mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm'
};
const PAGE_POLICY = "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";

function sendJson(req, res, body, status = 200) {
  const text = Buffer.from(JSON.stringify(body ?? { ok: true })), zip = text.length > 4000 && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  const out = zip ? zlib.gzipSync(text, { level: 4 }) : text;
  res.writeHead(status, { 'Content-Type': TYPES.json, 'Content-Length': out.length, 'Cache-Control': 'no-store', ...(zip && { 'Content-Encoding': 'gzip' }) }).end(out);
}
function sendFile(req, res, file, headers) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return sendJson(req, res, { error: 'Not found' }, 404);
    const head = { 'Content-Type': TYPES[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', ...headers };
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); // videos are read in pieces
    let from = 0, to = st.size - 1;
    if (m && (m[1] || m[2])) {
      if (m[1]) { from = Number(m[1]); if (m[2]) to = Math.min(to, Number(m[2])); } else from = Math.max(0, st.size - Number(m[2]));
      if (from > to) return res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end();
      head['Content-Range'] = `bytes ${from}-${to}/${st.size}`;
    }
    res.writeHead(head['Content-Range'] ? 206 : 200, { ...head, 'Content-Length': to - from + 1 });
    if (req.method === 'HEAD' || !st.size) return res.end();
    fs.createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res);
  });
}
async function bytes(req, most) {
  const parts = [];
  let n = 0;
  for await (const c of req) { n += c.length; if (n > most) throw new p.Refused('That is too big.'); parts.push(c); }
  return Buffer.concat(parts);
}

// ---------- the API ----------
const routes = [];
const on = (method, pattern, fn) => routes.push([method, new RegExp(`^/api${pattern.replace(/:(\w+)/g, '(?<$1>[\\w-]+)')}$`), fn]);

const home = () => ({
  version, taxonomy: taxonomy().version, folder: HOME, sample: sampleLibrary()?.id || null, libraries: p.libraries(),
  recent: all(`SELECT s.id, s.title, s.original_name, s.kind, s.has_thumb, s.library_id, s.created_at, l.name AS library FROM saves s JOIN libraries l ON l.id = s.library_id WHERE s.deleted_at IS NULL AND l.sample = 0 ORDER BY s.created_at DESC LIMIT 6`),
  trash: one(`SELECT COUNT(*) n FROM saves WHERE deleted_at IS NOT NULL`).n,
  settings: { type: setting('type', 'pixel'), theme: setting('theme', 'meadow'), x_links: setting('x_links', 'no') },
  snapshots: fs.readdirSync(DIRS.snapshots).filter((f) => f.endsWith('.db')).sort().reverse(),
  connector: { node: process.execPath, file: path.join(ROOT, 'connector', 'eyebright.mjs'), home: process.env.EYEBRIGHT_HOME ? HOME : null }
});
on('GET', '/home', home);
on('GET', '/taxonomy', () => taxonomy().raw);
on('PATCH', '/settings', ({ body }) => { for (const k of ['type', 'theme', 'x_links']) if (typeof body[k] === 'string') setSetting(k, body[k].slice(0, 40)); return home().settings; });
on('POST', '/snapshot', () => {
  const file = path.join(DIRS.snapshots, `library-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.db`);
  if (!fs.existsSync(file)) db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  return { file };
});
on('POST', '/samples', () => loadSamples());
on('DELETE', '/samples', () => dropSamples());

on('POST', '/libraries', ({ body }) => p.addLibrary(body.name));
on('PATCH', '/libraries/:id', ({ id, body }) => p.renameLibrary(id, body.name));
on('DELETE', '/libraries/:id', ({ id }) => p.removeLibrary(id));
// One library and everything there is to filter it by. "all" is every library of yours at once.
on('GET', '/libraries/:id', ({ id }) => {
  const one = id === 'all' ? null : id, count = (tab) => p.pictures({ library: id, tab, limit: 1 }).total;
  return {
    ...(one ? p.library(id) : { id, name: 'Everything' }), collections: one ? p.collections(id) : [], tags: p.tags(one), ...p.guide(one),
    total: count(), loose: one ? count('loose') : 0, unlabeled: count('unlabeled'), plain: count('plain'), trash: count('trash')
  };
});


on('POST', '/collections', ({ body }) => p.addCollection(body.library, body.name));
on('PATCH', '/collections/:id', ({ id, body }) => p.renameCollection(id, body.name));
on('DELETE', '/collections/:id', ({ id }) => { p.removeCollection(id); });

on('GET', '/saves', ({ query }) => p.pictures(query));
on('GET', '/saves/:id', ({ id }) => { const s = p.picture(id); return { ...s, answer: answerTo(s) }; });
on('PATCH', '/saves/:id', ({ id, body }) => p.edit(id, body));
on('POST', '/saves/:id/view', ({ id }) => { p.seen(id); });
on('POST', '/saves/:id/labels', ({ id, body }) => p.label(id, { technique: body.technique, path: body.path, carrier: body.carrier }));
on('PATCH', '/labels/:id', ({ id, body }) => p.editLabel(id, body));
on('DELETE', '/labels/:id', ({ id }) => p.unlabel(id));
on('PUT', '/saves/:id/check', ({ id, body }) => { p.save(id); if (body.found === false) p.check(id); else p.uncheck(id); });
on('PUT', '/saves/:id/look', ({ id, body }) => { p.setLook(id, body); });
// One change to many pictures at once.
const MANY = {
  trash: p.trash, restore: p.restore, remove: p.removeForever, collect: p.collect, uncollect: p.uncollect, tag: p.tag, untag: p.untag,
  move: (id, library_id) => p.edit(id, { library_id })
};
on('POST', '/many/:what', ({ what, body }) => {
  if (!Object.hasOwn(MANY, what)) throw new p.Refused('Unknown change.');
  const ids = (body.ids || []).filter((id) => one(`SELECT 1 FROM saves WHERE id = ?`, id));
  for (const id of ids) MANY[what](id, body.value);
  return { done: ids.length };
});
on('POST', '/trash/empty', ({ body }) => {
  const gone = all(`SELECT id FROM saves WHERE deleted_at IS NOT NULL ${body.library ? 'AND library_id = ?' : ''}`, ...(body.library ? [body.library] : []));
  gone.forEach((s) => p.removeForever(s.id));
  return { removed: gone.length };
});

on('POST', '/upload', async ({ query, req }) => receive(req, { library: query.library, collection: query.collection, name: query.name }));
on('POST', '/save-link', ({ body }) => saveLink(body));

// The browser makes the small pictures: thumbnails, and six moments of each video side by side.
on('GET', '/darkroom', () => all(`SELECT id, kind, file_ext FROM saves WHERE has_thumb = 0 AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 40`));
const small = (file, column) => async ({ id, query, req }) => {
  p.save(id);
  const jpg = await bytes(req, 4e6);
  if (jpg.readUIntBE(0, 3) !== 0xffd8ff) throw new p.Refused('Not a JPEG.');
  fs.writeFileSync(file(id), jpg);
  run(`UPDATE saves SET ${column} = 1 WHERE id = ?`, id);
  if (query.width) p.edit(id, { width: query.width, height: query.height, palette: (query.palette || '').split(',').map((c) => `#${c}`) });
};
on('PUT', '/saves/:id/thumb', small(thumbFile, 'has_thumb'));
on('PUT', '/saves/:id/strip', small(stripFile, 'has_strip'));

on('GET', '/guide', ({ query }) => p.guide(query.library || null));
on('GET', '/techniques/:id', ({ id }) => p.examples(id));
on('GET', '/briefs', () => p.briefs());
on('GET', '/briefs/:id', ({ id }) => p.brief(id));
on('POST', '/briefs', ({ body }) => p.saveBrief({ ...body, id: null, source: 'you' }));
on('PUT', '/briefs/:id', ({ id, body }) => p.saveBrief({ ...body, id }));
on('DELETE', '/briefs/:id', ({ id }) => { p.removeBrief(id); });
on('POST', '/copy', ({ body }) => p.copyText(body));

async function api(req, res, url) {
  const known = routes.filter(([, r]) => r.test(url.pathname)), route = known.find(([m]) => m === req.method);
  if (!route) return sendJson(req, res, { error: 'Not found' }, known.length ? 405 : 404);
  const [, pattern, fn] = route, query = Object.fromEntries(url.searchParams);
  const body = /json/.test(req.headers['content-type'] || '') ? JSON.parse((await bytes(req, 2e6)).toString() || '{}') : {};
  sendJson(req, res, await fn({ ...pattern.exec(url.pathname).groups, query, body, req }));
}

// ---------- the server ----------
const STORED = { media: DIRS.media, thumbs: DIRS.thumbs, strips: DIRS.strips };
export const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Referrer-Policy', 'no-referrer');
  try {
    if (!welcome(req)) return sendJson(req, res, { error: 'Refused: this request came from another website.' }, 403);
    const url = new URL(req.url, 'http://eyebright');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(req, res, { error: 'Not found' }, 404);
    const stored = /^\/(media|thumbs|strips)\/([\w-]+\.\w+)$/.exec(url.pathname);
    // Saved files are pictures and nothing more: an SVG with a script in it can't run here.
    if (stored) return sendFile(req, res, path.join(STORED[stored[1]], stored[2]), { 'Cache-Control': 'private, max-age=31536000, immutable', 'Content-Security-Policy': "sandbox; default-src 'none'; style-src 'unsafe-inline'" });
    const file = path.join(WEB, path.normalize(decodeURIComponent(url.pathname)));
    if (!file.startsWith(WEB + path.sep)) return sendJson(req, res, { error: 'Not found' }, 404);
    const headers = { 'Cache-Control': 'no-cache', 'Content-Security-Policy': PAGE_POLICY };
    if (url.pathname !== '/') return sendFile(req, res, file, headers);
    // The page arrives in the colors and typeface you chose, so it never starts in the wrong ones.
    const chosen = ['theme', 'type'].map((k) => `data-${k}="${setting(k, '').replace(/[^\w-]/g, '')}"`).join(' ');
    res.writeHead(200, { 'Content-Type': TYPES.html, ...headers });
    res.end(fs.readFileSync(path.join(WEB, 'index.html'), 'utf8').replace('<html ', `<html ${chosen} `));
  } catch (err) {
    const theirs = [p.Refused, SyntaxError, URIError].some((kind) => err instanceof kind);
    if (!theirs) console.error(err);
    if (res.headersSent) return res.destroy();
    sendJson(req, res, { error: err.message }, theirs ? 400 : 500);
  }
});

export function start({ port, open }) {
  const at = `http://localhost:${port}`;
  const show = () => {
    if (!open) return;
    const [cmd, ...args] = { darwin: ['open', at], win32: ['cmd', '/c', 'start', '', at] }[process.platform] || ['xdg-open', at];
    spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  };
  const wrong = checkTaxonomy();
  if (wrong.length) console.log(`Your taxonomy.json has ${wrong.length} problem${wrong.length === 1 ? '' : 's'}:\n  ${wrong.slice(0, 8).join('\n  ')}`);
  if (!one(`SELECT 1 FROM libraries WHERE sample = 0`)) p.addLibrary('My library');
  server.on('error', async (err) => {
    if (err.code !== 'EADDRINUSE') throw err;
    const there = await fetch(`${at}/api/home`).then((r) => r.json()).catch(() => null);
    if (there?.taxonomy) { console.log(`Eyebright is already open at ${at}`); show(); } else console.log(`Something else is using port ${port}. Try another one: PORT=${port + 1} npm start`);
    process.exit(there ? 0 : 1);
  });
  server.listen(port, '127.0.0.1', () => { console.log(`Eyebright is open at ${at}\nYour pictures are in ${HOME}\nTo close it, press Ctrl+C here or close this window.`); show(); });
}
