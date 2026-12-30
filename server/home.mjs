// Where your pictures live: ~/Eyebright, or the folder named in EYEBRIGHT_HOME.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const HOME = path.resolve(process.env.EYEBRIGHT_HOME || path.join(os.homedir(), 'Eyebright'));
export const DIRS = Object.fromEntries(['media', 'thumbs', 'strips', 'trash', 'snapshots'].map((d) => [d, path.join(HOME, d)]));
for (const dir of Object.values(DIRS)) fs.mkdirSync(dir, { recursive: true });

export const mediaFile = (s) => path.join(DIRS.media, `${s.id}.${s.file_ext}`);
export const thumbFile = (id) => path.join(DIRS.thumbs, `${id}.jpg`);
export const stripFile = (id) => path.join(DIRS.strips, `${id}.jpg`);
