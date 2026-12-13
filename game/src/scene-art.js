// scene-art.js — the lake at the hour you're fishing it: sky and light,
// the pier and angler, the cutaway water with reeds, wreck and channel,
// the rod, the line (sagging slack or singing tight), and the bobber.

import { SPOTS, speciesById } from './lake-data.js';
import { hourOf, rodOf } from './fishing-state.js';
import { drawFish } from './fish-art.js';

export const VIEW = { w: 1280, h: 720, surfaceY: 438, pierRight: 252, deckY: 408 };
export const waterX = (t) => 292 + t * 948;          // cast 0..1 -> px
export const rodTip = (state) => {
  const bend = state.phase === 'reeling' ? state.tension * 46
    : state.phase === 'charging' ? state.charge * 26 : 6;
  return { x: 318 - bend * 0.55, y: 252 + bend };
};
const ANGLER = { x: 196, feetY: VIEW.deckY };

export function drawScene(ctx, state) {
  const { w, h, surfaceY } = VIEW;
  const hour = hourOf(state);
  drawSky(ctx, state, hour);
  drawFarShore(ctx, hour);
  drawWater(ctx, state, hour);
  drawLakeBed(ctx, state, hour);
  drawAmbientFish(ctx, state);
  drawPierAndAngler(ctx, state);
  drawLineAndBobber(ctx, state);
  if (state.phase === 'landed' && state.lastCatch) drawLandedFish(ctx, state);
  ctx.fillStyle = 'rgba(10,20,28,0)';
  ctx.fillRect(0, 0, w, 0);
  void h; void surfaceY;
}

function drawSky(ctx, state, hour) {
  const { w, surfaceY } = VIEW;
  const grad = ctx.createLinearGradient(0, 0, 0, surfaceY);
  grad.addColorStop(0, hour.sky[0]);
  grad.addColorStop(1, hour.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, surfaceY);
  // sun low at dawn/dusk, high at midday; moon after dark
  if (hour.sun > 0.02) {
    const sx = 180 + (1 - hour.sun) * 760;
    const sy = surfaceY - 40 - hour.sun * 300;
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255,214,140,0.95)');
    glow.addColorStop(0.25, 'rgba(255,190,110,0.45)');
    glow.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, 150, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9b8'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(1050, 96, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#e9edf5'; ctx.fill();
    ctx.beginPath(); ctx.arc(1062, 88, 22, 0, Math.PI * 2);
    ctx.fillStyle = hour.sky[0]; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 46; i++) {
      const sx = (i * 173) % 1280, sy = (i * 61) % 300;
      ctx.fillRect(sx, sy, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
    }
  }
  // slow clouds, tinted by the hour
  ctx.fillStyle = hour.mood === 'night' ? 'rgba(40,55,85,0.55)' : 'rgba(255,244,226,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + state.time * (4 + i)) % 1450) - 90;
    const cy = 56 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // birds at first and last light
  if (hour.mood === 'dawn' || hour.mood === 'dusk') {
    ctx.strokeStyle = 'rgba(30,35,55,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const bx = 520 + i * 64 + Math.sin(state.time * 0.7 + i) * 8;
      const by = 120 + (i % 2) * 26 + Math.cos(state.time + i * 2) * 4;
      const flap = Math.sin(state.time * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }
}

function drawFarShore(ctx, hour) {
  const { w, surfaceY } = VIEW;
  ctx.fillStyle = hour.mood === 'night' ? '#1a2c3d' : hour.mood === 'day' ? '#4d7d6b' : '#3c5a5e';
  ctx.beginPath();
  ctx.moveTo(0, surfaceY);
  for (let x = 0; x <= w; x += 80) {
    ctx.lineTo(x, surfaceY - 34 - 46 * Math.abs(Math.sin(x * 0.004 + 1.2)) - 18 * Math.sin(x * 0.011));
  }
  ctx.lineTo(w, surfaceY);
  ctx.closePath(); ctx.fill();
  // pine silhouettes on the ridge
  ctx.fillStyle = hour.mood === 'night' ? '#12202e' : '#2f5747';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + (i * 37) % 22;
    const base = surfaceY - 40 - 40 * Math.abs(Math.sin(x * 0.004 + 1.2));
    const th = 34 + (i * 29) % 30;
    ctx.beginPath();
    ctx.moveTo(x, base - th); ctx.lineTo(x - 9, base); ctx.lineTo(x + 9, base);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, state, hour) {
  const { w, h, surfaceY } = VIEW;
  const deep = hour.mood === 'night' ? ['#16324a', '#081826']
    : hour.mood === 'day' ? ['#3d8fae', '#14506e'] : ['#2e6d8c', '#0f3d59'];
  const grad = ctx.createLinearGradient(0, surfaceY, 0, h);
  grad.addColorStop(0, deep[0]);
  grad.addColorStop(1, deep[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, surfaceY, w, h - surfaceY);
  // sun glitter path on the surface
  if (hour.sun > 0.02) {
    const sx = 180 + (1 - hour.sun) * 760;
    ctx.fillStyle = 'rgba(255,205,130,0.35)';
    for (let i = 0; i < 26; i++) {
      const gy = surfaceY + 4 + i * 4.2;
      const spread = 14 + i * 5;
      const gx = sx + Math.sin(state.time * 2.4 + i * 2.1) * spread * 0.4;
      ctx.fillRect(gx - spread / 2, gy, spread, 2);
    }
  }
  // drifting surface ripples
  ctx.strokeStyle = 'rgba(230,245,248,0.4)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 18; i++) {
    const rx = ((i * 211 + state.time * 14) % 1330) - 25;
    const ry = surfaceY + 6 + (i * 37) % 46;
    const rw = 16 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + rw / 2, ry - 2.5, rx + rw, ry);
    ctx.stroke();
  }
  // light rays slanting into the cutaway
  ctx.fillStyle = hour.mood === 'night' ? 'rgba(180,205,240,0.05)' : 'rgba(255,240,200,0.07)';
  for (let i = 0; i < 5; i++) {
    const rx = 380 + i * 190 + Math.sin(state.time * 0.4 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(rx, surfaceY);
    ctx.lineTo(rx + 54, surfaceY);
    ctx.lineTo(rx - 40, 720);
    ctx.lineTo(rx - 130, 720);
    ctx.closePath(); ctx.fill();
  }
  // spot markers: small buoys naming each band of water
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const spot of SPOTS) {
    const mx = waterX((spot.castBand[0] + spot.castBand[1]) / 2);
    const chosen = state.spotId === spot.id && (state.phase === 'aim' || state.phase === 'charging');
    const bob = Math.sin(state.time * 2 + mx) * 2;
    ctx.beginPath();
    ctx.moveTo(mx - 8, surfaceY + bob);
    ctx.lineTo(mx + 8, surfaceY + bob);
    ctx.lineTo(mx + 4, surfaceY - 12 + bob);
    ctx.lineTo(mx - 4, surfaceY - 12 + bob);
    ctx.closePath();
    ctx.fillStyle = chosen ? '#ffb13d' : 'rgba(240,240,235,0.85)';
    ctx.fill();
    ctx.fillStyle = chosen ? '#fff3d6' : 'rgba(255,255,255,0.85)';
    ctx.shadowColor = 'rgba(8,30,45,0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText(`${spot.key} · ${spot.name}`, mx, surfaceY + 28 + bob);
    ctx.shadowBlur = 0;
  }
}

function drawLakeBed(ctx, state, hour) {
  const { surfaceY } = VIEW;
  // bed profile: shallow shelf, wreck hollow, deep channel drop
  ctx.fillStyle = hour.mood === 'night' ? '#0c2233' : '#1d4a5e';
  ctx.beginPath();
  ctx.moveTo(252, 720);
  ctx.lineTo(252, 596);
  ctx.quadraticCurveTo(560, 578, 760, 622);
  ctx.quadraticCurveTo(980, 668, 1280, 700);
  ctx.lineTo(1280, 720);
  ctx.closePath(); ctx.fill();
  // reeds in the shallows
  ctx.strokeStyle = hour.mood === 'night' ? '#1e4a3a' : '#2e7d54';
  ctx.lineWidth = 3;
  for (let i = 0; i < 22; i++) {
    const rx = 560 + i * 13 + (i * 17) % 9;
    const sway = Math.sin(state.time * 1.3 + i * 1.4) * 7;
    ctx.beginPath();
    ctx.moveTo(rx, 600);
    ctx.quadraticCurveTo(rx + sway * 0.4, 540, rx + sway, 486 + (i * 23) % 40);
    ctx.stroke();
    if (i % 4 === 0) {   // cattail heads above the surface line
      ctx.fillStyle = '#6e4a26';
      ctx.beginPath(); ctx.ellipse(rx + sway, 472 + (i * 23) % 40, 4, 13, sway * 0.02, 0, Math.PI * 2); ctx.fill();
    }
  }
  // sunken wreck: hull ribs and a broken mast mid-lake
  ctx.strokeStyle = hour.mood === 'night' ? '#24313d' : '#4a3b2c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(842, 640);
  ctx.quadraticCurveTo(940, 592, 1046, 634);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 5; i++) {
    const rx = 872 + i * 38;
    ctx.beginPath();
    ctx.moveTo(rx, 636 - Math.sin(i / 4 * Math.PI) * 26);
    ctx.quadraticCurveTo(rx + 6, 592 - Math.sin(i / 4 * Math.PI) * 30, rx + 22, 578 - Math.sin(i / 4 * Math.PI) * 26);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(946, 606); ctx.lineTo(918, 512);
  ctx.lineWidth = 7; ctx.stroke();
  // channel rocks
  ctx.fillStyle = hour.mood === 'night' ? '#16262f' : '#33555f';
  for (const [rx, ry, r] of [[1130, 688, 34], [1206, 700, 42], [1058, 696, 24]]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, r, r * 0.55, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  void surfaceY;
}

// Un-hooked fish cruising their home water, so the lake feels alive and
// the player can see where species hold before casting.
function drawAmbientFish(ctx, state) {
  const mood = hourOf(state).mood;
  const cruisers = [
    { id: 'perch', x: 640, y: 520, size: 62, speed: 0.11, range: 90 },
    { id: 'minnow', x: 560, y: 486, size: 44, speed: 0.23, range: 120 },
    { id: 'pike', x: 950, y: 588, size: 118, speed: 0.05, range: 70 },
    { id: 'carp', x: 790, y: 606, size: 96, speed: 0.07, range: 80 },
    { id: mood === 'night' ? 'catfish' : 'trout', x: 1140, y: 580, size: 112, speed: 0.06, range: 66 },
  ];
  for (const [i, c] of cruisers.entries()) {
    const phase = state.time * c.speed + i * 2.3;
    const dx = Math.sin(phase) * c.range;
    const dir = Math.cos(phase) >= 0 ? 1 : -1;
    ctx.globalAlpha = 0.82;
    drawFish(ctx, speciesById(c.id), c.x + dx, c.y + Math.sin(state.time * 1.4 + i) * 5,
      c.size, dir, Math.sin(state.time * 5 + i * 2) * 0.7);
    ctx.globalAlpha = 1;
  }
}

function drawPierAndAngler(ctx, state) {
  const { deckY, pierRight, surfaceY } = VIEW;
  // posts down into the water
  ctx.fillStyle = '#5d4630';
  for (const px of [36, 128, 222]) ctx.fillRect(px, deckY, 16, 720 - deckY);
  ctx.fillStyle = 'rgba(30,60,75,0.45)';
  for (const px of [36, 128, 222]) ctx.fillRect(px, surfaceY, 16, 720 - surfaceY);
  // deck planks
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#8a6a45' : '#7c5f3d';
    ctx.fillRect(0, deckY + i * 3, pierRight + 26, 3);
  }
  ctx.fillStyle = '#6e5334';
  ctx.fillRect(0, deckY + 20, pierRight + 26, 8);
  // keep-net hanging off the pier edge, bulging with the day's catch
  const netX = 246, netY = deckY + 30;
  ctx.strokeStyle = 'rgba(220,228,220,0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(netX - 20, netY);
  ctx.quadraticCurveTo(netX - 26, netY + 74, netX, netY + 88);
  ctx.quadraticCurveTo(netX + 26, netY + 74, netX + 20, netY);
  ctx.stroke();
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(netX - 22 + i * 2, netY + i * 17);
    ctx.quadraticCurveTo(netX, netY + i * 17 + 9, netX + 22 - i * 2, netY + i * 17);
    ctx.stroke();
  }
  const inNet = Math.min(state.log.length, 5);
  for (let i = 0; i < inNet; i++) {
    const c = state.log[state.log.length - 1 - i];
    drawFish(ctx, speciesById(c.speciesId), netX + (i % 2 ? 7 : -7), netY + 66 - i * 13, 40, i % 2 ? -1 : 1, 0.2);
  }
  // tackle box + lantern (lit after dark)
  ctx.fillStyle = '#a8433a';
  ctx.fillRect(52, deckY - 26, 58, 26);
  ctx.fillStyle = '#8c362f';
  ctx.fillRect(52, deckY - 32, 58, 8);
  const dark = hourOf(state).mood === 'night' || hourOf(state).mood === 'dusk';
  if (dark) {
    const glow = ctx.createRadialGradient(150, deckY - 34, 2, 150, deckY - 34, 92);
    glow.addColorStop(0, 'rgba(255,196,90,0.85)');
    glow.addColorStop(1, 'rgba(255,196,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(150, deckY - 34, 92, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2c3138';
  ctx.fillRect(141, deckY - 48, 18, 30);
  ctx.fillStyle = dark ? '#ffd98a' : '#cfd6d2';
  ctx.fillRect(145, deckY - 43, 10, 18);

  drawAngler(ctx, state);
}

function drawAngler(ctx, state) {
  const { x, feetY } = ANGLER;
  const lean = state.phase === 'reeling' ? -state.tension * 10
    : state.phase === 'charging' ? -state.charge * 12 : 0;
  ctx.save();
  ctx.translate(x, feetY);
  // legs + boots
  ctx.strokeStyle = '#33465e';
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(-13, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(17, -4); ctx.stroke();
  ctx.fillStyle = '#26313d';
  ctx.fillRect(-24, -8, 22, 8); ctx.fillRect(8, -8, 24, 8);
  // coat
  ctx.fillStyle = '#c65f33';
  ctx.beginPath();
  ctx.moveTo(-17 + lean * 0.4, -58);
  ctx.quadraticCurveTo(-21 + lean, -104, -8 + lean, -122);
  ctx.lineTo(15 + lean, -122);
  ctx.quadraticCurveTo(23 + lean, -96, 18 + lean * 0.4, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84e29';
  ctx.fillRect(-17 + lean * 0.4, -70, 36, 7);
  // head + sou'wester hat
  ctx.beginPath(); ctx.arc(4 + lean, -138, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#e8b48c'; ctx.fill();
  ctx.fillStyle = '#e3a72e';
  ctx.beginPath(); ctx.ellipse(4 + lean, -148, 27, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4 + lean, -150, 15, Math.PI, Math.PI * 2); ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle = '#b8552c';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10 + lean, -112); ctx.lineTo(52, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 + lean, -104); ctx.lineTo(38, -82); ctx.stroke();
  ctx.restore();
  // rod: grip at the hands, tip flexing with charge / tension
  const tip = rodTip(state);
  const grip = { x: x + 44, y: feetY - 90 };
  ctx.strokeStyle = '#4c3a26';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 14);
  ctx.quadraticCurveTo(grip.x + 44, grip.y - 34, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,240,230,0.85)';
  ctx.lineWidth = 1.6;
  for (const t of [0.35, 0.6, 0.85, 1]) {
    const px = (1 - t) * (1 - t) * (grip.x - 22) + 2 * (1 - t) * t * (grip.x + 44) + t * t * tip.x;
    const py = (1 - t) * (1 - t) * (grip.y + 14) + 2 * (1 - t) * t * (grip.y - 34) + t * t * tip.y;
    ctx.beginPath(); ctx.arc(px, py, 3.4 - t * 1.2, 0, Math.PI * 2); ctx.stroke();
  }
  // reel spool
  ctx.beginPath(); ctx.arc(grip.x + 6, grip.y + 8, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#39424e'; ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x + 6, grip.y + 8, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#c8cfd6'; ctx.fill();
  void rodOf;
}

function drawLineAndBobber(ctx, state) {
  const { surfaceY } = VIEW;
  const tip = rodTip(state);
  if (state.phase === 'aim' || state.phase === 'shop') {
    // lure dangling from the tip, swaying
    const sway = Math.sin(state.time * 1.8) * 7;
    const lx = tip.x + sway, ly = tip.y + 86;
    ctx.strokeStyle = 'rgba(245,248,250,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + sway * 0.3, tip.y + 44, lx, ly);
    ctx.stroke();
    drawBobber(ctx, lx, ly, 0);
    return;
  }
  if (state.phase === 'charging') {
    const sway = Math.sin(state.time * 9) * 3;
    ctx.strokeStyle = 'rgba(245,248,250,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x - 26 + sway, tip.y + 70);
    ctx.stroke();
    drawBobber(ctx, tip.x - 26 + sway, tip.y + 70, 0);
    return;
  }
  if (state.phase === 'landed') return;   // drawLandedFish draws its own line
  const bx = waterX(state.phase === 'reeling' ? state.fishDist : state.castX);
  if (state.phase === 'flying') {
    const t = Math.min(1, state.flyT);
    const fx = tip.x + (bx - tip.x) * t;
    const fy = tip.y + (surfaceY - tip.y) * t - Math.sin(t * Math.PI) * 150;
    ctx.strokeStyle = 'rgba(245,248,250,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) - 30, fx, fy);
    ctx.stroke();
    drawBobber(ctx, fx, fy, 0);
    return;
  }
  // waiting / bite / reeling / landed: line from tip to the water
  const dip = state.phase === 'bite' ? 13
    : state.nibbleT > 0 ? Math.sin(state.nibbleT / 0.45 * Math.PI) * 5
    : Math.sin(state.time * 2.2) * 1.8;
  const by = surfaceY + dip;
  const tension = state.phase === 'reeling' ? state.tension : 0.12;
  const sag = Math.max(2, 64 * (1 - Math.min(1, tension * 1.5)));
  ctx.strokeStyle = tension > 0.75 ? 'rgba(255,225,190,0.98)' : 'rgba(245,248,250,0.92)';
  ctx.lineWidth = tension > 0.75 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + bx) / 2, Math.max(tip.y, by) + sag, bx, by);
  ctx.stroke();
  if (state.phase !== 'reeling' && state.phase !== 'landed') drawBobber(ctx, bx, by, dip);
  // rings: gentle ripples, or the bite's expanding shock ring
  const ringAge = state.phase === 'bite' ? (0.85 - state.biteWindow) : (state.time % 1.6);
  ctx.strokeStyle = state.phase === 'bite' ? 'rgba(255,240,200,0.95)' : 'rgba(235,248,250,0.55)';
  ctx.lineWidth = state.phase === 'bite' ? 3 : 1.8;
  for (const k of [0, 0.45]) {
    const r = 8 + ((ringAge + k) % 1.2) * (state.phase === 'bite' ? 62 : 30);
    ctx.globalAlpha = Math.max(0, 1 - r / 84);
    ctx.beginPath(); ctx.ellipse(bx, surfaceY + 3, r, r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (state.phase === 'bite') {
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23d';
    ctx.strokeStyle = 'rgba(60,35,5,0.9)';
    ctx.lineWidth = 7;
    ctx.strokeText('!', bx, surfaceY - 44 - Math.sin(state.time * 14) * 4);
    ctx.fillText('!', bx, surfaceY - 44 - Math.sin(state.time * 14) * 4);
    // splash droplets
    ctx.fillStyle = 'rgba(240,250,252,0.95)';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI;
      const d = 16 + (i * 13) % 22;
      ctx.beginPath();
      ctx.arc(bx + Math.cos(a) * d, surfaceY - Math.sin(a) * d * 0.8, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.phase === 'reeling' && state.hooked) {
    // the fish itself, on the end of the line under the surface
    const sp = speciesById(state.hooked.speciesId);
    const fy = surfaceY + 74 + Math.sin(state.time * 3.1) * 16;
    const size = 74 + state.hooked.lengthCm * 1.15;
    ctx.strokeStyle = 'rgba(245,248,250,0.75)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - size * 0.42, fy - 6); ctx.stroke();
    drawFish(ctx, sp, bx - size * 0.1, fy, size, state.runDir > 0 ? 1 : -1,
      Math.sin(state.time * 9) * 0.9);
    // wake where it thrashes near the surface
    ctx.strokeStyle = 'rgba(240,250,252,0.8)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(bx, surfaceY + 2, 34 + Math.sin(state.time * 7) * 7, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dip * 0.012);
  ctx.beginPath(); ctx.arc(0, 0, 8, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#d8402e'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI);
  ctx.fillStyle = '#f6f2e6'; ctx.fill();
  ctx.fillRect(-1.4, -17, 2.8, 10);
  ctx.beginPath(); ctx.arc(0, -18, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd23d'; ctx.fill();
  ctx.restore();
}

// The landed catch arcs out of the water beside the pier, still on the
// line, droplets flying — the moment the cover screenshot freezes.
function drawLandedFish(ctx, state) {
  const c = state.lastCatch;
  const sp = speciesById(c.speciesId);
  const t = Math.min(1, state.landT / 0.9);
  const arc = Math.sin(Math.min(1, t * 1.15) * Math.PI);
  const fx = 438 + t * 30;
  const fy = VIEW.surfaceY - 26 - arc * 118 + Math.max(0, state.landT - 0.9) * 0;
  const size = 104 + c.lengthCm * 1.5;
  const tip = rodTip(state);
  ctx.strokeStyle = 'rgba(245,248,250,0.95)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) - 8, fx - size * 0.34, fy - size * 0.18);
  ctx.stroke();
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(-0.5 + t * 0.85);
  drawFish(ctx, sp, 0, 0, size, 1, Math.sin(state.time * 11) * 0.8);
  ctx.restore();
  // spray
  ctx.fillStyle = 'rgba(240,250,252,0.95)';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 1.15;
    const d = 26 + ((i * 29 + Math.floor(state.time * 30)) % 58);
    ctx.beginPath();
    ctx.arc(fx - 30 + Math.cos(a) * d * 0.8, VIEW.surfaceY - Math.sin(a) * d * 0.75, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(240,250,252,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(fx - 26, VIEW.surfaceY + 3, 58, 13, 0, 0, Math.PI * 2); ctx.stroke();
}
