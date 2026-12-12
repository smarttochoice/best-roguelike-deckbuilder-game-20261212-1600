// Rendering: every screen of DEAD LETTER ORBIT on one 1280×720 canvas.
// Each frame rebuilds `hits`, the clickable rectangles input.js dispatches.
import { G, NODE_META, availableNodes } from './state.js';
import { cardDef, KEEPSAKES } from './cards.js';
import { intentLabel } from './enemies.js';
import { INK, CREAM, PAPER, RED, BLUE, GOLD, TEAL, rr, text, drawBackdrop, drawPostie, drawPup, drawEnemy, drawIcon } from './art.js';

export const W = 1280, H = 720;
export let hits = [];
export const mouse = { x: -99, y: -99 };

const TYPE_COLOR = { attack: RED, skill: BLUE, power: '#7d4fa6' };
const RARITY_COLOR = { starter: '#8a93ad', common: '#5b719c', uncommon: TEAL, rare: GOLD };

export function enemyPos(e, count) {
  const xs = count === 1 ? [880] : count === 2 ? [715, 965] : [640, 850, 1060];
  return { x: xs[e.slot] || 880, y: 408 };
}

function hit(x, y, w, h, action, data) {
  hits.push({ x, y, w, h, action, data });
}

function wrap(ctx, s, x, y, maxW, size, color, lh = size * 1.18) {
  ctx.font = `bold ${size}px Georgia, serif`;
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lh, size, color));
  return lines.length;
}

// A card is a letter: cream stock, red/blue airmail edge, postage-stamp cost.
export function drawCard(ctx, x, y, w, h, inst, opts = {}) {
  const def = cardDef(inst);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = opts.lift ? 22 : 10;
  ctx.shadowOffsetY = opts.lift ? 12 : 5;
  // airmail edge
  rr(ctx, 0, 0, w, h, 12);
  ctx.fillStyle = CREAM; ctx.fill();
  ctx.save();
  rr(ctx, 0, 0, w, h, 12); ctx.clip();
  for (let i = -2; i < (w + h) / 16; i++) {
    ctx.fillStyle = i % 2 ? RED : BLUE;
    ctx.save(); ctx.translate(i * 16, 0); ctx.transform(1, 0, -0.7, 1, 0, 0);
    ctx.fillRect(0, -4, 8, h + 8); ctx.restore();
  }
  ctx.restore();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  rr(ctx, 7, 7, w - 14, h - 14, 9);
  ctx.fillStyle = opts.dim ? '#d9d2bd' : PAPER; ctx.fill();
  ctx.strokeStyle = opts.selected ? GOLD : INK;
  ctx.lineWidth = opts.selected ? 4 : 2;
  rr(ctx, 0, 0, w, h, 12); ctx.stroke();
  // name
  const nameSize = w > 170 ? 19 : 15;
  wrap(ctx, def.name, w / 2 + 15, 27, w - 60, nameSize, INK, nameSize * 1.02);
  // type ribbon
  ctx.fillStyle = TYPE_COLOR[def.type];
  rr(ctx, w / 2 - 42, h * 0.30, 84, 20, 9); ctx.fill();
  text(ctx, def.type.toUpperCase(), w / 2, h * 0.30 + 11, 12, '#fff');
  // icon medallion
  ctx.fillStyle = '#f1e5c8';
  ctx.beginPath(); ctx.arc(w / 2, h * 0.52, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[def.rarity]; ctx.lineWidth = 3; ctx.stroke();
  drawIcon(ctx, def.icon, w / 2, h * 0.52, 1.25, TYPE_COLOR[def.type]);
  // rules text
  wrap(ctx, def.text, w / 2, h * 0.69, w - 30, w > 170 ? 16 : 14, '#333a5e', (w > 170 ? 16 : 14) * 1.12);
  // rarity gem
  ctx.fillStyle = RARITY_COLOR[def.rarity];
  ctx.save(); ctx.translate(w / 2, h - 16); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  // postage cost stamp
  ctx.save();
  ctx.translate(4, 4); ctx.rotate(-0.12);
  ctx.fillStyle = opts.affordable === false ? '#9aa3b8' : GOLD;
  rr(ctx, 0, 0, 40, 46, 5); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.setLineDash([3, 3]); ctx.strokeRect(4, 4, 32, 38); ctx.setLineDash([]);
  text(ctx, String(def.cost), 20, 20, 26, INK);
  text(ctx, 'POST', 20, 37, 9, INK);
  ctx.restore();
  if (opts.keyHint) {
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(w - 16, h - 16, 12, 0, Math.PI * 2); ctx.fill();
    text(ctx, opts.keyHint, w - 16, h - 15, 14, '#fff');
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h, fill = 'rgba(247,239,219,0.96)') {
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
}

function button(ctx, x, y, w, h, label, action, data, opts = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = opts.disabled ? '#8a93ad' : hover ? (opts.color || RED) : (opts.color || '#a93226');
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = CREAM; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 20, '#fff');
  if (!opts.disabled) hit(x, y, w, h, action, data);
  return hover;
}

function drawHud(ctx) {
  ctx.fillStyle = 'rgba(13,19,48,0.88)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 54, W, 3);
  text(ctx, '✉ DEAD LETTER ORBIT', 18, 28, 19, CREAM, 'left');
  // HP
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(330, 38); ctx.bezierCurveTo(306, 18, 318, 6, 330, 16);
  ctx.bezierCurveTo(342, 6, 354, 18, 330, 38); ctx.fill();
  text(ctx, `${G.hp}/${G.maxHp}`, 392, 28, 20, '#fff', 'left');
  ctx.fillStyle = '#3a4470'; rr(ctx, 330, 42, 130, 7, 3); ctx.fill();
  ctx.fillStyle = '#e74c3c'; rr(ctx, 330, 42, 130 * Math.max(0, G.hp / G.maxHp), 7, 3); ctx.fill();
  text(ctx, `¢ ${G.scrip} scrip`, 500, 28, 19, GOLD, 'left');
  text(ctx, G.node ? `Hop ${G.floor + 1} / 9` : 'Route start', 660, 28, 18, CREAM, 'left');
  // keepsakes
  G.keepsakes.forEach((id, i) => {
    const x = 800 + i * 42;
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(x, 27, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
    drawIcon(ctx, KEEPSAKES[id].icon, x, 27, 0.75, INK);
  });
  button(ctx, 1096, 9, 164, 37, `DECK ${G.deck.length} (D)`, 'overlay', 'deck', { color: BLUE, size: 16 });
}

// Mini route strip on the combat screen: the road ahead, ending FINAL.
function drawRouteStrip(ctx) {
  const x = 1224;
  ctx.fillStyle = 'rgba(13,19,48,0.72)';
  rr(ctx, x - 30, 70, 60, 462, 12); ctx.fill();
  text(ctx, 'ROUTE', x, 88, 12, CREAM);
  const rows = G.map.rows;
  rows.forEach((row, r) => {
    const y = 500 - r * 44;
    if (r > 0) {
      ctx.strokeStyle = 'rgba(247,239,219,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y + 40); ctx.lineTo(x, y + 8); ctx.stroke();
    }
    const kind = r === rows.length - 1 ? 'boss' : (row.find((n) => n.done) || row[0]).kind;
    const done = row.some((n) => n.done);
    const here = G.node && G.node.row === r;
    ctx.fillStyle = done ? '#5b719c' : NODE_META[kind].color;
    ctx.beginPath(); ctx.arc(x, y, here ? 15 : 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = here ? GOLD : CREAM; ctx.lineWidth = here ? 3.5 : 2; ctx.stroke();
    text(ctx, NODE_META[kind].icon, x, y + 1, 14, '#fff');
    if (kind === 'boss') text(ctx, 'FINAL', x, y - 24, 11, '#ffb3a3');
  });
  hit(x - 30, 70, 60, 462, 'overlay', 'map');
}

function statusChips(ctx, x, y, chips) {
  let cx = x;
  for (const [label, color] of chips) {
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = color; rr(ctx, cx, y, w, 22, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, label, cx + w / 2, y + 12, 13, '#fff');
    cx += w + 6;
  }
}

function drawCombat(ctx, t) {
  const c = G.combat;
  drawRouteStrip(ctx);
  // player
  const hurt = c.floaters.some((f) => f.slot === -1 && f.age < 0.25) ? 1 : 0;
  drawPostie(ctx, 258, 408, 1.25, G.frozen ? 0 : t, hurt);
  drawPup(ctx, 372, 330, G.frozen ? 0 : t);
  text(ctx, 'THE POSTIE (YOU)', 212, 498, 15, CREAM);
  const pChips = [];
  if (c.block > 0) pChips.push([`🛡 Padding ${c.block}`, BLUE]);
  if (c.thorns > 0) pChips.push([`Thorns ${c.thorns}`, TEAL]);
  if (c.weak > 0) pChips.push([`Weak ${c.weak}`, '#7d4fa6']);
  if (c.mark > 0) pChips.push([`Marked ${c.mark}`, RED]);
  for (const p of c.powers) pChips.push([p === 'sorting' ? 'Sorting Office' : p === 'perforation' ? 'Perforation' : p === 'returnAddress' ? 'Return Address' : p === 'sense' ? 'Dead Letter Sense' : "Postmaster's Seal", '#7d4fa6']);
  statusChips(ctx, 140, 518, pChips.slice(0, 4));

  // enemies with stamped intents
  const alive = c.enemies.filter((e) => !e.dead);
  for (const e of c.enemies) {
    const p = enemyPos(e, c.enemies.length);
    if (e.dead) {
      ctx.save(); ctx.globalAlpha = 0.35;
      ctx.translate(p.x, 486); ctx.rotate(0.5);
      drawEnemy(ctx, e.def.art, 0, -60, e.def.scale, 0, 0);
      ctx.restore();
      text(ctx, 'FILED AWAY', p.x, 500, 14, '#9fb4d8');
      continue;
    }
    const shakeX = e.shake > 0 ? Math.sin(t * 60) * 5 * e.shake : 0;
    const lungeX = e.lunge > 0 ? -34 * Math.sin(Math.min(1, e.lunge) * Math.PI) : 0;
    const targeted = c.selected >= 0 && c.hand[c.selected] && cardDef(c.hand[c.selected]).target === 'enemy';
    if (targeted) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.ellipse(p.x, 420, 86 * e.def.scale, 104 * e.def.scale, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    drawEnemy(ctx, e.def.art, p.x + shakeX + lungeX, 400, e.def.scale * 1.05, G.frozen ? 0 : t, e.flash);
    // intent stamp
    const label = intentLabel(e.intent, e.strength);
    ctx.font = 'bold 17px Georgia, serif';
    const iw = ctx.measureText(label).width + 30;
    ctx.save();
    ctx.translate(p.x, 400 - 150 * e.def.scale);
    ctx.rotate(-0.03);
    ctx.fillStyle = e.intent.kind === 'attack' ? RED : e.intent.kind === 'debuff' ? '#7d4fa6' : BLUE;
    rr(ctx, -iw / 2, -17, iw, 34, 8); ctx.fill();
    ctx.strokeStyle = CREAM; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, (e.intent.kind === 'buff' ? '▲ ' : e.intent.kind === 'debuff' ? '✦ ' : e.intent.kind === 'charge' ? '◐ ' : '') + label, 0, 1, 17, '#fff');
    ctx.restore();
    text(ctx, e.name, p.x, 498, 16, CREAM);
    // HP bar
    const bw = 150;
    ctx.fillStyle = '#3a4470'; rr(ctx, p.x - bw / 2, 508, bw, 16, 7); ctx.fill();
    ctx.fillStyle = '#e74c3c'; rr(ctx, p.x - bw / 2, 508, bw * Math.max(0, e.hp / e.maxHp), 16, 7); ctx.fill();
    ctx.strokeStyle = CREAM; ctx.lineWidth = 1.6; rr(ctx, p.x - bw / 2, 508, bw, 16, 7); ctx.stroke();
    text(ctx, `${e.hp}/${e.maxHp}`, p.x, 517, 13, '#fff');
    const chips = [];
    if (e.block > 0) chips.push([`🛡 ${e.block}`, BLUE]);
    if (e.stamps > 0) chips.push([`Stamps ${e.stamps}`, GOLD]);
    if (e.mark > 0) chips.push([`Marked ${e.mark}`, RED]);
    if (e.weak > 0) chips.push([`Weak ${e.weak}`, '#7d4fa6']);
    if (e.strength > 0) chips.push([`STR +${e.strength}`, '#a93226']);
    const totalW = chips.reduce((s, [l]) => s + l.length * 8 + 22, 0);
    statusChips(ctx, p.x - totalW / 2, 400 - 150 * e.def.scale + 24, chips);
    hit(p.x - 92, 250, 184, 260, 'enemy', e);
  }

  // floaters (damage numbers that land)
  for (const f of c.floaters) {
    const fx = f.slot === -1 ? 258 : enemyPos(c.enemies[f.slot], c.enemies.length).x;
    const fy = 300 - f.age * 62;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.15);
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.strokeText(f.text, fx, fy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, fx, fy);
    ctx.restore();
  }

  // combat log, last two lines
  c.log.slice(-2).forEach((l, i) => text(ctx, l, 640, 92 + i * 22, 16, 'rgba(247,239,219,0.85)'));
  if (c.phase === 'enemy') text(ctx, 'ENEMY TURN — intents land…', 640, 140, 20, '#ffb3a3');
  if (c.selected >= 0 && c.hand[c.selected]) {
    text(ctx, 'Click an enemy to deliver it · Esc to put it back', 640, 140, 19, GOLD);
  }

  drawHand(ctx, t);
  drawPiles(ctx);
  // END TURN
  button(ctx, 1040, 462, 152, 58, c.phase === 'player' ? 'END TURN ⏎' : '…', 'endTurn', null,
    { disabled: c.phase !== 'player', size: 19 });
}

function drawHand(ctx, t) {
  const c = G.combat;
  const n = c.hand.length;
  const cw = 142, ch = 200;
  const spread = Math.min(130, 780 / Math.max(1, n));
  const startX = 640 - (spread * (n - 1)) / 2 - cw / 2;
  // draw unselected first so the raised card sits on top
  const order = c.hand.map((_, i) => i).sort((a, b) => (a === c.selected ? 1 : 0) - (b === c.selected ? 1 : 0));
  for (const i of order) {
    const inst = c.hand[i];
    const def = cardDef(inst);
    const x = startX + i * spread;
    const hover = mouse.x >= x && mouse.x <= x + cw && mouse.y >= 500 && mouse.y <= 720;
    const lift = c.selected === i ? 46 : hover && c.phase === 'player' ? 28 : 0;
    const rot = (i - (n - 1) / 2) * 0.045;
    const y = 514 - lift + Math.abs(i - (n - 1) / 2) * 6;
    drawCard(ctx, x, y, cw, ch, inst, {
      rot, lift: lift > 0, selected: c.selected === i,
      dim: def.cost > c.energy || c.phase !== 'player',
      affordable: def.cost <= c.energy,
      keyHint: String(i + 1),
    });
    hit(x, y, cw, ch, 'card', i);
  }
  if (n === 0 && c.phase === 'player') text(ctx, 'Hand empty — end the turn.', 640, 620, 20, CREAM);
}

function drawPiles(ctx) {
  const c = G.combat;
  // POSTAGE energy counter: a big stamp, bottom left
  ctx.save();
  ctx.translate(66, 612); ctx.rotate(-0.06);
  ctx.fillStyle = GOLD; rr(ctx, -52, -58, 104, 116, 10); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.setLineDash([5, 4]); ctx.strokeRect(-43, -49, 86, 98); ctx.setLineDash([]);
  text(ctx, 'POSTAGE', 0, -34, 15, INK);
  text(ctx, `${c.energy}/${c.maxEnergy}`, 0, 4, 40, INK);
  text(ctx, 'energy', 0, 38, 14, INK);
  ctx.restore();
  // deck pile
  drawPile(ctx, 168, 596, c.drawPile.length, 'DECK', BLUE);
  hit(168, 596, 84, 112, 'overlay', 'deck');
  // discard pile
  drawPile(ctx, 1082, 540, c.discard.length, 'DISCARD', '#5b719c');
  hit(1082, 540, 84, 112, 'overlay', 'discard');
  if (c.exhaustPile.length) text(ctx, `exhausted ${c.exhaustPile.length}`, 1124, 528, 14, '#9fb4d8');
}

function drawPile(ctx, x, y, count, label, color) {
  for (let i = 2; i >= 0; i--) {
    ctx.fillStyle = i === 0 ? CREAM : '#d9cdb0';
    rr(ctx, x + i * 3, y - i * 3, 84, 112, 9); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = color; rr(ctx, x + 10, y + 12, 64, 52, 8); ctx.fill();
  text(ctx, '✉', x + 42, y + 39, 34, '#fff');
  text(ctx, label, x + 42, y + 82, 14, INK);
  text(ctx, `${count} cards`, x + 42, y + 100, 13, '#555f85');
}

function mapNodePos(node) {
  const row = node.row;
  const y = 602 - row * 54;
  if (node.kind === 'boss') return { x: 640, y: 166 };
  const span = 760;
  const x = node.cols === 1 ? 640 : 260 + (node.col / (node.cols - 1)) * span;
  return { x, y };
}

export function drawMap(ctx, t, overlayMode = false) {
  panel(ctx, 150, 66, 980, 624, 'rgba(247,239,219,0.97)');
  text(ctx, 'ROUTE CHART', 640, 94, 30, INK);
  text(ctx, 'Every road ends at the Dead Letter Office. Pick the next hop.', 640, 120, 16, '#555f85');
  const avail = overlayMode ? [] : availableNodes();
  // edges
  for (const row of G.map.rows) for (const node of row) {
    const a = mapNodePos(node);
    for (const id of node.next) {
      const b = mapNodePos(G.map.byId[id]);
      const live = avail.some((n) => n.id === id) && (!G.node || G.node.id === node.id);
      ctx.strokeStyle = live ? GOLD : 'rgba(29,35,64,0.35)';
      ctx.lineWidth = live ? 4 : 2.5;
      ctx.setLineDash(live ? [] : [6, 6]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y - 20); ctx.lineTo(b.x, b.y + 24); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const row of G.map.rows) for (const node of row) {
    const p = mapNodePos(node);
    const meta = NODE_META[node.kind];
    const isAvail = avail.some((n) => n.id === node.id);
    const isHere = G.node && G.node.id === node.id;
    const r = node.kind === 'boss' ? 34 : 25;
    if (isAvail) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 7 + Math.sin(t * 4) * 2.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = node.done ? '#9aa3b8' : meta.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isHere ? GOLD : INK; ctx.lineWidth = isHere ? 4.5 : 2.5; ctx.stroke();
    text(ctx, node.done ? '✓' : meta.icon, p.x, p.y + 1, node.kind === 'boss' ? 30 : 22, '#fff');
    if (node.kind === 'boss') text(ctx, meta.label, p.x + r + 12, p.y, 17, RED, 'left');
    else if (node.col === node.cols - 1 && node.cols > 1) text(ctx, meta.label, p.x - r - 9, p.y, 13.5, INK, 'right');
    else text(ctx, meta.label, p.x + r + 9, p.y, 13.5, INK, 'left');
    if (isHere) text(ctx, '▲ YOU ARE HERE', p.x + r + 9, p.y + 19, 11.5, '#a93226', 'left');
    if (isAvail) hit(p.x - r - 8, p.y - r - 8, (r + 8) * 2, (r + 8) * 2, 'node', node);
  }
  // legend
  const kinds = ['combat', 'elite', 'shop', 'rest', 'event', 'boss'];
  kinds.forEach((k, i) => {
    const x = 218 + i * 150;
    ctx.fillStyle = NODE_META[k].color;
    ctx.beginPath(); ctx.arc(x, 668, 11, 0, Math.PI * 2); ctx.fill();
    text(ctx, NODE_META[k].icon, x, 669, 12, '#fff');
    text(ctx, NODE_META[k].label, x + 16, 669, 13, INK, 'left');
  });
  if (overlayMode) button(ctx, 1080, 84, 110, 40, 'CLOSE', 'closeOverlay', null, { color: BLUE, size: 16 });
}

function drawTitle(ctx, t) {
  drawPostie(ctx, 300, 430, 1.7, G.frozen ? 0 : t, 0);
  drawPup(ctx, 452, 330, G.frozen ? 0 : t);
  panel(ctx, 560, 110, 620, 470);
  text(ctx, 'DEAD LETTER', 870, 168, 54, INK);
  text(ctx, 'ORBIT', 870, 224, 54, RED);
  text(ctx, 'The route is dead. The letter is not.', 870, 268, 19, '#555f85');
  wrap(ctx, 'You are the last postie of a dead orbital mail route. Build your deck of letters, ' +
    'spend Postage, stamp your enemies and Cancel them, and carry the Final Letter ' +
    'through 9 hops to the Dead Letter Office — the building that eats mail.',
    870, 312, 520, 17, '#333a5e', 24);
  wrap(ctx, 'Click a card, then click an enemy. Keys 1–9 pick a card, Enter ends the turn, ' +
    'D shows your deck, M the route chart. Enemy intents are stamped above their heads: plan around them.',
    870, 408, 520, 15.5, '#555f85', 22);
  button(ctx, 740, 478, 260, 62, 'START THE ROUTE ✉', 'start', null, { size: 21 });
  text(ctx, `run seed ${G.seed} · a roguelike deckbuilder`, 870, 556, 14, '#8a93ad');
}

function drawReward(ctx) {
  const r = G.reward;
  panel(ctx, 190, 96, 900, 540);
  text(ctx, r.title, 640, 142, 32, INK);
  text(ctx, r.subtitle, 640, 178, 18, '#555f85');
  r.choices.forEach((id, i) => {
    const x = 300 + i * 240, y = 216;
    const hover = mouse.x >= x && mouse.x <= x + 200 && mouse.y >= y && mouse.y <= y + 282;
    drawCard(ctx, x, y - (hover ? 12 : 0), 200, 282, { id, up: false }, { lift: hover });
    hit(x, y - 12, 200, 294, 'draft', id);
  });
  button(ctx, 540, 538, 200, 52, 'SKIP CARD', 'skipDraft', null, { color: BLUE, size: 18 });
}

function drawShop(ctx) {
  const s = G.shop;
  panel(ctx, 120, 84, 1040, 566);
  text(ctx, 'STAMP SHOP', 640, 126, 32, INK);
  text(ctx, `¢ ${G.scrip} scrip — every stamp priced to move`, 640, 158, 17, '#555f85');
  s.cards.forEach((item, i) => {
    const x = 180 + i * 205, y = 192;
    if (item.sold) {
      ctx.fillStyle = '#d9d2bd'; rr(ctx, x, y, 180, 254, 12); ctx.fill();
      text(ctx, 'SOLD', x + 90, y + 127, 26, '#8a93ad');
      return;
    }
    drawCard(ctx, x, y, 180, 254, { id: item.id, up: false }, { dim: G.scrip < item.price });
    button(ctx, x + 30, y + 264, 120, 40, `BUY ¢${item.price}`, 'buyCard', i,
      { color: TEAL, size: 16, disabled: G.scrip < item.price });
  });
  if (s.keepsake && !s.keepsake.sold) {
    const k = KEEPSAKES[s.keepsake.id];
    panel(ctx, 180, 540, 560, 84, '#fdf6e3');
    drawIcon(ctx, k.icon, 226, 582, 1.4, INK);
    text(ctx, k.name, 262, 566, 19, INK, 'left');
    text(ctx, k.text, 262, 594, 15, '#555f85', 'left');
    button(ctx, 600, 562, 120, 42, `BUY ¢${s.keepsake.price}`, 'buyKeepsake', null,
      { color: TEAL, size: 16, disabled: G.scrip < s.keepsake.price });
  }
  button(ctx, 880, 548, 220, 56, 'LEAVE SHOP →', 'leaveShop', null, { size: 19 });
}

function drawRest(ctx) {
  panel(ctx, 290, 130, 700, 440);
  text(ctx, '☾ REST ALCOVE', 640, 186, 32, INK);
  text(ctx, 'A hammock strung between two mail sacks. The stars do the watching.', 640, 226, 17, '#555f85');
  const heal = Math.round(G.maxHp * 0.3);
  button(ctx, 370, 290, 240, 120, '', 'restHeal', null, { color: TEAL });
  text(ctx, 'SLEEP', 490, 326, 26, '#fff');
  text(ctx, `heal ${heal} HP`, 490, 362, 18, '#dff5ee');
  button(ctx, 670, 290, 240, 120, '', 'restUpgrade', null, { color: BLUE });
  text(ctx, 'REPRINT', 790, 326, 26, '#fff');
  text(ctx, 'upgrade a random card', 790, 362, 18, '#dbeafe');
  if (G.message) wrap(ctx, G.message, 640, 470, 600, 17, '#333a5e');
}

function drawEvent(ctx) {
  const ev = G.event;
  panel(ctx, 290, 120, 700, 470);
  text(ctx, '? ' + ev.def.title, 640, 176, 30, INK);
  wrap(ctx, ev.def.body, 640, 232, 600, 18, '#333a5e', 26);
  if (!ev.result) {
    ev.def.choices.forEach((ch, i) => {
      button(ctx, 370, 320 + i * 84, 540, 64, ch.label, 'eventChoice', i, { color: i ? BLUE : '#7d4fa6', size: 18 });
    });
  } else {
    wrap(ctx, ev.result, 640, 340, 600, 19, TEAL, 27);
    button(ctx, 520, 450, 240, 56, 'BACK TO ROUTE →', 'eventDone', null, { size: 18 });
  }
}

function drawEnd(ctx, won) {
  panel(ctx, 300, 110, 680, 490);
  if (won) {
    drawPostie(ctx, 640, 300, 1.5, 0, 0);
    drawPup(ctx, 760, 220, 0);
    text(ctx, '✉ DELIVERED!', 640, 176, 44, TEAL);
    text(ctx, 'The Final Letter reaches its address. The route can rest.', 640, 430, 18, '#333a5e');
  } else {
    text(ctx, 'RETURNED TO SENDER', 640, 190, 40, RED);
    text(ctx, 'The letter goes back into the dark, undelivered. This time.', 640, 240, 18, '#333a5e');
    ctx.save(); ctx.translate(640, 340); ctx.rotate(-0.2);
    ctx.fillStyle = PAPER; ctx.fillRect(-70, -46, 140, 92);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-70, -46, 140, 92);
    text(ctx, 'UNDELIVERABLE', 0, 0, 17, RED);
    ctx.restore();
  }
  text(ctx, `fights ${G.stats.fights} · cards played ${G.stats.cardsPlayed} · deck ${G.deck.length} · HP left ${G.hp}`,
    640, 478, 17, '#555f85');
  button(ctx, 500, 510, 280, 58, 'NEW ROUTE (R)', 'start', null, { size: 20 });
}

function drawDeckOverlay(ctx) {
  ctx.fillStyle = 'rgba(10,14,36,0.78)';
  ctx.fillRect(0, 0, W, H);
  const list = G.overlay === 'discard' && G.combat ? G.combat.discard : G.deck;
  const title = G.overlay === 'discard' ? 'DISCARD PILE' : 'YOUR DECK';
  panel(ctx, 90, 60, 1100, 600);
  text(ctx, `${title} · ${list.length} cards`, 640, 100, 28, INK);
  const sorted = list.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  sorted.forEach((inst, i) => {
    const col = i % 8, row = Math.floor(i / 8);
    drawCard(ctx, 130 + col * 132, 132 + row * 178, 122, 170, inst, {});
  });
  if (!list.length) text(ctx, 'Empty.', 640, 300, 20, '#555f85');
  button(ctx, 1030, 78, 120, 42, 'CLOSE', 'closeOverlay', null, { color: BLUE, size: 16 });
}

export function render(ctx, t) {
  hits = [];
  drawBackdrop(ctx, W, H, G.frozen ? 0 : t);
  if (G.screen === 'title') { drawTitle(ctx, t); return; }
  drawHud(ctx);
  if (G.screen === 'map') drawMap(ctx, t);
  else if (G.screen === 'combat') drawCombat(ctx, t);
  else if (G.screen === 'reward') drawReward(ctx);
  else if (G.screen === 'shop') drawShop(ctx);
  else if (G.screen === 'rest') drawRest(ctx);
  else if (G.screen === 'event') drawEvent(ctx);
  else if (G.screen === 'victory') drawEnd(ctx, true);
  else if (G.screen === 'defeat') drawEnd(ctx, false);
  if (G.overlay === 'deck' || G.overlay === 'discard') drawDeckOverlay(ctx);
  else if (G.overlay === 'map') {
    ctx.fillStyle = 'rgba(10,14,36,0.72)';
    ctx.fillRect(0, 0, W, H);
    drawMap(ctx, t, true);
  }
}
