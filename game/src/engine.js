// TideLedger engine: seeded rng, day/clock/weather, cast -> bite -> tension fight,
// basket, shop, quests, species log and the 7-day ledger goal. No rendering here.

import { WATERS, SPECIES, BAITS, RODS, WEATHERS, PHASES, QUESTS } from './data.js';
import { GOAL_COINS, GOAL_DAYS, DAY_START, DAY_END, CAST_MINUTES } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; },
    range(a, b) { return a + this.next() * (b - a); },
    int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); },
    pick(list) { return list[Math.floor(this.next() * list.length)]; },
    chance(p) { return this.next() < p; },
  };
}

export function phaseAt(hour) {
  let cur = PHASES[0];
  for (const p of PHASES) if (hour >= p.from) cur = p;
  if (hour < PHASES[0].from) cur = PHASES[3];
  return cur;
}

export function clockText(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

export function newGame(seed) {
  const rng = makeRng(seed);
  const baitStock = {};
  for (const b of BAITS) baitStock[b.id] = b.id === 'worm' ? 12 : b.id === 'bread' ? 8 : 0;
  const state = {
    rng, seed, mode: 'title', t: 0,
    day: 1, hour: DAY_START, weather: WEATHERS[0], demand: null,
    coins: 40, water: 0, unlocked: [true, false, false, false, false, false],
    rod: 0, rodsOwned: [true, false, false, false, false, false],
    bait: 'worm', baitStock,
    basket: [], dayCatch: [], ledger: [], dex: {},
    quests: [], questDone: {},
    totalCaught: 0, perfectHooks: 0, bestCm: 0, won: false,
    cast: null, fight: null, lastCatch: null, message: '', messageT: 0,
    shopTab: 'sell', logTab: 'today', muted: false,
  };
  startDay(state, true);
  return state;
}

export function startDay(state, first = false) {
  if (!first) { state.day += 1; }
  state.hour = DAY_START;
  state.weather = state.rng.pick(WEATHERS);
  state.demand = state.rng.pick(SPECIES); // market pays double for this species today
  state.dayCatch = [];
  state.questDone = {};
  const pool = [...QUESTS];
  state.quests = [];
  for (let i = 0; i < 3; i++) {
    const q = pool.splice(Math.floor(state.rng.next() * pool.length), 1)[0];
    state.quests.push({ ...q, progress: 0 });
  }
  state.cast = null; state.fight = null;
}

export function basketValue(state) {
  return state.basket.reduce((sum, f) => sum + f.price, 0);
}

export function dayValue(state) {
  return state.dayCatch.reduce((sum, f) => sum + f.price, 0);
}

export function fishPrice(state, species, cm) {
  const sizeFactor = 0.3 + (cm - species.cm[0]) / Math.max(1, species.cm[1] - species.cm[0]) * 0.55;
  let price = species.value * sizeFactor * (1 + species.rare * 0.22);
  if (state.demand && species.name === state.demand.name) price *= 2;
  return Math.max(1, Math.round(price));
}

// Weighted pick from the water's pool: zone, bait, phase and weather all matter.
export function pickSpecies(state, zone) {
  const phase = phaseAt(state.hour).id;
  const pool = SPECIES.filter((s) => s.waters.includes(state.water));
  const weighted = pool.map((s) => {
    let w = 10 - s.rare * 2.6;
    if (s.zone === zone) w *= 2.4; else if (zone === 'mid') w *= 0.8; else w *= 0.35;
    if (s.bait.includes(state.bait)) w *= 2.2;
    if (state.bait === 'glow' && phase === 'night') w *= 1.4;
    if (s.time === phase) w *= 2.0; else if (s.time !== 'any') w *= 0.45;
    if (s.weather === state.weather.id) w *= 1.7;
    if (state.weather.id === 'calm' && s.rare >= 2) w *= 1.8;
    return { s, w: Math.max(0.05, w) };
  });
  let total = weighted.reduce((a, x) => a + x.w, 0);
  let roll = state.rng.next() * total;
  for (const x of weighted) { roll -= x.w; if (roll <= 0) return x.s; }
  return weighted[weighted.length - 1].s;
}

export function beginCast(state, power, aimX) {
  // power 0..1 from the charge bar; aimX 0..1 across the water.
  const rod = RODS[state.rod];
  const reach = Math.min(1, power * (0.72 + rod.power * 0.22));
  const zone = reach < 0.38 ? 'surface' : reach < 0.72 ? 'mid' : 'deep';
  if (state.baitStock[state.bait] > 0) state.baitStock[state.bait] -= 1;
  state.hour += CAST_MINUTES / 60;
  const biteIn = state.rng.range(2.2, 6.5) / state.weather.bite;
  state.cast = {
    power, aimX, reach, zone, phase: 'flying', t: 0,
    bobX: 0.34 + aimX * 0.58, bobY: 0, biteIn, nibbles: 0,
    nextNibble: state.rng.range(0.8, 1.8), biteWindow: 0, species: null,
  };
  state.mode = 'cast';
}

export function updateCast(state, dt) {
  const c = state.cast;
  if (!c) return null;
  c.t += dt;
  if (c.phase === 'flying') {
    if (c.t > 0.85) { c.phase = 'waiting'; c.t = 0; return 'plop'; }
    return null;
  }
  if (c.phase === 'waiting') {
    c.nextNibble -= dt;
    if (c.nextNibble <= 0 && c.t < c.biteIn - 0.4) {
      c.nibbles += 1; c.nextNibble = state.rng.range(0.7, 1.6); return 'nibble';
    }
    if (c.t >= c.biteIn) {
      c.phase = 'bite'; c.t = 0;
      c.species = pickSpecies(state, c.zone);
      c.biteWindow = c.species.rare >= 2 ? 0.85 : 1.15; // rare fish give less time
      return 'bite';
    }
    return null;
  }
  if (c.phase === 'bite') {
    if (c.t > c.biteWindow) {
      state.cast = null; state.mode = 'aim';
      setMessage(state, 'Too slow — the ring closed and the fish is gone.');
      return 'missed';
    }
  }
  return null;
}

// Hook quality from how centred the press was inside the shrinking ring.
export function hookFish(state) {
  const c = state.cast;
  if (!c || c.phase !== 'bite') return null;
  const frac = c.t / c.biteWindow; // 0 = instant, 1 = last moment
  const quality = frac < 0.38 ? 'PERFECT' : frac < 0.75 ? 'GOOD' : 'LATE';
  const sp = c.species;
  const cm = Math.round(state.rng.range(sp.cm[0], sp.cm[1]) * (quality === 'PERFECT' ? 1.06 : 1));
  const kg = +(cm * sp.kg * state.rng.range(0.85, 1.2)).toFixed(2);
  state.fight = {
    species: sp, cm, kg, quality,
    distance: 26 + c.reach * 30, tension: quality === 'PERFECT' ? 34 : 46,
    stamina: 55 + cm * 0.55 + sp.rare * 14, maxStamina: 55 + cm * 0.55 + sp.rare * 14,
    dir: state.rng.chance(0.5) ? -1 : 1, lean: 0,
    behavior: 'rest', behaviorT: state.rng.range(1.2, 2.2),
    slackT: 0, t: 0, greenT: 0, fishX: c.bobX, fishY: 0.62, jumpT: 0,
  };
  state.cast = null;
  state.mode = 'fight';
  if (quality === 'PERFECT') state.perfectHooks += 1;
  return quality;
}

const BEHAVIOR_BY_STYLE = {
  runner: ['surge', 'rest', 'surge', 'run'],
  diver: ['dive', 'rest', 'dive', 'surge'],
  jumper: ['jump', 'rest', 'surge', 'jump'],
  shaker: ['shake', 'rest', 'shake', 'surge'],
  steady: ['pull', 'rest', 'pull', 'surge'],
};
export const BEHAVIOR_TEXT = {
  rest: 'It rests — REEL now', surge: 'SURGE — ease off!', run: 'LONG RUN — give line!',
  dive: 'DIVING — hold steady', jump: 'JUMPING — slack the line!', shake: 'HEAD-SHAKE — feather it',
  pull: 'Steady pull — lean against it',
};

// One fight tick. input: { reel: bool, lean: -1|0|1 }. Returns event or null.
export function updateFight(state, dt, input) {
  const f = state.fight;
  if (!f) return null;
  const rod = RODS[state.rod];
  f.t += dt;
  f.behaviorT -= dt;
  if (f.behaviorT <= 0) {
    const seq = BEHAVIOR_BY_STYLE[f.species.fight];
    f.behavior = state.rng.pick(seq);
    f.behaviorT = state.rng.range(1.1, 2.4) * (f.stamina < f.maxStamina * 0.3 ? 0.75 : 1);
    if (state.rng.chance(0.45)) f.dir *= -1;
    if (f.behavior === 'jump') f.jumpT = 0.7;
  }
  f.jumpT = Math.max(0, f.jumpT - dt);
  f.lean = input.lean;

  const aggressive = ['surge', 'run', 'dive', 'shake', 'pull'].includes(f.behavior);
  const strength = 0.55 + f.cm / 90 + f.species.rare * 0.16;
  let tensionDelta = -12.5 * dt; // line eases when you do nothing
  if (input.reel) tensionDelta += (30 / rod.control) * dt;
  if (aggressive) tensionDelta += 17 * strength * dt * (input.reel ? 1.55 : 0.55);
  if (f.behavior === 'jump') tensionDelta += input.reel ? 46 * dt : -22 * dt;
  if (f.behavior === 'shake') tensionDelta += Math.sin(f.t * 22) * 13 * dt;
  // Leaning against the fish's run bleeds tension; leaning with it adds.
  if (input.lean === -f.dir) tensionDelta -= 11 * dt;
  if (input.lean === f.dir) tensionDelta += 9 * dt;
  if (state.weather.id === 'rain') tensionDelta *= 1.12;
  f.tension = clamp(f.tension + tensionDelta, 0, 118);

  // Distance: reeling in the green zone is the whole game.
  const inGreen = f.tension >= 38 && f.tension <= 78;
  if (inGreen) f.greenT += dt;
  if (input.reel && f.behavior === 'rest') f.distance -= 7.5 * rod.power * dt;
  else if (input.reel && inGreen) f.distance -= 3.4 * rod.power * dt;
  else if (input.reel) f.distance -= 1.1 * rod.power * dt;
  if (f.behavior === 'run') f.distance += 6.5 * strength * dt;
  if (f.behavior === 'surge') f.distance += 2.6 * strength * dt;
  f.distance = clamp(f.distance, 0, 90);

  // Stamina drains when the fish works against a well-held line.
  if (aggressive && f.tension > 45) f.stamina -= 4.6 * dt;
  if (input.reel && inGreen) f.stamina -= 2.4 * dt;
  f.stamina = Math.max(0, f.stamina);

  if (f.tension < 10) f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt * 2);

  // Fish position for the renderer: distance maps across the water.
  f.fishX = 0.30 + (f.distance / 90) * 0.62 + f.dir * 0.02 * Math.sin(f.t * 2.1);
  f.fishY = f.behavior === 'dive' ? 0.82 : f.behavior === 'jump' ? 0.30 : 0.58 + Math.sin(f.t * 3) * 0.05;

  if (f.tension >= 112) return endFight(state, 'snap');
  if (f.slackT > 3.4) return endFight(state, 'slack');
  if (f.distance <= 1.2 || (f.stamina <= 0 && f.distance < 14)) return endFight(state, 'landed');
  return null;
}

function endFight(state, result) {
  const f = state.fight;
  state.fight = null;
  if (result === 'snap') {
    state.mode = 'aim';
    setMessage(state, 'SNAP! The line parted at ' + Math.round(f.tension) + ' tension. Ease off on the surge.');
    return 'snap';
  }
  if (result === 'slack') {
    state.mode = 'aim';
    setMessage(state, 'Slack line — the ' + f.species.name + ' shook the hook free.');
    return 'slack';
  }
  const price = fishPrice(state, f.species, f.cm);
  const caught = {
    name: f.species.name, cm: f.cm, kg: f.kg, price, rare: f.species.rare,
    quality: f.quality, water: WATERS[state.water].name, hour: state.hour,
    species: f.species, greenT: f.greenT,
  };
  state.basket.push(caught);
  state.dayCatch.push(caught);
  state.lastCatch = caught;
  state.totalCaught += 1;
  state.bestCm = Math.max(state.bestCm, f.cm);
  const dex = state.dex[f.species.name] || { count: 0, best: 0 };
  dex.count += 1; dex.best = Math.max(dex.best, f.cm);
  state.dex[f.species.name] = dex;
  updateQuests(state, caught);
  state.mode = 'caught';
  return 'landed';
}

function updateQuests(state, caught) {
  for (const q of state.quests) {
    if (state.questDone[q.id]) continue;
    if (q.kind === 'catch') q.progress = state.dayCatch.length;
    if (q.kind === 'earn') q.progress = dayValue(state);
    if (q.kind === 'perfect') q.progress = state.dayCatch.filter((c) => c.quality === 'PERFECT').length;
    if (q.kind === 'rare') q.progress = state.dayCatch.filter((c) => c.rare >= 2).length;
    if (q.kind === 'big') q.progress = Math.max(q.progress, caught.cm);
    if (q.kind === 'night') q.progress = state.dayCatch.filter((c) => phaseAt(c.hour).id === 'night').length;
    if (q.kind === 'species') q.progress = new Set(state.dayCatch.map((c) => c.name)).size;
    if (q.progress >= q.need) {
      state.questDone[q.id] = true;
      state.coins += q.pay;
      setMessage(state, 'Quest done: ' + q.text + '  +' + q.pay + ' coins');
    }
  }
}

export function sellBasket(state) {
  const value = basketValue(state);
  state.coins += value;
  const count = state.basket.length;
  state.basket = [];
  return { value, count };
}

export function buyBait(state, baitId) {
  const bait = BAITS.find((b) => b.id === baitId);
  if (!bait || state.coins < bait.price) return false;
  state.coins -= bait.price;
  state.baitStock[baitId] += bait.pack;
  state.bait = baitId;
  return true;
}

export function buyRod(state, index) {
  const rod = RODS[index];
  if (!rod || state.rodsOwned[index] || state.coins < rod.price) return false;
  state.coins -= rod.price;
  state.rodsOwned[index] = true;
  state.rod = index;
  return true;
}

export function unlockWater(state, index) {
  const water = WATERS[index];
  if (!water || state.unlocked[index] || state.coins < water.unlock) return false;
  state.coins -= water.unlock;
  state.unlocked[index] = true;
  state.water = index;
  return true;
}

export function dayOver(state) { return state.hour >= DAY_END; }

// Close the books: sell what is left, write the ledger line, next day or victory.
export function closeDay(state) {
  const sold = sellBasket(state);
  const entry = {
    day: state.day, caught: state.dayCatch.length, value: dayValue(state),
    sold: sold.value, coins: state.coins, weather: state.weather.name,
    best: state.dayCatch.reduce((m, c) => Math.max(m, c.cm), 0),
  };
  state.ledger.push(entry);
  if (state.coins >= GOAL_COINS && !state.won) state.won = true;
  return entry;
}

export function setMessage(state, text) {
  state.message = text;
  state.messageT = 4.2;
}

export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export { GOAL_COINS, GOAL_DAYS };
