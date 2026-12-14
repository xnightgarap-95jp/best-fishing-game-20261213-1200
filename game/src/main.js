// TideLedger main: input (keyboard + mouse), game loop, mode routing, save/load.
// Modes: title, aim, cast, fight, caught, shop, log, dayend.

import { BAITS, WATERS } from './data.js';
import {
  newGame, startDay, beginCast, updateCast, hookFish, updateFight,
  sellBasket, buyBait, buyRod, unlockWater, dayOver, closeDay,
  setMessage, clamp,
} from './engine.js';
import { drawScene, VIEW } from './render-scene.js';
import {
  drawTopBar, drawRail, drawBottomBar, drawChargeBar, drawFightBar,
  drawTitle, drawCaught, drawShop, drawLog, drawDayEnd, shopRows,
} from './render-hud.js';
import { applyShot } from './shots-scenes.js';
import { sfx, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 20261214);

let state = newGame(seed);
let charge = null;      // 0..1 while holding to cast
let chargeDir = 1;
let aimX = 0.55;
let shopCursor = 1;
let dayEntry = null;
let reelClickT = 0;
const keys = new Set();
let mouseDown = false;

if (shot) {
  applyShot(state, shot);
  if (shot === 'shop') shopCursor = 1;
} else {
  loadSave();
}

function announce(text) { status.textContent = text; }

function save() {
  if (shot) return;
  try {
    const { rng, cast, fight, ...rest } = state;
    localStorage.setItem('tideledger-save', JSON.stringify({ ...rest, mode: 'aim' }));
  } catch { /* private mode: play without saving */ }
}

function loadSave() {
  try {
    const raw = localStorage.getItem('tideledger-save');
    if (!raw) return;
    const saved = JSON.parse(raw);
    const rng = state.rng;
    state = { ...state, ...saved, rng, cast: null, fight: null, mode: 'title' };
    // Re-link species objects inside basket/log (JSON keeps plain copies).
    const relink = (c) => { c.species = c.species; return c; };
    state.basket.forEach(relink); state.dayCatch.forEach(relink);
  } catch { /* corrupted save: fresh ledger */ }
}

function pressAction() {
  if (state.mode === 'title') { state.mode = 'aim'; announce('Day ' + state.day + ' at ' + WATERS[state.water].name); return; }
  if (state.mode === 'aim') { charge = 0; chargeDir = 1; return; }
  if (state.mode === 'cast' && state.cast && state.cast.phase === 'bite') {
    const quality = hookFish(state);
    if (quality) { sfx.hook(); announce(quality + ' hook! ' + state.fight.species.name); }
    return;
  }
  if (state.mode === 'caught') { afterCatch(); return; }
  if (state.mode === 'dayend') { nextDay(); return; }
}

function releaseAction() {
  if (state.mode === 'aim' && charge !== null) {
    if (state.baitStock[state.bait] <= 0) {
      setMessage(state, 'Out of ' + BAITS.find((b) => b.id === state.bait).name + ' — press B for the shop.');
      charge = null;
      return;
    }
    beginCast(state, charge, aimX);
    sfx.cast();
    charge = null;
  }
}

function afterCatch() {
  if (dayOver(state)) { dayEntry = closeDay(state); state.mode = 'dayend'; sfx.coin(); }
  else state.mode = 'aim';
  save();
}

function nextDay() {
  startDay(state);
  state.mode = 'aim';
  setMessage(state, 'Day ' + state.day + ': ' + state.weather.name + ' · market ×2 ' + state.demand.name);
  save();
}

function cycleBait(step) {
  const ids = BAITS.map((b) => b.id);
  let i = ids.indexOf(state.bait);
  for (let n = 0; n < ids.length; n++) {
    i = (i + step + ids.length) % ids.length;
    if (state.baitStock[ids[i]] > 0) break;
  }
  state.bait = ids[i];
  setMessage(state, 'Bait: ' + BAITS[i].name + ' ×' + state.baitStock[state.bait] + ' — ' + BAITS[i].note);
}

function travel(index) {
  if (index === state.water) return;
  if (!state.unlocked[index]) {
    if (unlockWater(state, index)) {
      sfx.coin();
      setMessage(state, 'Unlocked ' + WATERS[index].name + ' — ' + WATERS[index].note);
    } else {
      setMessage(state, WATERS[index].name + ' costs ' + WATERS[index].unlock + ' ◉ to unlock (you have ' + state.coins + ').');
      return;
    }
  } else {
    state.water = index;
    setMessage(state, WATERS[index].name + ' — ' + WATERS[index].note);
  }
  save();
}

function shopActivate() {
  const row = shopRows(state)[shopCursor];
  if (!row || !row.action) return;
  const [kind, arg] = row.action.split(':');
  if (kind === 'sell') {
    const sold = sellBasket(state);
    if (sold.count > 0) { sfx.coin(); setMessage(state, 'Sold ' + sold.count + ' fish for ' + sold.value + ' ◉.'); }
  } else if (kind === 'bait') {
    if (buyBait(state, arg)) { sfx.coin(); setMessage(state, 'Bought ' + BAITS.find((b) => b.id === arg).name + '.'); }
  } else if (kind === 'rod') {
    const i = Number(arg);
    if (state.rodsOwned[i]) state.rod = i;
    else if (buyRod(state, i)) { sfx.coin(); setMessage(state, 'New rod equipped. Feel that control.'); }
  } else if (kind === 'water') {
    travel(Number(arg));
  }
  save();
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) e.preventDefault();
  if (e.repeat) return;
  keys.add(key);
  if (key === 'm') { state.muted = !state.muted; setMuted(state.muted); setMessage(state, state.muted ? 'Sound off.' : 'Sound on.'); return; }
  if (state.mode === 'shop') {
    const rows = shopRows(state);
    if (key === 'arrowdown' || key === 's') { do { shopCursor = (shopCursor + 1) % rows.length; } while (!rows[shopCursor].action); }
    else if (key === 'arrowup' || key === 'w') { do { shopCursor = (shopCursor - 1 + rows.length) % rows.length; } while (!rows[shopCursor].action); }
    else if (key === 'enter' || key === ' ') shopActivate();
    else if (key === 'b' || key === 'escape') state.mode = 'aim';
    return;
  }
  if (state.mode === 'log') {
    if (key === 'l' || key === 'escape' || key === 'enter') state.mode = 'aim';
    return;
  }
  if (key === 'b' && ['aim', 'caught'].includes(state.mode)) { state.mode = 'shop'; shopCursor = 1; return; }
  if (key === 'l' && ['aim', 'caught', 'title'].includes(state.mode)) { state.mode = 'log'; return; }
  if (key === 'q') cycleBait(-1);
  if (key === 'e') cycleBait(1);
  if (key >= '1' && key <= '6' && state.mode === 'aim') travel(Number(key) - 1);
  if (key === ' ' || key === 'enter') pressAction();
});
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  keys.delete(key);
  if (key === ' ') releaseAction();
});

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / rect.width * VIEW.w,
    y: (e.clientY - rect.top) / rect.height * VIEW.h,
  };
}
canvas.addEventListener('pointermove', (e) => {
  const p = canvasPos(e);
  aimX = clamp((p.x - 330) / 590, 0, 1);
});
canvas.addEventListener('pointerdown', (e) => {
  mouseDown = true;
  const p = canvasPos(e);
  if (state.mode === 'shop') {
    const rows = shopRows(state);
    const start = Math.max(0, Math.min(shopCursor - 6, rows.length - 13));
    const idx = start + Math.floor((p.y - 188 + 23) / 33);
    if (idx >= 0 && idx < rows.length && rows[idx].action) { shopCursor = idx; shopActivate(); }
    return;
  }
  pressAction();
});
window.addEventListener('pointerup', () => {
  if (mouseDown) releaseAction();
  mouseDown = false;
});

function update(dt) {
  if (shot) return; // frozen frame for screenshots
  state.t += dt;
  if (state.messageT > 0) state.messageT -= dt;
  if (charge !== null && state.mode === 'aim') {
    charge += chargeDir * dt * 0.85;
    if (charge >= 1) { charge = 1; chargeDir = -1; }
    if (charge <= 0) { charge = 0; chargeDir = 1; }
  }
  if (state.mode === 'cast') {
    const event = updateCast(state, dt);
    if (event === 'plop') sfx.plop();
    if (event === 'nibble') sfx.nibble();
    if (event === 'bite') { sfx.bite(); announce('Bite! Press Space inside the ring.'); }
    if (event === 'missed' && dayOver(state)) { dayEntry = closeDay(state); state.mode = 'dayend'; }
  }
  if (state.mode === 'fight') {
    const reel = keys.has(' ') || mouseDown;
    const lean = keys.has('arrowleft') || keys.has('a') ? -1 : keys.has('arrowright') || keys.has('d') ? 1 : 0;
    if (reel) {
      reelClickT -= dt;
      if (reelClickT <= 0) { sfx.reel(); reelClickT = 0.09; }
    }
    const before = state.fight ? state.fight.behavior : null;
    const event = updateFight(state, dt, { reel, lean });
    if (state.fight && state.fight.behavior === 'jump' && before !== 'jump') sfx.splash();
    if (event === 'landed') {
      sfx.caught();
      announce('Caught ' + state.lastCatch.name + ', ' + state.lastCatch.cm + ' cm, worth ' + state.lastCatch.price + ' coins.');
      save();
    }
    if (event === 'snap') sfx.snap();
    if ((event === 'snap' || event === 'slack') && dayOver(state)) {
      dayEntry = closeDay(state); state.mode = 'dayend';
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawScene(ctx, state);
  drawRail(ctx, state);
  drawTopBar(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'caught') drawCaught(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state, shopCursor);
  if (state.mode === 'log') drawLog(ctx, state);
  if (state.mode === 'dayend' && dayEntry) drawDayEnd(ctx, state, dayEntry);
  if (charge !== null && state.mode === 'aim') drawChargeBar(ctx, state, charge);
  if (state.mode === 'fight') drawFightBar(ctx, state);
  drawBottomBar(ctx, state);
  // Aim marker on the water while choosing a cast.
  if (state.mode === 'aim') {
    const x = 330 + (0.34 + aimX * 0.58) * 590;
    ctx.strokeStyle = 'rgba(255,210,62,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(x, VIEW.waterY + 16, 34, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(x, VIEW.waterY + 16, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.style.width = Math.floor(VIEW.w * scale) + 'px';
  canvas.style.height = Math.floor(VIEW.h * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
