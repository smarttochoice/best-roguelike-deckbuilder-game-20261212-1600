// Run state for DEAD LETTER ORBIT: one postie, one deck, one route chart
// of stations that ends at the Dead Letter Office. G is the single mutable
// game object every module reads; screens are swapped by setting G.screen.
import { makeRng } from './random.js';
import { STARTER_DECK } from './cards.js';

export const G = {
  screen: 'title', // title | map | combat | reward | shop | rest | event | victory | defeat
  overlay: null,   // null | 'deck' | 'discard' | 'map'
  seed: 1,
  rng: makeRng(1),
  frozen: false,   // screenshot staging: no timers, no idle motion
  time: 0,
  hp: 72, maxHp: 72, scrip: 99,
  deck: [], keepsakes: [],
  map: null, node: null, floor: 0,
  combat: null, reward: null, shop: null, event: null,
  stats: { fights: 0, cardsPlayed: 0, scripEarned: 0 },
  message: '',
};

export const NODE_META = {
  combat: { label: 'Station', icon: '✉', color: '#2e6fb7' },
  elite:  { label: 'Inspector', icon: '★', color: '#c0392b' },
  shop:   { label: 'Shop', icon: '¢', color: '#b8860b' },
  rest:   { label: 'Rest', icon: '☾', color: '#2e8b6e' },
  event:  { label: 'Postbox', icon: '?', color: '#7d4fa6' },
  boss:   { label: 'FINAL DELIVERY', icon: '⚑', color: '#8e1f1f' },
};

const ROWS = 9; // rows 0..7 hops, row 8 the Dead Letter Office

function nodeKind(rng, row, col, cols) {
  if (row === 0) return 'combat';
  if (row === ROWS - 2) return col === 0 ? 'rest' : rng.pick(['rest', 'shop']);
  const r = rng.next();
  if (row >= 3 && r < 0.16) return 'elite';
  if (r < 0.34) return 'event';
  if (r < 0.48) return 'shop';
  if (r < 0.60) return 'rest';
  return 'combat';
}

// Branching route chart: each hop offers 2–4 stations, edges run to the
// nearest stations of the next hop, and every road ends at the boss.
export function buildMap(rng) {
  const rows = [];
  for (let row = 0; row < ROWS - 1; row++) {
    const cols = row === 0 ? 3 : rng.int(2, 4);
    const nodes = [];
    for (let col = 0; col < cols; col++) {
      nodes.push({
        id: `r${row}c${col}`, row, col, cols,
        kind: nodeKind(rng, row, col, cols),
        next: [], done: false,
        x: 0, y: 0,
      });
    }
    rows.push(nodes);
  }
  const boss = { id: 'boss', row: ROWS - 1, col: 0, cols: 1, kind: 'boss', next: [], done: false, x: 0, y: 0 };
  rows.push([boss]);
  for (let row = 0; row < ROWS - 1; row++) {
    const here = rows[row], above = rows[row + 1];
    for (const node of here) {
      const frac = here.length === 1 ? 0.5 : node.col / (here.length - 1);
      const sorted = above.slice().sort((a, b) => {
        const fa = above.length === 1 ? 0.5 : a.col / (above.length - 1);
        const fb = above.length === 1 ? 0.5 : b.col / (above.length - 1);
        return Math.abs(fa - frac) - Math.abs(fb - frac);
      });
      node.next = sorted.slice(0, above.length === 1 ? 1 : (rng.chance(0.55) ? 2 : 1)).map((n) => n.id);
    }
    // every station above must be reachable from somewhere below
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        rng.pick(here).next.push(up.id);
      }
    }
  }
  const byId = {};
  for (const row of rows) for (const n of row) byId[n.id] = n;
  return { rows, byId, bossId: 'boss' };
}

export function availableNodes() {
  if (!G.map) return [];
  if (!G.node) return G.map.rows[0];
  return G.node.next.map((id) => G.map.byId[id]).filter((n) => n && !n.done);
}

export function newRun(seed) {
  G.seed = seed;
  G.rng = makeRng(seed);
  G.hp = 72; G.maxHp = 72; G.scrip = 99;
  G.deck = STARTER_DECK.map((id) => ({ id, up: false }));
  G.keepsakes = [];
  G.map = buildMap(G.rng);
  G.node = null; G.floor = 0;
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.overlay = null;
  G.stats = { fights: 0, cardsPlayed: 0, scripEarned: 0 };
  G.message = 'The route is dead. The letter is not. Deliver it.';
  G.screen = 'map';
}

export const EVENTS = [
  {
    title: 'A Postbox That Hums',
    body: 'An old orbital postbox hums a sorting rhythm. Something inside is still warm.',
    choices: [
      { label: 'Reach in (heal 14 HP)', apply: () => { G.hp = Math.min(G.maxHp, G.hp + 14); return 'A thermos of soup, still hot. +14 HP.'; } },
      { label: 'Shake it (gain 45 scrip, take 6 damage)', apply: () => { G.scrip += 45; G.hp -= 6; return 'Loose change and one angry spring. +45 scrip, −6 HP.'; } },
    ],
  },
  {
    title: 'The Undelivered Shrine',
    body: 'Thousands of letters nobody claimed, stacked into a small patient shrine.',
    choices: [
      { label: 'Leave a stamp (upgrade a random card)', apply: () => {
          const plain = G.deck.filter((c) => !c.up);
          if (!plain.length) return 'Every card already shines. Nothing changes.';
          const c = G.rng.pick(plain); c.up = true;
          return 'One of your cards comes back reprinted, better.';
        } },
      { label: 'Take an offering (gain a keepsake)', apply: () => 'keepsake' },
    ],
  },
  {
    title: 'A Rival Postie',
    body: 'Another courier, faster shoes, worse manners. "Race you to the Office."',
    choices: [
      { label: 'Race (50%: +70 scrip, else −10 HP)', apply: () => {
          if (G.rng.chance(0.5)) { G.scrip += 70; return 'You win by a stamp. +70 scrip.'; }
          G.hp -= 10; return 'You lose, and the airlock bites. −10 HP.';
        } },
      { label: 'Trade routes (heal 8, gain 20 scrip)', apply: () => {
          G.hp = Math.min(G.maxHp, G.hp + 8); G.scrip += 20;
          return 'A fair trade over vacuum coffee. +8 HP, +20 scrip.';
        } },
    ],
  },
];
