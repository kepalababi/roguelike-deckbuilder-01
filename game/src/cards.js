// The card pool of the Ashen Archive. Every card is data: the engine in
// main.js reads these fields and applies them, so a new card is one row
// here, never new code. `up` is the upgraded version's overrides.
//
// Fields: cost, type (attack/skill/power), rarity, target (enemy/all/self),
// dmg + hits, block, draw, energy, heal, vuln/weak/poison (applied to the
// target), strength/dex (gained by the player), exhaust, retain, gold.

export const CARDS = {
  // ---- starter deck ----
  emberJab: { name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'flame', dmg: 6, text: 'Deal 6 damage.', up: { dmg: 9, text: 'Deal 9 damage.' } },
  glassGuard: { name: 'Glass Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield', block: 5, text: 'Gain 5 Block.', up: { block: 8, text: 'Gain 8 Block.' } },
  // ---- common ----
  twinFangs: { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'fangs', dmg: 4, hits: 2, text: 'Deal 4 damage twice.', up: { dmg: 5, text: 'Deal 5 damage twice.' } },
  saltwaterCut: { name: 'Saltwater Cut', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'wave', dmg: 7, weak: 1, text: 'Deal 7 damage. Apply 1 Weak.', up: { dmg: 9, weak: 2, text: 'Deal 9 damage. Apply 2 Weak.' } },
  crackedLens: { name: 'Cracked Lens', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'lens', dmg: 5, vuln: 2, text: 'Deal 5 damage. Apply 2 Vulnerable.', up: { dmg: 7, vuln: 3, text: 'Deal 7 damage. Apply 3 Vulnerable.' } },
  brineWard: { name: 'Brine Ward', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'shield', block: 7, text: 'Gain 7 Block.', up: { block: 10, text: 'Gain 10 Block.' } },
  marginalia: { name: 'Marginalia', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'quill', draw: 2, exhaust: true, text: 'Draw 2 cards. Exhaust.', up: { draw: 3, text: 'Draw 3 cards. Exhaust.' } },
  secondWind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'wind', block: 4, draw: 1, text: 'Gain 4 Block. Draw 1 card.', up: { block: 6, draw: 2, text: 'Gain 6 Block. Draw 2 cards.' } },
  inkSpill: { name: 'Ink Spill', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: 'ink', dmg: 4, weak: 1, text: 'Deal 4 damage to ALL enemies. Apply 1 Weak.', up: { dmg: 6, text: 'Deal 6 damage to ALL enemies. Apply 1 Weak.' } },
  paperCut: { name: 'Paper Cut', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: 'page', dmg: 3, text: 'Deal 3 damage.', up: { dmg: 5, text: 'Deal 5 damage.' } },
  bookmark: { name: 'Bookmark', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'ribbon', energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.', up: { energy: 2, text: 'Gain 2 Energy. Exhaust.' } },
  // ---- uncommon ----
  drownedBell: { name: 'Drowned Bell', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'bell', dmg: 9, text: 'Deal 9 damage to ALL enemies.', up: { dmg: 12, text: 'Deal 12 damage to ALL enemies.' } },
  venomFootnote: { name: 'Venom Footnote', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: 'venom', poison: 5, text: 'Apply 5 Poison.', up: { poison: 7, text: 'Apply 7 Poison.' } },
  ironBinding: { name: 'Iron Binding', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'binding', block: 13, text: 'Gain 13 Block.', up: { block: 17, text: 'Gain 17 Block.' } },
  redInkRage: { name: 'Red Ink Rage', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'rage', strength: 2, text: 'Gain 2 Strength.', up: { strength: 3, text: 'Gain 3 Strength.' } },
  slipperyFingers: { name: 'Slippery Fingers', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'hand', dex: 2, text: 'Gain 2 Dexterity.', up: { dex: 3, text: 'Gain 3 Dexterity.' } },
  siphonScript: { name: 'Siphon Script', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'siphon', dmg: 6, heal: 3, text: 'Deal 6 damage. Heal 3 HP.', up: { dmg: 8, heal: 4, text: 'Deal 8 damage. Heal 4 HP.' } },
  footnoteFury: { name: 'Footnote Fury', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'fury', dmg: 3, hits: 3, text: 'Deal 3 damage 3 times.', up: { dmg: 4, text: 'Deal 4 damage 3 times.' } },
  tideTurner: { name: 'Tide Turner', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'tide', block: 5, energy: 1, text: 'Gain 5 Block and 1 Energy.', up: { block: 8, text: 'Gain 8 Block and 1 Energy.' } },
  gildedMargin: { name: 'Gilded Margin', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'coin', gold: 18, exhaust: true, text: 'Gain 18 gold. Exhaust.', up: { gold: 28, text: 'Gain 28 gold. Exhaust.' } },
  // ---- rare ----
  pyreOfPages: { name: 'Pyre of Pages', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: 'pyre', dmg: 16, exhaust: true, text: 'Deal 16 damage to ALL enemies. Exhaust.', up: { dmg: 21, text: 'Deal 21 damage to ALL enemies. Exhaust.' } },
  colophon: { name: 'Colophon', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'seal', strength: 1, dex: 1, draw: 1, text: 'Gain 1 Strength and 1 Dexterity. Draw 1 card.', up: { strength: 2, dex: 2, text: 'Gain 2 Strength and 2 Dexterity. Draw 1 card.' } },
  finalDraft: { name: 'Final Draft', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'draft', dmg: 18, text: 'Deal 18 damage.', up: { dmg: 24, text: 'Deal 24 damage.' } },
  archiveHeart: { name: 'Archive Heart', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: 'heart', heal: 8, exhaust: true, text: 'Heal 8 HP. Exhaust.', up: { heal: 12, text: 'Heal 12 HP. Exhaust.' } },
  stormOfQuills: { name: 'Storm of Quills', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: 'storm', dmg: 5, hits: 2, text: 'Deal 5 damage to ALL enemies twice.', up: { dmg: 7, text: 'Deal 7 damage to ALL enemies twice.' } },
  // ---- curse / status ----
  waterlogged: { name: 'Waterlogged', cost: 1, type: 'curse', rarity: 'curse', target: 'self', icon: 'drop', exhaust: true, text: 'Unplayable weight. Exhausts if played for 1.', up: {} },
};

export const STARTER_DECK = [
  'emberJab', 'emberJab', 'emberJab', 'emberJab',
  'glassGuard', 'glassGuard', 'glassGuard', 'glassGuard',
  'marginalia', 'saltwaterCut',
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !['starter', 'curse'].includes(CARDS[id].rarity),
);

export const RELICS = {
  brassKey: { name: 'Brass Key', icon: 'key', text: 'Start each combat with 6 Block.' },
  tideCharm: { name: 'Tide Charm', icon: 'wave', text: 'Gain 1 extra Energy on turn 1.' },
  mothLantern: { name: 'Moth Lantern', icon: 'lantern', text: 'Draw 1 extra card on turn 1.' },
  saltPouch: { name: 'Salt Pouch', icon: 'pouch', text: 'Heal 4 HP after each combat.' },
  ironBookmark: { name: 'Iron Bookmark', icon: 'ribbon', text: 'Start each combat with 1 Strength.' },
  gildedQuill: { name: 'Gilded Quill', icon: 'quill', text: 'Gain 25% more gold from combat.' },
  glassHeart: { name: 'Glass Heart', icon: 'heart', text: 'Max HP +12. Heal 12 now.' },
  echoBell: { name: 'Echo Bell', icon: 'bell', text: 'Every 3rd attack each combat deals +4.' },
};

export const POTIONS = {
  emberDraught: { name: 'Ember Draught', icon: 'flask', text: 'Deal 12 damage to a random enemy.' },
  brineTonic: { name: 'Brine Tonic', icon: 'flask', text: 'Gain 12 Block.' },
  swiftInk: { name: 'Swift Ink', icon: 'flask', text: 'Draw 3 cards.' },
  vigorElixir: { name: 'Vigor Elixir', icon: 'flask', text: 'Gain 2 Energy.' },
};

/** Resolve a deck entry {id, up} into the flat card the UI renders. */
export function resolveCard(entry) {
  const base = CARDS[entry.id];
  if (!base) throw new Error(`unknown card ${entry.id}`);
  const merged = entry.up ? { ...base, ...base.up } : { ...base };
  delete merged.up;
  return { ...merged, id: entry.id, upgraded: Boolean(entry.up), uid: entry.uid };
}
