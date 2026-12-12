# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/smarttochoice/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/smarttochoice/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**DEAD LETTER ORBIT — the route is dead. The letter is not.** You are the
last postie of a dead orbital mail route, carrying the Final Letter through
9 hops of stations to the Dead Letter Office, the building that eats mail.
Your deck is mail: Letter Openers, Bubble Wrap, First-Class Stamps. Spend
**Postage** (energy), hide behind **Padding** (block), stick **Stamps** on
customs bots and sorting arms, then **Cancel the Stamps** to detonate them.
Enemy intents are stamped above their heads, so every turn is a plan.
Draft a card after every station, spend scrip at the Stamp Shop, rest,
upgrade, collect keepsakes (Parcel Pup included), and deliver.

Controls: click a card, then click an enemy · keys 1–9 pick a card ·
Tab/arrows aim, Enter delivers or ends the turn · E end turn · D deck ·
M route chart · Esc close. Static files only, no network, no build step.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand in / verify the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout (one job per file): `game/js/cards.js` the card pool and
keepsakes, `enemies.js` postal machinery and its stamped intents,
`state.js` run state and the branching route chart, `combat.js` the turn
engine (Postage, Padding, Stamps, powers), `art.js` every drawn shape,
`render.js` all screens and the hand of airmail cards, `input.js`
keyboard+mouse, `audio.js` WebAudio post-room sounds, `shots.js` staged
screenshot scenes, `random.js` seeded RNG, `main.js` loop and dispatch.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
