import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DAYS, ENDINGS, START, tell } from '../src/story.js';
import { CAST, FEATURES, PITCHES, SONG, rankOf, short } from '../src/text.js';

const SETS = ['office', 'street', 'servers', 'contra', 'stage'];

/** A director who plays the week by itself: picks option `pick(options)`, and does as `luck` (0 to 1) has it in the games. */
function reader(week, { pick, luck }) {
  const said = [], games = {
    brainstorm: () => ({ shipped: FEATURES.find((f) => !f.good), good: Math.round(luck * 5), bad: 3 }),
    pitches: () => { const funded = luck > 0.5 ? PITCHES.slice(0, 2) : []; return { funded, spent: funded.length * 3e6, lines: PITCHES.slice(0, 5).map((p) => p.passed) }; },
    banhammer: () => ({ bots: Math.round(luck * 18), people: Math.round((1 - luck) * 5) }),
    chase: () => ({ won: luck > 0.5 }),
    coin: () => ({ wrong: 3 }),
    gig: () => ({ score: luck }),
  };
  const words = (...all) => { for (const w of all.flat()) { assert.equal(typeof w, 'string'); assert.ok(w && !/undefined|NaN|\[object/.test(w), w); said.push(w); } };
  return {
    said,
    async card(a, b) { words(a, b); }, async go(set) { assert.ok(SETS.includes(set), set); },
    async say(who, w) { assert.ok(CAST[who], who); words(w); assert.ok(w.length < 190, `too long for a bubble: ${w}`); },
    async choose(options) { words(options); return pick(options); },
    async find(who, w) { assert.ok(CAST[who], who); if (w !== null) words(w); }, async visit(_, w) { words(w); },
    async message(from, lines) { words(from, lines); }, async honk(options) { words(options); }, async news(a, b) { words(a, b); },
    async play(game) { assert.ok(games[game], game); return games[game](); },
    async pose() {},
    change(by) { for (const [k, v] of Object.entries(by)) { assert.ok(Number.isFinite(v), k); week[k] += v; assert.ok(week[k] >= -1, `${k} below nothing: ${week[k]}`); } },
  };
}

for (const [i, choice] of ['oracle', 'honest', 'short'].entries()) for (const luck of [0, 0.6, 1]) {
  test(`the week can be played to the end: ${choice}, luck ${luck}`, async () => {
    const week = { ...START }, d = reader(week, { luck, pick: (o) => Math.min(i, o.length - 1) }), days = [];
    const end = await tell(d, week, (w) => days.push(w.day));
    assert.equal(end.title, ENDINGS[choice].title);
    assert.deepEqual(days, [0, 1, 2, 3, 4]);
    assert.ok(week.clout > START.clout, 'whatever he does, he is better known for it');
    assert.ok(d.said.length > 100);
    if (choice === 'honest') assert.equal(week.users, 0);
  });
}

test('any day can be started from what was saved', async () => {
  for (let day = 0; day < DAYS.length; day++) {
    const week = { ...START, day, shipped: FEATURES.find((f) => !f.good), choice: 'short' };
    assert.ok((await tell(reader(week, { luck: 0.5, pick: () => 0 }), week)).title);
  }
});

test('the numbers and the ranks read as they should', () => {
  assert.deepEqual([412e6, 1.5e6, 41_000, 9_400, 12, 0, 2.5e9].map(short), ['412M', '1.5M', '41K', '9.4K', '12', '0', '2.5B']);
  assert.equal(rankOf(0), 'Person');
  assert.equal(rankOf(5e6), 'Visionary (Disputed)');
  assert.equal(SONG.length, 12);
  for (const f of FEATURES) assert.ok(f.good || (f.ships && f.breaks && f.bad), f.label);
});
