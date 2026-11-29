import { tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import layout from '../stone-layout.json' with { type: 'json' };

export const surfaces = {
  laterite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: .98 },
  patina: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: .99 },
};
const ironstone = [.219, .125, .081], oxidized = [.274, .163, .103];
const random = seed => ((167 * seed + 193 * (seed % 53) + 751) % 4093) / 4092;
const tone = (base, t) => base.map(x => x * t);
const choose = (list, n) => list.length <= n ? list
  : Array.from({ length: n }, (_, i) => list[Math.floor(list.length * i / n)]);

function dimensions(point) {
  const { key, large, stocky, state } = point;
  const fallen = state === 'fallen', fragment = state === 'fragment';
  const h = (large ? 1.16 : stocky ? .75 : .96) * (.69 + .66 * random(key + 67));
  const w = (large ? .56 : stocky ? .54 : .37) * (.79 + .37 * random(key + 109));
  return {
    height: h * (fallen ? .34 : fragment ? .55 : 1),
    width: w * (fallen ? 1.63 : 1),
    depth: w * (fallen ? .92 : .73 + .31 * random(key + 11)),
    rotation: random(key + 71) * Math.PI * 2,
    lean: (random(key + 27) - .44) * (fallen ? .18 : h * .67),
  };
}

function addMonolith(out, point, level, detailed) {
  const { x, z, ground, key } = point;
  const { height, width, depth, rotation, lean } = dimensions(point);
  const count = [3,4,detailed ? 6 : 5,8][level];
  const first = [-.24, .97], last = [height, .81 + .14 * random(key + 413)];
  let profile = [first, last];
  if (level === 3) profile = [first, [height * .24, 1], [height * .80, .97], last];
  if (level === 2 && detailed) profile = [first, [height * .75, .98], last];
  const dark = random(key + 101) > .23;
  const slot = dark ? 'laterite' : 'patina';
  const color = tone(dark ? ironstone : oxidized, .75 + .57 * random(key + 63));
  const row = profile.map(([y, size], j) => Array.from({ length: count }, (_, i) => {
    const angle = 2 * Math.PI * (i + .5) / count;
    const drift = j ? lean * j / (profile.length - 1) : 0;
    const radial = size * (.95 + random(key + i * 163 + j * 151) * .11);
    const dx = width * Math.cos(angle) * radial * .5 + drift;
    const dz = depth * Math.sin(angle) * radial * .5;
    const chip = level >= 2 && j ? (random(key + i * 131 + j * 67) - .65) * Math.min(.083, height * .14) : 0;
    return [
      x + dx * Math.cos(rotation) - dz * Math.sin(rotation),
      ground + y + chip,
      z + dx * Math.sin(rotation) + dz * Math.cos(rotation),
    ];
  }));
  for (let j = 0; j < row.length - 1; j++) {
    const low = row[j], high = row[j + 1];
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      const c = tone(color, .83 + .24 * random(key + i * 107 + j * 57));
      if (level === 3 && j > 0 && i % 3 === 0) {
        const p = [low[k], low[i], high[i], high[k]];
        const m = p[0].map((_, d) => p.reduce((total, q) => total + q[d] / p.length, 0));
        const direction = (i + 1) * 2 * Math.PI / count + rotation;
        m[0] += .021 * Math.cos(direction);
        m[2] += .021 * Math.sin(direction);
        for (let n = 0; n < 4; n++)
          tri(out, slot, p[n], p[(n + 1) % 4], m, tone(c, .93 + .13 * random(key + i * 53 + n * 11)));
      } else {
        tri(out, slot, low[k], low[i], high[i], c);
        tri(out, slot, low[k], high[i], high[k], c);
      }
    }
  }
  const top = row.at(-1);
  const ridge = top[0].map((_, d) => top.reduce((total, p) => total + p[d] / top.length, 0));
  ridge[1] += level >= 2 ? .028 : .005;
  for (let i = 0; i < count; i++) {
    tri(out, slot, ridge, top[(i + 1) % count], top[i], tone(color, .89 + .21 * random(key + i * 103)));
  }
}

function selected(group, level) {
  if (level >= 2) return group.stones;
  if (!group.double) return choose(group.stones, level === 0 ? 2 : 5);
  return [0,1,2].flatMap((band) => choose(group.stones.filter(p => p.band === band),
    (level === 0 ? [5,3,2] : [12,8,2])[band]));
}
function build(out, level) {
  for (const group of layout.samples) {
    const detailed = group.double || group.number === 25 || group.number === 39;
    for (const point of selected(group, level)) addMonolith(out, point, level, detailed);
  }
}
export const buildSkyline = out => build(out, 0);
export const buildDistrict = out => build(out, 1);
export const buildStreet = out => build(out, 2);
export const buildCloseup = out => build(out, 3);
export const buildMaster = buildCloseup;
