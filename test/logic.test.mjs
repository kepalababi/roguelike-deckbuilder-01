// Rules tests for Ashen Archive — run with `node --test test/logic.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng, shuffle, strikeDamage, absorb, buildMap, reachable, findNode, rollRarity } from '../game/src/engine.js';
import { CARDS, STARTER_DECK, REWARD_POOL, resolveCard } from '../game/src/cards.js';
import { ENEMIES, intentText } from '../game/src/enemies.js';

test('seeded rng repeats and shuffles without losing cards', () => {
  const a = shuffle(makeRng(42), STARTER_DECK);
  const b = shuffle(makeRng(42), STARTER_DECK);
  assert.deepEqual(a, b);
  assert.deepEqual([...a].sort(), [...STARTER_DECK].sort());
});

test('damage arithmetic: strength, weak, vulnerable', () => {
  assert.equal(strikeDamage(6), 6);
  assert.equal(strikeDamage(6, { strength: 2 }), 8);
  assert.equal(strikeDamage(8, { weak: 1 }), 6);
  assert.equal(strikeDamage(6, { vuln: 2 }), 9);
  assert.equal(strikeDamage(6, { strength: 2, weak: 1, vuln: 1 }), 9);
});

test('block absorbs before HP', () => {
  assert.deepEqual(absorb(8, 11), [3, 0]);
  assert.deepEqual(absorb(8, 5), [0, 3]);
  assert.deepEqual(absorb(0, 7), [7, 0]);
});

test('map: 8 rows, boss on top, every node reachable, rest before boss', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const rows = buildMap(makeRng(seed));
    assert.equal(rows.length, 8);
    assert.equal(rows[7][0].kind, 'boss');
    assert.ok(rows[6].every((n) => n.kind === 'rest'));
    assert.ok(rows[0].every((n) => n.kind === 'battle'));
    for (let r = 0; r < 7; r++) {
      for (const node of rows[r]) assert.ok(node.next.length >= 1, `${node.id} has a way up`);
      for (const target of rows[r + 1]) {
        assert.ok(rows[r].some((n) => n.next.includes(target.id)), `${target.id} reachable`);
      }
    }
    // Walk a full route to the boss.
    let current = reachable(rows, null)[0];
    for (let r = 0; r < 7; r++) current = reachable(rows, current)[0];
    assert.equal(findNode(rows, current).kind, 'boss');
  }
});

test('every card resolves, upgrades change something, pool is draftable', () => {
  for (const id of Object.keys(CARDS)) {
    const card = resolveCard({ id, up: false, uid: 1 });
    assert.ok(card.name && card.text && card.cost >= 0, id);
    const upgraded = resolveCard({ id, up: true, uid: 1 });
    assert.equal(upgraded.upgraded, true);
  }
  assert.ok(REWARD_POOL.length >= 20);
  assert.ok(!REWARD_POOL.includes('waterlogged'));
  assert.equal(STARTER_DECK.length, 10);
});

test('enemy intents read clearly', () => {
  assert.equal(intentText({ kind: 'attack', dmg: 6, hits: 2 }), 'Attack 6×2');
  assert.equal(intentText({ kind: 'attack', dmg: 18 }, 3), 'Attack 21');
  assert.equal(intentText({ kind: 'defend', block: 12 }), 'Defend 12');
  for (const enemy of Object.values(ENEMIES)) {
    assert.ok(enemy.hp > 0 && enemy.moves.length >= 3, enemy.name);
  }
});

test('rarity roll stays in range and rares exist', () => {
  const rng = makeRng(7);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(rollRarity(rng, 6));
  assert.deepEqual([...seen].sort(), ['common', 'rare', 'uncommon']);
});
