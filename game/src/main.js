// main.js — boot, the frame loop, and keyboard/mouse wiring.
// Rules live in fishing-state.js; drawing in scene-art.js + hud-panels.js.

import {
  newDay, update, beginCharge, releaseCast, pressHook, chooseSpot,
  dismissLanded, sellAll, buyRow, SHOP_ROWS,
} from './fishing-state.js';
import { SPOTS } from './lake-data.js';
import { drawScene, VIEW } from './scene-art.js';
import { drawHud } from './hud-panels.js';
import { shotState } from './shot-scenes.js';
import { sfx } from './sound-synth.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const staged = params.has('shot') ? shotState(params.get('shot')) : null;
const state = staged || newDay(Number(params.get('seed')) || 20261213);
const input = { reeling: false, held: false };
let lastPhase = state.phase;
let reelClickT = 0;

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.width = Math.round(VIEW.w * scale * devicePixelRatio);
  canvas.height = Math.round(VIEW.h * scale * devicePixelRatio);
  canvas.style.width = `${VIEW.w * scale}px`;
  canvas.style.height = `${VIEW.h * scale}px`;
  canvas.style.left = `${(innerWidth - VIEW.w * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - VIEW.h * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

function press() {
  if (staged) return;
  input.held = true;
  if (state.phase === 'aim') beginCharge(state);
  else if (state.phase === 'waiting' || state.phase === 'bite') {
    const before = state.phase;
    pressHook(state);
    if (before === 'bite' && state.phase === 'reeling') sfx.hook();
  } else if (state.phase === 'landed') dismissLanded(state);
  input.reeling = state.phase === 'reeling';
}

function release() {
  if (staged) return;
  input.held = false;
  input.reeling = false;
  if (state.phase === 'charging') {
    releaseCast(state);
    sfx.cast();
  }
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    e.preventDefault();
    if (state.phase === 'shop' && key === 'enter') {
      if (buyRow(state, SHOP_ROWS[state.shopCursor])) sfx.buy();
    } else press();
    return;
  }
  if (staged) return;
  const spot = SPOTS.find((s) => s.key === key);
  if (spot) chooseSpot(state, spot.id);
  else if (key === 'b' || key === 'escape') {
    if (state.phase === 'aim') state.phase = 'shop';
    else if (state.phase === 'shop') state.phase = 'aim';
  } else if (key === 's' && (state.phase === 'shop' || state.phase === 'aim')) {
    if (sellAll(state)) sfx.coin();
  } else if (state.phase === 'shop' && (key === 'arrowdown' || key === 'arrowup')) {
    e.preventDefault();
    const step = key === 'arrowdown' ? 1 : -1;
    state.shopCursor = (state.shopCursor + step + SHOP_ROWS.length) % SHOP_ROWS.length;
  }
});
addEventListener('keyup', (e) => {
  if (e.key === ' ') release();
});
canvas.addEventListener('pointerdown', press);
addEventListener('pointerup', release);

function phaseSounds() {
  if (state.phase === lastPhase) return;
  if (state.phase === 'waiting') sfx.plip();
  if (state.phase === 'bite') sfx.bite();
  if (state.phase === 'landed') { sfx.splash(); setTimeout(() => sfx.coin(), 260); }
  if (state.phase === 'aim' && lastPhase === 'reeling') sfx.snap();
  statusEl.textContent = state.message;
  lastPhase = state.phase;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) {
    input.reeling = input.held && state.phase === 'reeling';
    const nibbling = state.nibbleT > 0;
    update(state, dt, input);
    if (!nibbling && state.nibbleT > 0) sfx.nibble();
    if (state.phase === 'reeling' && input.reeling) {
      reelClickT -= dt;
      if (reelClickT <= 0) { sfx.reelClick(state.tension); reelClickT = 0.09; }
    }
    phaseSounds();
  }
  const scale = canvas.width / VIEW.w;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
