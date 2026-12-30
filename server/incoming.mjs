// How pictures come in: a file sent by the page, or a link. Each is saved as it is,
// once per library: the same file or the same link again gives you the picture you have.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';
import { DIRS, mediaFile } from './home.mjs';
import { one, setting, uid } from './db.mjs';
import { Refused, addPicture, collect, library, save } from './pictures.mjs';

const IMAGES = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg', 'bmp'], VIDEOS = ['mp4', 'm4v', 'webm', 'mov'];
const APPLE = ['heic', 'heif', 'tif', 'tiff']; // browsers can't open these; a Mac can turn them into JPG
const FROM_TYPE = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'image/svg+xml': 'svg', 'image/bmp': 'bmp',
  'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm'
};
const BIGGEST = 500 * 1024 * 1024; // for links

export async function receive(stream, { library: libraryId, collection, name = 'picture', source_url = null, source_text = null, ext, most = Infinity }) {
  library(libraryId);
  ext = (ext || path.extname(name).slice(1)).toLowerCase();
  if (APPLE.includes(ext) && process.platform !== 'darwin') throw new Refused(`.${ext} pictures only open on a Mac. Export it as JPG and try again.`);
  if (![...IMAGES, ...VIDEOS, ...APPLE].includes(ext)) throw new Refused(`Eyebright keeps pictures and videos, and .${ext || '?'} isn't one it knows.`);

  const id = uid(), part = path.join(DIRS.media, `.${id}.part`), hash = crypto.createHash('sha256');
  let size = 0;
  try {
    await pipeline(stream, new Transform({
      transform(chunk, _, next) {
        size += chunk.length; hash.update(chunk);
        next(size > most ? new Refused('That file is over 500 MB. Download it yourself and drop it here.') : null, chunk);
      }
    }), fs.createWriteStream(part));
    if (!size) throw new Refused('That file is empty.');
    const content_hash = hash.digest('hex');
    const have = one(`SELECT id FROM saves WHERE content_hash = ? AND library_id = ? AND deleted_at IS NULL`, content_hash, libraryId);
    if (have) return again(have.id, collection);

    let file_ext = ext;
    if (APPLE.includes(ext)) {
      file_ext = 'jpg';
      await promisify(execFile)('sips', ['-s', 'format', 'jpeg', part, '--out', mediaFile({ id, file_ext })]);
      size = fs.statSync(mediaFile({ id, file_ext })).size;
    } else fs.renameSync(part, mediaFile({ id, file_ext }));
    const s = addPicture({ id, library_id: libraryId, collection, kind: VIDEOS.includes(file_ext) ? 'video' : 'image', file_ext, file_size: size, content_hash, original_name: name, source_url, source_text });
    return { ...s, duplicate: false };
  } finally { fs.rmSync(part, { force: true }); }
}
function again(id, collection) {
  if (collection) collect(id, collection);
  return { ...save(id), duplicate: true };
}

// ---------- links ----------
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 'Accept-Language': 'en' };
const typeOf = (r) => (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
async function get(url, headers = {}, ms = 30000) {
  try { return await fetch(url, { redirect: 'follow', headers: { ...HEADERS, ...headers }, signal: AbortSignal.timeout(ms) }); } catch { throw new Refused("That link didn't answer. Check it, or save the picture and drop it here."); }
}
// A page decides which picture it points at, so it doesn't get to point at your own network.
const isLocal = (u) => /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[)/i.test(new URL(u).hostname);

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", nbsp: ' ' };
const unescape = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => entities[e.toLowerCase()] ?? (e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : m));
export function readPage(html, url) {
  const meta = {};
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    const key = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase(), value = /content\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    if (key && value) (meta[key] ||= []).push(unescape(value[1] ?? value[2]).trim());
  }
  const first = (...keys) => keys.map((k) => meta[k]?.find(Boolean)).find(Boolean) || '';
  const found = [];
  if (/(^|\.)pinterest\.|(^|\.)pin\.it$/.test(new URL(url).hostname)) { // a pin's video isn't in its tags
    const films = [...html.matchAll(/https:[\\/]+v1\.pinimg\.com[^"'\s]+?\.mp4/g)].map((m) => m[0].replace(/\\/g, ''));
    if (films.length) found.push(films.find((f) => /720p/i.test(f)) || films[0]);
  }
  found.push(first('og:video:secure_url', 'og:video:url', 'og:video'), first('og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src'));
  return {
    title: first('og:title', 'twitter:title') || unescape(/<title[^>]*>([^<]*)/i.exec(html)?.[1] || '').trim(),
    description: first('og:description', 'description'),
    media: found.filter(Boolean).map((u) => { try { return new URL(u, url).href; } catch { return null; } }).filter((u) => u && /^https?:/.test(u) && !isLocal(u))
  };
}

async function download(url, r, about) {
  const ext = FROM_TYPE[typeOf(r)];
  if (!r.ok || !ext) return null;
  return receive(Readable.fromWeb(r.body), { ...about, ext, name: about.name || decodeURIComponent(new URL(url).pathname.split('/').pop() || 'picture'), most: BIGGEST });
}

export async function saveLink({ url, library: libraryId, collection }) {
  url = String(url || '').trim();
  if (/^www\./i.test(url)) url = `https://${url}`;
  let host;
  try { const u = new URL(url); if (!/^https?:$/.test(u.protocol)) throw 0; host = u.hostname.replace(/^www\./, ''); } catch { throw new Refused("That doesn't look like a link. It should start with https://"); }
  library(libraryId);
  const have = one(`SELECT id FROM saves WHERE source_url = ? AND library_id = ? AND deleted_at IS NULL`, url, libraryId);
  if (have) return again(have.id, collection);
  const about = { library: libraryId, collection, source_url: url };

  if (/^(mobile\.)?(x|twitter)\.com$/.test(host)) return saveXPost(url, about);

  const r = await get(url, { Accept: 'text/html,image/*,video/*;q=0.9,*/*;q=0.8' }, 300000);
  if (!r.ok) throw new Refused(`That page answered with an error (${r.status}).`);
  if (FROM_TYPE[typeOf(r)]) return download(url, r, about);
  const page = readPage(await r.text(), r.url);
  for (const m of page.media) {
    const got = await download(m, await get(m, { Referer: url, Accept: 'image/*,video/*' }, 300000), { ...about, name: page.title.slice(0, 200), source_text: page.description.slice(0, 2000) || null });
    if (got) return got;
  }
  throw new Refused(`${host} doesn't show its picture to visitors who aren't signed in. Save the picture itself and drop it here.`);
}

// X shows its posts to nobody but browsers. FxTwitter, a free public service, can look one up;
// it gets the post's number, so it's used only after you say yes once.
async function saveXPost(url, about) {
  const id = /\/status\/(\d+)/.exec(url)?.[1];
  if (!id) throw new Refused('That X link has no post in it.');
  if (setting('x_links') !== 'yes') return { ask: 'x' };
  const r = await get(`https://api.fxtwitter.com/status/${id}`, { 'User-Agent': 'Eyebright' }), t = (await r.json().catch(() => null))?.tweet;
  if (!t) throw new Refused(r.status === 404 ? 'That post is gone.' : r.status === 401 ? 'That post is private.' : `FxTwitter couldn't read that post (${r.status}).`);
  const m = t.media?.all?.[0];
  if (!m) throw new Refused('There are no pictures or videos in that post.');
  const film = (m.formats || []).filter((f) => f.container === 'mp4').sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0]?.url;
  const file = m.type === 'photo' ? `${m.url.split('?')[0]}?name=orig` : film || m.url;
  const got = await download(file, await get(file, {}, 300000), { ...about, name: t.author?.name && `${t.author.name} on X`, source_text: (t.text || '').replace(/https:\/\/t\.co\/\w+$/, '').trim() || null });
  if (!got) throw new Refused("That post's picture wouldn't download.");
  return got;
}
