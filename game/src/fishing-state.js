// fishing-state.js — the day's rules: casting, reading the bite, the
// tension fight on the reel, the catch log, and the pier shop.
// No drawing here; scene-art.js and hud-panels.js read this state.

import { SPOTS, DAY_HOURS, SPECIES, RODS, BAITS, LINES, speciesById, spotById } from './lake-data.js';

// Small seeded RNG so screenshot scenes and tests replay exactly.
export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newDay(seed = 20261213) {
  return {
    rng: makeRng(seed),
    phase: 'aim',            // aim | charging | flying | waiting | bite | reeling | landed | shop
    hourIndex: 0,
    spotId: 'reeds',
    coins: 12,
    rodIndex: 0, baitIndex: 0, lineIndex: 0,
    owned: { rod: [true, false, false], bait: [true, false, false], line: [true, false, false] },
    charge: 0, chargeDir: 1,
    castX: 0.4,              // where the bobber sits, 0..1 across the water
    castQuality: '',         // 'in the reeds' / 'on the wreck' / 'short' …
    waitLeft: 0, nibbleAt: [], nibbleT: 0, biteWindow: 0,
    hooked: null,            // { speciesId, lengthCm, weightKg, value }
    fishDist: 0, tension: 0, slackT: 0, runT: 0, runDir: 0, stamina: 1,
    log: [],                 // landed catches, newest last
    message: 'Hold SPACE (or press) to charge the cast, release to throw.',
    messageT: 0,
    lastCatch: null,
    castsToday: 0,
    shopCursor: 0,
    time: 0,
  };
}

export const rodOf = (s) => RODS[s.rodIndex];
export const baitOf = (s) => BAITS[s.baitIndex];
export const lineOf = (s) => LINES[s.lineIndex];
export const hourOf = (s) => DAY_HOURS[s.hourIndex % DAY_HOURS.length];
export const dayValue = (s) => s.log.reduce((sum, c) => sum + c.value, 0);
export const dayWeight = (s) => s.log.reduce((sum, c) => sum + c.weightKg, 0);

// Which spot a cast distance actually lands in (gear can leave you short).
export function spotForCast(x) {
  for (const spot of SPOTS) if (x >= spot.castBand[0] && x < spot.castBand[1]) return spot;
  return x < SPOTS[0].castBand[0] ? SPOTS[0] : SPOTS[SPOTS.length - 1];
}

// Weighted pick: spot table × hour appetite × bait's pull on rare fish.
export function pickSpecies(state, spot) {
  const mood = hourOf(state).mood;
  const rare = baitOf(state).rareScale;
  let total = 0;
  const weights = SPECIES.map((sp) => {
    const base = (sp.weight[spot.id] || 0) * (sp.feeds[mood] ?? 0.2);
    const w = sp.coinsPerKg >= 18 ? base * rare : base;
    total += w;
    return w;
  });
  let roll = state.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

function rollCatch(state, species) {
  const [lo, hi] = species.lengthCm;
  const lengthCm = Math.round(lo + (hi - lo) * Math.pow(state.rng(), 1.4));
  const weightKg = Math.max(0.05, Math.pow(lengthCm / 100, 3) * 11 * (0.85 + state.rng() * 0.4));
  const value = Math.max(1, Math.round(weightKg * species.coinsPerKg));
  return { speciesId: species.id, lengthCm, weightKg: Math.round(weightKg * 100) / 100, value };
}

function say(state, text) {
  state.message = text;
  state.messageT = 0;
}

// --- player verbs -----------------------------------------------------------

export function chooseSpot(state, spotId) {
  if (state.phase !== 'aim') return;
  state.spotId = spotId;
  say(state, `${spotById(spotId).name} — ${spotById(spotId).blurb}`);
}

export function beginCharge(state) {
  if (state.phase !== 'aim') return;
  state.phase = 'charging';
  state.charge = 0;
  state.chargeDir = 1;
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return;
  const rod = rodOf(state);
  const spot = spotById(state.spotId);
  // Power maps onto the chosen spot's band; the rod caps how far you reach,
  // so the hazel switch physically cannot reach the deep channel.
  const wanted = spot.castBand[0] + (spot.castBand[1] - spot.castBand[0]) * state.charge;
  const wobble = (state.rng() - 0.5) * 0.05 * (1.2 - rod.steady);
  state.castX = Math.max(0.16, Math.min(0.98, Math.min(wanted, rod.reach) + wobble));
  const landedSpot = spotForCast(state.castX);
  state.castQuality = landedSpot.id === spot.id
    ? `Right in the ${spot.name}.`
    : `Short — that lands in the ${landedSpot.name}. A longer rod would reach.`;
  state.phase = 'flying';
  state.flyT = 0;
  state.castsToday += 1;
  say(state, state.castQuality);
}

function startWaiting(state) {
  const spot = spotForCast(state.castX);
  const species = pickSpecies(state, spot);
  state.hooked = rollCatch(state, species);
  const appetite = species.feeds[hourOf(state).mood] ?? 0.2;
  state.waitLeft = (2.2 + state.rng() * 4.5) * baitOf(state).waitScale / Math.max(0.25, appetite);
  // Two or three fake nibbles before the real take: pressing on a nibble
  // lifts the bait away and the fish leaves. Reading, not mashing.
  const nibbles = 2 + Math.floor(state.rng() * 2);
  state.nibbleAt = Array.from({ length: nibbles }, (_, i) =>
    state.waitLeft * (0.25 + 0.55 * (i + state.rng() * 0.7) / nibbles)).sort((a, b) => a - b);
  state.phase = 'waiting';
  say(state, 'Watch the bobber. Small dips are nibbles — wait for the deep pull.');
}

export function pressHook(state) {
  if (state.phase === 'waiting') {
    if (state.nibbleT > 0) {
      endCast(state, 'You struck at a nibble. The fish felt the line and left.');
    } else {
      say(state, 'Nothing there yet — striking early only lifts the bait.');
    }
    return;
  }
  if (state.phase !== 'bite') return;
  const sp = speciesById(state.hooked.speciesId);
  state.phase = 'reeling';
  state.fishDist = state.castX;
  state.tension = 0.35;
  state.slackT = 0;
  state.stamina = 0.55 + sp.fight * 0.7;
  state.runT = 0.4;
  state.runDir = 1;
  say(state, `Hooked! A ${sp.name} — hold to reel, ease off when it runs.`);
}

function endCast(state, text) {
  state.phase = 'aim';
  state.hooked = null;
  state.hourIndex = (state.hourIndex + 1) % DAY_HOURS.length;
  say(state, text);
}

function landFish(state) {
  const caught = { ...state.hooked, spot: spotForCast(state.castX).name, hour: hourOf(state).label };
  state.log.push(caught);
  state.lastCatch = caught;
  state.phase = 'landed';
  state.landT = 0;
  const sp = speciesById(caught.speciesId);
  say(state, `${sp.name}! ${caught.lengthCm} cm · ${caught.weightKg.toFixed(2)} kg · worth ${caught.value} coins. Catch #${state.log.length} today.`);
}

export function dismissLanded(state) {
  if (state.phase !== 'landed') return;
  state.hooked = null;
  state.phase = 'aim';
  state.hourIndex = (state.hourIndex + 1) % DAY_HOURS.length;
  say(state, 'Cast again, change spot (1/2/3), or open the shop (B).');
}

// --- shop -------------------------------------------------------------------

export const SHOP_ROWS = [
  ...RODS.map((g, i) => ({ kind: 'rod', index: i, gear: g })),
  ...BAITS.map((g, i) => ({ kind: 'bait', index: i, gear: g })),
  ...LINES.map((g, i) => ({ kind: 'line', index: i, gear: g })),
];

export function sellAll(state) {
  const worth = dayValue(state);
  if (!worth) { say(state, 'The keep-net is empty — nothing to sell yet.'); return 0; }
  state.coins += worth;
  const n = state.log.length;
  state.log = [];
  say(state, `Sold ${n} fish for ${worth} coins. The day pays.`);
  return worth;
}

export function buyRow(state, row) {
  const owned = state.owned[row.kind][row.index];
  if (owned) {
    state[`${row.kind}Index`] = row.index;
    say(state, `${row.gear.name} rigged up.`);
    return true;
  }
  if (state.coins < row.gear.price) {
    say(state, `${row.gear.name} costs ${row.gear.price} coins — sell the day's catch first (S).`);
    return false;
  }
  state.coins -= row.gear.price;
  state.owned[row.kind][row.index] = true;
  state[`${row.kind}Index`] = row.index;
  say(state, `Bought the ${row.gear.name} for ${row.gear.price} coins and rigged it.`);
  return true;
}

// --- per-frame update ---------------------------------------------------------

export function update(state, dt, input) {
  state.time += dt;
  state.messageT += dt;
  switch (state.phase) {
    case 'charging': {
      const speed = 0.85 * (1.25 - rodOf(state).steady * 0.45);
      state.charge += state.chargeDir * speed * dt;
      if (state.charge > 1) { state.charge = 1; state.chargeDir = -1; }
      if (state.charge < 0) { state.charge = 0; state.chargeDir = 1; }
      break;
    }
    case 'flying':
      state.flyT += dt * 1.6;
      if (state.flyT >= 1) startWaiting(state);
      break;
    case 'waiting': {
      state.waitLeft -= dt;
      state.nibbleT = Math.max(0, state.nibbleT - dt);
      const elapsed = state.nibbleAt.length && state.waitLeft <= state.nibbleAt[state.nibbleAt.length - 1];
      if (elapsed) { state.nibbleAt.pop(); state.nibbleT = 0.45; }
      if (state.waitLeft <= 0) {
        state.phase = 'bite';
        state.biteWindow = 0.85;
        say(state, 'THE DEEP PULL — press SPACE / click NOW to strike!');
      }
      break;
    }
    case 'bite':
      state.biteWindow -= dt;
      if (state.biteWindow <= 0) endCast(state, 'Too slow — it spat the bait and melted away.');
      break;
    case 'reeling': {
      const sp = speciesById(state.hooked.speciesId);
      state.runT -= dt;
      if (state.runT <= 0) {
        state.runDir = state.rng() < 0.62 ? 1 : -1;   // mostly away, sometimes toward you
        state.runT = 0.7 + state.rng() * 1.1;
      }
      const running = state.runDir > 0 ? sp.fight * state.stamina : -0.25;
      if (input.reeling) {
        state.fishDist -= dt * 0.055 * (1.15 - sp.fight * 0.35);
        state.tension += dt * (0.55 + Math.max(0, running) * 0.9);
        state.stamina = Math.max(0.25, state.stamina - dt * 0.05);
      } else {
        state.tension -= dt * 0.75;
        state.fishDist += dt * 0.02 * Math.max(0, running);
      }
      state.tension = Math.max(0, state.tension);
      const safe = lineOf(state).safeBand;
      if (state.tension > safe + 0.45) {
        endCast(state, `The ${lineOf(state).name.toLowerCase()} sang, then snapped. Ease off during a run.`);
        break;
      }
      if (state.tension < 0.06) {
        state.slackT += dt;
        if (state.slackT > 1.6) { endCast(state, 'Too much slack — it shook the hook free.'); break; }
      } else state.slackT = 0;
      state.fishDist = Math.min(0.98, state.fishDist);
      if (state.fishDist <= 0.14) landFish(state);
      break;
    }
    case 'landed':
      state.landT += dt;
      break;
    default:
      break;
  }
}
