// Pure rules for Ashen Archive: seeded randomness, the branching map,
// and the arithmetic of a hit. No DOM here, so test/logic.test.mjs can
// import this file in Node and check the rules directly.

/** Deterministic RNG (mulberry32) so ?seed= runs and shots repeat. */
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Damage after Strength, Weak (attacker deals 25% less) and Vulnerable
 * (defender takes 50% more). Rounding is floor, minimum 0.
 */
export function strikeDamage(base, { strength = 0, weak = 0, vuln = 0 } = {}) {
  let dmg = base + strength;
  if (weak > 0) dmg = Math.floor(dmg * 0.75);
  if (vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

/** Block absorbs first; returns [hpLost, blockLeft]. */
export function absorb(block, dmg) {
  const stopped = Math.min(block, dmg);
  return [dmg - stopped, block - stopped];
}

/**
 * The run map: 8 rows climbing to the Warden. Row 0 is always a fight,
 * the row before the boss is always a rest, elites and shops are seeded
 * into the middle rows, and every node links to 1-2 nodes above it so
 * the player always has a real route choice.
 */
export function buildMap(rng) {
  const rows = [];
  const kindsByRow = [
    ['battle', 'battle', 'battle'],
    ['battle', 'event', 'battle'],
    ['battle', 'shop', 'elite'],
    ['rest', 'battle', 'event'],
    ['elite', 'battle', 'shop'],
    ['battle', 'event', 'battle'],
    ['rest', 'rest', 'rest'],
  ];
  kindsByRow.forEach((kinds, row) => {
    const shuffled = shuffle(rng, kinds);
    rows.push(shuffled.map((kind, col) => ({
      id: `r${row}c${col}`, row, col, kind, next: [], done: false,
    })));
  });
  rows.push([{ id: 'boss', row: 7, col: 1, kind: 'boss', next: [], done: false }]);
  for (let row = 0; row < rows.length - 1; row++) {
    for (const node of rows[row]) {
      const above = rows[row + 1];
      const near = above.filter((n) => Math.abs(n.col - node.col) <= 1);
      const first = pick(rng, near);
      node.next.push(first.id);
      if (near.length > 1 && rng() < 0.55) {
        const second = pick(rng, near.filter((n) => n.id !== first.id));
        node.next.push(second.id);
      }
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const target of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const donor = rows[row].reduce((best, n) =>
          Math.abs(n.col - target.col) < Math.abs(best.col - target.col) ? n : best);
        donor.next.push(target.id);
      }
    }
  }
  return rows;
}

export function findNode(rows, id) {
  for (const row of rows) for (const node of row) if (node.id === id) return node;
  return null;
}

/** Nodes the player may enter next: row 0 at the start, else successors. */
export function reachable(rows, currentId) {
  if (!currentId) return rows[0].map((n) => n.id);
  const current = findNode(rows, currentId);
  return current ? [...current.next] : [];
}

/** Weighted reward roll: mostly commons, rares get likelier deeper in. */
export function rollRarity(rng, floor) {
  const rareChance = 0.04 + floor * 0.012;
  const roll = rng();
  if (roll < rareChance) return 'rare';
  if (roll < rareChance + 0.34) return 'uncommon';
  return 'common';
}
