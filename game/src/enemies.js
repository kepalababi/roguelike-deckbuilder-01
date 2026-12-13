// The denizens of the drowned stacks. Each enemy is a small intent
// machine: `moves` is the cycle it telegraphs above its head, so the
// player always plans against a known next action. Move kinds:
// attack (dmg, hits), defend (block), buff (strength), debuff (weak/vuln
// on the player), poison (on the player), curse (adds Waterlogged).

export const ENEMIES = {
  inkMoth: {
    name: 'Ink Moth', hp: 24, hue: '#8fd0c5', kind: 'moth',
    moves: [
      { kind: 'attack', dmg: 6, label: 'Wing Buffet' },
      { kind: 'debuff', weak: 1, label: 'Dust Veil' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Twin Wings' },
    ],
  },
  shelfEel: {
    name: 'Shelf Eel', hp: 32, hue: '#7fb069', kind: 'eel',
    moves: [
      { kind: 'attack', dmg: 8, label: 'Lunge' },
      { kind: 'defend', block: 8, label: 'Coil' },
      { kind: 'attack', dmg: 11, label: 'Crush' },
    ],
  },
  marginImp: {
    name: 'Margin Imp', hp: 20, hue: '#e0a458', kind: 'imp',
    moves: [
      { kind: 'attack', dmg: 5, label: 'Quill Stab' },
      { kind: 'buff', strength: 2, label: 'Scribble Fury' },
      { kind: 'attack', dmg: 7, label: 'Quill Stab' },
    ],
  },
  drownedScribe: {
    name: 'Drowned Scribe', hp: 38, hue: '#9db4e8', kind: 'scribe',
    moves: [
      { kind: 'curse', label: 'Soak the Pages' },
      { kind: 'attack', dmg: 9, label: 'Heavy Tome' },
      { kind: 'debuff', vuln: 1, label: 'Expose Margin' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Page Storm' },
    ],
  },
  bellWraith: {
    name: 'Bell Wraith', hp: 44, hue: '#c9a7eb', kind: 'wraith',
    moves: [
      { kind: 'attack', dmg: 10, label: 'Toll' },
      { kind: 'defend', block: 12, label: 'Resonance' },
      { kind: 'poison', poison: 3, label: 'Verdigris Breath' },
      { kind: 'attack', dmg: 14, label: 'Deep Toll' },
    ],
  },
  indexGolem: {
    name: 'Index Golem', hp: 62, hue: '#d97b6c', kind: 'golem',
    moves: [
      { kind: 'defend', block: 14, label: 'Stone Binding' },
      { kind: 'attack', dmg: 13, label: 'Catalogue Slam' },
      { kind: 'buff', strength: 3, label: 'Re-Index' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Ledgers' },
    ],
  },
  // Elite
  archivistShade: {
    name: 'Archivist Shade', hp: 78, hue: '#f2c14e', kind: 'shade', elite: true,
    moves: [
      { kind: 'debuff', weak: 1, vuln: 1, label: 'Red Pen' },
      { kind: 'attack', dmg: 12, label: 'Severing Edit' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Shredder' },
      { kind: 'defend', block: 16, label: 'Vault Door' },
    ],
  },
  // Boss
  indexWarden: {
    name: 'The Index Warden', hp: 128, hue: '#ff7a59', kind: 'warden', boss: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Final Audit' },
      { kind: 'curse', label: 'Flood the Stacks' },
      { kind: 'defend', block: 18, label: 'Iron Catalogue' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Three Strikes' },
      { kind: 'buff', strength: 3, label: 'Rewrite the Rules' },
      { kind: 'attack', dmg: 18, label: 'Closing Time' },
    ],
  },
};

export const NORMAL_POOL = ['inkMoth', 'shelfEel', 'marginImp', 'drownedScribe', 'bellWraith'];
export const HARD_POOL = ['drownedScribe', 'bellWraith', 'indexGolem', 'shelfEel'];

/** Human-readable intent, e.g. "Attack 6×2" or "Defend 12". */
export function intentText(move, strength = 0) {
  switch (move.kind) {
    case 'attack': {
      const per = move.dmg + strength;
      return move.hits > 1 ? `Attack ${per}×${move.hits}` : `Attack ${per}`;
    }
    case 'defend': return `Defend ${move.block}`;
    case 'buff': return `Buff +${move.strength} Str`;
    case 'debuff': return move.vuln && move.weak ? 'Weak + Vulnerable' : move.vuln ? 'Vulnerable' : 'Weak';
    case 'poison': return `Poison ${move.poison}`;
    case 'curse': return 'Curse';
    default: return move.label;
  }
}

export function intentIcon(kind) {
  return { attack: 'sword', defend: 'shield', buff: 'arrow', debuff: 'eye', poison: 'venom', curse: 'drop' }[kind] ?? 'eye';
}
