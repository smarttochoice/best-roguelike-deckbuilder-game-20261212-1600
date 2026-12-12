// Card pool for DEAD LETTER ORBIT. Every card is a piece of mail: attacks
// open, stamp and cancel; skills pad, sort and forward; powers keep the
// sorting office running. fx is read by combat.js; `up` overrides fx values
// for the upgraded (+) printing of the card.
export const CARDS = {
  opener:      { name: 'Letter Opener', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'blade',
                 text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { dmg: 9 } },
  bubble:      { name: 'Bubble Wrap', cost: 1, type: 'skill', rarity: 'starter', target: 'none', icon: 'shield',
                 text: 'Gain 5 Padding.', fx: { block: 5 }, up: { block: 8 } },
  firstStamp:  { name: 'First-Class Stamp', cost: 0, type: 'skill', rarity: 'starter', target: 'enemy', icon: 'stamp',
                 text: 'Apply 3 Stamps.', fx: { stamps: 3 }, up: { stamps: 5 } },
  paperCut:    { name: 'Paper Cut', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: 'blade',
                 text: 'Deal 3 damage. Draw 1 card.', fx: { dmg: 3, draw: 1 }, up: { dmg: 5 } },
  airmailDart: { name: 'Airmail Dart', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'dart',
                 text: 'Deal 7 damage. Ignores Padding.', fx: { dmg: 7, pierce: 1 }, up: { dmg: 10 } },
  returnSender:{ name: 'Return to Sender', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'return',
                 text: 'Deal 5 damage. Gain 4 Thorns this turn.', fx: { dmg: 5, thorns: 4 }, up: { dmg: 7, thorns: 6 } },
  extraPadding:{ name: 'Extra Padding', cost: 1, type: 'skill', rarity: 'common', target: 'none', icon: 'shield',
                 text: 'Gain 8 Padding.', fx: { block: 8 }, up: { block: 11 } },
  tapeShut:    { name: 'Tape It Shut', cost: 1, type: 'skill', rarity: 'common', target: 'none', icon: 'tape',
                 text: 'Gain 6 Padding. Draw 1 card.', fx: { block: 6, draw: 1 }, up: { block: 9 } },
  forwarding:  { name: 'Forwarding Address', cost: 1, type: 'skill', rarity: 'common', target: 'none', icon: 'arrows',
                 text: 'Draw 2 cards. Discard 1 at random.', fx: { draw: 2, discardRandom: 1 }, up: { draw: 3 } },
  undeliverable:{ name: 'Undeliverable', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'stamp',
                 text: 'Apply 2 Weak and 2 Stamps.', fx: { weak: 2, stamps: 2 }, up: { weak: 3, stamps: 3 } },
  postageRefund:{ name: 'Postage Refund', cost: 0, type: 'skill', rarity: 'common', target: 'none', icon: 'coin',
                 text: 'Gain 1 Postage. Exhaust.', fx: { energy: 1, exhaust: 1 }, up: { energy: 2 } },
  heavyParcel: { name: 'Heavy Parcel', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'parcel',
                 text: 'Deal 6 damage, plus your Padding.', fx: { dmg: 6, dmgPerBlock: 1 }, up: { dmg: 10 } },
  cancelStamp: { name: 'Cancel the Stamps', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'cancel',
                 text: 'Deal 4, plus 3 per Stamp on the target. Remove its Stamps.', fx: { dmg: 4, dmgPerStamp: 3, eatStamps: 1 }, up: { dmg: 6, dmgPerStamp: 4 } },
  bulkMail:    { name: 'Bulk Mail', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'burst',
                 text: 'Deal 5 damage to ALL enemies. Apply 1 Stamp to each.', fx: { dmg: 5, stamps: 1 }, up: { dmg: 8 } },
  registered:  { name: 'Registered Mail', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'seal',
                 text: 'Deal 12 damage. Apply 2 Marked.', fx: { dmg: 12, mark: 2 }, up: { dmg: 16 } },
  fragile:     { name: 'Fragile: Careful!', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'parcel',
                 text: 'Deal 10 damage. Exhaust.', fx: { dmg: 10, exhaust: 1 }, up: { dmg: 14 } },
  holdOffice:  { name: 'Hold at Post Office', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none', icon: 'shield',
                 text: 'Gain 15 Padding. Exhaust.', fx: { block: 15, exhaust: 1 }, up: { block: 20 } },
  redirection: { name: 'Redirection', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', icon: 'arrows',
                 text: 'Gain 3 Padding per Stamp on all enemies.', fx: { blockPerStamp: 3 }, up: { blockPerStamp: 4 } },
  sortingOffice:{ name: 'Sorting Office', cost: 2, type: 'power', rarity: 'uncommon', target: 'none', icon: 'gear',
                 text: 'Power: draw 1 extra card each turn.', fx: { power: 'sorting' }, up: { cost: 1 } },
  perforation: { name: 'Perforation', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', icon: 'stamp',
                 text: 'Power: your attacks apply 1 Stamp.', fx: { power: 'perforation' }, up: { cost: 0 } },
  returnAddress:{ name: 'Return Address', cost: 2, type: 'power', rarity: 'uncommon', target: 'none', icon: 'return',
                 text: 'Power: gain 3 Thorns every turn.', fx: { power: 'returnAddress' }, up: { cost: 1 } },
  specialDelivery:{ name: 'Special Delivery', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'burst',
                 text: 'Deal 24 damage.', fx: { dmg: 24 }, up: { dmg: 32 } },
  expressCourier:{ name: 'Express Courier', cost: 2, type: 'skill', rarity: 'rare', target: 'none', icon: 'arrows',
                 text: 'Draw 3 cards. Gain 1 Postage. Exhaust.', fx: { draw: 3, energy: 1, exhaust: 1 }, up: { draw: 4 } },
  waxSeal:     { name: 'Sealed With Wax', cost: 2, type: 'skill', rarity: 'rare', target: 'none', icon: 'seal',
                 text: 'Double your Padding.', fx: { doubleBlock: 1 }, up: { cost: 1 } },
  postmasterSeal:{ name: "Postmaster's Seal", cost: 2, type: 'power', rarity: 'rare', target: 'none', icon: 'seal',
                 text: 'Power: at turn start, enemies take 2 per Stamp on them.', fx: { power: 'postmaster' }, up: { cost: 1 } },
  deadLetterSense:{ name: 'Dead Letter Sense', cost: 1, type: 'power', rarity: 'rare', target: 'none', icon: 'eye',
                 text: 'Power: gain 4 Padding at turn start.', fx: { power: 'sense' }, up: { cost: 0 } },
};

export const STARTER_DECK = [
  'opener', 'opener', 'opener', 'opener', 'opener',
  'bubble', 'bubble', 'bubble', 'bubble', 'firstStamp',
];

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A card instance in a deck/hand: { id, up } — up is the upgraded printing.
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  const fx = { ...base.fx, ...(base.up || {}) };
  const cost = base.up && base.up.cost !== undefined ? base.up.cost : base.cost;
  return { ...base, fx, cost, name: base.name + '+' };
}

export function rollDraft(rng, n = 3) {
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const id of DRAFT_POOL) byRarity[CARDS[id].rarity].push(id);
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 60) {
    const r = rng.next();
    const pool = r < 0.55 ? byRarity.common : r < 0.88 ? byRarity.uncommon : byRarity.rare;
    const id = rng.pick(pool);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

// Keepsakes: run-long charms pinned to the satchel.
export const KEEPSAKES = {
  brassKey:   { name: 'Brass Key', icon: 'key', text: 'Shops charge 25% less scrip.' },
  luckyMark:  { name: 'Lucky Postmark', icon: 'stamp', text: '+1 Postage on the first turn of each fight.' },
  thickEnv:   { name: 'Thick Envelope', icon: 'shield', text: '+12 max HP, heal 12 now.' },
  parcelPup:  { name: 'Parcel Pup', icon: 'pup', text: 'Your drone Pup zaps a random enemy for 3 each turn.' },
  waxWard:    { name: 'Wax Ward', icon: 'seal', text: 'Start each fight with 7 Padding.' },
  expressBag: { name: 'Express Bag', icon: 'arrows', text: 'Draw 2 extra cards on the first turn of each fight.' },
};
