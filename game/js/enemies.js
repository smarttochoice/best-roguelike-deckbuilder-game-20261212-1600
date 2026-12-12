// The things that stop the mail: customs bots, runaway sorting arms,
// mislabeled crates and, at the end of the route, the Dead Letter Office
// itself. Each enemy cycles a pattern of intents; the intent is stamped
// above its head so the player can plan around it before it lands.
export const ENEMIES = {
  customsBot: { name: 'Customs Bot', hp: 42, art: 'bot', scale: 1,
    pattern: [ { kind: 'attack', n: 8 }, { kind: 'defend', n: 9 }, { kind: 'attack', n: 11 } ] },
  sortingArm: { name: 'Sorting Arm', hp: 36, art: 'arm', scale: 1,
    pattern: [ { kind: 'attack', n: 4, hits: 2 }, { kind: 'attack', n: 9 }, { kind: 'buff', n: 2 } ] },
  junkSpammer:{ name: 'Junk-Mail Spammer', hp: 34, art: 'spammer', scale: 1,
    pattern: [ { kind: 'debuff', what: 'weak', n: 2 }, { kind: 'attack', n: 7 }, { kind: 'attack', n: 7 } ] },
  rogueDrone: { name: 'Rogue Courier Drone', hp: 30, art: 'drone', scale: 0.9,
    pattern: [ { kind: 'attack', n: 6 }, { kind: 'attack', n: 5, hits: 2 }, { kind: 'defend', n: 7 } ] },
  mislabeled: { name: 'Mislabeled Crate', hp: 58, art: 'crate', scale: 1.15,
    pattern: [ { kind: 'charge' }, { kind: 'attack', n: 18 }, { kind: 'defend', n: 10 } ] },
  stampCollector:{ name: 'Stamp Collector', hp: 46, art: 'collector', scale: 1,
    pattern: [ { kind: 'attack', n: 8 }, { kind: 'debuff', what: 'mark', n: 2 }, { kind: 'buff', n: 3 } ] },
  addressGhost:{ name: 'Address Ghost', hp: 40, art: 'ghost', scale: 1,
    pattern: [ { kind: 'attack', n: 10 }, { kind: 'debuff', what: 'weak', n: 1 }, { kind: 'attack', n: 6, hits: 2 } ] },
  inspector:  { name: 'Chief Inspector', hp: 88, art: 'inspector', scale: 1.25, elite: true,
    pattern: [ { kind: 'attack', n: 13 }, { kind: 'defend', n: 14 }, { kind: 'attack', n: 7, hits: 2 }, { kind: 'buff', n: 2 } ] },
  sortingEngine:{ name: 'The Sorting Engine', hp: 96, art: 'engine', scale: 1.3, elite: true,
    pattern: [ { kind: 'attack', n: 6, hits: 3 }, { kind: 'debuff', what: 'mark', n: 2 }, { kind: 'attack', n: 16 } ] },
  deadLetterOffice:{ name: 'The Dead Letter Office', hp: 150, art: 'office', scale: 1.45, boss: true,
    pattern: [ { kind: 'attack', n: 15 }, { kind: 'debuff', what: 'weak', n: 2 },
               { kind: 'attack', n: 8, hits: 2 }, { kind: 'defend', n: 18 }, { kind: 'buff', n: 2 } ] },
};

// Encounter tables by route depth (row 0 is the first hop).
export function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['deadLetterOffice'];
  if (kind === 'elite') return [rng.pick(['inspector', 'sortingEngine'])];
  const early = [['customsBot'], ['sortingArm'], ['rogueDrone', 'rogueDrone'], ['junkSpammer']];
  const mid = [['customsBot', 'rogueDrone'], ['mislabeled'], ['stampCollector'],
               ['sortingArm', 'junkSpammer'], ['addressGhost']];
  const late = [['mislabeled', 'rogueDrone'], ['stampCollector', 'sortingArm'],
                ['addressGhost', 'customsBot'], ['mislabeled', 'junkSpammer']];
  const table = row <= 1 ? early : row <= 4 ? mid : late;
  return rng.pick(table).slice();
}

export function intentLabel(intent, strength = 0) {
  if (!intent) return '';
  switch (intent.kind) {
    case 'attack': {
      const n = intent.n + strength;
      return intent.hits > 1 ? `ATTACK ${n}×${intent.hits}` : `ATTACK ${n}`;
    }
    case 'defend': return `PADDING ${intent.n}`;
    case 'buff': return `PUMP +${intent.n} STR`;
    case 'debuff': return intent.what === 'weak' ? `HEX: WEAK ${intent.n}` : `HEX: MARKED ${intent.n}`;
    case 'charge': return 'WINDING UP…';
    default: return intent.kind.toUpperCase();
  }
}
