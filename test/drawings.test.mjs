import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPRITES, MARKS, sprite } from '../web/js/sprites.js';
import { checkTaxonomy, taxonomy } from '../server/taxonomy.mjs';
import { themeColors } from '../brand/png.mjs';

test('the taxonomy is whole', () => {
  assert.deepEqual(checkTaxonomy(), []);
  assert.equal(taxonomy().techniques.size, 90);
});
test('every technique, operation and domain has its own drawing', () => {
  const { techniques, operations, domains } = taxonomy(), seen = new Map();
  for (const id of techniques.keys()) {
    assert.ok(SPRITES[id], id);
    const look = sprite(id).p.join();
    assert.ok(!seen.has(look), `${id} looks like ${seen.get(look)}`);
    seen.set(look, id);
  }
  assert.deepEqual(Object.keys(SPRITES).filter((k) => !techniques.has(k)), []);
  for (const id of [...operations.keys(), ...domains.keys()]) assert.ok(MARKS[id], id);
});
test('drawings use only colors a theme has', () => {
  const known = new Set([...Object.keys(themeColors()), 'hot', 'pale']);
  for (const id of Object.keys(SPRITES)) for (const c of new Set(sprite(id).p)) if (c) assert.ok(known.has(c), `${id}: ${c}`);
});
