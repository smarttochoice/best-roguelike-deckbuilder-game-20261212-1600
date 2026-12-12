// Combat engine: Postage (energy), a hand of mail, Padding (block),
// Stamps that Cancel detonates, and enemies whose stamped intent lands
// when you end the turn. Rendering reads G.combat; this file only mutates it.
import { G } from './state.js';
import { cardDef } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';

export function startCombat(kind) {
  const ids = encounterFor(G.rng, G.floor, kind);
  const scale = kind === 'boss' ? 1 : kind === 'elite' ? 1 + G.floor * 0.02 : 1 + G.floor * 0.04;
  const enemies = ids.map((id, i) => {
    const def = ENEMIES[id];
    const hp = Math.round(def.hp * scale * (0.92 + G.rng.next() * 0.16));
    return {
      id, def, name: def.name, hp, maxHp: hp, block: 0,
      stamps: 0, mark: 0, weak: 0, strength: 0,
      intent: null, patternAt: G.rng.int(0, def.pattern.length - 1),
      slot: i, flash: 0, shake: 0, lunge: 0, dead: false,
    };
  });
  G.combat = {
    kind, enemies, turn: 0, phase: 'player', // player | enemy | won | lost
    energy: 3, maxEnergy: 3,
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [], powers: [],
    block: G.keepsakes.includes('waxWard') ? 7 : 0,
    thorns: 0, weak: 0, mark: 0, strength: 0,
    selected: -1, targetAt: 0,
    floaters: [], log: [], enemyTimer: 0, enemyAt: 0,
    playedAnim: null,
  };
  for (const e of enemies) rollIntent(e);
  G.screen = 'combat';
  G.stats.fights++;
  beginPlayerTurn(true);
}

function rollIntent(e) {
  e.intent = e.def.pattern[e.patternAt % e.def.pattern.length];
  e.patternAt++;
}

export function aliveEnemies() {
  return G.combat.enemies.filter((e) => !e.dead);
}

function floater(slot, _y, text, color) {
  G.combat.floaters.push({ slot, text, color, age: 0 });
}

export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      c.log.push('Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++;
  c.phase = 'player';
  c.block = first ? c.block : 0;
  c.thorns = 0;
  c.energy = c.maxEnergy;
  if (first && G.keepsakes.includes('luckyMark')) c.energy += 1;
  let draw = 5;
  if (c.powers.includes('sorting')) draw += 1;
  if (first && G.keepsakes.includes('expressBag')) draw += 2;
  if (c.powers.includes('returnAddress')) c.thorns += 3;
  if (c.powers.includes('sense')) c.block += 4;
  if (c.powers.includes('postmaster')) {
    for (const e of aliveEnemies()) if (e.stamps > 0) hurtEnemy(e, e.stamps * 2, true);
  }
  if (G.keepsakes.includes('parcelPup') && aliveEnemies().length) {
    hurtEnemy(G.rng.pick(aliveEnemies()), 3, true);
    c.log.push('Parcel Pup zaps for 3.');
  }
  drawCards(draw);
  c.selected = -1;
  checkEnd();
}

export function hurtEnemy(e, amount, raw = false) {
  const c = G.combat;
  let dmg = amount;
  if (!raw) {
    if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (e.mark > 0) dmg = Math.floor(dmg * 1.5);
  }
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  dmg -= blocked;
  e.hp -= dmg;
  e.flash = 1; e.shake = 1;
  floater(e.slot, 0, dmg > 0 ? `−${dmg}` : 'Padded', dmg > 0 ? '#ffdf6b' : '#bcd6f5');
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; e.hp = 0;
    c.log.push(`${e.name} is filed away.`);
  }
  return dmg;
}

function hurtPlayer(amount) {
  const c = G.combat;
  let dmg = amount;
  if (c.mark > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  G.hp -= dmg;
  floater(-1, 0, dmg > 0 ? `−${dmg}` : 'Padded', dmg > 0 ? '#ff8a7a' : '#bcd6f5');
  if (G.hp <= 0) { G.hp = 0; c.phase = 'lost'; }
  return dmg;
}

export function canPlay(inst) {
  const c = G.combat;
  return c && c.phase === 'player' && cardDef(inst).cost <= c.energy;
}

// Play hand[handIndex] at target enemy (or null). Returns true if played.
export function playCard(handIndex, target) {
  const c = G.combat;
  if (!c || c.phase !== 'player') return false;
  const inst = c.hand[handIndex];
  if (!inst || !canPlay(inst)) return false;
  const def = cardDef(inst);
  const fx = def.fx;
  if (def.target === 'enemy' && (!target || target.dead)) return false;
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  c.selected = -1;
  G.stats.cardsPlayed++;
  c.playedAnim = { inst, age: 0 };
  c.log.push(`Played ${def.name}.`);

  const targets = def.target === 'all' ? aliveEnemies() : target ? [target] : [];
  for (const e of targets) {
    if (fx.stamps) e.stamps += fx.stamps;
    if (fx.mark) e.mark += fx.mark;
    if (fx.weak) e.weak += fx.weak;
    let dmg = fx.dmg || 0;
    if (fx.dmgPerBlock) dmg += c.block * fx.dmgPerBlock;
    if (fx.dmgPerStamp) dmg += e.stamps * fx.dmgPerStamp;
    if (dmg > 0) {
      if (fx.pierce) { const keep = e.block; e.block = 0; hurtEnemy(e, dmg); e.block = keep; }
      else hurtEnemy(e, dmg);
      if (def.type === 'attack' && c.powers.includes('perforation') && !e.dead) e.stamps += 1;
    }
    if (fx.eatStamps) e.stamps = 0;
  }
  if (fx.block) c.block += fx.block;
  if (fx.blockPerStamp) c.block += fx.blockPerStamp * aliveEnemies().reduce((s, e) => s + e.stamps, 0);
  if (fx.doubleBlock) c.block *= 2;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.energy) c.energy += fx.energy;
  if (fx.power) c.powers.push(fx.power);
  if (fx.draw) drawCards(fx.draw);
  if (fx.discardRandom && c.hand.length) {
    const i = G.rng.int(0, c.hand.length - 1);
    c.discard.push(c.hand.splice(i, 1)[0]);
  }
  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(inst);
  else c.discard.push(inst);
  checkEnd();
  return true;
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.phase !== 'player') return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  c.phase = 'enemy';
  c.enemyAt = 0;
  c.enemyTimer = G.frozen ? 0 : 0.45;
  if (c.weak > 0) c.weak--;
  if (c.mark > 0) c.mark--;
}

// Advance the enemy phase one intent at a time (called from the main loop).
export function stepEnemies(dt) {
  const c = G.combat;
  if (!c || c.phase !== 'enemy') return;
  c.enemyTimer -= dt;
  if (c.enemyTimer > 0) return;
  const alive = aliveEnemies();
  if (c.enemyAt >= alive.length) {
    for (const e of alive) {
      if (e.weak > 0) e.weak--;
      if (e.mark > 0) e.mark--;
      rollIntent(e);
    }
    beginPlayerTurn();
    return;
  }
  const e = alive[c.enemyAt++];
  e.lunge = 1;
  const intent = e.intent;
  if (intent.kind === 'attack') {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      let n = intent.n + e.strength;
      if (e.weak > 0) n = Math.floor(n * 0.75);
      hurtPlayer(n);
      if (c.thorns > 0 && !e.dead) hurtEnemy(e, c.thorns, true);
    }
    c.log.push(`${e.name} attacks.`);
  } else if (intent.kind === 'defend') {
    e.block += intent.n;
    c.log.push(`${e.name} pads itself (+${intent.n}).`);
  } else if (intent.kind === 'buff') {
    e.strength += intent.n;
    c.log.push(`${e.name} pumps up (+${intent.n} STR).`);
  } else if (intent.kind === 'debuff') {
    if (intent.what === 'weak') c.weak += intent.n; else c.mark += intent.n;
    c.log.push(`${e.name} hexes you.`);
  } else if (intent.kind === 'charge') {
    c.log.push(`${e.name} winds up…`);
  }
  c.enemyTimer = 0.55;
  checkEnd();
}

function checkEnd() {
  const c = G.combat;
  if (!c) return;
  if (G.hp <= 0) { c.phase = 'lost'; return; }
  if (aliveEnemies().length === 0 && c.phase !== 'won') c.phase = 'won';
}
