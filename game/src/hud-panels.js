// hud-panels.js — everything readable: the top bar (hour, coins, catch
// count), the day log that prices the keep-net, the catch card, the
// charge and tension meters, and the pier shop. Panels sit over sky and
// pier, never over the fishing water.

import { speciesById, spotById } from './lake-data.js';
import { hourOf, rodOf, baitOf, lineOf, dayValue, dayWeight, SHOP_ROWS } from './fishing-state.js';
import { drawFish } from './fish-art.js';

const INK = '#f3ead8';
const PANEL = 'rgba(16,30,42,0.86)';
const EDGE = 'rgba(243,234,216,0.35)';

function panel(ctx, x, y, w, h, r = 12) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function text(ctx, str, x, y, size = 15, weight = 600, color = INK, align = 'left') {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawDayLog(ctx, state);
  if (state.phase === 'charging') drawChargeMeter(ctx, state);
  if (state.phase === 'reeling') drawTensionMeter(ctx, state);
  if (state.phase === 'landed' && state.lastCatch) drawCatchCard(ctx, state);
  if (state.phase === 'shop') drawShop(ctx, state);
  drawMessageBar(ctx, state);
}

function drawTopBar(ctx, state) {
  panel(ctx, 14, 12, 1252, 48, 12);
  text(ctx, 'DAWNLIGHT PIER', 30, 44, 21, 900, '#ffd98a');
  const hour = hourOf(state);
  text(ctx, `◐ ${hour.label}`, 268, 44, 17, 700);
  text(ctx, `Spot: ${spotById(state.spotId).name}`, 486, 44, 16, 600, '#cfe3ea');
  text(ctx, `🎣 ${rodOf(state).name} · ${baitOf(state).name}`, 712, 44, 15, 600, '#cfe3ea');
  text(ctx, `Catch ${state.log.length}`, 1052, 44, 17, 800, '#a8e6b0', 'right');
  text(ctx, `🪙 ${state.coins}`, 1248, 44, 18, 900, '#ffd23d', 'right');
}

function drawDayLog(ctx, state) {
  const x = 946, y = 70, w = 320;
  const rows = Math.min(state.log.length, 6);
  const h = 64 + rows * 27 + 44;
  panel(ctx, x, y, w, h);
  text(ctx, 'DAY LOG — keep-net', x + 16, y + 30, 16, 900, '#ffd98a');
  text(ctx, `${state.castsToday} casts`, x + w - 16, y + 30, 14, 600, '#cfe3ea', 'right');
  if (!state.log.length) {
    text(ctx, 'Nothing landed yet.', x + 16, y + 60, 15, 600, '#cfe3ea');
    text(ctx, 'First fish pays for better bait.', x + 16, y + 84, 14, 500, '#9fb8c4');
  }
  const shown = state.log.slice(-6);
  shown.forEach((c, i) => {
    const ry = y + 60 + i * 27;
    const sp = speciesById(c.speciesId);
    drawFish(ctx, sp, x + 34, ry - 5, 44, 1, 0);
    text(ctx, sp.name, x + 64, ry, 15, 700);
    text(ctx, `${c.lengthCm} cm`, x + 196, ry, 14, 600, '#cfe3ea');
    text(ctx, `${c.value} 🪙`, x + w - 16, ry, 15, 800, '#ffd23d', 'right');
  });
  const footY = y + h - 16;
  ctx.strokeStyle = EDGE;
  ctx.beginPath(); ctx.moveTo(x + 16, footY - 24); ctx.lineTo(x + w - 16, footY - 24); ctx.stroke();
  text(ctx, `Day's worth: ${dayValue(state)} coins · ${dayWeight(state).toFixed(2)} kg`,
    x + 16, footY, 15, 800, '#a8e6b0');
}

function drawChargeMeter(ctx, state) {
  const x = 300, y = 556, w = 360, h = 30;
  panel(ctx, x - 14, y - 40, w + 28, 92);
  text(ctx, `CAST POWER — ${spotById(state.spotId).name}`, x, y - 14, 15, 800, '#ffd98a');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.65, '#ffd23d'); grad.addColorStop(1, '#e85d3d');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(10, w * state.charge), h, 8); ctx.fill();
  // sweet-spot notch: full power overshoots the near spots
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * 0.72 - 2, y - 5, 4, h + 10);
  text(ctx, 'release to throw', x + w, y + h + 22, 13, 600, '#cfe3ea', 'right');
}

function drawTensionMeter(ctx, state) {
  const x = 400, y = 586, w = 480, h = 30;
  const safe = lineOf(state).safeBand;
  panel(ctx, x - 14, y - 42, w + 28, 96);
  const sp = speciesById(state.hooked.speciesId);
  text(ctx, `LINE TENSION — ${sp.name} ${state.runDir > 0 ? 'is RUNNING: ease off!' : 'turns toward you: reel!'}`,
    x, y - 16, 15, 800, state.runDir > 0 ? '#ffb13d' : '#a8e6b0');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  // safe band of the equipped line, then the snap zone
  ctx.fillStyle = 'rgba(127,208,138,0.55)';
  ctx.fillRect(x + w * 0.08, y, w * (safe - 0.08), h);
  ctx.fillStyle = 'rgba(232,93,61,0.65)';
  ctx.fillRect(x + w * safe, y, w * (1 - safe), h);
  const tx = x + w * Math.min(1, state.tension);
  ctx.fillStyle = '#fff';
  ctx.fillRect(tx - 3, y - 6, 6, h + 12);
  text(ctx, 'slack = hook shakes free', x, y + h + 22, 13, 600, '#cfe3ea');
  text(ctx, `${lineOf(state).name} snaps past the red`, x + w, y + h + 22, 13, 600, '#ffb3a0', 'right');
}

function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  const sp = speciesById(c.speciesId);
  const x = 418, y = 78, w = 470, h = 178;
  panel(ctx, x, y, w, h, 16);
  ctx.strokeStyle = '#ffd23d';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  text(ctx, `CATCH #${state.log.length} — LANDED!`, x + 22, y + 38, 17, 900, '#ffd23d');
  drawFish(ctx, sp, x + 122, y + 104, 168, 1, Math.sin(state.time * 8) * 0.5);
  text(ctx, sp.name, x + 248, y + 84, 27, 900);
  text(ctx, `${c.lengthCm} cm · ${c.weightKg.toFixed(2)} kg`, x + 248, y + 116, 18, 700, '#cfe3ea');
  text(ctx, `worth ${c.value} coins`, x + 248, y + 146, 18, 800, '#ffd23d');
  text(ctx, sp.note, x + 22, y + h - 14, 13.5, 500, '#cfe3ea');
}

function drawShop(ctx, state) {
  const x = 322, y = 76, w = 636, h = 560;
  panel(ctx, x, y, w, h, 16);
  text(ctx, 'PIER SHOP', x + 26, y + 44, 26, 900, '#ffd98a');
  text(ctx, `🪙 ${state.coins}   ·   keep-net worth ${dayValue(state)} (S sells)`,
    x + w - 26, y + 44, 16, 800, '#ffd23d', 'right');
  text(ctx, 'Gear changes the cast: rods reach further, bait bites sooner, line forgives more.',
    x + 26, y + 72, 14.5, 600, '#cfe3ea');
  const groupNames = { rod: 'RODS — reach & steady needle', bait: 'BAIT — wait time & rare fish', line: 'LINE — safe tension band' };
  let ry = y + 98;
  let lastKind = '';
  SHOP_ROWS.forEach((row, i) => {
    if (row.kind !== lastKind) {
      text(ctx, groupNames[row.kind], x + 26, ry + 6, 14, 900, '#9fd0e0');
      ry += 26;
      lastKind = row.kind;
    }
    const owned = state.owned[row.kind][row.index];
    const equipped = state[`${row.kind}Index`] === row.index;
    if (i === state.shopCursor) {
      ctx.fillStyle = 'rgba(255,210,61,0.18)';
      ctx.beginPath(); ctx.roundRect(x + 16, ry - 22, w - 32, 42, 9); ctx.fill();
      ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    text(ctx, row.gear.name, x + 30, ry + 4, 17, 800, equipped ? '#a8e6b0' : INK);
    text(ctx, row.gear.blurb, x + 238, ry + 4, 13.5, 500, '#cfe3ea');
    const tag = equipped ? 'EQUIPPED' : owned ? 'owned — Enter to rig' : `${row.gear.price} 🪙`;
    text(ctx, tag, x + w - 30, ry + 4, 15, 800, equipped ? '#a8e6b0' : '#ffd23d', 'right');
    ry += 40;
  });
  text(ctx, '↑↓ choose · Enter buy/rig · S sell catch · B or Esc back to the pier',
    x + w / 2, y + h - 20, 14.5, 700, '#cfe3ea', 'center');
}

function drawMessageBar(ctx, state) {
  panel(ctx, 14, 656, 1252, 52, 12);
  text(ctx, state.message, 30, 689, 17, 700);
  const hint = state.phase === 'shop' ? ''
    : '1/2/3 spot · hold SPACE cast · press on the deep pull · hold to reel · B shop';
  if (hint) text(ctx, hint, 1248, 689, 13.5, 600, '#9fb8c4', 'right');
}
