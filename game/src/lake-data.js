// lake-data.js — the lake itself: fishing spots, the hours of the day,
// the fish that live here, and the gear the pier shop sells. Pure data;
// every rule that uses it lives in fishing-state.js.

// The pier stands at the left; a cast lands somewhere along the water.
// Each spot is a band of that water with its own depth and its own fish.
export const SPOTS = [
  {
    id: 'reeds', name: 'Reed Shallows', key: '1',
    castBand: [0.30, 0.52], depth: 0.35,
    blurb: 'Warm, weedy, close in. Perch country.',
  },
  {
    id: 'wreck', name: 'Sunken Wreck', key: '2',
    castBand: [0.52, 0.74], depth: 0.62,
    blurb: 'Old timbers mid-lake. Pike hide in the ribs.',
  },
  {
    id: 'channel', name: 'Deep Channel', key: '3',
    castBand: [0.74, 0.97], depth: 0.92,
    blurb: 'Cold and dark. Big fish, long casts.',
  },
];

// One cast costs one hour. The light, and which fish feed, follow the hour.
export const DAY_HOURS = [
  { hour: 5,  label: '05:00 dawn',  sky: ['#2c3e63', '#e8906f'], sun: 0.16, mood: 'dawn' },
  { hour: 7,  label: '07:00 morning', sky: ['#7db8d9', '#f6d9a0'], sun: 0.34, mood: 'day' },
  { hour: 10, label: '10:00 late morning', sky: ['#6fb3dd', '#cfe8ef'], sun: 0.58, mood: 'day' },
  { hour: 13, label: '13:00 midday', sky: ['#5ea9d8', '#d8eef2'], sun: 0.80, mood: 'day' },
  { hour: 16, label: '16:00 afternoon', sky: ['#6aa8cf', '#f2cf9a'], sun: 0.62, mood: 'day' },
  { hour: 18, label: '18:00 dusk',  sky: ['#3d4470', '#f09a5c'], sun: 0.22, mood: 'dusk' },
  { hour: 20, label: '20:00 nightfall', sky: ['#16233f', '#3d4a6b'], sun: 0.05, mood: 'night' },
  { hour: 22, label: '22:00 night', sky: ['#0d1830', '#26365a'], sun: 0.0, mood: 'night' },
];

// weight[spot] = how likely the species is there; feeds[mood] scales it by
// the hour. fight is how hard it runs on the reel; value is coins per kilo.
export const SPECIES = [
  {
    id: 'perch', name: 'Sun Perch', shape: 'disc',
    body: '#e8873a', belly: '#f7c873', fin: '#c45f22', stripe: '#8a4a1d',
    lengthCm: [14, 26], fight: 0.35, coinsPerKg: 9,
    weight: { reeds: 10, wreck: 3, channel: 0 },
    feeds: { dawn: 1.2, day: 1.4, dusk: 0.8, night: 0.1 },
    note: 'A round orange coin of a fish, barred in brown.',
  },
  {
    id: 'minnow', name: 'Glass Minnow', shape: 'slim',
    body: '#b9d4d8', belly: '#eef6f4', fin: '#7fa8b0', stripe: '#5d8894',
    lengthCm: [7, 12], fight: 0.15, coinsPerKg: 6,
    weight: { reeds: 7, wreck: 5, channel: 2 },
    feeds: { dawn: 1.3, day: 1.0, dusk: 1.3, night: 0.4 },
    note: 'Silver and see-through; the lake in miniature.',
  },
  {
    id: 'carp', name: 'Copper Carp', shape: 'deep',
    body: '#a86a35', belly: '#d9a05f', fin: '#7d4c22', stripe: '#6e421e',
    lengthCm: [30, 55], fight: 0.65, coinsPerKg: 12,
    weight: { reeds: 4, wreck: 5, channel: 3 },
    feeds: { dawn: 1.4, day: 0.8, dusk: 1.4, night: 0.6 },
    note: 'Bronze scales, whiskered mouth, slow heavy runs.',
  },
  {
    id: 'pike', name: 'Reed Pike', shape: 'long',
    body: '#4d7a4a', belly: '#cfe0b8', fin: '#37592f', stripe: '#d8e6b0',
    lengthCm: [45, 85], fight: 0.9, coinsPerKg: 18,
    weight: { reeds: 2, wreck: 8, channel: 4 },
    feeds: { dawn: 1.5, day: 0.7, dusk: 1.5, night: 0.3 },
    note: 'A green torpedo with a duckbill jaw. Ambushes at the wreck.',
  },
  {
    id: 'trout', name: 'Moon Trout', shape: 'trout',
    body: '#7d9fc4', belly: '#e8eef2', fin: '#5a7ba3', stripe: '#e88ca0',
    lengthCm: [28, 48], fight: 0.8, coinsPerKg: 22,
    weight: { reeds: 0, wreck: 3, channel: 7 },
    feeds: { dawn: 1.6, day: 0.4, dusk: 1.8, night: 0.8 },
    note: 'Blue-silver with a rose flank stripe. Feeds at first and last light.',
  },
  {
    id: 'catfish', name: 'Lantern Catfish', shape: 'cat',
    body: '#3c4457', belly: '#8b93a5', fin: '#2b3140', stripe: '#f2c14e',
    lengthCm: [50, 95], fight: 1.1, coinsPerKg: 26,
    weight: { reeds: 0, wreck: 2, channel: 6 },
    feeds: { dawn: 0.4, day: 0.05, dusk: 1.0, night: 2.2 },
    note: 'Whiskers like lantern wires; only stirs after dark.',
  },
];

// Gear changes the cast itself, not just a number: a longer rod throws
// further with a steadier power needle, better bait shortens the wait and
// tempts rarer fish, stronger line widens the safe tension band.
export const RODS = [
  { id: 'hazel', name: 'Hazel Switch', price: 0, reach: 0.78, steady: 0.55, blurb: 'Short and wobbly.' },
  { id: 'ash', name: 'Ash Pier Rod', price: 45, reach: 0.92, steady: 0.8, blurb: 'Reaches the wreck easily.' },
  { id: 'carbon', name: 'Carbon Long Rod', price: 120, reach: 1.05, steady: 1.0, blurb: 'Owns the deep channel.' },
];
export const BAITS = [
  { id: 'crumb', name: 'Bread Crumb', price: 0, waitScale: 1.25, rareScale: 0.7, blurb: 'Whatever is in the tin.' },
  { id: 'worm', name: 'Garden Worm', price: 30, waitScale: 0.9, rareScale: 1.0, blurb: 'Honest bait. Everything eats it.' },
  { id: 'spinner', name: 'Copper Spinner', price: 85, waitScale: 0.75, rareScale: 1.6, blurb: 'Flashes like a wounded minnow.' },
];
export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, safeBand: 0.42, blurb: 'Snaps if you bully it.' },
  { id: 'mono', name: 'Mono Line', price: 35, safeBand: 0.58, blurb: 'Forgives a heavy hand.' },
  { id: 'braid', name: 'Braided Line', price: 95, safeBand: 0.74, blurb: 'Hauls catfish up the steps.' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}
export function spotById(id) {
  return SPOTS.find((s) => s.id === id);
}
