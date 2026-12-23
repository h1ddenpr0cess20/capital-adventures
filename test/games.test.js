import assert from 'node:assert/strict';
import test from 'node:test';
import { FEATURES, PITCHES, SONG } from '../src/text.js';
import { shippedOf } from '../src/games/brainstorm.js';
import { comesDown } from '../src/games/coin.js';
import { BARS, BEAT, chart } from '../src/games/gig.js';
import { dollars } from '../src/games/pitches.js';
import { keepOut } from '../src/world.js';

test('a bad idea ships, whatever he caught', () => {
  const good = FEATURES.filter((f) => f.good);
  for (const r of [0, 0.5, 0.999]) assert.ok(shippedOf(FEATURES, () => r).bad);
  assert.ok(shippedOf(good).bad);
  assert.ok(shippedOf([]).ships);
});

test('every pitch asks for money, and five of them never cost the whole fund', () => {
  const asks = PITCHES.map((p) => dollars(p.ask));
  assert.ok(asks.every((a) => a > 0));
  assert.ok(asks.sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b) < 40e6);
});

test('the coin never comes down as he called it', () => {
  assert.deepEqual([0, 1, 2].map(comesDown), ['TAILS', 'HEADS', 'BOTH']);
});

test('the song has a note for every bar, in order, never two on a lane running', () => {
  const notes = chart();
  assert.equal(BARS, SONG.length * 2);
  for (let bar = 0; bar < BARS; bar++) assert.ok(notes.some((n) => Math.floor(n.t / (4 * BEAT)) === bar), `bar ${bar}`);
  notes.slice(1).forEach((n, i) => { assert.ok(n.t > notes[i].t); assert.notEqual(n.lane, notes[i].lane); });
  assert.deepEqual(chart(), notes);
});

test('he is kept out of the furniture and in the room', () => {
  const set = { solids: [{ x0: -1, x1: 1, z0: -1, z1: 1 }], bounds: [-4, 4, -3, 3] };
  const out = ({ x, z }) => Math.max(Math.abs(x), Math.abs(z)) >= 1.299;
  assert.ok(out(keepOut({ x: 0.9, z: 0 }, 0.3, set)));
  assert.ok(out(keepOut({ x: 1.1, z: 0.2 }, 0.3, set)));
  assert.deepEqual(keepOut({ x: 9, z: -9 }, 0.3, set), { x: 4, z: -3 });
  assert.deepEqual(keepOut({ x: 2, z: 2 }, 0.3, set), { x: 2, z: 2 });
});
