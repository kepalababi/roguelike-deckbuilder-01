# Ashen Archive — a roguelike deckbuilder

A complete, original roguelike deckbuilder that plays offline in a desktop
browser from static files. The library drowned; you are its last cataloguer.
Climb **eight flooded rows** of branching rooms — battles, elites, rests, a
ferryman's shop, strange events — draft a card after every victory, and face
**The Index Warden** at the top before the water takes the last dry page.

## How a run works

- **The map is a route, not a corridor.** Each row offers three rooms and
  every room links upward, so you choose your risk: an elite for its relic,
  a rest to mend or annotate (upgrade) a card, a shop to buy cards, relics
  and potions — or to burn a card out of your deck entirely.
- **Combat is read, then played.** Every enemy telegraphs its intent above
  its head — *Attack 11 · Crush*, *Defend 12*, *Poison 3*, *Curse* — so each
  turn is a small puzzle: spend your **3 energy** from a hand of five,
  block what you cannot kill, and stack **Vulnerable, Weak and Poison**
  where they multiply.
- **The deck is the character.** 25+ original cards (Ember Jab, Cracked
  Lens, Drowned Bell, Pyre of Pages…), each with an upgraded form, across
  common, uncommon and rare rarities. Skipping a reward is a real choice:
  a lean deck draws its best cards more often.
- **Relics bend the rules** — a Brass Key that opens every fight behind
  Block, an Echo Bell that makes every third attack ring louder, a Tide
  Charm for a bigger first turn — and potions sit in the top bar, one click
  from saving a run.
- **Enemies have habits.** Ink Moths dust you with Weak, Drowned Scribes
  soak Waterlogged curses into your discard, Bell Wraiths breathe poison,
  and the Warden rewrites the rules mid-fight before Closing Time.

## Controls

Click a card to play it; targeted cards then click an enemy. Keys **1–9**
select a card, **Tab** cycles targets, **Enter** confirms, **E** ends the
turn, **D** opens your deck, **M** mutes the synthesized WebAudio sound
(card swishes, bell tolls, page turns — no audio files). Runs are seeded:
add `?seed=123` to replay the same climb.

## Structure

`game/` is plain static files — `index.html`, one stylesheet, and ES
modules under `game/src/` (`cards.js` and `enemies.js` are pure data,
`engine.js` is the testable rules core: seeded RNG, map generation,
damage arithmetic; `main.js` renders and runs the game; `audio.js`
synthesizes every sound). No libraries, no network requests, no build step.

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
The four screenshots are real renders of the game's own code, staged with
`?shot=` poses that build genuine mid-run states: a two-enemy fight with
intents and a full hand, the route map mid-climb, an elite reward draft,
and the boss fight. Logic tests pass with `node --test test/logic.test.mjs`.

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kepalababi/roguelike-deckbuilder-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kepalababi/roguelike-deckbuilder-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
