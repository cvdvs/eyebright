// Checks that this Node can run Eyebright, then opens it. With --demo: the sample library
// in a folder of its own, away from your pictures.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

try {
  const { DatabaseSync } = await import('node:sqlite');
  new DatabaseSync(':memory:').exec('CREATE VIRTUAL TABLE t USING fts5(x)');
} catch {
  console.log(`Eyebright needs Node 24 or newer, and this is Node ${process.versions.node}.\nGet the current one at https://nodejs.org, then start Eyebright again.`);
  process.exit(1);
}

const has = (flag) => process.argv.includes(flag), demo = has('--demo');
if (demo) process.env.EYEBRIGHT_HOME ||= path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.demo');
const { start } = await import('./index.mjs');
if (demo) (await import('./samples.mjs')).loadSamples();
start({ port: Number(process.env.PORT) || (demo ? 4748 : 4747), open: has('--open') });
