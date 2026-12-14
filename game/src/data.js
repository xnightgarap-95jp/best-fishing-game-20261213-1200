// TideLedger data: 6 waters, 24 species, 8 baits, 6 rods, 5 weathers, 12 quests.
// Every number here is used by the engine: pools, prices, fight styles and unlocks.

export const WATERS = [
  { id: 'pond', name: 'Embermill Pond', kind: 'mill', unlock: 0, depth: 4,
    sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'], water: ['#2e7d8c', '#174e5e'], shore: '#5d7a4a',
    note: 'Warm shallows by the old mill wheel. Forgiving fish, honest coins.' },
  { id: 'harbor', name: 'Gullshade Harbor', kind: 'boats', unlock: 120, depth: 7,
    sky: ['#bfe3f2', '#7fb6d9', '#4a7fa5'], water: ['#2b6a8a', '#143d52'], shore: '#6b6257',
    note: 'Salt water under the gulls. Bigger bodies, harder first run.' },
  { id: 'river', name: 'Fernshade River', kind: 'trees', unlock: 260, depth: 5,
    sky: ['#d8f0c8', '#8fd0a8', '#4e9a7a'], water: ['#2f8a6e', '#17503e'], shore: '#3f6b3a',
    note: 'Fast green current. Fish strike on the drift, not the wait.' },
  { id: 'quarry', name: 'Moonlit Quarry', kind: 'cliffs', unlock: 480, depth: 12,
    sky: ['#2b3560', '#4a4a7a', '#8a7ab8'], water: ['#24365e', '#101c33'], shore: '#4a4a55',
    note: 'Deep black water in cut stone. Night feeders live down there.' },
  { id: 'marsh', name: 'Saltmarsh Flats', kind: 'reeds', unlock: 760, depth: 3,
    sky: ['#ffe8b8', '#f2c48d', '#a8c8b8'], water: ['#4a9a8a', '#256355'], shore: '#7a8a4a',
    note: 'Tide pools and reed lanes. Shallow, bright, and full of teeth.' },
  { id: 'tarn', name: 'Crownpeak Tarn', kind: 'peaks', unlock: 1150, depth: 9,
    sky: ['#e8f2fb', '#a8cce8', '#6a9ac8'], water: ['#3a7ab8', '#1c4470'], shore: '#8a97a5',
    note: 'Cold mirror under the crown. The ledger ends here, if you can hold on.' },
];

// fight: runner = long surges, diver = pulls deep, jumper = leaps (ease off),
// shaker = tension spikes in bursts, steady = honest pull.
export const SPECIES = [
  { name: 'Ember Perch', waters: [0, 2], zone: 'mid', cm: [14, 26], kg: 0.012, value: 6, fight: 'steady', rare: 0,
    body: '#e8873a', belly: '#ffd9a8', accent: '#8a3a1a', pattern: 'bands', bait: ['worm', 'corn'], time: 'day', weather: 'sun' },
  { name: 'Millpond Roach', waters: [0], zone: 'surface', cm: [12, 22], kg: 0.008, value: 4, fight: 'shaker', rare: 0,
    body: '#b8c4c8', belly: '#f2f2e8', accent: '#c84a3a', pattern: 'plain', bait: ['bread', 'corn'], time: 'day', weather: 'any' },
  { name: 'Lantern Carp', waters: [0, 3], zone: 'deep', cm: [34, 62], kg: 0.03, value: 18, fight: 'diver', rare: 1,
    body: '#c89a3a', belly: '#f2dcb0', accent: '#7a5210', pattern: 'scales', bait: ['corn', 'paste'], time: 'dusk', weather: 'calm' },
  { name: 'Pondglass Minnow', waters: [0, 4], zone: 'surface', cm: [7, 13], kg: 0.003, value: 3, fight: 'shaker', rare: 0,
    body: '#a8d8d8', belly: '#ffffff', accent: '#3a8a9a', pattern: 'stripe', bait: ['bread', 'fly'], time: 'dawn', weather: 'sun' },
  { name: 'Harbor Mackerel', waters: [1], zone: 'mid', cm: [24, 40], kg: 0.014, value: 11, fight: 'runner', rare: 0,
    body: '#3a7a9a', belly: '#e8f2f2', accent: '#14384a', pattern: 'bands', bait: ['shrimp', 'lure'], time: 'day', weather: 'wind' },
  { name: 'Gullshade Codling', waters: [1, 5], zone: 'deep', cm: [30, 55], kg: 0.026, value: 16, fight: 'steady', rare: 0,
    body: '#8a7a5a', belly: '#e8dcc0', accent: '#4a3a20', pattern: 'spots', bait: ['shrimp', 'worm'], time: 'any', weather: 'rain' },
  { name: 'Copper Bream', waters: [1, 4], zone: 'mid', cm: [22, 38], kg: 0.02, value: 14, fight: 'diver', rare: 1,
    body: '#c87a4a', belly: '#f2d0a8', accent: '#6e3410', pattern: 'scales', bait: ['shrimp', 'paste'], time: 'dusk', weather: 'calm' },
  { name: 'Breakwater Bass', waters: [1], zone: 'surface', cm: [36, 68], kg: 0.024, value: 30, fight: 'jumper', rare: 2,
    body: '#5a7a6a', belly: '#eef2e2', accent: '#223a2c', pattern: 'stripe', bait: ['lure', 'shrimp'], time: 'dawn', weather: 'wind' },
  { name: 'Fernshade Trout', waters: [2, 5], zone: 'mid', cm: [22, 44], kg: 0.016, value: 17, fight: 'jumper', rare: 1,
    body: '#7a9a5a', belly: '#f7e8c8', accent: '#c84a6a', pattern: 'spots', bait: ['fly', 'worm'], time: 'dawn', weather: 'rain' },
  { name: 'Current Dace', waters: [2], zone: 'surface', cm: [13, 24], kg: 0.007, value: 5, fight: 'runner', rare: 0,
    body: '#c8d4d8', belly: '#ffffff', accent: '#5a7a8a', pattern: 'stripe', bait: ['fly', 'bread'], time: 'day', weather: 'sun' },
  { name: 'Stoneback Barbel', waters: [2], zone: 'deep', cm: [38, 70], kg: 0.032, value: 24, fight: 'diver', rare: 1,
    body: '#6e5a3a', belly: '#d8c8a0', accent: '#33240e', pattern: 'plain', bait: ['paste', 'worm'], time: 'dusk', weather: 'rain' },
  { name: 'Silverling Grayling', waters: [2, 5], zone: 'mid', cm: [20, 36], kg: 0.011, value: 15, fight: 'shaker', rare: 1,
    body: '#9ab8c8', belly: '#f2f7fa', accent: '#7a4a8a', pattern: 'scales', bait: ['fly'], time: 'day', weather: 'calm' },
  { name: 'Quarry Eel', waters: [3, 0], zone: 'deep', cm: [45, 95], kg: 0.018, value: 26, fight: 'shaker', rare: 1,
    body: '#3a4a3a', belly: '#a8b89a', accent: '#141f14', pattern: 'plain', bait: ['worm', 'paste'], time: 'night', weather: 'any' },
  { name: 'Mooneye', waters: [3], zone: 'mid', cm: [18, 34], kg: 0.012, value: 21, fight: 'runner', rare: 2,
    body: '#c8d4e8', belly: '#ffffff', accent: '#f2d06b', pattern: 'stripe', bait: ['lure', 'fly'], time: 'night', weather: 'calm' },
  { name: 'Blackglass Catfish', waters: [3], zone: 'deep', cm: [55, 120], kg: 0.045, value: 48, fight: 'diver', rare: 2,
    body: '#2e3440', belly: '#8a94a5', accent: '#0c0f14', pattern: 'plain', bait: ['paste', 'shrimp'], time: 'night', weather: 'rain' },
  { name: 'Pale Quarry Char', waters: [3, 5], zone: 'mid', cm: [26, 48], kg: 0.02, value: 28, fight: 'jumper', rare: 2,
    body: '#a8b8c8', belly: '#fbe8dd', accent: '#d86a5a', pattern: 'spots', bait: ['lure', 'fly'], time: 'dusk', weather: 'calm' },
  { name: 'Reed Pike', waters: [4, 0], zone: 'mid', cm: [42, 88], kg: 0.02, value: 32, fight: 'runner', rare: 1,
    body: '#5a7a3a', belly: '#e8eec8', accent: '#2c4218', pattern: 'spots', bait: ['lure', 'shrimp'], time: 'dawn', weather: 'wind' },
  { name: 'Saltmarsh Mullet', waters: [4, 1], zone: 'surface', cm: [24, 42], kg: 0.018, value: 13, fight: 'steady', rare: 0,
    body: '#aab4b8', belly: '#f4f6f0', accent: '#5a6a70', pattern: 'scales', bait: ['bread', 'paste'], time: 'day', weather: 'sun' },
  { name: 'Tidepool Goby', waters: [4], zone: 'deep', cm: [9, 17], kg: 0.005, value: 7, fight: 'shaker', rare: 1,
    body: '#c87a5a', belly: '#f2dcc8', accent: '#7a3418', pattern: 'bands', bait: ['shrimp', 'worm'], time: 'any', weather: 'sun' },
  { name: 'Golden Flounder', waters: [4, 1], zone: 'deep', cm: [26, 48], kg: 0.028, value: 27, fight: 'diver', rare: 2,
    body: '#c8a04a', belly: '#f7ecd2', accent: '#7a5a14', pattern: 'spots', bait: ['shrimp', 'worm'], time: 'dusk', weather: 'calm' },
  { name: 'Crownpeak Trout', waters: [5], zone: 'mid', cm: [30, 58], kg: 0.022, value: 38, fight: 'jumper', rare: 2,
    body: '#4a7a8a', belly: '#f7e3c2', accent: '#e86a8a', pattern: 'spots', bait: ['fly', 'lure'], time: 'dawn', weather: 'calm' },
  { name: 'Mirror Sturgeon', waters: [5, 3], zone: 'deep', cm: [70, 150], kg: 0.05, value: 75, fight: 'runner', rare: 3,
    body: '#7a8a94', belly: '#e2e8ea', accent: '#33414a', pattern: 'scales', bait: ['paste', 'shrimp'], time: 'night', weather: 'rain' },
  { name: 'Aurora Koi', waters: [5, 0], zone: 'surface', cm: [28, 52], kg: 0.024, value: 55, fight: 'shaker', rare: 3,
    body: '#f2f0e6', belly: '#ffffff', accent: '#e8543a', pattern: 'spots', bait: ['corn', 'bread'], time: 'dusk', weather: 'calm' },
  { name: 'Ledger Leviathan', waters: [5, 3, 1], zone: 'deep', cm: [110, 210], kg: 0.065, value: 140, fight: 'runner', rare: 3,
    body: '#274b63', belly: '#b9d6e2', accent: '#f2d06b', pattern: 'bands', bait: ['lure'], time: 'night', weather: 'wind' },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 2, pack: 6, note: 'Honest all-rounder' },
  { id: 'bread', name: 'Crust Bread', price: 1, pack: 8, note: 'Surface fish love it' },
  { id: 'corn', name: 'Sweet Corn', price: 2, pack: 6, note: 'Carp and koi candy' },
  { id: 'fly', name: 'Hand-tied Fly', price: 4, pack: 4, note: 'Trout, grayling, char' },
  { id: 'shrimp', name: 'Harbor Shrimp', price: 4, pack: 5, note: 'Salt-water favourite' },
  { id: 'paste', name: 'Ledger Paste', price: 5, pack: 4, note: 'Deep, heavy, patient' },
  { id: 'lure', name: 'Brass Spinner', price: 9, pack: 3, note: 'Predators chase metal' },
  { id: 'glow', name: 'Glow Grub', price: 7, pack: 4, note: 'Night bite +40%' },
];

// power: cast reach + reel gain. control: tension rises slower, snap line higher.
export const RODS = [
  { name: 'Hazel Switch', price: 0, power: 1.0, control: 1.0, note: 'Cut from the hedge. It bends.' },
  { name: 'Millpond Cane', price: 90, power: 1.15, control: 1.1, note: 'Longer cast, softer tip.' },
  { name: 'Harbor Glass Rod', price: 220, power: 1.3, control: 1.25, note: 'Built for the first run.' },
  { name: 'Fernshade Carbon', price: 460, power: 1.5, control: 1.45, note: 'Reads every head-shake.' },
  { name: 'Quarry Winch Rod', price: 850, power: 1.75, control: 1.7, note: 'Deep water, deep pockets.' },
  { name: 'Crownpeak Ledger Rod', price: 1500, power: 2.05, control: 2.0, note: 'The last page of the book.' },
];

export const WEATHERS = [
  { id: 'sun', name: 'Bright Sun', icon: 'SUN', bite: 1.0, note: 'Surface fish feed' },
  { id: 'calm', name: 'Glass Calm', icon: 'CALM', bite: 1.15, note: 'Rare fish move up' },
  { id: 'wind', name: 'Chop Wind', icon: 'WIND', bite: 1.1, note: 'Predators hunt the ripple' },
  { id: 'rain', name: 'Soft Rain', icon: 'RAIN', bite: 1.25, note: 'Everything feeds, line slips' },
  { id: 'mist', name: 'Low Mist', icon: 'MIST', bite: 1.05, note: 'Dawn and dusk stretch' },
];

export const PHASES = [
  { id: 'dawn', name: 'Dawn', from: 5, sky: 0.25 },
  { id: 'day', name: 'Day', from: 8, sky: 1.0 },
  { id: 'dusk', name: 'Dusk', from: 17, sky: 0.45 },
  { id: 'night', name: 'Night', from: 20, sky: 0.08 },
];

export const QUESTS = [
  { id: 'q-catch6', text: 'Land 6 fish today', kind: 'catch', need: 6, pay: 25 },
  { id: 'q-catch10', text: 'Land 10 fish today', kind: 'catch', need: 10, pay: 45 },
  { id: 'q-earn80', text: 'Basket worth 80 coins', kind: 'earn', need: 80, pay: 30 },
  { id: 'q-earn160', text: 'Basket worth 160 coins', kind: 'earn', need: 160, pay: 55 },
  { id: 'q-perfect2', text: '2 PERFECT hooks', kind: 'perfect', need: 2, pay: 35 },
  { id: 'q-perfect4', text: '4 PERFECT hooks', kind: 'perfect', need: 4, pay: 65 },
  { id: 'q-rare1', text: 'Land a rare (★2+) fish', kind: 'rare', need: 1, pay: 40 },
  { id: 'q-rare2', text: 'Land 2 rare (★2+) fish', kind: 'rare', need: 2, pay: 75 },
  { id: 'q-big50', text: 'One fish over 50 cm', kind: 'big', need: 50, pay: 35 },
  { id: 'q-big80', text: 'One fish over 80 cm', kind: 'big', need: 80, pay: 70 },
  { id: 'q-night2', text: '2 fish after dark', kind: 'night', need: 2, pay: 40 },
  { id: 'q-species4', text: '4 different species', kind: 'species', need: 4, pay: 45 },
];

export const GOAL_COINS = 2500;
export const GOAL_DAYS = 7;
export const DAY_START = 5.5;   // 05:30
export const DAY_END = 22.5;    // 22:30, then the ledger closes
export const CAST_MINUTES = 45; // each cast moves the clock
