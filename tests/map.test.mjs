import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stateAt } from '../lib/map.js';
import { COMMUNITIES } from '../lib/communities.js';

const geo = JSON.parse(await readFile(new URL('../public/data/map.json', import.meta.url), 'utf8'));

test('the map has all 36 states and the FCT', () => assert.equal(geo.states.length, 37));

test('every community sits in the state it is listed under', () => {
  for (const c of COMMUNITIES) assert.equal(stateAt(geo, c.lon, c.lat), c.state, c.name);
});

test('places outside Nigeria have no state', () => {
  assert.equal(stateAt(geo, 2.35, 48.85), null); // Paris
  assert.equal(stateAt(geo, 4, 2), null); // Atlantic
});

test('community ids are unique', () => assert.equal(new Set(COMMUNITIES.map((c) => c.id)).size, COMMUNITIES.length));
