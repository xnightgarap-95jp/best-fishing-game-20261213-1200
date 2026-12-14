// TideLedger interface: top bar, right ledger rail (spot, tackle, quests, log,
// day value), tension fight bar, and the title / shop / log / caught / day-end panels.

import { WATERS, SPECIES, BAITS, RODS, GOAL_COINS, GOAL_DAYS } from './data.js';
import { phaseAt, clockText, basketValue, dayValue, clamp, BEHAVIOR_TEXT } from './engine.js';
import { VIEW, drawFish } from './render-scene.js';

const INK = '#f4ecd8';
const DIM = '#b9c4c9';
const GOLD = '#f2c14e';
const PANEL = 'rgba(13,26,34,0.92)';
const CARD = 'rgba(255,255,255,0.07)';

export function text(ctx, str, x, y, size, color = INK, weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(frac, 0, 1)), h, h / 2); ctx.fill(); }
}

export function stars(rare) { return '★'.repeat(rare + 1); }

export function drawTopBar(ctx, state) {
  ctx.fillStyle = '#0d1a22';
  ctx.fillRect(0, 0, VIEW.w, VIEW.top);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, VIEW.top - 3, VIEW.w, 3);
  text(ctx, 'TIDELEDGER', 18, 37, 27, GOLD, 900);
  text(ctx, '24 species · 6 waters · tension-reading fight', 196, 36, 16, DIM, 600);
  const phase = phaseAt(state.hour);
  text(ctx, 'DAY ' + state.day + ' / ' + GOAL_DAYS, 560, 37, 20, INK, 800);
  text(ctx, clockText(state.hour) + ' ' + phase.name, 676, 37, 20, INK, 800);
  text(ctx, state.weather.icon + ' ' + state.weather.name, 806, 37, 17, '#a8d8e8', 700);
  text(ctx, '◉ ' + state.coins + ' coins', 1010, 37, 20, GOLD, 900);
  text(ctx, 'goal ' + GOAL_COINS, 1150, 37, 15, DIM, 600);
  bar(ctx, 1010, 43, 240, 6, state.coins / GOAL_COINS, GOLD);
}

export function drawRail(ctx, state) {
  const x = VIEW.sceneW, w = VIEW.w - x;
  ctx.fillStyle = '#10222c';
  ctx.fillRect(x, VIEW.top, w, VIEW.h - VIEW.top);
  ctx.fillStyle = 'rgba(242,193,78,0.5)';
  ctx.fillRect(x, VIEW.top, 3, VIEW.h - VIEW.top);
  const px = x + 18, pw = w - 36;
  let y = VIEW.top + 34;

  const water = WATERS[state.water];
  text(ctx, water.name.toUpperCase(), px, y, 21, INK, 900); y += 22;
  text(ctx, 'depth ' + water.depth + ' m · ' + state.weather.note, px, y, 14.5, DIM, 600); y += 20;
  text(ctx, 'Market ×2 today: ' + state.demand.name, px, y, 15, GOLD, 800); y += 26;

  // Counted catch + what the day is worth: always on screen.
  ctx.fillStyle = CARD;
  ctx.beginPath(); ctx.roundRect(px, y - 20, pw, 66, 10); ctx.fill();
  text(ctx, 'CAUGHT TODAY', px + 12, y + 2, 13, DIM, 800);
  text(ctx, String(state.dayCatch.length) + ' fish', px + 12, y + 32, 27, INK, 900);
  text(ctx, 'DAY VALUE', px + 150, y + 2, 13, DIM, 800);
  text(ctx, dayValue(state) + ' ◉', px + 150, y + 32, 27, GOLD, 900);
  y += 60;
  text(ctx, 'Basket: ' + state.basket.length + ' fish · ' + basketValue(state) + ' ◉  (B shop/sell)', px, y, 14.5, DIM, 600);
  y += 28;

  text(ctx, 'TACKLE', px, y, 14, GOLD, 900); y += 21;
  const rod = RODS[state.rod];
  text(ctx, rod.name, px, y, 16.5, INK, 800);
  text(ctx, 'pwr ' + rod.power.toFixed(2) + ' · ctrl ' + rod.control.toFixed(2), px + pw, y, 13.5, DIM, 600, 'right');
  y += 21;
  const bait = BAITS.find((b) => b.id === state.bait);
  text(ctx, bait.name + ' ×' + state.baitStock[state.bait], px, y, 16.5, INK, 800);
  text(ctx, 'Q/E swap bait', px + pw, y, 13.5, DIM, 600, 'right');
  y += 30;

  text(ctx, "TODAY'S QUESTS", px, y, 14, GOLD, 900); y += 8;
  for (const q of state.quests) {
    y += 24;
    const done = state.questDone[q.id];
    ctx.fillStyle = done ? 'rgba(90,200,130,0.16)' : CARD;
    ctx.beginPath(); ctx.roundRect(px, y - 18, pw, 24, 6); ctx.fill();
    text(ctx, (done ? '✓ ' : '') + q.text, px + 9, y, 14.5, done ? '#8fe3ae' : INK, 700);
    text(ctx, Math.min(q.progress, q.need) + '/' + q.need + ' · +' + q.pay, px + pw - 8, y, 13.5, GOLD, 800, 'right');
  }
  y += 34;

  text(ctx, 'CATCH LOG', px, y, 14, GOLD, 900);
  text(ctx, 'L full log', px + pw, y, 13, DIM, 600, 'right');
  y += 10;
  const recent = [...state.dayCatch].slice(-5).reverse();
  if (recent.length === 0) {
    y += 24;
    text(ctx, 'No fish yet — the ledger is blank.', px, y, 14.5, DIM, 600);
  }
  for (const c of recent) {
    y += 27;
    drawFish(ctx, px + 26, y - 6, 46, 1, c.species, {});
    text(ctx, c.name, px + 58, y, 15, INK, 750);
    text(ctx, c.cm + 'cm · ' + c.price + '◉', px + pw, y, 14, GOLD, 800, 'right');
  }
  y += 36;
  const dexCount = Object.keys(state.dex).length;
  text(ctx, 'Species logged ' + dexCount + ' / 24 · best ' + state.bestCm + ' cm', px, y, 14.5, DIM, 650);
}

export function drawBottomBar(ctx, state) {
  const y = VIEW.h - 46;
  ctx.fillStyle = 'rgba(10,20,27,0.88)';
  ctx.fillRect(0, y, VIEW.sceneW, 46);
  let hint = '';
  if (state.mode === 'aim') hint = 'Mouse aims · HOLD Space/click to charge, release to cast · 1-6 waters · B shop · L log';
  else if (state.mode === 'cast') hint = state.cast && state.cast.phase === 'bite'
    ? 'BITE! Press Space/click inside the gold ring — centre = PERFECT hook'
    : 'Watch the bobber: nibbles lie, the gold ring does not';
  else if (state.mode === 'fight') hint = 'HOLD Space/click to reel · release on surge/jump · ←/→ lean against the run';
  else if (state.mode === 'caught') hint = 'Space/click: cast again · B: sell at the shop · L: day log';
  text(ctx, hint, 18, y + 30, 16.5, INK, 700);
  if (state.message && state.messageT > 0) {
    ctx.fillStyle = 'rgba(13,26,34,0.92)';
    const w = Math.min(880, 30 + state.message.length * 9.2);
    ctx.beginPath(); ctx.roundRect(18, y - 52, w, 40, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(242,193,78,0.55)'; ctx.stroke();
    text(ctx, state.message, 34, y - 25, 17, GOLD, 800);
  }
}

export function drawChargeBar(ctx, state, charge) {
  const x = 276, y = 596, w = 400;
  panel(ctx, x - 16, y - 42, w + 32, 76, 12);
  text(ctx, 'CAST POWER', x, y - 16, 15, GOLD, 900);
  const zone = charge < 0.38 ? 'SHALLOW · surface fish' : charge < 0.72 ? 'MID WATER' : 'DEEP · big fish';
  text(ctx, zone, x + w, y - 16, 15, INK, 800, 'right');
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57c785'); grad.addColorStop(0.65, '#f2c14e'); grad.addColorStop(1, '#e8543a');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 20, 10); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(20, w * charge), 20, 10); ctx.fill();
  for (const f of [0.38, 0.72]) {
    ctx.fillStyle = '#0d1a22';
    ctx.fillRect(x + w * f - 1.5, y - 4, 3, 28);
  }
}

export function drawFightBar(ctx, state) {
  const f = state.fight;
  if (!f) return;
  const x = 176, y = 540, w = 600;
  panel(ctx, x - 18, y - 58, w + 36, 132, 14);
  text(ctx, f.species.name.toUpperCase() + ' ' + stars(f.species.rare), x, y - 34, 20, INK, 900);
  text(ctx, f.cm + ' cm · ' + f.kg + ' kg · ' + f.quality + ' hook', x, y - 12, 14.5, DIM, 700);
  const intent = BEHAVIOR_TEXT[f.behavior];
  const danger = ['surge', 'run', 'jump'].includes(f.behavior);
  text(ctx, intent, x + w, y - 24, 18, danger ? '#ff8a70' : '#8fe3ae', 900, 'right');
  // Tension track with slack / green / danger zones and a snap edge.
  const zones = [[0, 14, '#5a7a9a'], [14, 38, '#8a94a0'], [38, 78, '#57c785'], [78, 100, '#f2a03e'], [100, 112, '#e8543a']];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + (a / 112) * w, y, ((b - a) / 112) * w, 22);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.4;
  ctx.strokeRect(x, y, w, 22);
  const nx = x + (clamp(f.tension, 0, 112) / 112) * w;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(nx, y - 9); ctx.lineTo(nx - 8, y - 22); ctx.lineTo(nx + 8, y - 22); ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, y - 4, 4, 30);
  text(ctx, 'SLACK', x + 4, y + 40, 12.5, DIM, 800);
  text(ctx, 'GREEN = reel', x + w * 0.52, y + 40, 12.5, '#8fe3ae', 800, 'center');
  text(ctx, 'SNAP', x + w - 4, y + 40, 12.5, '#ff8a70', 800, 'right');
  // Distance + stamina + lean on their own row under the zone labels.
  text(ctx, Math.max(0, f.distance).toFixed(0) + ' m out', x, y + 68, 14, INK, 800);
  text(ctx, 'fish stamina', x + 110, y + 68, 13, DIM, 700);
  bar(ctx, x + 196, y + 58, 190, 11, f.stamina / f.maxStamina, '#57a8c7');
  const leanText = f.lean === -f.dir ? 'lean ✓ against run' : f.lean === f.dir ? 'lean ✗ with run' : '←/→ lean';
  text(ctx, leanText, x + w, y + 68, 13.5, f.lean === -f.dir ? '#8fe3ae' : DIM, 800, 'right');
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8,17,24,0.55)';
  ctx.fillRect(0, VIEW.top, VIEW.sceneW, VIEW.h - VIEW.top);
  panel(ctx, 66, 108, 560, 430, 18);
  text(ctx, 'TIDELEDGER', 96, 178, 58, GOLD, 900);
  text(ctx, '24 species · 6 waters · 8 baits · 6 rods', 98, 214, 19, INK, 800);
  text(ctx, 'Read the tension, not the button.', 98, 244, 19, '#a8d8e8', 750);
  const lines = [
    'Cast shallow, mid or deep — zone, bait, hour',
    'and weather decide what bites. Hook inside',
    'the gold ring, then fight by feel: reel in the',
    'green, ease off the surge, slack the jump,',
    'lean against the run. Sell the basket, clear',
    '3 daily quests, log all 24 species.',
    '',
    'Goal: ' + GOAL_COINS + ' coins in ' + GOAL_DAYS + ' days, then fish on.',
  ];
  lines.forEach((line, i) => text(ctx, line, 98, 282 + i * 25, 17.5, INK, 600));
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.roundRect(98, 482, 300, 44, 12); ctx.fill();
  text(ctx, '▶  START DAY 1  (Enter)', 248, 511, 19, '#1c2a12', 900, 'center');
  // Species strip along the bottom of the title card area.
  const strip = [SPECIES[0], SPECIES[7], SPECIES[8], SPECIES[14], SPECIES[16], SPECIES[22]];
  strip.forEach((sp, i) => {
    drawFish(ctx, 120 + i * 142, 612, 104, 1, sp, { wiggle: Math.sin(state.t * 4 + i * 1.6) * 0.14 });
    text(ctx, sp.name, 120 + i * 142, 652, 13.5, INK, 750, 'center');
  });
}

export function drawCaught(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  panel(ctx, 196, 128, 560, 356, 18);
  text(ctx, 'CAUGHT!  #' + state.dayCatch.length + ' today', 476, 176, 30, GOLD, 900, 'center');
  drawFish(ctx, 476, 258, 252, 1, c.species, { wiggle: Math.sin(state.t * 6) * 0.1 });
  text(ctx, c.name + '  ' + stars(c.rare), 476, 352, 30, INK, 900, 'center');
  text(ctx, c.cm + ' cm · ' + c.kg + ' kg · ' + c.quality + ' hook · ' + c.water, 476, 384, 17.5, DIM, 700, 'center');
  const demand = state.demand && c.name === state.demand.name;
  text(ctx, 'Worth ' + c.price + ' coins' + (demand ? '  (market ×2!)' : '') + ' · day total ' + dayValue(state) + ' ◉',
    476, 420, 19, GOLD, 850, 'center');
  text(ctx, 'Basket ' + state.basket.length + ' fish · ' + basketValue(state) + ' ◉ — Space: cast again · B: sell',
    476, 452, 16, INK, 700, 'center');
}

export function drawShop(ctx, state, cursor) {
  panel(ctx, 56, 84, 840, 556, 18);
  text(ctx, 'LEDGER SHOP', 88, 130, 34, GOLD, 900);
  text(ctx, '◉ ' + state.coins + ' coins · basket ' + state.basket.length + ' fish = ' + basketValue(state) + ' ◉',
    864, 130, 19, INK, 850, 'right');
  text(ctx, '↑/↓ choose · Enter buy/sell/equip · B or Esc back to the water', 88, 158, 15.5, DIM, 650);
  const rows = shopRows(state);
  const page = 13;
  const start = Math.max(0, Math.min(cursor - 6, rows.length - page));
  rows.slice(start, start + page).forEach((row, j) => {
    const i = start + j;
    const y = 188 + j * 33;
    if (i === cursor) {
      ctx.fillStyle = 'rgba(242,193,78,0.20)';
      ctx.beginPath(); ctx.roundRect(80, y - 23, 792, 31, 8); ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(80, y - 23, 792, 31, 8); ctx.stroke();
    }
    if (row.head) { text(ctx, row.label, 92, y, 15, GOLD, 900); return; }
    text(ctx, row.label, 92, y, 17, row.dim ? DIM : INK, 750);
    text(ctx, row.note, 430, y, 14.5, DIM, 600);
    text(ctx, row.right, 856, y, 16.5, row.dim ? DIM : GOLD, 850, 'right');
  });
  text(ctx, (start > 0 ? '▲ more above · ' : '') + (start + page < rows.length ? '▼ more below' : ''),
    476, 626, 14, DIM, 750, 'center');
}

export function shopRows(state) {
  const rows = [{ head: true, label: 'SELL', action: null }];
  rows.push({
    label: 'Sell whole basket (' + state.basket.length + ' fish)', note: 'market pays now, no waiting',
    right: '+' + basketValue(state) + ' ◉', action: 'sell', dim: state.basket.length === 0,
  });
  rows.push({ head: true, label: 'BAIT  (equips on buy)', action: null });
  for (const b of BAITS) {
    rows.push({
      label: (state.bait === b.id ? '● ' : '○ ') + b.name + ' ×' + state.baitStock[b.id],
      note: b.note + ' · pack of ' + b.pack, right: b.price + ' ◉',
      action: 'bait:' + b.id, dim: state.coins < b.price,
    });
  }
  rows.push({ head: true, label: 'RODS  (power / tension control)', action: null });
  RODS.forEach((r, i) => {
    rows.push({
      label: (state.rod === i ? '● ' : '○ ') + r.name,
      note: r.note + ' · pwr ' + r.power.toFixed(2) + ' ctrl ' + r.control.toFixed(2),
      right: state.rodsOwned[i] ? (state.rod === i ? 'equipped' : 'equip') : r.price + ' ◉',
      action: 'rod:' + i, dim: !state.rodsOwned[i] && state.coins < r.price,
    });
  });
  rows.push({ head: true, label: 'WATERS  (keys 1-6 on the bank)', action: null });
  WATERS.forEach((w, i) => {
    rows.push({
      label: (state.water === i ? '● ' : '○ ') + (i + 1) + '. ' + w.name,
      note: w.note, right: state.unlocked[i] ? (state.water === i ? 'fishing here' : 'travel') : w.unlock + ' ◉',
      action: 'water:' + i, dim: !state.unlocked[i] && state.coins < w.unlock,
    });
  });
  return rows;
}

export function drawLog(ctx, state) {
  panel(ctx, 56, 84, 840, 556, 18);
  text(ctx, 'DAY ' + state.day + ' LEDGER', 88, 130, 34, GOLD, 900);
  text(ctx, state.dayCatch.length + ' fish · ' + dayValue(state) + ' ◉ today · ◉ ' + state.coins + ' banked',
    864, 130, 18, INK, 850, 'right');
  // Left: today's catches in order.
  text(ctx, "TODAY'S CATCH", 88, 166, 15, GOLD, 900);
  const rows = state.dayCatch.slice(-11);
  if (rows.length === 0) text(ctx, 'Nothing yet. The water is waiting.', 88, 198, 16, DIM, 650);
  rows.forEach((c, i) => {
    const y = 196 + i * 34;
    drawFish(ctx, 122, y - 6, 52, 1, c.species, {});
    text(ctx, (state.dayCatch.length - rows.length + i + 1) + '. ' + c.name + ' ' + stars(c.rare), 158, y, 15.5, INK, 750);
    text(ctx, c.cm + ' cm · ' + c.price + ' ◉', 468, y, 15, GOLD, 850, 'right');
  });
  // Right: species dex 24 + past days.
  text(ctx, 'SPECIES LOG  ' + Object.keys(state.dex).length + ' / 24', 512, 166, 15, GOLD, 900);
  SPECIES.forEach((sp, i) => {
    const col = i < 12 ? 0 : 1;
    const y = 192 + (i % 12) * 27;
    const x = 512 + col * 182;
    const dex = state.dex[sp.name];
    if (dex) drawFish(ctx, x + 17, y - 5, 32, 1, sp, {});
    else { ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.ellipse(x + 17, y - 5, 16, 6, 0, 0, Math.PI * 2); ctx.fill(); }
    text(ctx, dex ? sp.name : '· · ·', x + 38, y, 12.5, dex ? INK : DIM, 700);
    if (dex) text(ctx, '×' + dex.count, x + 174, y, 12, GOLD, 800, 'right');
  });
  const ly = 540;
  text(ctx, 'PAST DAYS', 512, ly, 15, GOLD, 900);
  if (state.ledger.length === 0) text(ctx, 'Day 1 is still being written.', 512, ly + 28, 14.5, DIM, 650);
  state.ledger.slice(-3).forEach((e, i) => {
    text(ctx, 'Day ' + e.day + ': ' + e.caught + ' fish · ' + e.value + ' ◉ · bank ' + e.coins + ' ◉',
      512, ly + 28 + i * 24, 14.5, INK, 700);
  });
  text(ctx, 'L or Esc: back to the water', 88, 622, 15.5, DIM, 650);
}

export function drawDayEnd(ctx, state, entry) {
  panel(ctx, 196, 118, 560, 400, 18);
  text(ctx, 'DAY ' + entry.day + ' CLOSED', 476, 176, 38, GOLD, 900, 'center');
  const lines = [
    ['Fish landed', String(entry.caught)],
    ['Day value', entry.value + ' ◉'],
    ['Sold at close', entry.sold + ' ◉'],
    ['Best fish', entry.best + ' cm'],
    ['Bank', entry.coins + ' ◉  /  goal ' + GOAL_COINS],
    ['Species logged', Object.keys(state.dex).length + ' / 24'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, 286, 232 + i * 38, 19, DIM, 700);
    text(ctx, v, 666, 232 + i * 38, 19, INK, 850, 'right');
  });
  if (state.won) text(ctx, '★ LEDGER GOAL REACHED — fish on, legend. ★', 476, 478, 20, '#8fe3ae', 900, 'center');
  else if (entry.day >= GOAL_DAYS) text(ctx, 'Seven days done — the ledger stays open. Fish on.', 476, 478, 18, '#a8d8e8', 850, 'center');
  else text(ctx, 'Enter: start day ' + (entry.day + 1) + ' · new weather, new quests, new market ×2', 476, 478, 16.5, INK, 750, 'center');
}
