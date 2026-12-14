// TIDEBACK data forge: 144 species, 72 spots, 24 lures, 36 gear — all procedural.
export const FAMILIES = [
  ['Koi', '#c93b2e', 1.0], ['Bream', '#2e6f8e', 0.8], ['Pike', '#3f7a4e', 1.6],
  ['Eel', '#5b4a8a', 1.3], ['Perch', '#d98a2b', 0.9], ['Sturgeon', '#4a4a52', 2.6],
  ['Trout', '#b0526b', 1.1], ['Catfish', '#6b543a', 1.9], ['Mullet', '#7a9a3a', 0.7],
  ['Ray', '#35566e', 2.2], ['Gar', '#8a6d2e', 1.8], ['Moonfish', '#c9c2a8', 3.2],
];
const PREFIX = ['Amber', 'Brine', 'Cinder', 'Dusk', 'Ember', 'Frost', 'Gilt', 'Harbor', 'Iron', 'Jade', 'Kelp', 'Lunar'];
const MARK = ['banded', 'spotted', 'striped', 'crested', 'glass', 'saddle', 'ribbon', 'thorn', 'mirror', 'velvet', 'copper', 'pale'];

export function forgeSpecies144() {
  const out = [];
  FAMILIES.forEach(([fam, color, power], fi) => {
    for (let i = 0; i < 12; i++) {
      const tier = 1 + ((fi * 12 + i) % 6);
      out.push({
        id: fi * 12 + i, name: `${PREFIX[(fi + i) % 12]} ${MARK[i]} ${fam}`,
        family: fam, color, tier,
        weightKg: +(0.3 * tier * power * (1 + i * 0.13)).toFixed(1),
        value: Math.round(4 * tier * power * (1 + i * 0.22)),
        fight: +(power * (0.7 + tier * 0.16)).toFixed(2),
        tidePull: 1 + Math.floor(tier / 2),
      });
    }
  });
  return out;
}

const HARBORS = ['Saltmarsh', 'Copper Bay', 'Gullmarket Pier', 'Netmenders Row', 'Lowtide Steps', 'Brineworks',
  'Paper Harbor', 'Stonefish Dock', 'Mudflat Row', 'Canal Mouth', 'Widow Quay', 'Moonpool'];
const SPOT_KIND = ['Shallows', 'Channel', 'Reeds', 'Wreck', 'Steps', 'Deep Pool'];

export function generateSpots72() {
  const out = [];
  HARBORS.forEach((h, hi) => {
    SPOT_KIND.forEach((k, si) => {
      out.push({
        id: hi * 6 + si, name: `${h} ${k}`, harbor: h, kind: k,
        depth: 1 + si, tideSafe: 3 + ((hi + si) % 6),
        rich: 1 + ((hi * 7 + si * 3) % 5),
        hue: (hi * 29 + si * 11) % 360,
      });
    });
  });
  return out;
}

const LURE_BASE = ['Bone Spoon', 'Copper Minnow', 'Reed Popper', 'Glass Shrimp', 'Iron Jig', 'Silk Fly',
  'Shell Spinner', 'Tar Plug', 'Pearl Bead', 'Crab Softbait', 'Moon Spoon', 'Brine Worm'];
export function forgeLures24() {
  return LURE_BASE.flatMap((b, i) => [0, 1].map(v => ({
    id: i * 2 + v, name: v ? `${b} +` : b, cost: 12 + i * 9 + v * 40,
    bite: 1 + i * 0.06 + v * 0.35, rare: 1 + (i % 4) * 0.2 + v * 0.5,
  })));
}

const GEAR_BASE = ['Braided Line', 'Split-Cane Rod', 'Cork Grip', 'Brass Reel', 'Waxed Boots', 'Tide Chart',
  'Gaff Hook', 'Creel Basket', 'Storm Lantern', 'Lead Weights', 'Silk Leader', 'Harbor Permit'];
export function forgeGear36() {
  return GEAR_BASE.flatMap((b, i) => [0, 1, 2].map(v => ({
    id: i * 3 + v, name: `${b} ${['I', 'II', 'III'][v]}`, cost: 20 + i * 11 + v * 55,
    power: 1 + v * 0.3 + (i % 3) * 0.08,
  })));
}

export const SEASONS = ['First Thaw', 'Gull Return', 'Long Light', 'Brine Heat', 'Harvest Run', 'Storm Month', 'First Frost', 'Deep Quiet'];
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
