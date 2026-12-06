// inventory.js — what Wren carries, and the strip along the
// bottom of the screen. Items are data here; art.js draws them.

export const ITEMS = {
  spyglass: {
    name: 'Spyglass',
    blurb: 'Brass, dented, loved. Captain Bram’s eye on the sea.',
  },
  key: {
    name: 'Brass Key',
    blurb: 'Heavy, warm from Bram’s pocket. Fits the lighthouse door.',
  },
  matches: {
    name: 'Matches',
    blurb: 'A waxed box, dry as a promise. Enough for one good flame.',
  },
  oilcan: {
    name: 'Oil Can',
    blurb: 'Lamp oil, thick and amber. The lens drinks before it wakes.',
  },
};

// Geometry of the strip. The canvas is 1280 x 800; the strip is
// the bottom 64 pixels and the dialogue box sits just above it.
export const STRIP = { x: 0, y: 736, w: 1280, h: 64 };
export const SLOT = 56; // each inventory slot is a 56px square
export const SLOT_GAP = 10;

export function slotRect(index) {
  const x = 16 + index * (SLOT + SLOT_GAP);
  return { x, y: STRIP.y + 4, w: SLOT, h: SLOT };
}

// Which slot, if any, holds the point (px, py) in canvas space.
export function slotAt(state, px, py) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

// Click a slot: arm the item for use, or disarm it when clicked again.
export function clickSlot(state, index) {
  const id = state.inventory[index];
  if (!id) return null;
  state.selectedItem = state.selectedItem === id ? null : id;
  return state.selectedItem;
}

// Draw one item's icon inside a 56px slot. Called by art.js's
// strip painter; kept here so item art lives with item data.
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  if (id === 'spyglass') {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#b08a3e';
    ctx.fillRect(-s * 0.32, -s * 0.1, s * 0.64, s * 0.2);
    ctx.fillStyle = '#8a6a2c';
    ctx.fillRect(s * 0.2, -s * 0.13, s * 0.16, s * 0.26);
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath();
    ctx.arc(-s * 0.36, 0, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9b45b';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(-s * 0.12, -s * 0.08, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.05, s * 0.08);
    ctx.lineTo(s * 0.38, s * 0.38);
    ctx.moveTo(s * 0.26, s * 0.26);
    ctx.lineTo(s * 0.38, s * 0.14);
    ctx.moveTo(s * 0.32, s * 0.32);
    ctx.lineTo(s * 0.42, s * 0.22);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(-s * 0.3, -s * 0.22, s * 0.6, s * 0.44);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-s * 0.3, -s * 0.22, s * 0.6, s * 0.12);
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(-s * 0.18, -s * 0.05, s * 0.36, s * 0.05);
    ctx.fillStyle = '#7a2a20';
    ctx.font = `bold ${Math.round(s * 0.16)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 0, s * 0.34);
  } else if (id === 'oilcan') {
    ctx.fillStyle = '#5d6b7a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, -s * 0.05);
    ctx.lineTo(-s * 0.28, s * 0.3);
    ctx.lineTo(s * 0.28, s * 0.3);
    ctx.lineTo(s * 0.28, -s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7d8b9c';
    ctx.fillRect(-s * 0.14, -s * 0.3, s * 0.28, s * 0.26);
    ctx.strokeStyle = '#3d4753';
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(s * 0.28, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.2, s * 0.36, -s * 0.34);
    ctx.stroke();
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.arc(0, s * 0.14, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
