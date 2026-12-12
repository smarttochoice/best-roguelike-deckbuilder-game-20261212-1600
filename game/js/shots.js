// Staged screenshot scenes (?shot=cover|map|draft|boss): real game states,
// frozen mid-moment so the cover shows deck, hand, Postage, stamped enemy
// intents and the route strip in one frame. Nothing here is a mock-up —
// every pixel is the game's own render of a legal state.
import { G, newRun } from './state.js';
import { startCombat } from './combat.js';
import { ENEMIES } from './enemies.js';

function progressTo(row) {
  for (let r = 0; r < row; r++) G.map.rows[r][0].done = true;
  G.node = G.map.rows[row][0];
  G.node.done = true;
  G.floor = row;
}

function ensureTwoEnemies() {
  const c = G.combat;
  if (c.enemies.length >= 2) return;
  const def = ENEMIES.sortingArm;
  c.enemies.push({
    id: 'sortingArm', def, name: def.name, hp: 31, maxHp: 38, block: 0,
    stamps: 2, mark: 0, weak: 0, strength: 0,
    intent: { kind: 'attack', n: 4, hits: 2 }, patternAt: 1,
    slot: 1, flash: 0, shake: 0, lunge: 0, dead: false,
  });
}

export function stageShot(name, seed) {
  G.frozen = true;
  if (name === 'cover') {
    newRun(seed);
    G.hp = 58; G.scrip = 137;
    G.keepsakes = ['parcelPup', 'waxWard'];
    G.deck.push({ id: 'cancelStamp', up: false }, { id: 'heavyParcel', up: true }, { id: 'tapeShut', up: false });
    progressTo(2);
    startCombat('combat');
    ensureTwoEnemies();
    const c = G.combat;
    c.enemies[0].stamps = 4;
    c.enemies[0].intent = { kind: 'attack', n: 11 };
    c.enemies[0].hp = Math.min(c.enemies[0].hp, 34);
    c.hand = [
      { id: 'cancelStamp', up: false }, { id: 'opener', up: false },
      { id: 'bubble', up: false }, { id: 'heavyParcel', up: true },
      { id: 'firstStamp', up: false },
    ];
    c.energy = 2; c.block = 8; c.turn = 3;
    c.discard = [{ id: 'opener', up: false }, { id: 'bubble', up: false }, { id: 'opener', up: false }];
    c.log = ['Customs Bot pads itself (+9).', 'Played First-Class Stamp.'];
    c.floaters = []; for (const e of c.enemies) { e.flash = 0; e.shake = 0; }
    c.selected = 0;
  } else if (name === 'map') {
    newRun(seed);
    G.hp = 58; G.scrip = 137;
    G.keepsakes = ['parcelPup'];
    G.deck.push({ id: 'cancelStamp', up: false }, { id: 'tapeShut', up: false });
    progressTo(1);
    G.screen = 'map';
  } else if (name === 'draft') {
    newRun(seed);
    G.hp = 58; G.scrip = 164;
    G.keepsakes = ['parcelPup', 'waxWard'];
    progressTo(3);
    G.reward = {
      title: 'STATION CLEARED — DRAFT A CARD',
      subtitle: '+38 scrip salvaged · add 1 card to your deck, or skip',
      choices: ['cancelStamp', 'sortingOffice', 'heavyParcel'],
      after: 'map',
    };
    G.screen = 'reward';
  } else if (name === 'boss') {
    newRun(seed);
    G.hp = 44; G.scrip = 88;
    G.keepsakes = ['parcelPup', 'waxWard', 'luckyMark'];
    G.deck.push(
      { id: 'cancelStamp', up: true }, { id: 'heavyParcel', up: true },
      { id: 'sortingOffice', up: false }, { id: 'registered', up: false },
      { id: 'holdOffice', up: false }, { id: 'bulkMail', up: false },
    );
    progressTo(8);
    G.node = G.map.byId.boss;
    G.floor = 8;
    startCombat('boss');
    const c = G.combat;
    c.enemies[0].hp = 118;
    c.enemies[0].stamps = 6;
    c.enemies[0].intent = { kind: 'attack', n: 8, hits: 2 };
    c.hand = [
      { id: 'cancelStamp', up: true }, { id: 'registered', up: false },
      { id: 'bubble', up: false }, { id: 'heavyParcel', up: true },
      { id: 'postageRefund', up: false },
    ];
    c.energy = 3; c.block = 12; c.turn = 5;
    c.powers = ['perforation'];
    c.discard = [{ id: 'opener', up: false }, { id: 'bubble', up: false }];
    c.log = ['The Dead Letter Office hexes you.', 'Played Sorting Office.'];
    c.floaters = []; for (const e of c.enemies) { e.flash = 0; e.shake = 0; }
    c.selected = 0;
  }
  G.overlay = null;
}
