// shot-scenes.js — deterministic staged moments for screenshots
// (?shot=cover|bite|reel|shop). Each one sets up a real game state and
// lets the normal renderer draw it; nothing here draws anything itself.

import { newDay } from './fishing-state.js';

function dayWithLog() {
  const s = newDay(20261213);
  s.coins = 63;
  s.rodIndex = 1; s.owned.rod[1] = true;
  s.baitIndex = 1; s.owned.bait[1] = true;
  s.lineIndex = 1; s.owned.line[1] = true;
  s.castsToday = 7;
  s.log = [
    { speciesId: 'perch', lengthCm: 22, weightKg: 0.31, value: 3, spot: 'Reed Shallows', hour: '05:00 dawn' },
    { speciesId: 'carp', lengthCm: 44, weightKg: 1.62, value: 19, spot: 'Reed Shallows', hour: '07:00 morning' },
    { speciesId: 'minnow', lengthCm: 11, weightKg: 0.06, value: 1, spot: 'Sunken Wreck', hour: '10:00 late morning' },
    { speciesId: 'trout', lengthCm: 41, weightKg: 1.18, value: 26, spot: 'Deep Channel', hour: '16:00 afternoon' },
  ];
  return s;
}

export function shotState(name) {
  const s = dayWithLog();
  if (name === 'cover') {
    // Dusk at the wreck: a big pike arcs out of the water on the line,
    // catch card up, day log pricing the keep-net beside it.
    s.hourIndex = 5;               // 18:00 dusk
    s.spotId = 'wreck';
    s.castX = 0.63;
    s.castsToday = 8;
    const pike = { speciesId: 'pike', lengthCm: 74, weightKg: 2.84, value: 51, spot: 'Sunken Wreck', hour: '18:00 dusk' };
    s.log.push(pike);
    s.lastCatch = pike;
    s.hooked = pike;
    s.phase = 'landed';
    s.landT = 0.55;
    s.time = 12.4;
    s.message = 'Reed Pike! 74 cm · 2.84 kg · worth 51 coins. Catch #5 today.';
  } else if (name === 'bite') {
    // Dawn in the shallows, the deep pull: bobber dragged under, ring
    // bursting, strike window open.
    s.hourIndex = 0;
    s.spotId = 'reeds';
    s.castX = 0.42;
    s.phase = 'bite';
    s.biteWindow = 0.62;
    s.hooked = { speciesId: 'carp', lengthCm: 47, weightKg: 1.95, value: 23 };
    s.time = 6.2;
    s.message = 'THE DEEP PULL — press SPACE / click NOW to strike!';
  } else if (name === 'reel') {
    // Midday fight at the wreck: rod bent, line tight, pike visible
    // under the surface running against the drag.
    s.hourIndex = 3;
    s.spotId = 'wreck';
    s.castX = 0.66;
    s.phase = 'reeling';
    s.fishDist = 0.58;
    s.tension = 0.52;
    s.runDir = 1;
    s.hooked = { speciesId: 'pike', lengthCm: 68, weightKg: 2.31, value: 42 };
    s.time = 9.7;
    s.message = 'Hooked! A Reed Pike — hold to reel, ease off when it runs.';
  } else if (name === 'shop') {
    // Nightfall: sell the day, rig the carbon rod for the deep channel.
    s.hourIndex = 6;
    s.spotId = 'channel';
    s.phase = 'shop';
    s.shopCursor = 2;
    s.coins = 148;
    s.time = 15.1;
    s.message = 'Sold 4 fish for 49 coins. The day pays.';
  } else {
    return null;
  }
  return s;
}
