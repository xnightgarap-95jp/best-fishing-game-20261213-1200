// fish-art.js — drawing each species so it looks like itself: the perch's
// disc and bars, the pike's long jaw, the catfish's whiskers, the carp's
// scale rows. One function per body plan, all in flat canvas shapes.

// size = body length in px. dir = 1 faces right, -1 faces left.
// bend = tail sweep -1..1 for swimming / flopping.
export function drawFish(ctx, species, x, y, size, dir = 1, bend = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const painter = PAINTERS[species.shape] || PAINTERS.slim;
  painter(ctx, species, size, bend);
  ctx.restore();
}

function bodyPath(ctx, len, height, noseSharp = 0.5) {
  const hx = len / 2, hy = height / 2;
  ctx.beginPath();
  ctx.moveTo(hx, 0);
  ctx.quadraticCurveTo(hx * noseSharp, -hy, -hx * 0.55, -hy * 0.55);
  ctx.quadraticCurveTo(-hx * 0.85, -hy * 0.2, -hx * 0.8, 0);
  ctx.quadraticCurveTo(-hx * 0.85, hy * 0.2, -hx * 0.55, hy * 0.55);
  ctx.quadraticCurveTo(hx * noseSharp, hy, hx, 0);
  ctx.closePath();
}

function fillBody(ctx, species, len, height, noseSharp) {
  const grad = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  bodyPath(ctx, len, height, noseSharp);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,35,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.stroke();
}

function tailFin(ctx, species, len, height, bend, forked = true) {
  const tx = -len * 0.38, sway = bend * height * 0.22;
  const tipX = tx - len * 0.17, tipY = height * (forked ? 0.62 : 0.5);
  ctx.beginPath();
  ctx.moveTo(tx, -height * 0.14);
  ctx.quadraticCurveTo(tx - len * 0.1, -height * 0.4 + sway, tipX, -tipY + sway);
  if (forked) ctx.quadraticCurveTo(tx - len * 0.08, sway, tipX, tipY + sway);
  else ctx.quadraticCurveTo(tipX - len * 0.05, sway, tipX, tipY + sway);
  ctx.quadraticCurveTo(tx - len * 0.1, height * 0.4 + sway, tx, height * 0.14);
  ctx.closePath();
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.9;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function eye(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f4f1e4'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#17202a'; ctx.fill();
}

function gillCurve(ctx, len, height) {
  ctx.beginPath();
  ctx.arc(len * 0.16, 0, height * 0.42, -1.1, 1.1);
  ctx.strokeStyle = 'rgba(20,30,35,0.4)';
  ctx.lineWidth = Math.max(1, len * 0.014);
  ctx.stroke();
}

const PAINTERS = {
  // Sun Perch: near-round disc, dark vertical bars, spiny dorsal.
  disc(ctx, sp, len, bend) {
    const h = len * 0.78;
    tailFin(ctx, sp, len, h * 0.55, bend);
    // spiny dorsal fan
    ctx.beginPath();
    ctx.moveTo(len * 0.28, -h * 0.34);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      ctx.lineTo(len * (0.28 - 0.62 * t), -h * (0.52 + 0.1 * Math.sin(t * Math.PI)) + (i % 2 ? h * 0.05 : 0));
    }
    ctx.lineTo(-len * 0.34, -h * 0.3);
    ctx.closePath();
    ctx.fillStyle = sp.fin; ctx.fill();
    fillBody(ctx, sp, len, h, 0.25);
    ctx.save();
    bodyPath(ctx, len, h, 0.25); ctx.clip();
    ctx.fillStyle = sp.stripe; ctx.globalAlpha = 0.55;
    for (const bx of [0.18, -0.02, -0.22]) ctx.fillRect(len * bx - len * 0.045, -h / 2, len * 0.09, h);
    ctx.restore(); ctx.globalAlpha = 1;
    eye(ctx, len * 0.3, -h * 0.14, len * 0.055);
    gillCurve(ctx, len, h);
  },

  // Glass Minnow: slim, translucent silver, forked tail.
  slim(ctx, sp, len, bend) {
    const h = len * 0.3;
    tailFin(ctx, sp, len, h, bend);
    ctx.globalAlpha = 0.88;
    fillBody(ctx, sp, len, h, 0.45);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(len * 0.42, h * 0.05);
    ctx.quadraticCurveTo(0, h * 0.22, -len * 0.38, 0);
    ctx.strokeStyle = sp.stripe; ctx.lineWidth = Math.max(1, len * 0.03); ctx.stroke();
    eye(ctx, len * 0.34, -h * 0.16, len * 0.05);
  },

  // Copper Carp: deep body, rows of scale arcs, two barbels.
  deep(ctx, sp, len, bend) {
    const h = len * 0.52;
    tailFin(ctx, sp, len, h * 0.8, bend);
    fillBody(ctx, sp, len, h, 0.3);
    ctx.save();
    bodyPath(ctx, len, h, 0.3); ctx.clip();
    ctx.strokeStyle = 'rgba(90,52,20,0.45)';
    ctx.lineWidth = Math.max(1, len * 0.012);
    const r = len * 0.085;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const cx = len * 0.3 - col * r * 1.25 + (row % 2) * r * 0.6;
        const cy = -h * 0.32 + row * r * 1.05;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    ctx.restore();
    // barbels at the mouth corners
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(1.2, len * 0.018);
    for (const s of [1, -0.4]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.47, h * 0.1);
      ctx.quadraticCurveTo(len * 0.56, h * 0.1 + s * h * 0.16, len * 0.52, h * 0.1 + s * h * 0.34);
      ctx.stroke();
    }
    eye(ctx, len * 0.33, -h * 0.18, len * 0.042);
    gillCurve(ctx, len, h);
  },

  // Reed Pike: long torpedo, duckbill jaw, pale bean spots, fin far back.
  long(ctx, sp, len, bend) {
    const h = len * 0.24;
    tailFin(ctx, sp, len, h * 1.15, bend);
    // dorsal + anal fins set far back, pike-style
    ctx.fillStyle = sp.fin;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.14, s * h * 0.4);
      ctx.quadraticCurveTo(-len * 0.3, s * h * 0.85, -len * 0.38, s * h * 0.78);
      ctx.lineTo(-len * 0.38, s * h * 0.36);
      ctx.closePath(); ctx.fill();
    }
    fillBody(ctx, sp, len, h, 0.72);
    ctx.save();
    bodyPath(ctx, len, h, 0.72); ctx.clip();
    ctx.fillStyle = sp.stripe; ctx.globalAlpha = 0.75;
    for (let i = 0; i < 16; i++) {
      const px = len * (0.34 - (i % 8) * 0.1);
      const py = (i < 8 ? -1 : 1) * h * (0.16 + (i % 3) * 0.08);
      ctx.beginPath(); ctx.ellipse(px, py, len * 0.028, h * 0.1, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore(); ctx.globalAlpha = 1;
    // duckbill jaw line + teeth ticks
    ctx.beginPath();
    ctx.moveTo(len * 0.5, h * 0.08);
    ctx.lineTo(len * 0.24, h * 0.16);
    ctx.strokeStyle = 'rgba(20,35,20,0.6)'; ctx.lineWidth = Math.max(1, len * 0.012); ctx.stroke();
    eye(ctx, len * 0.36, -h * 0.2, len * 0.032);
  },

  // Moon Trout: streamlined, rose flank band, dark speckles, square tail.
  trout(ctx, sp, len, bend) {
    const h = len * 0.34;
    tailFin(ctx, sp, len, h * 0.95, bend, false);
    fillBody(ctx, sp, len, h, 0.5);
    ctx.save();
    bodyPath(ctx, len, h, 0.5); ctx.clip();
    const band = ctx.createLinearGradient(0, -h * 0.2, 0, h * 0.3);
    band.addColorStop(0, 'rgba(232,140,160,0)');
    band.addColorStop(0.5, 'rgba(232,140,160,0.85)');
    band.addColorStop(1, 'rgba(232,140,160,0)');
    ctx.fillStyle = band;
    ctx.fillRect(-len / 2, -h * 0.2, len, h * 0.5);
    ctx.fillStyle = 'rgba(35,50,70,0.7)';
    for (let i = 0; i < 22; i++) {
      const px = len * (0.4 - ((i * 37) % 80) / 100);
      const py = -h * 0.38 + ((i * 53) % 60) / 100 * h;
      ctx.beginPath(); ctx.arc(px, py, Math.max(1, len * 0.012), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    eye(ctx, len * 0.35, -h * 0.16, len * 0.04);
    gillCurve(ctx, len, h);
  },

  // Lantern Catfish: broad flat head, long whiskers, eel-like tail,
  // a pale lantern spot glowing at the flank.
  cat(ctx, sp, len, bend) {
    const h = len * 0.36;
    // long rounded tail sweeping with the bend
    ctx.beginPath();
    ctx.moveTo(-len * 0.2, -h * 0.3);
    ctx.quadraticCurveTo(-len * 0.55, -h * 0.5 + bend * h * 0.4, -len * 0.62, bend * h * 0.55);
    ctx.quadraticCurveTo(-len * 0.55, h * 0.5 + bend * h * 0.4, -len * 0.2, h * 0.3);
    ctx.closePath();
    ctx.fillStyle = sp.fin; ctx.fill();
    fillBody(ctx, sp, len * 0.92, h, 0.1);
    // whiskers: two long, two short
    ctx.strokeStyle = '#d8dce6'; ctx.lineCap = 'round';
    for (const [dy, reach, w] of [[-0.12, 0.34, 0.016], [0.22, 0.36, 0.016], [0.05, 0.2, 0.012]]) {
      ctx.lineWidth = Math.max(1.2, len * w);
      ctx.beginPath();
      ctx.moveTo(len * 0.42, h * dy);
      ctx.quadraticCurveTo(len * (0.42 + reach * 0.7), h * (dy + 0.35), len * (0.42 + reach), h * (dy + 0.75));
      ctx.stroke();
    }
    // lantern spot
    const glow = ctx.createRadialGradient(-len * 0.05, 0, 0, -len * 0.05, 0, len * 0.16);
    glow.addColorStop(0, 'rgba(242,193,78,0.95)');
    glow.addColorStop(1, 'rgba(242,193,78,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(-len * 0.05, 0, len * 0.16, 0, Math.PI * 2); ctx.fill();
    eye(ctx, len * 0.3, -h * 0.2, len * 0.034);
  },
};
