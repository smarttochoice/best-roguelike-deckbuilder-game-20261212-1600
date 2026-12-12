// DEAD LETTER ORBIT — main loop and action dispatch. Screens live in
// render.js, rules in combat.js/state.js; this file wires clicks and keys
// to the run: map hops, fights, drafts, shop, rest, events, the delivery.
import { G, newRun, EVENTS } from './state.js';
import { cardDef, rollDraft, KEEPSAKES } from './cards.js';
import { startCombat, playCard, endTurn, stepEnemies, aliveEnemies, canPlay } from './combat.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261212;
G.seed = seed;

function grantKeepsake(id) {
  if (!id || G.keepsakes.includes(id)) return null;
  G.keepsakes.push(id);
  if (id === 'thickEnv') { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
  return KEEPSAKES[id].name;
}

function randomKeepsake() {
  const left = Object.keys(KEEPSAKES).filter((id) => !G.keepsakes.includes(id));
  return left.length ? G.rng.pick(left) : null;
}

function enterNode(node) {
  G.node = node;
  node.done = true;
  G.floor = node.row;
  G.overlay = null;
  if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(node.kind);
    sfx.stamp();
  } else if (node.kind === 'shop') {
    const discount = G.keepsakes.includes('brassKey') ? 0.75 : 1;
    const price = (id) => Math.round(({ common: 45, uncommon: 75, rare: 130 }[cardDef({ id }).rarity] || 60) * discount);
    G.shop = {
      cards: rollDraft(G.rng, 4).map((id) => ({ id, price: price(id), sold: false })),
      keepsake: (() => { const id = randomKeepsake(); return id ? { id, price: Math.round(150 * discount), sold: false } : null; })(),
    };
    G.screen = 'shop';
  } else if (node.kind === 'rest') {
    G.message = '';
    G.screen = 'rest';
  } else if (node.kind === 'event') {
    G.event = { def: G.rng.pick(EVENTS), result: null };
    G.screen = 'event';
  }
}

function combatWon() {
  const kind = G.combat.kind;
  if (kind === 'boss') {
    G.screen = 'victory';
    sfx.win();
    return;
  }
  const scrip = kind === 'elite' ? G.rng.int(55, 80) : G.rng.int(24, 42);
  G.scrip += scrip;
  G.stats.scripEarned += scrip;
  let extra = '';
  if (kind === 'elite') {
    const name = grantKeepsake(randomKeepsake());
    if (name) extra = ` Keepsake gained: ${name}.`;
  }
  G.reward = {
    title: kind === 'elite' ? 'INSPECTOR POST CLEARED — DRAFT A CARD' : 'STATION CLEARED — DRAFT A CARD',
    subtitle: `+${scrip} scrip salvaged${extra} Add 1 card to your deck, or skip.`,
    choices: rollDraft(G.rng, 3),
    after: 'map',
  };
  G.screen = 'reward';
  sfx.coin();
}

function pickCard(i) {
  const c = G.combat;
  if (!c || c.phase !== 'player' || !c.hand[i]) return;
  const def = cardDef(c.hand[i]);
  if (!canPlay(c.hand[i])) { sfx.block(); return; }
  if (def.target === 'enemy') {
    c.selected = c.selected === i ? -1 : i;
    sfx.card();
  } else {
    if (playCard(i, null)) sfx.card();
  }
}

function dispatch(action, data) {
  if (G.frozen) return;
  switch (action) {
    case 'start':
      newRun((Math.random() * 1e9) | 0);
      sfx.stamp();
      break;
    case 'node': enterNode(data); break;
    case 'card': pickCard(data); break;
    case 'enemy': {
      const c = G.combat;
      if (c && c.selected >= 0 && playCard(c.selected, data)) sfx.hit();
      break;
    }
    case 'endTurn': endTurn(); sfx.stamp(); break;
    case 'overlay': G.overlay = G.overlay === data ? null : data; break;
    case 'closeOverlay': G.overlay = null; break;
    case 'draft':
      G.deck.push({ id: data, up: false });
      G.screen = 'map';
      sfx.coin();
      break;
    case 'skipDraft': G.screen = 'map'; break;
    case 'buyCard': {
      const item = G.shop.cards[data];
      if (item && !item.sold && G.scrip >= item.price) {
        G.scrip -= item.price; item.sold = true;
        G.deck.push({ id: item.id, up: false });
        sfx.coin();
      }
      break;
    }
    case 'buyKeepsake': {
      const item = G.shop.keepsake;
      if (item && !item.sold && G.scrip >= item.price) {
        G.scrip -= item.price; item.sold = true;
        grantKeepsake(item.id);
        sfx.coin();
      }
      break;
    }
    case 'leaveShop': G.screen = 'map'; break;
    case 'restHeal': {
      const heal = Math.round(G.maxHp * 0.3);
      G.hp = Math.min(G.maxHp, G.hp + heal);
      G.screen = 'map';
      sfx.block();
      break;
    }
    case 'restUpgrade': {
      const plain = G.deck.filter((c) => !c.up);
      if (plain.length) G.rng.pick(plain).up = true;
      G.screen = 'map';
      sfx.stamp();
      break;
    }
    case 'eventChoice': {
      const res = G.event.def.choices[data].apply();
      if (res === 'keepsake') {
        const name = grantKeepsake(randomKeepsake());
        G.event.result = name ? `You take the ${name}. It hums approvingly.` : 'Nothing left to take but quiet.';
      } else {
        G.event.result = res;
      }
      if (G.hp <= 0) { G.hp = 0; G.screen = 'defeat'; sfx.lose(); }
      break;
    }
    case 'eventDone': G.screen = 'map'; break;
    case 'empty':
      if (G.combat) G.combat.selected = -1;
      break;
    case 'key': handleKey(data); break;
  }
}

function handleKey(key) {
  if (key === 'Escape') {
    if (G.overlay) G.overlay = null;
    else if (G.combat) G.combat.selected = -1;
    return;
  }
  if (key === 'd' || key === 'D') { G.overlay = G.overlay === 'deck' ? null : 'deck'; return; }
  if (key === 'm' || key === 'M') { G.overlay = G.overlay === 'map' ? null : 'map'; return; }
  if (key === 'r' || key === 'R') {
    if (G.screen === 'victory' || G.screen === 'defeat' || G.screen === 'title') dispatch('start');
    return;
  }
  if (G.screen !== 'combat' || !G.combat) return;
  const c = G.combat;
  if (/^[1-9]$/.test(key)) { pickCard(Number(key) - 1); return; }
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft') {
    const alive = aliveEnemies();
    if (alive.length) c.targetAt = (c.targetAt + (key === 'ArrowLeft' ? alive.length - 1 : 1)) % alive.length;
    return;
  }
  if (key === 'Enter' || key === ' ') {
    if (c.selected >= 0) {
      const alive = aliveEnemies();
      const target = alive[Math.min(c.targetAt, alive.length - 1)];
      if (target && playCard(c.selected, target)) sfx.hit();
    } else if (c.phase === 'player') {
      endTurn(); sfx.stamp();
    }
    return;
  }
  if (key === 'e' || key === 'E') { endTurn(); sfx.stamp(); }
}

attachInput(canvas, dispatch);

if (params.get('shot')) {
  stageShot(params.get('shot'), seed);
} else if (params.get('autostart')) {
  newRun(seed);
}

// Play-test / debugging handle: read-only snapshot of the run.
window.__game = {
  G,
  dispatch,
  snapshot: () => ({
    screen: G.screen, overlay: G.overlay, hp: G.hp, maxHp: G.maxHp, scrip: G.scrip,
    deck: G.deck.length, floor: G.floor, keepsakes: G.keepsakes.slice(),
    combat: G.combat ? {
      phase: G.combat.phase, turn: G.combat.turn, energy: G.combat.energy,
      hand: G.combat.hand.map((c) => { const d = cardDef(c); return { id: c.id, cost: d.cost, type: d.type, target: d.target, fx: d.fx }; }), draw: G.combat.drawPile.length,
      discard: G.combat.discard.length, block: G.combat.block,
      enemies: G.combat.enemies.map((e) => ({ name: e.name, hp: e.hp, dead: e.dead, intent: e.intent && e.intent.kind })),
    } : null,
    available: G.map ? G.map.rows.flat().filter((n) => !n.done).length : 0,
  }),
};

let last = performance.now();
let endTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.time += dt;
  const c = G.combat;
  if (c && !G.frozen) {
    stepEnemies(dt);
    for (const f of c.floaters) f.age += dt;
    c.floaters = c.floaters.filter((f) => f.age < 1.2);
    for (const e of c.enemies) {
      e.flash = Math.max(0, e.flash - dt * 4);
      e.shake = Math.max(0, e.shake - dt * 3);
      e.lunge = Math.max(0, e.lunge - dt * 2.2);
    }
    if ((c.phase === 'won' || c.phase === 'lost') && G.screen === 'combat') {
      endTimer += dt;
      if (endTimer > 0.9) {
        endTimer = 0;
        if (c.phase === 'won') combatWon();
        else { G.screen = 'defeat'; sfx.lose(); }
      }
    } else {
      endTimer = 0;
    }
  }
  render(ctx, G.time);
  if (G.frozen) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
