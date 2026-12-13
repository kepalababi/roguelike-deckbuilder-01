// Ashen Archive — a roguelike deckbuilder in a drowned library.
// You are the last cataloguer: climb eight rows of flooded stacks, draft
// cards from the margins, and face the Index Warden before the water
// takes the last dry page. Mouse plays cards; keys 1-9 select them,
// Enter confirms a target, E ends the turn, D opens the deck, M mutes.

import { CARDS, STARTER_DECK, REWARD_POOL, RELICS, POTIONS, resolveCard } from './cards.js';
import { ENEMIES, NORMAL_POOL, HARD_POOL, intentText, intentIcon } from './enemies.js';
import { makeRng, shuffle, pick, strikeDamage, absorb, buildMap, findNode, reachable, rollRarity } from './engine.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
const rng = makeRng(seed);
let uid = 1;
const nextUid = () => uid++;

const app = document.getElementById('app');
const statusEl = document.getElementById('status');

const ICONS = {
  flame: 'M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3-2-5 0 2-1 2-1 2 0-3 0-5-2-7z',
  shield: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z',
  fangs: 'M5 4l3 9 2-6 2 6 2-6 2 6 3-9-7 3-7-3z',
  wave: 'M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0',
  lens: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.5 15.5L21 21M8 8l6 6',
  quill: 'M20 4c-6 0-12 5-13 13l-2 3 3-2C16 17 20 11 20 4zM7 17C10 12 14 8 18 6',
  wind: 'M3 8h10a3 3 0 1 0-3-3M2 13h14a3 3 0 1 1-3 3M4 18h7',
  ink: 'M12 4l6 9a6 6 0 1 1-12 0l6-9z',
  page: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6',
  ribbon: 'M8 3h8v18l-4-3-4 3z',
  bell: 'M12 4a6 6 0 0 1 6 6c0 5 2 6 2 6H4s2-1 2-6a6 6 0 0 1 6-6zM10 20a2 2 0 0 0 4 0',
  venom: 'M12 3v10M8 7l4 4 4-4M6 21a6 6 0 0 1 12 0z',
  binding: 'M6 3h13v18H6zM6 7h13M6 17h13M10 3v18',
  rage: 'M4 20L20 4M14 4h6v6M5 11l8 8',
  hand: 'M8 21v-8M8 13V6a1.5 1.5 0 0 1 3 0v5V4a1.5 1.5 0 0 1 3 0v7V5a1.5 1.5 0 0 1 3 0v8c0 5-3 8-7 8s-6-2-7-6l-1-4a1.5 1.5 0 0 1 3-1l3 3',
  siphon: 'M12 21a7 7 0 0 1-7-7c0-5 7-11 7-11s7 6 7 11a7 7 0 0 1-7 7zM9 14h6',
  fury: 'M13 2L4 14h6l-1 8 9-12h-6l1-8z',
  tide: 'M12 3a9 9 0 1 0 9 9M21 3v6h-6M12 8v4l3 2',
  coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v8M15 9.5c-.6-1-5.4-1-5.4.8 0 2.4 5.8 1.2 5.8 3.4 0 1.9-5 1.9-5.9.6',
  pyre: 'M5 21h14M7 21l3-8 2 5 2-9 3 12M12 4c1 2-1 3 0 5',
  seal: 'M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9L9.5 8z',
  draft: 'M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18l-4 1zM14 7l3 3',
  heart: 'M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  storm: 'M7 18a4 4 0 1 1 .6-7.96A5.5 5.5 0 0 1 18.3 12 3.5 3.5 0 0 1 17 18zM12 15l-2 4h3l-2 3',
  drop: 'M12 3l6 9a6 6 0 1 1-12 0l6-9zM9 14a3 3 0 0 0 3 3',
  key: 'M14 10a5 5 0 1 0 4.9 5.9L21 13.8V10h-3.8V6.2h-3.4zM8 12h.01',
  lantern: 'M9 3h6M10 3v3h4V3M8 6h8l1 12H7zM12 10a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM9 21h6',
  pouch: 'M9 6a3 3 0 0 1 6 0l3 13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM8 10h8',
  flask: 'M10 3h4M11 3v6l-5 9a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  sword: 'M5 19L17 7M14 4l6 6-3 1-4-4zM4 16l4 4M7 13l4 4',
  arrow: 'M12 20V6M6 11l6-6 6 6',
  eye: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  skull: 'M12 3a8 8 0 0 0-8 8c0 3 2 5 4 6v4h8v-4c2-1 4-3 4-6a8 8 0 0 0-8-8zM9 12h.01M15 12h.01',
  rest: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
  shop: 'M4 7l1.5-3h13L20 7M4 7h16v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-4-3zM6 13v8h12v-8',
  event: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM10 9.5A2.2 2.2 0 1 1 12 12v2M12 17h.01',
  elite: 'M4 18l-1-9 6 4 3-7 3 7 6-4-1 9zM5 21h14',
  boss: 'M5 21V8l7-5 7 5v13M9 21v-6h6v6M12 8h.01',
  battle: 'M5 19L17 7M19 19L7 7M14 4l6 6M10 4L4 10',
};

const icon = (name, cls = 'ic') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name] ?? ICONS.eye}"/></svg>`;

// Original creature portraits, drawn as layered SVG silhouettes.
function creatureArt(kind, hue) {
  const body = {
    moth: `<ellipse cx="50" cy="58" rx="13" ry="24" fill="${hue}"/><path d="M40 44Q8 22 6 52Q20 74 40 66Z" fill="${hue}" opacity=".55"/><path d="M60 44Q92 22 94 52Q80 74 60 66Z" fill="${hue}" opacity=".55"/><circle cx="45" cy="38" r="3" fill="#10131c"/><circle cx="55" cy="38" r="3" fill="#10131c"/><path d="M46 30Q38 16 30 14M54 30Q62 16 70 14" stroke="${hue}" stroke-width="3" fill="none"/>`,
    eel: `<path d="M14 78Q34 40 56 62Q78 84 88 34" stroke="${hue}" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="87" cy="32" r="11" fill="${hue}"/><circle cx="90" cy="29" r="2.6" fill="#10131c"/><path d="M94 38l8 3-8 3" fill="#e8e3d3"/>`,
    imp: `<circle cx="50" cy="46" r="24" fill="${hue}"/><path d="M30 32L16 14l20 6M70 32l14-18-20 6" fill="${hue}"/><circle cx="41" cy="44" r="3.4" fill="#10131c"/><circle cx="59" cy="44" r="3.4" fill="#10131c"/><path d="M40 58q10 7 20 0" stroke="#10131c" stroke-width="3" fill="none"/><path d="M34 84q16-10 32 0l4 12H30Z" fill="${hue}" opacity=".7"/>`,
    scribe: `<path d="M50 12a17 17 0 1 1 0 34 17 17 0 0 1 0-34Z" fill="${hue}"/><path d="M26 98q3-50 24-50t24 50Z" fill="${hue}" opacity=".65"/><rect x="34" y="66" width="32" height="22" rx="2" fill="#e8e3d3"/><path d="M50 66v22M39 73h7M54 73h7M39 79h7M54 79h7" stroke="#7a6a4a" stroke-width="2"/><circle cx="43" cy="29" r="3" fill="#10131c"/><circle cx="57" cy="29" r="3" fill="#10131c"/>`,
    wraith: `<path d="M50 10a22 24 0 0 1 22 24v44l-9-8-7 9-6-8-6 8-7-9-9 8V34a22 24 0 0 1 22-24Z" fill="${hue}" opacity=".85"/><circle cx="41" cy="36" r="4" fill="#10131c"/><circle cx="59" cy="36" r="4" fill="#10131c"/><ellipse cx="50" cy="52" rx="5" ry="8" fill="#10131c"/>`,
    golem: `<rect x="28" y="26" width="44" height="40" rx="6" fill="${hue}"/><rect x="36" y="8" width="28" height="22" rx="4" fill="${hue}"/><rect x="14" y="32" width="14" height="40" rx="6" fill="${hue}" opacity=".75"/><rect x="72" y="32" width="14" height="40" rx="6" fill="${hue}" opacity=".75"/><rect x="36" y="68" width="12" height="26" fill="${hue}"/><rect x="52" y="68" width="12" height="26" fill="${hue}"/><circle cx="44" cy="19" r="3" fill="#10131c"/><circle cx="56" cy="19" r="3" fill="#10131c"/><path d="M36 42h28M36 52h20" stroke="#10131c" stroke-width="3" opacity=".45"/>`,
    shade: `<path d="M50 6l16 26-6 62H40L34 32Z" fill="${hue}" opacity=".9"/><circle cx="50" cy="34" r="13" fill="#171a26"/><circle cx="45" cy="33" r="2.6" fill="${hue}"/><circle cx="55" cy="33" r="2.6" fill="${hue}"/><path d="M28 88l14-34M72 88L58 54" stroke="${hue}" stroke-width="5" stroke-linecap="round"/>`,
    warden: `<rect x="30" y="30" width="40" height="52" rx="5" fill="${hue}"/><path d="M34 30L26 8l14 10 10-14 10 14 14-10-8 22Z" fill="#f2c14e"/><circle cx="42" cy="48" r="4" fill="#10131c"/><circle cx="58" cy="48" r="4" fill="#10131c"/><path d="M38 66h24M38 74h24" stroke="#10131c" stroke-width="3" opacity=".5"/><path d="M16 92l14-40M84 92L70 52" stroke="${hue}" stroke-width="7" stroke-linecap="round"/>`,
  }[kind] ?? '';
  return `<svg viewBox="0 0 100 100" class="creature" aria-hidden="true">${body}</svg>`;
}

function heroArt() {
  return `<svg viewBox="0 0 100 100" class="creature hero-art" aria-hidden="true">
    <path d="M50 8a15 15 0 1 1 0 30 15 15 0 0 1 0-30Z" fill="#e8c39a"/>
    <path d="M32 20q18-16 36 0l-4-12H36Z" fill="#2e6f6a"/>
    <path d="M26 98q2-52 24-52t24 52Z" fill="#2e6f6a"/>
    <path d="M26 98q2-52 24-52v52Z" fill="#265c58"/>
    <rect x="58" y="58" width="26" height="32" rx="3" transform="rotate(8 71 74)" fill="#c94f38"/>
    <rect x="62" y="62" width="18" height="24" rx="2" transform="rotate(8 71 74)" fill="#f0e6cf"/>
    <circle cx="44" cy="23" r="2.4" fill="#10131c"/><circle cx="56" cy="23" r="2.4" fill="#10131c"/>
    <path d="M45 31q5 3 10 0" stroke="#10131c" stroke-width="2" fill="none"/>
  </svg>`;
}

// ---------------- run state ----------------

function freshRun() {
  return {
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false, uid: nextUid() })),
    relics: [], potions: ['brineTonic'],
    map: buildMap(rng), current: null, visited: [], kills: 0, turns: 0,
  };
}

let run = freshRun();
let screen = 'title';
let combat = null;
let reward = null;
let shop = null;
let eventState = null;
let restMode = null;
let deckOpen = false;
let floaters = [];
let endInfo = null;

const hasRelic = (id) => run.relics.includes(id);
const floorOf = () => (run.current ? findNode(run.map, run.current).row + 1 : 0);

function announce(text) { statusEl.textContent = text; }

function addFloater(text, cls, x, y) {
  const id = nextUid();
  floaters.push({ id, text, cls, x, y });
  setTimeout(() => { floaters = floaters.filter((f) => f.id !== id); render(); }, 1050);
}

// ---------------- combat ----------------

function makeEnemy(id, row) {
  const base = ENEMIES[id];
  const hp = base.hp + row * 3;
  return {
    id, name: base.name, kind: base.kind, hue: base.hue, elite: Boolean(base.elite), boss: Boolean(base.boss),
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, poison: 0,
    moveIdx: Math.floor(rng() * base.moves.length),
    dmgBonus: Math.floor(row / 2), flash: 0,
  };
}

function encounterFor(node) {
  if (node.kind === 'boss') return ['indexWarden'];
  if (node.kind === 'elite') return node.row >= 4 ? ['archivistShade', 'marginImp'] : ['archivistShade'];
  const pool = node.row >= 3 ? HARD_POOL : NORMAL_POOL;
  const count = node.row === 0 ? 1 : rng() < 0.55 ? 2 : 1;
  const list = [];
  for (let i = 0; i < count; i++) list.push(pick(rng, pool));
  if (count === 2 && list[0] === 'indexGolem') list[1] = 'inkMoth';
  return list;
}

function startCombat(node) {
  const draw = shuffle(rng, run.deck.map((c) => ({ ...c })));
  combat = {
    node, enemies: encounterFor(node).map((id) => makeEnemy(id, node.row)),
    draw, hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: hasRelic('brassKey') ? 6 : 0,
    strength: hasRelic('ironBookmark') ? 1 : 0, dex: 0, weak: 0, vuln: 0, poison: 0,
    turn: 1, attacks: 0, selected: null, targetIdx: 0, busy: false,
    log: [`${node.kind === 'boss' ? 'The Index Warden rises from the flood.' : 'Something stirs between the shelves.'}`],
  };
  if (hasRelic('tideCharm')) combat.energy += 1;
  drawCards(5 + (hasRelic('mothLantern') ? 1 : 0));
  screen = 'combat';
  sfx.bell();
  announce(`Combat. ${combat.enemies.map((e) => e.name).join(', ')}. Your turn, ${combat.energy} energy.`);
}

function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.draw.length) {
      if (!combat.discard.length) return;
      combat.draw = shuffle(rng, combat.discard);
      combat.discard = [];
      combat.log.push('Discard shuffled back into the deck.');
    }
    combat.hand.push(combat.draw.pop());
  }
  sfx.draw();
}

function damageEnemy(enemy, raw, source) {
  const dmg = strikeDamage(raw, { strength: source === 'card' ? combat.strength : 0, weak: source === 'card' ? combat.weak : 0, vuln: enemy.vuln });
  const [lost, blockLeft] = absorb(enemy.block, dmg);
  enemy.block = blockLeft;
  enemy.hp -= lost;
  enemy.flash = Date.now();
  const idx = combat.enemies.indexOf(enemy);
  addFloater(lost > 0 ? `-${lost}` : 'Blocked', lost > 0 ? 'hurt' : 'blocked', 62 + idx * 17, 30);
  if (lost > 0) sfx.hit(); else sfx.block();
  return lost;
}

function damagePlayer(raw, attacker) {
  const dmg = strikeDamage(raw, { strength: attacker?.strength ?? 0, weak: attacker?.weak ?? 0, vuln: combat.vuln });
  const [lost, blockLeft] = absorb(combat.block, dmg);
  combat.block = blockLeft;
  run.hp -= lost;
  addFloater(lost > 0 ? `-${lost}` : 'Blocked', lost > 0 ? 'hurt' : 'blocked', 18, 32);
  if (lost > 0) sfx.hurt(); else sfx.block();
  return lost;
}

function heal(amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.hp > before) addFloater(`+${run.hp - before} HP`, 'heal', 18, 24);
}

function playCard(entry, target) {
  const card = resolveCard(entry);
  if (combat.busy || combat.energy < card.cost) return;
  combat.energy -= card.cost;
  combat.hand = combat.hand.filter((c) => c.uid !== entry.uid);
  combat.selected = null;
  sfx.playCard();
  const targets = card.target === 'all' ? combat.enemies.filter((e) => e.hp > 0)
    : card.target === 'enemy' ? [target].filter(Boolean) : [];
  if (card.type === 'attack') {
    combat.attacks++;
    const echo = hasRelic('echoBell') && combat.attacks % 3 === 0 ? 4 : 0;
    for (const enemy of targets) {
      for (let h = 0; h < (card.hits ?? 1); h++) {
        if (enemy.hp > 0) damageEnemy(enemy, card.dmg + (h === 0 ? echo : 0), 'card');
      }
    }
    if (echo) combat.log.push('Echo Bell rings: +4 damage.');
  }
  for (const enemy of targets) {
    if (card.vuln) enemy.vuln += card.vuln;
    if (card.weak) enemy.weak += card.weak;
    if (card.poison) { enemy.poison += card.poison; sfx.poison(); }
  }
  if (card.block) { combat.block += card.block + combat.dex; sfx.block(); }
  if (card.strength) combat.strength += card.strength;
  if (card.dex) combat.dex += card.dex;
  if (card.energy) combat.energy += card.energy;
  if (card.heal) heal(card.heal);
  if (card.gold) { run.gold += card.gold; sfx.coin(); }
  if (card.draw) drawCards(card.draw);
  combat.log.push(`Played ${card.name}${card.upgraded ? '+' : ''}.`);
  if (card.exhaust || card.type === 'power') combat.exhaust.push(entry);
  else combat.discard.push(entry);
  checkCombatEnd();
  render();
}

function checkCombatEnd() {
  if (!combat) return false;
  if (run.hp <= 0) {
    run.hp = 0;
    endInfo = { win: false, title: 'The water takes the catalogue', text: `You fell on floor ${floorOf()} with ${run.kills} victories and a deck of ${run.deck.length} cards. The moths will keep your margins.` };
    screen = 'end'; sfx.death();
    return true;
  }
  if (combat.enemies.every((e) => e.hp <= 0)) {
    run.kills++;
    if (hasRelic('saltPouch')) heal(4);
    const node = combat.node;
    combat = null;
    if (node.kind === 'boss') {
      endInfo = { win: true, title: 'The last page stays dry', text: `The Index Warden folds into a thousand bookmarks. You climb out with ${run.hp} HP, ${run.gold} gold, ${run.relics.length} relics and a deck of ${run.deck.length} cards.` };
      screen = 'end'; sfx.victory();
    } else {
      openReward(node);
    }
    return true;
  }
  return false;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function endTurn() {
  if (!combat || combat.busy) return;
  combat.busy = true;
  combat.selected = null;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  if (combat.poison > 0) {
    run.hp -= combat.poison;
    combat.log.push(`Poison bites for ${combat.poison}.`);
    sfx.poison();
  }
  render();
  await wait(420);
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      addFloater(`-${enemy.poison} poison`, 'poison', 62 + combat.enemies.indexOf(enemy) * 17, 26);
      sfx.poison();
      render();
      await wait(420);
      if (checkCombatEnd()) { render(); return; }
    }
    const move = ENEMIES[enemy.id].moves[enemy.moveIdx % ENEMIES[enemy.id].moves.length];
    enemy.moveIdx++;
    combat.log.push(`${enemy.name}: ${move.label}.`);
    if (move.kind === 'attack') {
      for (let h = 0; h < (move.hits ?? 1); h++) {
        damagePlayer(move.dmg + enemy.dmgBonus, enemy);
        render();
        await wait(300);
      }
    } else if (move.kind === 'defend') { enemy.block += move.block; sfx.block(); }
    else if (move.kind === 'buff') enemy.strength += move.strength;
    else if (move.kind === 'debuff') { combat.weak += move.weak ?? 0; combat.vuln += move.vuln ?? 0; }
    else if (move.kind === 'poison') { combat.poison += move.poison; sfx.poison(); }
    else if (move.kind === 'curse') {
      combat.discard.push({ id: 'waterlogged', up: false, uid: nextUid() });
      combat.log.push('A Waterlogged page slips into your discard.');
    }
    render();
    await wait(430);
    if (checkCombatEnd()) { render(); return; }
  }
  // New player turn: block expires, statuses tick down, fresh hand.
  combat.turn++;
  run.turns++;
  combat.block = 0;
  combat.energy = combat.maxEnergy;
  combat.weak = Math.max(0, combat.weak - 1);
  combat.vuln = Math.max(0, combat.vuln - 1);
  for (const enemy of combat.enemies) {
    enemy.weak = Math.max(0, enemy.weak - 1);
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    enemy.poison = Math.max(0, enemy.poison - 1);
  }
  combat.poison = Math.max(0, combat.poison - 1);
  drawCards(5);
  combat.busy = false;
  announce(`Turn ${combat.turn}. ${combat.energy} energy.`);
  render();
}

// ---------------- rewards, shop, rest, events ----------------

function rollRewardCards(floor, count = 3) {
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const rarity = rollRarity(rng, floor);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !chosen.includes(id));
    if (pool.length) chosen.push(pick(rng, pool));
  }
  return chosen;
}

function rollRelic() {
  const left = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return left.length ? pick(rng, left) : null;
}

function gainRelic(id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'glassHeart') { run.maxHp += 12; heal(12); }
}

function openReward(node) {
  let gold = node.kind === 'elite' ? 42 + Math.floor(rng() * 18) : 16 + Math.floor(rng() * 16) + node.row * 2;
  if (hasRelic('gildedQuill')) gold = Math.floor(gold * 1.25);
  reward = {
    cards: rollRewardCards(node.row + 1),
    gold,
    relic: node.kind === 'elite' ? rollRelic() : null,
    potion: rng() < 0.35 && run.potions.length < 3 ? pick(rng, Object.keys(POTIONS)) : null,
    elite: node.kind === 'elite',
  };
  run.gold += gold;
  screen = 'reward';
  sfx.reward();
  announce(`Victory. ${gold} gold. Choose a card.`);
}

function openShop() {
  shop = {
    cards: rollRewardCards(floorOf(), 3).map((id) => ({
      id, price: { common: 48, uncommon: 74, rare: 128 }[CARDS[id].rarity] + Math.floor(rng() * 14), sold: false,
    })),
    relic: rollRelic(), relicPrice: 148, relicSold: false,
    potion: pick(rng, Object.keys(POTIONS)), potionPrice: 42, potionSold: false,
    removePrice: 68, removing: false,
  };
  screen = 'shop';
}

const EVENTS = [
  {
    title: 'A Dry Alcove', art: 'rest',
    text: 'Behind a fallen shelf, one alcove stayed dry. A kettle still steams, impossibly. Someone was here recently — or the Archive remembers being kind.',
    choices: [
      { label: 'Rest by the kettle', detail: 'Heal 14 HP', apply: () => heal(14) },
      { label: 'Search the dry shelves', detail: 'Gain a random card', apply: () => run.deck.push({ id: pick(rng, rollRewardCards(floorOf(), 1)), up: false, uid: nextUid() }) },
      { label: 'Leave it for the next cataloguer', detail: 'Gain 30 gold in gratitude', apply: () => { run.gold += 30; } },
    ],
  },
  {
    title: 'The Moth Parliament', art: 'event',
    text: 'A parliament of ink moths debates your deck in wingbeats. Their speaker offers a trade: one of your pages, annotated in gold dust, for safe passage.',
    choices: [
      { label: 'Accept the annotation', detail: 'Upgrade a random card, lose 6 HP', apply: () => { const c = pick(rng, run.deck.filter((d) => !d.up)); if (c) c.up = true; run.hp = Math.max(1, run.hp - 6); } },
      { label: 'Offer gold instead', detail: 'Pay 40 gold, gain a relic', apply: () => { if (run.gold >= 40) { run.gold -= 40; gainRelic(rollRelic()); } } },
      { label: 'Bow and back away', detail: 'Nothing happens', apply: () => {} },
    ],
  },
  {
    title: 'A Flooded Vault', art: 'key',
    text: 'The vault door hangs open. Inside, a strongbox glints under black water. Something long and patient moves beneath the surface.',
    choices: [
      { label: 'Wade in and grab it', detail: 'Gain 85 gold, take 9 damage', apply: () => { run.gold += 85; run.hp = Math.max(1, run.hp - 9); } },
      { label: 'Fish with a bookmark ribbon', detail: 'Gain a potion', apply: () => { if (run.potions.length < 3) run.potions.push(pick(rng, Object.keys(POTIONS))); } },
      { label: 'Mark it on the map and go', detail: 'Heal 6 HP', apply: () => heal(6) },
    ],
  },
];

function enterNode(node) {
  run.current = node.id;
  run.visited.push(node.id);
  node.done = true;
  sfx.click();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') startCombat(node);
  else if (node.kind === 'shop') openShop();
  else if (node.kind === 'rest') { restMode = null; screen = 'rest'; }
  else { eventState = { ...pick(rng, EVENTS), resolved: null }; screen = 'event'; }
  render();
}

function usePotion(index) {
  if (screen !== 'combat' || !combat || combat.busy) return;
  const id = run.potions[index];
  if (!id) return;
  run.potions.splice(index, 1);
  if (id === 'emberDraught') {
    const alive = combat.enemies.filter((e) => e.hp > 0);
    if (alive.length) damageEnemy(pick(rng, alive), 12, 'potion');
  } else if (id === 'brineTonic') combat.block += 12;
  else if (id === 'swiftInk') drawCards(3);
  else if (id === 'vigorElixir') combat.energy += 2;
  combat.log.push(`Drank ${POTIONS[id].name}.`);
  sfx.coin();
  checkCombatEnd();
  render();
}

// ---------------- rendering ----------------

function cardHtml(entry, { cls = '', action = '', price = null, sold = false } = {}) {
  const card = resolveCard(entry);
  const playable = screen === 'combat' && combat && !combat.busy && combat.energy >= card.cost;
  const selected = combat?.selected === entry.uid;
  return `<button class="card rarity-${card.rarity} type-${card.type} ${cls} ${selected ? 'selected' : ''} ${screen === 'combat' && !playable ? 'unplayable' : ''}"
      ${action ? `data-action="${action}" data-uid="${entry.uid}" data-id="${card.id}"` : 'disabled'}
      aria-label="${card.name}${card.upgraded ? ' upgraded' : ''}, cost ${card.cost}. ${card.text}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${card.name}${card.upgraded ? '+' : ''}</span>
    <span class="card-art">${icon(card.icon, 'card-icon')}</span>
    <span class="card-type">${card.type} · ${card.rarity}</span>
    <span class="card-text">${card.text}</span>
    ${price !== null ? `<span class="card-price">${sold ? 'Sold' : `${price} gold`}</span>` : ''}
  </button>`;
}

function statusPips(obj) {
  const pips = [];
  if (obj.block > 0) pips.push(`<span class="pip block-pip">${icon('shield')} ${obj.block}</span>`);
  if (obj.strength) pips.push(`<span class="pip str-pip">Str ${obj.strength > 0 ? '+' : ''}${obj.strength}</span>`);
  if (obj.dex) pips.push(`<span class="pip">Dex +${obj.dex}</span>`);
  if (obj.vuln) pips.push(`<span class="pip vuln-pip">Vulnerable ${obj.vuln}</span>`);
  if (obj.weak) pips.push(`<span class="pip weak-pip">Weak ${obj.weak}</span>`);
  if (obj.poison) pips.push(`<span class="pip poison-pip">Poison ${obj.poison}</span>`);
  return pips.length ? `<div class="pips">${pips.join('')}</div>` : '';
}

function topBar() {
  const relics = run.relics.map((id) => `<span class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${icon(RELICS[id].icon)}</span>`).join('');
  const potions = run.potions.map((id, i) =>
    `<button class="potion" data-action="potion" data-index="${i}" title="${POTIONS[id].name}: ${POTIONS[id].text}${screen === 'combat' ? ' (click to drink)' : ''}">${icon(POTIONS[id].icon)}</button>`).join('');
  return `<header class="topbar">
    <div class="brand">${icon('binding')} Ashen Archive</div>
    <div class="stat hp-stat">${icon('heart')} <b>${run.hp}</b>/${run.maxHp}</div>
    <div class="stat gold-stat">${icon('coin')} <b>${run.gold}</b></div>
    <div class="stat">Floor <b>${Math.max(1, floorOf())}</b>/8</div>
    <div class="relics">${relics || '<span class="dim">no relics yet</span>'}</div>
    <div class="potions">${potions}</div>
    <button class="bar-btn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="bar-btn" data-action="mute" aria-label="Toggle sound">${isMuted() ? 'Muted' : 'Sound'}</button>
  </header>`;
}

function titleScreen() {
  const preview = ['finalDraft', 'drownedBell', 'venomFootnote'].map((id) => cardHtml({ id, up: false, uid: 0 }, { cls: 'preview-card' })).join('');
  return `<main class="screen title-screen">
    <div class="title-copy">
      <p class="kicker">A roguelike deckbuilder</p>
      <h1>Ashen<br>Archive</h1>
      <p class="lede">The library drowned, but the catalogue fights back. Draft cards from the
      margins, read every enemy's intent, and climb eight flooded rows to the Index Warden.</p>
      <button class="big-btn" data-action="start">Begin the climb</button>
      <p class="howto">Click a card to play it · targeted cards then click an enemy<br>
      Keys <b>1–9</b> select · <b>Enter</b> confirm target · <b>E</b> end turn · <b>D</b> deck · <b>M</b> mute</p>
    </div>
    <div class="title-art">${heroArt()}<div class="preview-row">${preview}</div></div>
  </main>`;
}

function mapScreen() {
  const open = reachable(run.map, run.current);
  const pos = (node) => ({ x: 24 + node.col * 26, y: 90 - node.row * 11.8 });
  let paths = '';
  for (const row of run.map) for (const node of row) for (const nextId of node.next) {
    const a = pos(node); const b = pos(findNode(run.map, nextId));
    const lit = run.visited.includes(node.id) && run.visited.includes(nextId);
    paths += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-path ${lit ? 'lit' : ''}"/>`;
  }
  const nodes = run.map.flat().map((node) => {
    const p = pos(node);
    const state = node.id === run.current ? 'current' : open.includes(node.id) ? 'open' : node.done ? 'done' : 'locked';
    return `<button class="map-node kind-${node.kind} ${state}" style="left:${p.x}%;top:${p.y}%"
      ${state === 'open' ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      aria-label="${node.kind} room, floor ${node.row + 1}${state === 'open' ? ', available' : ''}">
      ${icon(node.kind === 'battle' ? 'battle' : node.kind, 'node-icon')}
      <span>${node.kind}</span>
    </button>`;
  }).join('');
  return `<main class="screen map-screen">
    <div class="map-head"><h2>Choose your route</h2>
    <p>${run.current ? `Floor ${floorOf()} cleared. The water is rising — pick the next room.` : 'Three doors, all wet. Pick your first room.'}
    Elites guard relics; rests mend or sharpen; the Warden waits at the top.</p></div>
    <div class="map-board"><svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>${nodes}</div>
  </main>`;
}

function combatScreen() {
  const c = combat;
  const enemies = c.enemies.map((enemy, i) => {
    const move = ENEMIES[enemy.id].moves[enemy.moveIdx % ENEMIES[enemy.id].moves.length];
    const dead = enemy.hp <= 0;
    const targetable = c.selected && !dead;
    return `<div class="enemy ${dead ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${Date.now() - enemy.flash < 350 ? 'flash' : ''}"
        ${targetable ? `data-action="enemy" data-index="${i}" role="button" tabindex="0"` : ''} aria-label="${enemy.name}, ${enemy.hp} of ${enemy.maxHp} HP, intent ${intentText(move, enemy.strength)}">
      <div class="intent" title="${move.label}">${icon(intentIcon(move.kind))} ${intentText(move, enemy.strength)}<small>${move.label}</small></div>
      ${creatureArt(enemy.kind, enemy.hue)}
      <div class="enemy-name">${enemy.name}${enemy.elite ? ' ★' : ''}${enemy.boss ? ' ♛' : ''}</div>
      <div class="hpbar"><span style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></span><b>${Math.max(0, enemy.hp)}/${enemy.maxHp}</b></div>
      ${statusPips(enemy)}
    </div>`;
  }).join('');
  const hand = c.hand.map((entry, i) => {
    const tilt = (i - (c.hand.length - 1) / 2) * 3.2;
    const lift = Math.abs(i - (c.hand.length - 1) / 2) * 7;
    return `<div class="hand-slot" style="transform:rotate(${tilt}deg) translateY(${lift}px)">
      ${cardHtml(entry, { action: 'card' })}<span class="key-hint">${i + 1}</span></div>`;
  }).join('');
  const selectedCard = c.selected ? c.hand.find((h) => h.uid === c.selected) : null;
  return `<main class="screen combat-screen">
    <div class="arena">
      <div class="player-side">
        ${heroArt()}
        <div class="enemy-name">The Cataloguer</div>
        <div class="hpbar player-hp"><span style="width:${(run.hp / run.maxHp) * 100}%"></span><b>${run.hp}/${run.maxHp}</b></div>
        ${statusPips(c)}
      </div>
      <div class="enemies">${enemies}</div>
      <aside class="combat-log">${c.log.slice(-5).map((line) => `<p>${line}</p>`).join('')}</aside>
    </div>
    <div class="combat-bottom">
      <div class="pile draw-pile" title="Draw pile">${icon('binding')}<b>${c.draw.length}</b><small>draw</small></div>
      <div class="energy-orb" aria-label="${c.energy} of ${c.maxEnergy} energy"><b>${c.energy}</b><small>/${c.maxEnergy} energy</small></div>
      <div class="hand">${hand || '<p class="empty-hand">No cards in hand.</p>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${c.turn}</div>
        <button class="end-turn" data-action="end-turn" ${c.busy ? 'disabled' : ''}>${c.busy ? 'Enemy turn…' : 'End turn (E)'}</button>
        <div class="pile-row">
          <span class="pile" title="Discard pile">${icon('page')} ${c.discard.length} discard</span>
          <span class="pile" title="Exhaust pile">${icon('flame')} ${c.exhaust.length} exhaust</span>
        </div>
      </div>
    </div>
    ${selectedCard ? `<div class="target-banner">Choose a target for ${resolveCard(selectedCard).name} — click an enemy, or press Enter.</div>` : ''}
  </main>`;
}

function rewardScreen() {
  const cards = reward.cards.map((id) => cardHtml({ id, up: false, uid: 0 }, { cls: 'reward-card', action: 'reward-card' })).join('');
  const extras = [
    `<div class="reward-extra">${icon('coin')} <b>+${reward.gold} gold</b> collected</div>`,
    reward.relic ? `<div class="reward-extra relic-extra">${icon(RELICS[reward.relic].icon)} <b>${RELICS[reward.relic].name}</b> — ${RELICS[reward.relic].text}</div>` : '',
    reward.potion ? `<div class="reward-extra">${icon(POTIONS[reward.potion].icon)} <b>${POTIONS[reward.potion].name}</b> — ${POTIONS[reward.potion].text}</div>` : '',
  ].join('');
  return `<main class="screen reward-screen">
    <p class="kicker">${reward.elite ? 'Elite defeated' : 'Victory'}</p>
    <h2>Add a card to your deck</h2>
    <div class="reward-extras">${extras}</div>
    <div class="reward-row">${cards}</div>
    <button class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>
  </main>`;
}

function restScreen() {
  if (restMode === 'upgrade') {
    const cards = run.deck.filter((c) => !c.up).map((c) => cardHtml(c, { cls: 'small-card', action: 'upgrade-card' })).join('');
    return `<main class="screen rest-screen"><h2>Annotate a card</h2>
      <p>Choose one card to upgrade for the rest of the run.</p>
      <div class="deck-grid">${cards || '<p>Every card is already upgraded.</p>'}</div>
      <button class="ghost-btn" data-action="rest-back">Back</button></main>`;
  }
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<main class="screen rest-screen">
    <div class="rest-art">${icon('rest', 'rest-icon')}</div>
    <h2>A dry landing</h2>
    <p>For once, the shelves are above the waterline. Mend your wounds, or sharpen a page.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">${icon('heart')}<b>Rest</b><span>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)})</span></button>
      <button class="choice-card" data-action="rest-upgrade">${icon('quill')}<b>Annotate</b><span>Upgrade one card in your deck</span></button>
    </div>
  </main>`;
}

function shopScreen() {
  if (shop.removing) {
    const cards = run.deck.map((c) => cardHtml(c, { cls: 'small-card', action: 'remove-card' })).join('');
    return `<main class="screen shop-screen"><h2>Remove a card — ${shop.removePrice} gold</h2>
      <div class="deck-grid">${cards}</div>
      <button class="ghost-btn" data-action="shop-back">Back to the shop</button></main>`;
  }
  const cards = shop.cards.map((item) =>
    cardHtml({ id: item.id, up: false, uid: 0 }, { cls: 'reward-card', action: item.sold ? '' : 'shop-card', price: item.price, sold: item.sold })).join('');
  return `<main class="screen shop-screen">
    <p class="kicker">The ferryman's stall</p><h2>Spend your gold</h2>
    <div class="reward-row">${cards}</div>
    <div class="shop-extras">
      ${shop.relic ? `<button class="choice-card slim" data-action="shop-relic" ${shop.relicSold || run.gold < shop.relicPrice ? 'disabled' : ''}>
        ${icon(RELICS[shop.relic].icon)}<b>${RELICS[shop.relic].name} — ${shop.relicSold ? 'Sold' : `${shop.relicPrice} gold`}</b><span>${RELICS[shop.relic].text}</span></button>` : ''}
      <button class="choice-card slim" data-action="shop-potion" ${shop.potionSold || run.gold < shop.potionPrice || run.potions.length >= 3 ? 'disabled' : ''}>
        ${icon(POTIONS[shop.potion].icon)}<b>${POTIONS[shop.potion].name} — ${shop.potionSold ? 'Sold' : `${shop.potionPrice} gold`}</b><span>${POTIONS[shop.potion].text}</span></button>
      <button class="choice-card slim" data-action="shop-remove" ${run.gold < shop.removePrice ? 'disabled' : ''}>
        ${icon('flame')}<b>Burn a card — ${shop.removePrice} gold</b><span>Remove one card from your deck</span></button>
    </div>
    <button class="big-btn" data-action="leave">Leave the stall</button>
  </main>`;
}

function eventScreen() {
  const ev = eventState;
  if (ev.resolved) {
    return `<main class="screen event-screen"><div class="rest-art">${icon(ev.art, 'rest-icon')}</div>
      <h2>${ev.title}</h2><p class="event-text">${ev.resolved}</p>
      <button class="big-btn" data-action="leave">Climb on</button></main>`;
  }
  const choices = ev.choices.map((choice, i) =>
    `<button class="choice-card" data-action="event-choice" data-index="${i}"><b>${choice.label}</b><span>${choice.detail}</span></button>`).join('');
  return `<main class="screen event-screen">
    <div class="rest-art">${icon(ev.art, 'rest-icon')}</div>
    <h2>${ev.title}</h2><p class="event-text">${ev.text}</p>
    <div class="choice-row">${choices}</div>
  </main>`;
}

function endScreen() {
  return `<main class="screen end-screen">
    <p class="kicker">${endInfo.win ? 'Run complete' : 'Run ended'}</p>
    <h2>${endInfo.title}</h2>
    <p class="event-text">${endInfo.text}</p>
    <div class="end-stats">
      <span>${icon('battle')} ${run.kills} victories</span>
      <span>${icon('binding')} ${run.deck.length} cards</span>
      <span>${icon('coin')} ${run.gold} gold</span>
      <span>${icon('key')} ${run.relics.length} relics</span>
    </div>
    <button class="big-btn" data-action="restart">Start a new run</button>
  </main>`;
}

function deckOverlay() {
  if (!deckOpen) return '';
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay" data-action="deck-close"><div class="overlay-panel" role="dialog" aria-label="Your deck">
    <h2>Your deck (${run.deck.length})</h2>
    <div class="deck-grid">${sorted.map((c) => cardHtml(c, { cls: 'small-card' })).join('')}</div>
    <button class="ghost-btn" data-action="deck-close">Close (D)</button>
  </div></div>`;
}

function render() {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    rest: restScreen, shop: shopScreen, event: eventScreen, end: endScreen,
  };
  app.innerHTML = `${screen === 'title' ? '' : topBar()}${screens[screen]()}
    ${floaters.map((f) => `<div class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${f.text}</div>`).join('')}
    ${deckOverlay()}`;
}

// ---------------- input ----------------

function clickCard(entry) {
  if (!combat || combat.busy) return;
  const card = resolveCard(entry);
  if (combat.energy < card.cost) { combat.log.push(`Not enough energy for ${card.name}.`); render(); return; }
  if (card.target === 'enemy') {
    combat.selected = combat.selected === entry.uid ? null : entry.uid;
    sfx.click();
    render();
  } else {
    playCard(entry, null);
  }
}

const actions = {
  start() { screen = 'map'; sfx.bell(); render(); },
  restart() { run = freshRun(); combat = null; endInfo = null; screen = 'map'; render(); },
  node(el) { enterNode(findNode(run.map, el.dataset.id)); },
  card(el) { const entry = combat.hand.find((c) => c.uid === Number(el.dataset.uid)); if (entry) clickCard(entry); },
  enemy(el) {
    const entry = combat.hand.find((c) => c.uid === combat.selected);
    if (entry) playCard(entry, combat.enemies[Number(el.dataset.index)]);
  },
  'end-turn'() { endTurn(); },
  potion(el) { usePotion(Number(el.dataset.index)); },
  'reward-card'(el) {
    run.deck.push({ id: el.dataset.id, up: false, uid: nextUid() });
    if (reward.relic) gainRelic(reward.relic);
    if (reward.potion && run.potions.length < 3) run.potions.push(reward.potion);
    reward = null; screen = 'map'; sfx.coin(); render();
  },
  'reward-skip'() {
    if (reward.relic) gainRelic(reward.relic);
    if (reward.potion && run.potions.length < 3) run.potions.push(reward.potion);
    reward = null; screen = 'map'; render();
  },
  'rest-heal'() { heal(Math.floor(run.maxHp * 0.3)); screen = 'map'; sfx.reward(); render(); },
  'rest-upgrade'() { restMode = 'upgrade'; render(); },
  'rest-back'() { restMode = null; render(); },
  'upgrade-card'(el) {
    const entry = run.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (entry) entry.up = true;
    restMode = null; screen = 'map'; sfx.reward(); render();
  },
  'shop-card'(el) {
    const item = shop.cards.find((c) => c.id === el.dataset.id && !c.sold);
    if (item && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      run.deck.push({ id: item.id, up: false, uid: nextUid() });
      sfx.coin();
    }
    render();
  },
  'shop-relic'() {
    if (run.gold >= shop.relicPrice && !shop.relicSold) {
      run.gold -= shop.relicPrice; shop.relicSold = true; gainRelic(shop.relic); sfx.coin();
    }
    render();
  },
  'shop-potion'() {
    if (run.gold >= shop.potionPrice && !shop.potionSold && run.potions.length < 3) {
      run.gold -= shop.potionPrice; shop.potionSold = true; run.potions.push(shop.potion); sfx.coin();
    }
    render();
  },
  'shop-remove'() { shop.removing = true; render(); },
  'shop-back'() { shop.removing = false; render(); },
  'remove-card'(el) {
    if (run.gold >= shop.removePrice) {
      run.gold -= shop.removePrice;
      run.deck = run.deck.filter((c) => c.uid !== Number(el.dataset.uid));
      shop.removing = false; sfx.hit();
    }
    render();
  },
  'event-choice'(el) {
    const choice = eventState.choices[Number(el.dataset.index)];
    choice.apply();
    eventState.resolved = `${choice.label}. ${choice.detail}. The stacks settle, and the way up is open.`;
    sfx.reward();
    render();
  },
  leave() { screen = 'map'; render(); },
  deck() { deckOpen = true; render(); },
  'deck-close'() { deckOpen = false; render(); },
  mute() { setMuted(!isMuted()); render(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); render(); return; }
  if (key === 'd' && screen !== 'title') { deckOpen = !deckOpen; render(); return; }
  if (key === 'escape') { deckOpen = false; if (combat) combat.selected = null; render(); return; }
  if (screen === 'title' && (key === 'enter' || key === ' ')) { event.preventDefault(); actions.start(); return; }
  if (screen !== 'combat' || !combat || combat.busy) return;
  if (/^[1-9]$/.test(key)) {
    const entry = combat.hand[Number(key) - 1];
    if (entry) clickCard(entry);
  } else if (key === 'e') endTurn();
  else if (key === 'enter' && combat.selected) {
    const entry = combat.hand.find((c) => c.uid === combat.selected);
    const target = combat.enemies.filter((e) => e.hp > 0)[combat.targetIdx] ?? combat.enemies.find((e) => e.hp > 0);
    if (entry && target) playCard(entry, target);
  } else if (key === 'tab' && combat.selected) {
    event.preventDefault();
    const alive = combat.enemies.filter((e) => e.hp > 0).length;
    combat.targetIdx = (combat.targetIdx + 1) % Math.max(1, alive);
    combat.log.push(`Target ${combat.targetIdx + 1} of ${alive} — Enter to confirm.`);
    render();
  }
});

// ---------------- screenshot poses ----------------
// ?shot=combat|map|reward|boss stages a real mid-run state through the
// same state the game itself uses, so screenshots are honest renders.

function stageShot(name) {
  run.hp = 54; run.gold = 137;
  run.relics = ['brassKey', 'tideCharm', 'echoBell'];
  run.potions = ['emberDraught', 'swiftInk'];
  const extra = ['twinFangs', 'crackedLens', 'venomFootnote', 'brineWard', 'drownedBell', 'redInkRage'];
  for (const id of extra) run.deck.push({ id, up: id === 'crackedLens', uid: nextUid() });
  run.kills = 4;
  const nodeAt = (row, col) => run.map[row][col];
  if (name === 'map') {
    const path = [nodeAt(0, 1), nodeAt(1, 1), nodeAt(2, 2)];
    // Rewire a clean, legible route for the pose.
    path[0].next = [path[1].id]; path[1].next = [path[2].id];
    path[2].next = [nodeAt(3, 1).id, nodeAt(3, 2).id];
    for (const node of path) { node.done = true; run.visited.push(node.id); }
    run.current = path[2].id;
    screen = 'map';
    return;
  }
  if (name === 'reward') {
    run.current = nodeAt(4, 0).id;
    reward = { cards: ['pyreOfPages', 'stormOfQuills', 'colophon'], gold: 54, relic: 'mothLantern', potion: 'vigorElixir', elite: true };
    screen = 'reward';
    return;
  }
  const boss = name === 'boss';
  const node = boss ? nodeAt(7, 0) : nodeAt(3, 1);
  run.current = node.id;
  startCombat(node);
  if (boss) {
    run.hp = 31;
    combat.enemies[0].hp = 74;
    combat.enemies[0].moveIdx = 5; // Closing Time — Attack 18
    combat.enemies[0].vuln = 2; combat.enemies[0].poison = 4; combat.enemies[0].strength = 3;
    combat.hand = [
      { id: 'finalDraft', up: true, uid: nextUid() },
      { id: 'ironBinding', up: false, uid: nextUid() },
      { id: 'marginalia', up: true, uid: nextUid() },
      { id: 'saltwaterCut', up: true, uid: nextUid() },
      { id: 'tideTurner', up: false, uid: nextUid() },
    ];
    combat.block = 9; combat.strength = 2; combat.turn = 6; combat.energy = 3;
    combat.log = ['The Index Warden: Rewrite the Rules.', 'Echo Bell rings: +4 damage.', 'Poison bites the Warden.'];
  } else {
    combat.enemies = [makeEnemy('drownedScribe', 3), makeEnemy('shelfEel', 3)];
    combat.enemies[0].hp = 27; combat.enemies[0].vuln = 2; combat.enemies[0].moveIdx = 1;
    combat.enemies[1].hp = 32; combat.enemies[1].poison = 3; combat.enemies[1].moveIdx = 2;
    combat.hand = [
      { id: 'crackedLens', up: true, uid: nextUid() },
      { id: 'twinFangs', up: false, uid: nextUid() },
      { id: 'brineWard', up: false, uid: nextUid() },
      { id: 'venomFootnote', up: false, uid: nextUid() },
      { id: 'marginalia', up: false, uid: nextUid() },
    ];
    combat.energy = 2; combat.block = 8; combat.turn = 3;
    combat.log = ['Drowned Scribe: Soak the Pages.', 'Played Cracked Lens+. Shelf Eel is Vulnerable.', 'Shelf Eel coils behind 8 Block.'];
    combat.enemies[1].block = 8;
  }
  screen = 'combat';
}

const shot = params.get('shot');
if (shot) stageShot(shot);
render();

// The stage is designed at 1280×720; scale it to fit smaller windows
// whole rather than letting the hand of cards clip off the edge.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720, 1.4);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();
