// Deterministic screenshot scenes (?shot=fight|caught|shop|log): real game state
// built through the engine, frozen at a readable frame for the dossier cover.

import { SPECIES } from './data.js';
import { fishPrice } from './engine.js';

function seedCatch(state, speciesName, cm, quality, hour) {
  const species = SPECIES.find((s) => s.name === speciesName);
  const caught = {
    name: species.name, cm, kg: +(cm * species.kg).toFixed(2),
    price: fishPrice(state, species, cm), rare: species.rare,
    quality, water: 'Embermill Pond', hour, species, greenT: 3.2,
  };
  state.basket.push(caught);
  state.dayCatch.push(caught);
  state.totalCaught += 1;
  state.bestCm = Math.max(state.bestCm, cm);
  const dex = state.dex[species.name] || { count: 0, best: 0 };
  dex.count += 1; dex.best = Math.max(dex.best, cm);
  state.dex[species.name] = dex;
  return caught;
}

function richDay(state) {
  state.day = 3;
  state.coins = 486;
  state.unlocked = [true, true, true, false, false, false];
  state.rodsOwned = [true, true, true, false, false, false];
  state.rod = 2;
  state.bait = 'lure';
  state.baitStock.lure = 5; state.baitStock.shrimp = 9; state.baitStock.fly = 6;
  state.baitStock.corn = 10; state.baitStock.paste = 4; state.baitStock.glow = 3;
  state.ledger = [
    { day: 1, caught: 9, value: 148, sold: 96, coins: 212, weather: 'Bright Sun', best: 52 },
    { day: 2, caught: 12, value: 236, sold: 141, coins: 486, weather: 'Soft Rain', best: 68 },
  ];
  seedCatch(state, 'Ember Perch', 24, 'GOOD', 6.2);
  seedCatch(state, 'Fernshade Trout', 38, 'PERFECT', 7.1);
  seedCatch(state, 'Harbor Mackerel', 36, 'GOOD', 9.4);
  seedCatch(state, 'Lantern Carp', 54, 'PERFECT', 12.0);
  seedCatch(state, 'Copper Bream', 33, 'GOOD', 14.3);
  seedCatch(state, 'Breakwater Bass', 61, 'PERFECT', 16.8);
  state.quests = [
    { id: 'q-catch10', text: 'Land 10 fish today', kind: 'catch', need: 10, pay: 45, progress: 6 },
    { id: 'q-perfect4', text: '4 PERFECT hooks', kind: 'perfect', need: 4, pay: 65, progress: 3 },
    { id: 'q-earn160', text: 'Basket worth 160 coins', kind: 'earn', need: 160, pay: 55, progress: 0 },
  ];
  state.quests[2].progress = state.dayCatch.reduce((a, c) => a + c.price, 0);
}

export function applyShot(state, shot) {
  state.t = 12.4;
  if (shot === 'fight') {
    richDay(state);
    state.water = 1; // Gullshade Harbor at dusk
    state.hour = 18.35;
    state.weather = { id: 'wind', name: 'Chop Wind', icon: 'WIND', bite: 1.1, note: 'Predators hunt the ripple' };
    state.demand = SPECIES.find((s) => s.name === 'Breakwater Bass');
    const bass = SPECIES.find((s) => s.name === 'Breakwater Bass');
    state.mode = 'fight';
    state.fight = {
      species: bass, cm: 64, kg: 1.54, quality: 'PERFECT',
      distance: 21, tension: 71, stamina: 46, maxStamina: 104,
      dir: 1, lean: -1, behavior: 'jump', behaviorT: 1.4,
      slackT: 0, t: 9.6, greenT: 5.1, fishX: 0.52, fishY: 0.34, jumpT: 0.42,
    };
    state.message = 'PERFECT hook! Now read the tension — green reels, red snaps.';
    state.messageT = 99;
  } else if (shot === 'caught') {
    richDay(state);
    state.water = 2; // Fernshade River, dawn
    state.hour = 6.7;
    state.demand = SPECIES.find((s) => s.name === 'Fernshade Trout');
    const c = seedCatch(state, 'Fernshade Trout', 44, 'PERFECT', 6.7);
    c.price = fishPrice(state, c.species, 44);
    c.water = 'Fernshade River';
    state.quests[0].progress = state.dayCatch.length;
    state.quests[1].progress = state.dayCatch.filter((x) => x.quality === 'PERFECT').length;
    state.quests[2].progress = state.dayCatch.reduce((a, x) => a + x.price, 0);
    for (const q of state.quests) if (q.progress >= q.need) state.questDone[q.id] = true;
    state.lastCatch = c;
    state.mode = 'caught';
  } else if (shot === 'shop') {
    richDay(state);
    state.water = 0;
    state.hour = 15.2;
    state.mode = 'shop';
  } else if (shot === 'log') {
    richDay(state);
    state.water = 3; // Moonlit Quarry at night behind the ledger
    state.unlocked[3] = true;
    state.hour = 21.1;
    state.bait = 'glow';
    seedCatch(state, 'Mooneye', 31, 'PERFECT', 20.4);
    seedCatch(state, 'Quarry Eel', 82, 'GOOD', 20.9);
    state.quests[0].progress = state.dayCatch.length;
    state.quests[1].progress = state.dayCatch.filter((x) => x.quality === 'PERFECT').length;
    state.quests[2].progress = state.dayCatch.reduce((a, x) => a + x.price, 0);
    for (const q of state.quests) if (q.progress >= q.need) state.questDone[q.id] = true;
    state.mode = 'log';
  } else if (shot === 'title') {
    state.mode = 'title';
    state.hour = 18.1;
  }
  return state;
}
