// TideLedger scene renderer: sky, water, silhouettes, dock, angler, rod, line,
// bobber and parametric fish that look like their species (pattern, fins, snout).

import { WATERS } from './data.js';
import { phaseAt, clamp } from './engine.js';

export const VIEW = { w: 1280, h: 720, sceneW: 952, top: 54, waterY: 402 };

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',') + ')';
}

function skyColors(state) {
  const water = WATERS[state.water];
  const phase = phaseAt(state.hour).id;
  if (phase === 'night') return ['#10162e', '#1d2748', '#33406e'];
  if (phase === 'dawn') return ['#3a4470', '#c86a7a', '#ffb37a'];
  if (phase === 'dusk') return ['#2e3460', '#a84a6a', '#ff9a5c'];
  return water.sky;
}

export function drawScene(ctx, state) {
  const { sceneW, top, waterY, h } = VIEW;
  const water = WATERS[state.water];
  const phase = phaseAt(state.hour).id;
  const t = state.t;

  const sky = ctx.createLinearGradient(0, top, 0, waterY);
  const cols = skyColors(state);
  sky.addColorStop(0, cols[0]); sky.addColorStop(0.62, cols[1]); sky.addColorStop(1, cols[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, top, sceneW, waterY - top);

  drawSunMoon(ctx, state, phase);
  drawClouds(ctx, state, phase);
  drawSilhouette(ctx, water.kind, phase, t);
  drawShoreAndDock(ctx, state, water);

  // Water body with depth gradient and moving light bands.
  const wg = ctx.createLinearGradient(0, waterY, 0, h);
  const dark = phase === 'night' ? 0.55 : phase === 'day' ? 0 : 0.25;
  wg.addColorStop(0, lerpColor(water.water[0], '#0a1428', dark));
  wg.addColorStop(1, lerpColor(water.water[1], '#050a18', dark));
  ctx.fillStyle = wg;
  ctx.fillRect(0, waterY, sceneW, h - waterY);

  // Sun glitter path on the surface.
  ctx.save();
  ctx.globalAlpha = phase === 'night' ? 0.35 : 0.5;
  ctx.fillStyle = phase === 'night' ? '#cfe0ff' : '#ffe9b8';
  for (let i = 0; i < 46; i++) {
    const y = waterY + 8 + i * 6.4;
    const wob = Math.sin(t * 1.7 + i * 1.9) * (14 + i * 0.7);
    const len = 16 + ((i * 37) % 42);
    ctx.fillRect(618 + wob - len / 2, y, len, 2.4);
  }
  ctx.restore();

  // Wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    ctx.beginPath();
    const y = waterY + 22 + row * 40;
    for (let x = 0; x <= sceneW; x += 16) {
      const yy = y + Math.sin(x * 0.018 + t * (1.1 + row * 0.13) + row * 2.2) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  drawUnderwaterShadows(ctx, state);
  if (state.weather.id === 'rain') drawRain(ctx, state);
  if (state.weather.id === 'mist') drawMist(ctx, state);
  drawAngler(ctx, state);
  drawLineAndTarget(ctx, state);
}

function drawSunMoon(ctx, state, phase) {
  const x = 640, y = phase === 'day' ? 150 : phase === 'night' ? 132 : 338;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 150);
  glow.addColorStop(0, phase === 'night' ? 'rgba(210,225,255,0.75)' : 'rgba(255,214,140,0.85)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 160, y - 160, 320, 320);
  ctx.fillStyle = phase === 'night' ? '#eef3ff' : '#fff3c4';
  ctx.beginPath(); ctx.arc(x, y, phase === 'night' ? 30 : 42, 0, Math.PI * 2); ctx.fill();
  if (phase === 'night') {
    ctx.fillStyle = 'rgba(160,175,210,0.55)';
    ctx.beginPath(); ctx.arc(x - 10, y - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 12, y + 10, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 137) % 940 + 6, sy = 64 + ((i * 89) % 240);
      ctx.globalAlpha = 0.35 + ((i * 29) % 60) / 100;
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }
}

function drawClouds(ctx, state, phase) {
  ctx.fillStyle = phase === 'night' ? 'rgba(40,50,85,0.75)' : phase === 'day' ? 'rgba(255,255,255,0.78)' : 'rgba(255,225,205,0.66)';
  const clouds = [[150, 118, 1.1], [430, 92, 0.8], [790, 132, 1.25], [905, 84, 0.7]];
  for (const [cx, cy, s] of clouds) {
    const x = cx + Math.sin(state.t * 0.05 + cx) * 9;
    ctx.beginPath();
    ctx.ellipse(x, cy, 74 * s, 21 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 44 * s, cy + 7 * s, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 48 * s, cy + 8 * s, 52 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (phase !== 'night') { // gulls over every water, they belong to the ledger
    ctx.strokeStyle = 'rgba(30,45,60,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const gx = 300 + i * 128 + Math.sin(state.t * 0.7 + i * 2) * 16;
      const gy = 120 + (i % 3) * 34 + Math.cos(state.t * 1.3 + i) * 6;
      const flap = Math.sin(state.t * 6 + i * 1.7) * 7;
      ctx.beginPath();
      ctx.moveTo(gx - 15, gy + flap); ctx.quadraticCurveTo(gx - 5, gy - 6, gx, gy);
      ctx.quadraticCurveTo(gx + 5, gy - 6, gx + 15, gy + flap);
      ctx.stroke();
    }
  }
}

function drawSilhouette(ctx, kind, phase, t) {
  const base = VIEW.waterY;
  const ink = phase === 'night' ? '#131c33' : phase === 'day' ? 'rgba(38,70,72,0.82)' : 'rgba(43,38,66,0.88)';
  ctx.fillStyle = ink;
  // Far ridge across the whole scene.
  ctx.beginPath();
  ctx.moveTo(0, base);
  const ridge = [0, 46, 88, 40, 120, 58, 74, 128, 52, 96, 44, 82, 60, 0];
  ridge.forEach((hgt, i) => ctx.lineTo(i * (VIEW.sceneW / (ridge.length - 1)), base - hgt * 0.52));
  ctx.lineTo(VIEW.sceneW, base);
  ctx.closePath(); ctx.fill();

  if (kind === 'mill') {
    ctx.fillRect(742, base - 168, 64, 168);
    ctx.beginPath(); ctx.moveTo(730, base - 168); ctx.lineTo(774, base - 212); ctx.lineTo(818, base - 168); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(774, base - 150); ctx.rotate(t * 0.22);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-5, -86, 10, 86); ctx.fillRect(-5, -86, 30, 34); }
    ctx.restore();
  } else if (kind === 'boats') {
    for (const bx of [560, 720, 858]) {
      ctx.beginPath(); ctx.moveTo(bx - 52, base - 12); ctx.lineTo(bx + 56, base - 12); ctx.lineTo(bx + 34, base + 4); ctx.lineTo(bx - 30, base + 4); ctx.closePath(); ctx.fill();
      ctx.fillRect(bx - 2, base - 128, 4, 118);
      ctx.beginPath(); ctx.moveTo(bx + 3, base - 124); ctx.lineTo(bx + 3, base - 24); ctx.lineTo(bx + 46, base - 24); ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'trees') {
    for (let i = 0; i < 16; i++) {
      const x = 330 + i * 40 + (i % 3) * 9, hgt = 96 + ((i * 53) % 80);
      ctx.beginPath(); ctx.moveTo(x - 24, base); ctx.lineTo(x, base - hgt); ctx.lineTo(x + 24, base); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 3, base - 18, 6, 18);
    }
  } else if (kind === 'cliffs') {
    ctx.beginPath();
    ctx.moveTo(430, base); ctx.lineTo(500, base - 190); ctx.lineTo(590, base - 150);
    ctx.lineTo(680, base - 225); ctx.lineTo(790, base - 140); ctx.lineTo(880, base - 185);
    ctx.lineTo(952, base - 90); ctx.lineTo(952, base); ctx.closePath(); ctx.fill();
  } else if (kind === 'reeds') {
    ctx.strokeStyle = ink; ctx.lineWidth = 4;
    for (let i = 0; i < 42; i++) {
      const x = 420 + i * 13 + ((i * 31) % 8);
      const hgt = 58 + ((i * 47) % 66);
      ctx.beginPath(); ctx.moveTo(x, base + 6);
      ctx.quadraticCurveTo(x + Math.sin(t + i) * 5, base - hgt * 0.6, x + Math.sin(t * 0.8 + i * 1.3) * 9, base - hgt);
      ctx.stroke();
      if (i % 4 === 0) { ctx.fillStyle = ink; ctx.fillRect(x - 3, base - hgt - 14, 6, 20); }
    }
  } else if (kind === 'peaks') {
    for (const [px, ph] of [[500, 240], [660, 300], [830, 228]]) {
      ctx.beginPath(); ctx.moveTo(px - 150, base); ctx.lineTo(px, base - ph); ctx.lineTo(px + 150, base); ctx.closePath(); ctx.fill();
      ctx.fillStyle = phase === 'night' ? '#aebfe0' : '#ffffff';
      ctx.beginPath(); ctx.moveTo(px - 34, base - ph + 58); ctx.lineTo(px, base - ph); ctx.lineTo(px + 34, base - ph + 58);
      ctx.lineTo(px + 12, base - ph + 44); ctx.lineTo(px, base - ph + 62); ctx.lineTo(px - 14, base - ph + 42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ink;
    }
  }
}

function drawShoreAndDock(ctx, state, water) {
  const { waterY } = VIEW;
  ctx.fillStyle = water.shore;
  ctx.beginPath();
  ctx.moveTo(0, waterY + 26); ctx.quadraticCurveTo(150, waterY - 8, 320, waterY + 18);
  ctx.lineTo(320, waterY + 60); ctx.lineTo(0, waterY + 70); ctx.closePath(); ctx.fill();
  // Dock planks the angler stands on.
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(96, waterY + 34, 252, 14);
  ctx.fillStyle = '#5d4226';
  for (let i = 0; i < 7; i++) ctx.fillRect(104 + i * 36, waterY + 34, 3, 14);
  ctx.fillRect(118, waterY + 48, 12, 74); ctx.fillRect(312, waterY + 48, 12, 74);
  // Lantern on the dock post: lit at dawn, dusk and night.
  const phase = phaseAt(state.hour).id;
  ctx.fillStyle = '#4a3822'; ctx.fillRect(336, waterY - 44, 7, 82);
  const lit = phase !== 'day';
  if (lit) {
    const glow = ctx.createRadialGradient(340, waterY - 56, 4, 340, waterY - 56, 74);
    glow.addColorStop(0, 'rgba(255,196,90,0.85)'); glow.addColorStop(1, 'rgba(255,196,90,0)');
    ctx.fillStyle = glow; ctx.fillRect(262, waterY - 134, 156, 156);
  }
  ctx.fillStyle = lit ? '#ffd27a' : '#c8cdd2';
  ctx.fillRect(330, waterY - 68, 20, 24);
  ctx.strokeStyle = '#33302a'; ctx.lineWidth = 2; ctx.strokeRect(330, waterY - 68, 20, 24);
  // Basket beside the angler: fills as the day is counted.
  ctx.fillStyle = '#a87c44';
  ctx.beginPath(); ctx.moveTo(128, waterY + 34); ctx.lineTo(140, waterY - 2); ctx.lineTo(188, waterY - 2); ctx.lineTo(198, waterY + 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e4f24'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(134 + i * 4, waterY + 22 - i * 9); ctx.lineTo(194 - i * 4, waterY + 22 - i * 9); ctx.stroke(); }
  if (state.basket.length > 0) {
    const top = state.basket[state.basket.length - 1];
    drawFish(ctx, 164, waterY - 8, 54, 1, top.species, { wiggle: Math.sin(state.t * 7) * 0.12 });
  }
}

function drawUnderwaterShadows(ctx, state) {
  // Fish shadows cruising their zones: the water is alive before you cast.
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const speed = 9 + (i % 3) * 5;
    const span = 620;
    const prog = ((state.t * speed + i * 173) % (span * 2)) / span;
    const dir = prog < 1 ? 1 : -1;
    const x = 360 + (prog < 1 ? prog : 2 - prog) * span;
    const zoneY = [452, 540, 634][i % 3];
    const y = zoneY + Math.sin(state.t * 1.4 + i * 2.4) * 9;
    ctx.globalAlpha = 0.20 + (i % 3) * 0.05;
    drawFish(ctx, x, y, 58 + (i % 4) * 17, dir, null, { shadow: true, wiggle: Math.sin(state.t * 5 + i) * 0.16 });
  }
  ctx.restore();
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = ((i * 113 + state.t * 260) % 980) - 14;
    const y = 60 + ((i * 71 + state.t * 520) % 640);
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 22; i++) {
    const x = 360 + ((i * 149) % 560), y = VIEW.waterY + 26 + ((i * 83) % 260);
    const r = 4 + ((state.t * 26 + i * 7) % 12);
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawMist(ctx, state) {
  for (let i = 0; i < 4; i++) {
    const y = VIEW.waterY - 26 + i * 34;
    const x = Math.sin(state.t * 0.12 + i * 1.8) * 60;
    const g = ctx.createLinearGradient(0, y - 22, 0, y + 22);
    g.addColorStop(0, 'rgba(240,246,250,0)');
    g.addColorStop(0.5, 'rgba(240,246,250,0.34)');
    g.addColorStop(1, 'rgba(240,246,250,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 60, y - 22, VIEW.sceneW + 120, 44);
  }
}

export function rodTip(state) {
  const bend = state.mode === 'fight' && state.fight
    ? clamp(state.fight.tension / 100, 0, 1.1) : state.mode === 'cast' ? 0.35 : 0.12;
  return { x: 318 + bend * 26, y: VIEW.waterY - 196 + bend * 74, bend };
}

function drawAngler(ctx, state) {
  const baseY = VIEW.waterY + 34;
  const x = 238;
  const lean = state.mode === 'fight' && state.fight ? state.fight.lean * 7 : 0;
  const bob = Math.sin(state.t * 1.8) * 1.6;
  ctx.save();
  ctx.translate(x + lean, baseY + bob);
  // Boots and legs.
  ctx.fillStyle = '#33414e';
  ctx.fillRect(-15, -58, 12, 58); ctx.fillRect(5, -58, 12, 58);
  ctx.fillStyle = '#1f2a33';
  ctx.fillRect(-19, -8, 20, 8); ctx.fillRect(3, -8, 20, 8);
  // Coat with a ledger-yellow scarf.
  ctx.fillStyle = '#2e6e63';
  ctx.beginPath();
  ctx.moveTo(-20, -56); ctx.quadraticCurveTo(-26, -118, -13, -132);
  ctx.lineTo(15, -132); ctx.quadraticCurveTo(27, -114, 21, -56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-13, -136, 29, 10);
  ctx.beginPath(); ctx.moveTo(10, -128); ctx.lineTo(24, -104 + Math.sin(state.t * 3) * 3); ctx.lineTo(14, -100); ctx.lineTo(4, -124); ctx.closePath(); ctx.fill();
  // Head and hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(1, -150, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath(); ctx.ellipse(1, -162, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-15, -184, 33, 24);
  ctx.fillStyle = '#5d3d1c'; ctx.fillRect(-15, -168, 33, 6);
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#2e6e63'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -122); ctx.lineTo(44, -104); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -112); ctx.lineTo(34, -88); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(46, -103, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(36, -87, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod: a bent quadratic from grip to tip, guides along it.
  const grip = { x: x + lean + 44, y: baseY - 104 + bob };
  const tip = rodTip(state);
  const mid = { x: (grip.x + tip.x) / 2 + 16, y: (grip.y + tip.y) / 2 - 26 + tip.bend * 30 };
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 14); ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 2;
  for (const f of [0.35, 0.58, 0.8, 0.97]) {
    const px = quad(grip.x, mid.x, tip.x, f), py = quad(grip.y, mid.y, tip.y, f);
    ctx.beginPath(); ctx.arc(px, py + 4, 4.5 - f * 1.6, 0, Math.PI * 2); ctx.stroke();
  }
  // Reel spool.
  ctx.fillStyle = '#8a94a0';
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 13, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#39434d';
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 13, 4.5, 0, Math.PI * 2); ctx.fill();
}

function quad(a, b, c, t) { return (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c; }

function drawLineAndTarget(ctx, state) {
  const tip = rodTip(state);
  const { waterY } = VIEW;
  let target = null;
  if (state.mode === 'cast' && state.cast) {
    const c = state.cast;
    const bx = 330 + c.bobX * 590;
    if (c.phase === 'flying') {
      const f = clamp(c.t / 0.85, 0, 1);
      target = { x: tip.x + (bx - tip.x) * f, y: tip.y + (waterY + 14 - tip.y) * f - Math.sin(f * Math.PI) * 120 };
      drawBobber(ctx, target.x, target.y, 0);
    } else {
      const dip = c.phase === 'bite' ? 9 : c.nibbles > 0 && Math.sin(state.t * 9) > 0.72 ? 4 : 0;
      target = { x: bx, y: waterY + 14 + dip + Math.sin(state.t * 2.2) * 2.4 };
      drawRipples(ctx, bx, waterY + 16, state.t, c.phase === 'bite' ? 1.6 : 1);
      drawBobber(ctx, target.x, target.y, dip);
      if (c.phase === 'bite') drawBiteRing(ctx, target.x, target.y - 34, c);
    }
  } else if (state.mode === 'fight' && state.fight) {
    const f = state.fight;
    const fx = 330 + f.fishX * 590;
    const fy = waterY + 20 + f.fishY * 250 - (f.jumpT > 0 ? Math.sin((0.7 - f.jumpT) / 0.7 * Math.PI) * 130 : 0);
    target = { x: fx, y: fy };
    drawRipples(ctx, fx, waterY + 18, state.t, 1.8);
    drawSplash(ctx, fx, waterY + 16, state.t, f.behavior === 'jump' || f.tension > 70 ? 1.5 : 0.8);
    const len = 74 + f.cm * 0.85;
    drawFish(ctx, fx, fy, len, f.dir, f.species, {
      wiggle: Math.sin(state.t * 11) * 0.22, tilt: f.jumpT > 0 ? -f.dir * 0.5 : f.dir * 0.14,
    });
  } else if (state.mode === 'aim' || state.mode === 'title') {
    // Idle line resting on the water so the cover frame always shows a line.
    target = { x: 618, y: waterY + 16 + Math.sin(state.t * 2) * 2.4 };
    drawRipples(ctx, target.x, waterY + 18, state.t, 0.9);
    drawBobber(ctx, target.x, target.y, 0);
  }
  if (!target) return;
  const tension = state.mode === 'fight' && state.fight ? state.fight.tension : 30;
  ctx.strokeStyle = tension > 86 ? 'rgba(255,84,64,0.95)' : tension > 66 ? 'rgba(255,190,80,0.95)' : 'rgba(245,250,255,0.92)';
  ctx.lineWidth = tension > 66 ? 2.6 : 1.8;
  const sag = clamp(46 - tension * 0.42, 2, 46);
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, (tip.y + target.y) / 2 + sag, target.x, target.y);
  ctx.stroke();
}

function drawBobber(ctx, x, y, dip) {
  ctx.fillStyle = '#e8442e';
  ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e8442e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y - 22 + dip * 0.4); ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(x, y - 24 + dip * 0.4, 4.4, 0, Math.PI * 2); ctx.fill();
}

function drawRipples(ctx, x, y, t, scale) {
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const r = Math.max(0.1, ((t * 26 + i * 17) % 52) * scale);
    ctx.globalAlpha = 0.65 * (1 - r / (52 * scale));
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.8, r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawSplash(ctx, x, y, t, scale) {
  ctx.fillStyle = 'rgba(240,250,255,0.92)';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI;
    const r = (16 + ((i * 29 + Math.floor(t * 9) * 13) % 30)) * scale;
    const dx = Math.cos(a) * r * 1.5;
    const dy = -Math.sin(a) * r;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function drawBiteRing(ctx, x, y, cast) {
  const frac = clamp(cast.t / cast.biteWindow, 0, 1);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,210,62,0.95)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, 34 * (1 - frac) + 12, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', x, y + 11);
  ctx.restore();
}

// Parametric fish: length px, dir 1 = head right. Species drives colour + pattern.
export function drawFish(ctx, x, y, len, dir, species, opts = {}) {
  const depth = len * 0.265;
  const body = opts.shadow ? '#0d2c3a' : species.body;
  const belly = opts.shadow ? '#0d2c3a' : species.belly;
  const accent = opts.shadow ? '#0d2c3a' : species.accent;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate((opts.tilt || 0) + (opts.wiggle || 0) * 0.35);
  const wag = Math.sin((opts.wiggle || 0) * 9) * len * 0.05;

  // Tail fin.
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-len * 0.40, 0);
  ctx.quadraticCurveTo(-len * 0.62, -depth * 0.95 + wag, -len * 0.66, -depth * 1.05 + wag);
  ctx.quadraticCurveTo(-len * 0.54, 0, -len * 0.66, depth * 1.05 + wag);
  ctx.quadraticCurveTo(-len * 0.62, depth * 0.95 + wag, -len * 0.40, 0);
  ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.16, -depth * 0.82);
  ctx.quadraticCurveTo(len * 0.02, -depth * 1.5, len * 0.20, -depth * 0.78);
  ctx.quadraticCurveTo(0, -depth * 0.62, -len * 0.16, -depth * 0.82);
  ctx.fill();
  // Body.
  const grad = ctx.createLinearGradient(0, -depth, 0, depth);
  grad.addColorStop(0, body); grad.addColorStop(0.62, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.18, -depth * 1.06, len * 0.22, -depth * 0.86);
  ctx.quadraticCurveTo(len * 0.48, -depth * 0.42, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.48, depth * 0.42, len * 0.22, depth * 0.86);
  ctx.quadraticCurveTo(-len * 0.18, depth * 1.06, -len * 0.46, 0);
  ctx.fill();

  if (!opts.shadow && species) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-len * 0.46, 0);
    ctx.quadraticCurveTo(-len * 0.18, -depth * 1.06, len * 0.22, -depth * 0.86);
    ctx.quadraticCurveTo(len * 0.48, -depth * 0.42, len * 0.52, 0);
    ctx.quadraticCurveTo(len * 0.48, depth * 0.42, len * 0.22, depth * 0.86);
    ctx.quadraticCurveTo(-len * 0.18, depth * 1.06, -len * 0.46, 0);
    ctx.clip();
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.72;
    if (species.pattern === 'bands') {
      for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.34 + i * len * 0.17, -depth, len * 0.07, depth * 2);
    } else if (species.pattern === 'stripe') {
      ctx.fillRect(-len * 0.46, -depth * 0.16, len, depth * 0.34);
    } else if (species.pattern === 'spots') {
      for (let i = 0; i < 16; i++) {
        const sx = -len * 0.38 + ((i * 53) % 80) / 100 * len;
        const sy = -depth * 0.7 + ((i * 37) % 65) / 100 * depth * 1.5;
        ctx.beginPath(); ctx.arc(sx, sy, len * 0.028 + (i % 3) * 1.6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (species.pattern === 'scales') {
      ctx.strokeStyle = accent; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.5;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(-len * 0.34 + c * len * 0.13 + (r % 2) * 6, -depth * 0.55 + r * depth * 0.36, len * 0.062, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.restore();
    // Pectoral fin, gill curve, eye, mouth.
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(len * 0.16, depth * 0.28);
    ctx.quadraticCurveTo(len * 0.02, depth * 0.95, -len * 0.06, depth * 0.9);
    ctx.quadraticCurveTo(len * 0.04, depth * 0.42, len * 0.16, depth * 0.28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,35,0.45)'; ctx.lineWidth = Math.max(1.6, len * 0.016);
    ctx.beginPath(); ctx.arc(len * 0.30, 0, depth * 0.78, -1.05, 1.05); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(len * 0.38, -depth * 0.30, Math.max(3, len * 0.045), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14202a';
    ctx.beginPath(); ctx.arc(len * 0.395, -depth * 0.30, Math.max(1.8, len * 0.026), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,35,0.6)';
    ctx.beginPath(); ctx.arc(len * 0.50, depth * 0.10, len * 0.045, 0.4, 2.4); ctx.stroke();
  }
  ctx.restore();
}
