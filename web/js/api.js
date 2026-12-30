// Talking to the server.
import { toast } from './dom.js';

export async function api(method, url, body) {
  const file = body instanceof Blob;
  let r, data;
  try {
    r = await fetch(`/api${url}`, { method, headers: body && !file ? { 'Content-Type': 'application/json' } : {}, body: file ? body : body && JSON.stringify(body) });
    data = await r.json();
  } catch { data = { error: "Eyebright isn't answering. Is its window still open?" }; }
  if (!r?.ok) { toast(data.error); throw Object.assign(new Error(data.error), { shown: true }); }
  return data;
}
export const get = (url, query) => api('GET', query ? `${url}?${new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== ''))}` : url);
export const post = (url, body = {}) => api('POST', url, body);

// What nearly every page needs: libraries and settings, and the taxonomy.
export const app = { home: null, tax: null, techniques: null };
export async function load() {
  const [home, tax] = await Promise.all([get('/home'), app.tax || get('/taxonomy')]);
  app.home = home;
  if (!app.tax) {
    app.tax = tax;
    app.techniques = new Map(tax.techniques.map((t) => [t.id, { ...t, operation: t.paths[0].split('/')[0] }]));
    app.operations = new Map(tax.operations.map((o) => [o.id, o]));
    app.domains = new Map(tax.domains.map((d) => [d.id, d]));
  }
  return app;
}
export const LOOKS = ['medium', 'angle', 'framing', 'lighting'];
export const lookLabel = (field, id) => app.tax.scene_fields[field].values.find((v) => v.id === id)?.label || id;
