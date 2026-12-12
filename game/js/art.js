// All art is drawn here with canvas shapes: airmail cream, postbox red,
// stamp blue on deep orbital navy. No images, no fonts, no network.
export const INK = '#1d2340';
export const CREAM = '#f7efdb';
export const PAPER = '#fdf6e3';
export const RED = '#c0392b';
export const BLUE = '#2e6fb7';
export const GOLD = '#e0a81c';
export const TEAL = '#1f8a7a';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, s, x, y, size, color = INK, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// Deterministic starfield + orbit rings + the station deck the fight stands on.
export function drawBackdrop(ctx, W, H, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0d1330');
  grad.addColorStop(0.62, '#16204d');
  grad.addColorStop(1, '#1d2a5e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i++) {
    const x = (i * 173.3) % W, y = (i * 97.7) % (H * 0.72);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillStyle = `rgba(255,244,214,${0.35 + tw * 0.55})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
  }
  // ringed planet, top right
  ctx.save();
  ctx.translate(1002, 106);
  ctx.fillStyle = '#d98e4a';
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.5)';
  ctx.beginPath(); ctx.arc(-16, -14, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(247,239,219,0.75)';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(0, 7, 82, 19, -0.32, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // orbit route rings sweeping behind the station
  ctx.strokeStyle = 'rgba(120,160,230,0.28)';
  ctx.lineWidth = 2;
  for (const [rx, ry, rot] of [[560, 150, -0.16], [700, 190, -0.16]]) {
    ctx.beginPath(); ctx.ellipse(640, 430, rx, ry, rot, Math.PI * 0.95, Math.PI * 1.95); ctx.stroke();
  }
  // station deck
  ctx.fillStyle = '#232c52';
  ctx.fillRect(0, 512, W, 208);
  ctx.fillStyle = '#2c3766';
  ctx.fillRect(0, 512, W, 10);
  ctx.strokeStyle = 'rgba(247,239,219,0.14)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 522); ctx.lineTo(x - 26, 720); ctx.stroke();
  }
  // airmail stripe along the deck edge
  for (let x = -20, i = 0; x < W + 20; x += 34, i++) {
    ctx.fillStyle = i % 2 ? RED : BLUE;
    ctx.save();
    ctx.translate(x, 512);
    ctx.transform(1, 0, -0.6, 1, 0, 0);
    ctx.fillRect(0, 0, 18, 10);
    ctx.restore();
  }
}

// The postie: bubble helmet, cream suit, red satchel with the Final Letter.
export function drawPostie(ctx, x, y, s, t, hurtFlash) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 3);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 66, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  // legs + boots
  ctx.fillStyle = '#33406e';
  ctx.fillRect(-22, 34, 15, 30); ctx.fillRect(8, 34, 15, 30);
  ctx.fillStyle = RED;
  ctx.fillRect(-26, 60, 22, 9); ctx.fillRect(5, 60, 22, 9);
  // suit body
  ctx.fillStyle = hurtFlash > 0 ? '#ffb3a3' : CREAM;
  rr(ctx, -30, -28, 60, 66, 16); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = BLUE;
  ctx.fillRect(-30, 16, 60, 10);
  // satchel with the letter
  ctx.fillStyle = RED;
  rr(ctx, 16, -6, 40, 38, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.save(); ctx.translate(36, -12); ctx.rotate(-0.18);
  ctx.fillRect(-15, -11, 30, 22); ctx.strokeRect(-15, -11, 30, 22);
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // arm waving a letter opener
  ctx.strokeStyle = CREAM; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-26, -14); ctx.lineTo(-52, 8); ctx.stroke();
  ctx.strokeStyle = '#cfd8ea'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-52, 8); ctx.lineTo(-72, -8); ctx.stroke();
  // bubble helmet + face
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(0, -52, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-7, -54, 2.6, 0, Math.PI * 2); ctx.arc(8, -54, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -46, 7, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = RED; // post cap under the glass
  ctx.beginPath(); ctx.arc(0, -60, 21, Math.PI, 0); ctx.fill();
  ctx.fillRect(-24, -62, 48, 6);
  ctx.fillStyle = 'rgba(190,225,255,0.20)';
  ctx.beginPath(); ctx.arc(0, -52, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

// Parcel Pup: the little drone dog that follows the postie.
export function drawPup(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3.1) * 5);
  ctx.fillStyle = GOLD;
  rr(ctx, -20, -13, 40, 26, 10); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.arc(22, -8, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = RED; // ear
  ctx.beginPath(); ctx.ellipse(16, -20, 6, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(26, -10, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(31, -6, 7, 5);
  // rotor
  ctx.strokeStyle = 'rgba(247,239,219,0.9)'; ctx.lineWidth = 3;
  const w = 26 + Math.sin(t * 40) * 4;
  ctx.beginPath(); ctx.moveTo(-w, -24); ctx.lineTo(w, -24); ctx.stroke();
  ctx.fillStyle = PAPER; // tiny letter in mouth
  ctx.fillRect(24, 2, 16, 10); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(24, 2, 16, 10);
  ctx.restore();
}

function eye(ctx, x, y, r, color = '#ffdf6b') {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.fill();
}

// Enemy silhouettes, one per art kind, all postal machinery gone wrong.
export function drawEnemy(ctx, art, x, y, s, t, flash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 68, 52, 11, 0, 0, Math.PI * 2); ctx.fill();
  const body = flash > 0 ? '#ffd9d0' : null;
  ctx.lineWidth = 3; ctx.strokeStyle = INK;
  if (art === 'bot') {
    ctx.fillStyle = body || '#7f93b8'; rr(ctx, -38, -34, 76, 92, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = body || '#5b719c'; rr(ctx, -28, -72, 56, 42, 10); ctx.fill(); ctx.stroke();
    eye(ctx, -13, -52, 7); eye(ctx, 13, -52, 7);
    ctx.fillStyle = RED; ctx.fillRect(-16, -40, 32, 6);
    ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(0, -92); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -96, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = CREAM; rr(ctx, -24, -14, 48, 34, 4); ctx.fill(); ctx.stroke();
    text(ctx, 'CUSTOMS', 0, -2, 11, RED); text(ctx, 'HOLD', 0, 12, 11, INK);
    ctx.fillStyle = '#46587c'; ctx.fillRect(-30, 58, 18, 12); ctx.fillRect(12, 58, 18, 12);
  } else if (art === 'arm') {
    ctx.fillStyle = body || '#8a6fb8'; rr(ctx, -30, 22, 60, 42, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = body || '#a58bd0'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(-34, -22); ctx.lineTo(14, -58); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(-34, -22, 12, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    // claw holding a letter
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(14, -58); ctx.lineTo(38, -72); ctx.moveTo(14, -58); ctx.lineTo(36, -44); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.save(); ctx.translate(44, -58); ctx.rotate(0.3);
    ctx.fillRect(-17, -12, 34, 24); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-17, -12, 34, 24); ctx.restore();
    eye(ctx, 0, 42, 8, '#ff8a7a');
  } else if (art === 'spammer') {
    ctx.fillStyle = body || '#3f9e8f'; rr(ctx, -42, -46, 84, 104, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; rr(ctx, -30, -34, 60, 14, 6); ctx.fill();
    eye(ctx, -14, -27, 5, '#7dffce'); eye(ctx, 14, -27, 5, '#7dffce');
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = PAPER; ctx.save(); ctx.translate(-22 + i * 22, 6 + (i % 2) * 16); ctx.rotate(-0.2 + i * 0.2);
      ctx.fillRect(-14, -9, 28, 18); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(-14, -9, 28, 18);
      text(ctx, '!!!', 0, 1, 10, RED); ctx.restore();
    }
    ctx.fillStyle = '#2c7264'; ctx.fillRect(-34, 58, 20, 12); ctx.fillRect(14, 58, 20, 12);
  } else if (art === 'drone') {
    ctx.translate(0, -26 + Math.sin(t * 2.6) * 6);
    ctx.fillStyle = body || '#c95f4a'; rr(ctx, -34, -18, 68, 40, 16); ctx.fill(); ctx.stroke();
    eye(ctx, 0, 0, 11, '#ffe08a');
    ctx.strokeStyle = 'rgba(247,239,219,0.9)'; ctx.lineWidth = 4;
    const w = 46 + Math.sin(t * 46) * 6;
    ctx.beginPath(); ctx.moveTo(-w, -30); ctx.lineTo(w, -30); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -30); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.fillRect(-13, 22, 26, 17); ctx.strokeRect(-13, 22, 26, 17);
    text(ctx, '✉', 0, 31, 13, RED);
  } else if (art === 'crate') {
    ctx.fillStyle = body || '#b07a3f'; rr(ctx, -52, -52, 104, 112, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(29,35,64,0.55)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-52, -16); ctx.lineTo(52, -16); ctx.moveTo(-52, 26); ctx.lineTo(52, 26); ctx.stroke();
    ctx.fillStyle = CREAM; rr(ctx, -34, -44, 68, 26, 3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, 'THIS SIDE UP?', 0, -31, 12, RED);
    // teeth along the lid seam
    ctx.fillStyle = PAPER;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-42 + i * 16, 8); ctx.lineTo(-34 + i * 16, 24); ctx.lineTo(-26 + i * 16, 8);
      ctx.closePath(); ctx.fill();
    }
    eye(ctx, -20, 44, 6, '#ff8a7a'); eye(ctx, 20, 44, 6, '#ff8a7a');
  } else if (art === 'collector') {
    ctx.fillStyle = body || '#4a5fa5'; rr(ctx, -30, -20, 60, 82, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -46, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.fillRect(-26, -78, 52, 34); ctx.fillRect(-36, -48, 72, 7); // top hat
    ctx.fillStyle = GOLD; ctx.fillRect(-26, -56, 52, 8);
    eye(ctx, -9, -46, 4.5, '#fff'); eye(ctx, 9, -46, 4.5, '#fff');
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -34, 9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); // smirk
    // stamp album held up
    ctx.fillStyle = RED; rr(ctx, 26, -16, 40, 52, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD; rr(ctx, 33, -8, 12, 14, 2); ctx.fill(); rr(ctx, 49, 10, 12, 14, 2); ctx.fill();
    ctx.fillStyle = '#33406e'; ctx.fillRect(-24, 62, 16, 10); ctx.fillRect(8, 62, 16, 10);
  } else if (art === 'ghost') {
    ctx.translate(0, Math.sin(t * 1.8) * 7);
    ctx.fillStyle = body || 'rgba(214,228,255,0.92)';
    ctx.beginPath();
    ctx.moveTo(-36, 56); ctx.lineTo(-36, -18);
    ctx.arc(0, -18, 36, Math.PI, 0);
    ctx.lineTo(36, 56);
    for (let i = 0; i < 4; i++) ctx.lineTo(27 - i * 18, 42 + (i % 2) * 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    eye(ctx, -13, -26, 6, '#bcd6f5'); eye(ctx, 13, -26, 6, '#bcd6f5');
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, -6, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAPER; ctx.save(); ctx.rotate(-0.14);
    ctx.fillRect(-20, 14, 40, 26); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-20, 14, 40, 26);
    text(ctx, 'NO SUCH', 0, 23, 9, RED); text(ctx, 'ADDRESS', 0, 34, 9, RED); ctx.restore();
  } else if (art === 'inspector') {
    ctx.fillStyle = body || '#5a3d7a'; rr(ctx, -36, -24, 72, 88, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8b48f'; ctx.beginPath(); ctx.arc(0, -54, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = RED; ctx.fillRect(-30, -96, 60, 40); ctx.fillRect(-42, -60, 84, 8);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -76, 8, 0, Math.PI * 2); ctx.fill();
    eye(ctx, -10, -54, 5, '#fff'); eye(ctx, 10, -54, 5, '#fff');
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, -66); ctx.lineTo(-3, -62); ctx.moveTo(18, -66); ctx.lineTo(3, -62); ctx.stroke();
    ctx.fillStyle = CREAM; rr(ctx, -26, -10, 52, 40, 4); ctx.fill(); ctx.stroke();
    text(ctx, 'INSPECTED', 0, 4, 11, RED); text(ctx, 'REJECTED', 0, 19, 11, INK);
    ctx.fillStyle = '#3c2a54'; ctx.fillRect(-28, 64, 18, 10); ctx.fillRect(10, 64, 18, 10);
  } else if (art === 'engine') {
    ctx.fillStyle = body || '#6e5636'; rr(ctx, -58, -58, 116, 120, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a6f45';
    for (const [gx, gy, gr] of [[-30, -26, 22], [26, -34, 17], [0, 22, 26]]) {
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(t * 0.9 + gx);
      ctx.fillStyle = '#5d482a';
      for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.fillRect(gr - 5, -4, 10, 8); }
      ctx.restore();
      eye(ctx, gx, gy, 5, '#ffdf6b');
    }
    ctx.fillStyle = PAPER;
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-36 + i * 36, 52); ctx.rotate(-0.15 + i * 0.15);
      ctx.fillRect(-14, -9, 28, 18); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(-14, -9, 28, 18); ctx.restore(); }
  } else if (art === 'office') {
    // a building that eats letters: facade, clock, door-mouth
    ctx.fillStyle = body || '#7a4a56'; rr(ctx, -78, -96, 156, 164, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = body || '#93586a';
    ctx.beginPath(); ctx.moveTo(-88, -96); ctx.lineTo(0, -140); ctx.lineTo(88, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(0, -108, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -108); ctx.lineTo(0, -122); ctx.moveTo(0, -108); ctx.lineTo(11, -103); ctx.stroke();
    // windows like eyes
    for (const wx of [-46, 46]) {
      ctx.fillStyle = '#ffdf6b'; rr(ctx, wx - 16, -76, 32, 38, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(wx, -56, 6, 0, Math.PI * 2); ctx.fill();
    }
    // door mouth with letter teeth
    ctx.fillStyle = '#2a1420'; rr(ctx, -30, -22, 60, 90, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAPER;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-24 + i * 15, -18); ctx.lineTo(-17 + i * 15, -2); ctx.lineTo(-10 + i * 15, -18);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = CREAM; rr(ctx, -64, 34, 40, 26, 3); ctx.fill(); ctx.stroke();
    text(ctx, 'DEAD', -44, 43, 10, RED); text(ctx, 'LETTERS', -44, 54, 9, RED);
    ctx.fillStyle = CREAM; rr(ctx, 24, 34, 40, 26, 3); ctx.fill(); ctx.stroke();
    text(ctx, 'NO', 44, 43, 10, RED); text(ctx, 'EXIT', 44, 54, 9, RED);
  }
  ctx.restore();
}

// Small glyphs for card faces and keepsakes.
export function drawIcon(ctx, icon, x, y, s, color = INK) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (icon === 'blade') {
    ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(12, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -16); ctx.lineTo(16, -16); ctx.lineTo(16, -4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(-8, 16); ctx.stroke();
  } else if (icon === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(14, -10); ctx.lineTo(14, 2);
    ctx.quadraticCurveTo(14, 14, 0, 18);
    ctx.quadraticCurveTo(-14, 14, -14, 2);
    ctx.lineTo(-14, -10); ctx.closePath(); ctx.fill();
  } else if (icon === 'stamp') {
    ctx.setLineDash([4, 3]); ctx.strokeRect(-13, -16, 26, 32); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(0, -2, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-8, 9, 16, 3);
  } else if (icon === 'parcel') {
    ctx.strokeRect(-15, -11, 30, 24);
    ctx.beginPath(); ctx.moveTo(-15, -3); ctx.lineTo(15, -3); ctx.moveTo(0, -11); ctx.lineTo(0, 13); ctx.stroke();
  } else if (icon === 'dart') {
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(14, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -12); ctx.lineTo(4, -13); ctx.lineTo(13, -3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(-8, 16); ctx.moveTo(-16, 10); ctx.lineTo(-17, 1); ctx.stroke();
  } else if (icon === 'return') {
    ctx.beginPath(); ctx.arc(0, 0, 12, Math.PI * 0.4, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-6, -14); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill();
  } else if (icon === 'arrows') {
    ctx.beginPath(); ctx.moveTo(-15, -6); ctx.lineTo(9, -6); ctx.moveTo(3, -12); ctx.lineTo(10, -6); ctx.lineTo(3, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15, 8); ctx.lineTo(-9, 8); ctx.moveTo(-3, 2); ctx.lineTo(-10, 8); ctx.lineTo(-3, 14); ctx.stroke();
  } else if (icon === 'tape') {
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, 7); ctx.lineTo(18, 15); ctx.stroke();
  } else if (icon === 'coin') {
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    text(ctx, '¢', 0, 1, 20, color);
  } else if (icon === 'cancel') {
    ctx.setLineDash([4, 3]); ctx.strokeRect(-13, -16, 26, 32); ctx.setLineDash([]);
    ctx.strokeStyle = RED; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, 8); ctx.lineTo(9, -8); ctx.stroke();
  } else if (icon === 'burst') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'seal') {
    ctx.beginPath(); ctx.arc(0, -3, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, 5); ctx.lineTo(-11, 17); ctx.lineTo(-2, 12); ctx.lineTo(3, 17); ctx.lineTo(6, 5); ctx.closePath(); ctx.fill();
  } else if (icon === 'gear') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save(); ctx.rotate(a); ctx.fillRect(9, -3.5, 8, 7); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'eye') {
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'key') {
    ctx.beginPath(); ctx.arc(-7, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 0); ctx.moveTo(11, 0); ctx.lineTo(11, 7); ctx.moveTo(16, 0); ctx.lineTo(16, 9); ctx.stroke();
  } else if (icon === 'pup') {
    ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-10, -8, 5, 8, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -8, 5, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
