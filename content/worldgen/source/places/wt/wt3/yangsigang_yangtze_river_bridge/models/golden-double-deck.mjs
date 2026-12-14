/** The suspended two-level girder and its adjoining viaducts at Yangsigang. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  tower: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  truss: { graph: 'metal_painted', slot: 'trim', metallic: 0.37, roughness: 0.56 },
  cable: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.63 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.91 },
};
const amber = [0.88, 0.61, 0.171],
  gold = [0.88, 0.58, 0.133],
  cable = [0.79, 0.59, 0.23];
const asphalt = [0.19, 0.19, 0.185],
  walkway = [0.55, 0.53, 0.47],
  stone = [0.51, 0.51, 0.46];
const concrete = [0.68, 0.66, 0.57],
  paint = [0.78, 0.77, 0.71];
const mainHalf = 850,
  end = 1315,
  saddle = 236.85,
  sag = 188.9;
export const baseElevation = 12;
const roadY = (x) => 43.7 - 2.75 * Math.pow(x / mainHalf, 2);
const upperApproach = [
  [-1188, 34.15, -0.2, 13.2],
  [-1080, 36.9, -2.0, 13.6],
  [-965, 39.1, -1.0, 14.0],
  [-850, roadY(-850), 0, 17.15],
  [850, roadY(850), 0, 17.15],
  [925, 39.75, -0.9, 15.1],
  [1025, 37.95, -1.05, 14.6],
  [1138, 35.85, -0.85, 14.2],
  [1244, 33.8, -0.55, 13.65],
];
const lowerApproach = [
  [-895, 29.9, -0.65, 16.25],
  [-850, roadY(-850) - 10, 0, 16.25],
  [850, roadY(850) - 10, 0, 16.25],
  [925, 29.65, -0.55, 16.25],
  [1025, 27.9, -0.54, 16.0],
  [1139, 25.75, -0.55, 15.75],
];
const line = (a, b, count) =>
  Array.from({ length: count + 1 }, (_, i) => a + ((b - a) * i) / count);
function atStation(profile, x, subtract = 0) {
  if (Math.abs(x) < mainHalf) return [roadY(x) - subtract, 0, subtract === 0 ? 17.15 : 16.25];
  const i = profile.findIndex(([station]) => station >= x);
  if (i <= 0) return (i === 0 ? profile[0] : profile.at(-1)).slice(1);
  const [a, b] = [profile[i - 1], profile[i]],
    t = (x - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * t);
}
export const upperSection = (x) => atStation(upperApproach, x);
export const lowerSection = (x) => atStation(lowerApproach, x, 10);
export const upperLimits = [upperApproach[0][0], upperApproach.at(-1)[0]];
export const lowerLimits = [lowerApproach[0][0], lowerApproach.at(-1)[0]];
function cableY(x) {
  const gap = Math.abs(x);
  if (gap <= mainHalf) return saddle - sag + sag * Math.pow(x / mainHalf, 2);
  const q = (gap - mainHalf) / (end - mainHalf);
  return saddle + ((x < 0 ? 25.4 : 23.8) - saddle) * q - 6.1 * q * (1 - q);
}
function surface(out, key, vertices, color) {
  quad(out, key, vertices, normalFor(...vertices.slice(0, 3)), color);
}
function ribbon(out, key, a, b, section, edges, offset, thickness, color) {
  const at = (x, elevation, side) => {
    const [y, z, width] = section(x);
    return [x, y + elevation, z + edges(width)[side]];
  };
  const p = at(a, offset, 0),
    q = at(b, offset, 0),
    r = at(b, offset, 1),
    s = at(a, offset, 1);
  const p0 = at(a, offset - thickness, 0),
    q0 = at(b, offset - thickness, 0),
    r0 = at(b, offset - thickness, 1),
    s0 = at(a, offset - thickness, 1);
  surface(out, key, [s, r, q, p], color);
  if (!thickness) return;
  surface(out, key, [p0, q0, r0, s0], color);
  surface(out, key, [s0, r0, r, s], color);
  surface(out, key, [q0, p0, p, q], color);
}
const full = (width) => [-width, width];
function deck(out, tier, section, approach, lower) {
  const joints = [
    ...approach.filter(([x]) => x < -mainHalf).map((sample) => sample[0]),
    ...line(-mainHalf, mainHalf, [4, 10, 29][tier]),
    ...approach.filter(([x]) => x > mainHalf).map((sample) => sample[0]),
  ];
  for (let i = 1; i < joints.length; i++) {
    const [a, b] = [joints[i - 1], joints[i]],
      suspended = a >= -mainHalf && b <= mainHalf;
    const key = suspended ? 'truss' : 'foundation';
    ribbon(
      out,
      key,
      a,
      b,
      section,
      full,
      -0.06,
      suspended ? 1.23 : 1.55,
      suspended ? gold : concrete,
    );
    if (tier === 0) continue;
    const inside = lower ? 10.7 : 13.75;
    ribbon(
      out,
      'road',
      a,
      b,
      section,
      (w) => [-Math.min(w, inside), Math.min(w, inside)],
      0,
      0,
      asphalt,
    );
    for (const side of [-1, 1]) {
      const path = (w) =>
        side < 0 ? [-w, -w + (lower ? 1.5 : 2.3)] : [w - (lower ? 1.5 : 2.3), w];
      const raise = lower ? 0.2 : suspended ? 0.6 : 0.16;
      ribbon(out, 'road', a, b, section, path, raise, lower ? 0.2 : 0.4, walkway);
      const rail = (w) => (side < 0 ? [-w, -w + 0.2] : [w - 0.2, w]);
      ribbon(
        out,
        suspended ? 'truss' : 'foundation',
        a,
        b,
        section,
        rail,
        raise + 1.19,
        0.24,
        suspended ? gold : stone,
      );
      const cycleLane = () => (side < 0 ? [-13.53, -10.7] : [10.7, 13.53]);
      if (lower) ribbon(out, 'road', a, b, section, cycleLane, 0.06, 0, asphalt);
      if (!suspended) continue;
      const barrier = () =>
        side < 0 ? [-inside - 0.63, -inside + 0.05] : [inside - 0.05, inside + 0.63];
      ribbon(
        out,
        'foundation',
        a,
        b,
        section,
        barrier,
        lower ? 0.68 : 0.72,
        lower ? 0.68 : 0.72,
        concrete,
      );
      if (tier !== 2) continue;
      ribbon(out, 'truss', a, b, section, rail, raise + 0.6, 0.085, gold);
      for (const x of line(a, b, 5).slice(0, -1)) {
        const [y, z, w] = section(x),
          lateral = z + side * (w - 0.11),
          bottom = y + raise,
          top = bottom + 1.18;
        surface(
          out,
          'truss',
          [
            [x - 0.065, bottom, lateral],
            [x + 0.065, bottom, lateral],
            [x + 0.065, top, lateral],
            [x - 0.065, top, lateral],
          ],
          gold,
        );
        surface(
          out,
          'truss',
          [
            [x - 0.065, top, lateral],
            [x + 0.065, top, lateral],
            [x + 0.065, bottom, lateral],
            [x - 0.065, bottom, lateral],
          ],
          gold,
        );
      }
    }
    if (tier !== 2) continue;
    for (const z of [-6.95, -3.45, 0, 3.45, 6.95]) {
      const stripe = () => [z - 0.07, z + 0.07];
      if (z === 0) ribbon(out, 'road', a, b, section, stripe, 0.022, 0, paint);
      else
        for (let x = a + 1; x + 4 < b; x += 16)
          ribbon(out, 'road', x, x + 4, section, stripe, 0.022, 0, paint);
    }
  }
}
function mainTruss(out, tier) {
  const joints = line(-mainHalf, mainHalf, [6, 17, 50][tier]);
  for (const z of [-14, 14])
    for (let i = 1; i < joints.length; i++) {
      const a = joints[i - 1],
        b = joints[i],
        even = i % 2 === 0;
      const lower = -10,
        upper = -0.6;
      beam(
        out,
        'truss',
        [a, roadY(a) + (even ? upper : lower), z],
        [b, roadY(b) + (even ? lower : upper), z],
        tier === 0 ? 1.55 : 0.87,
        0.84,
        amber,
      );
      if (tier === 2 && even)
        beam(out, 'truss', [a, roadY(a) - 10.0, z], [a, roadY(a) - 0.54, z], 0.7, 0.64, gold);
    }
}
function cables(out, tier) {
  const n = [10, 25, 66][tier],
    outer = [3, 7, 15][tier];
  const xs = line(-end, -mainHalf, outer)
    .slice(0, -1)
    .concat(line(-mainHalf, mainHalf, n), line(mainHalf, end, outer).slice(1));
  for (const z of [-14, 14]) {
    tubePath(
      out,
      'cable',
      xs.map((x) => [x, cableY(x), z]),
      [0.88, 0.65, 0.544][tier],
      cable,
      [4, 5, 7][tier],
    );
    for (const x of line(-mainHalf, mainHalf, [8, 20, 48][tier]).slice(1, -1)) {
      tube(
        out,
        'cable',
        [x, roadY(x) - 0.18, z],
        [x, cableY(x), z],
        tier === 0 ? 0.52 : 0.23,
        cable,
        tier === 0 ? 3 : 4,
      );
    }
  }
}
function supports(out, tier) {
  for (const side of [-1, 1]) {
    const x = side * mainHalf,
      base = side < 0 ? 14.5 : 5.6;
    box(out, 'foundation', [x - 14, 0, -29], [x + 14, base, 29], stone);
    for (const z of [-14, 14]) {
      beam(out, 'tower', [x, base - 0.05, z * 1.28], [x, saddle + 6.05, z], 11.85, 10.7, amber);
      if (tier > 0)
        box(
          out,
          'tower',
          [x - 5.2, saddle - 8.0, z - 4.6],
          [x + 5.2, saddle + 6.05, z + 4.6],
          gold,
        );
    }
    box(out, 'tower', [x - 5.7, saddle - 46.4, -13.1], [x + 5.7, saddle - 36.3, 13.1], amber);
    box(out, 'tower', [x - 6.1, roadY(x) - 14.6, -16.7], [x + 6.1, roadY(x) - 10.3, 16.7], amber);
    box(out, 'tower', [x - 5.0, saddle - 2.0, -13.5], [x + 5.0, saddle + 1.7, 13.5], gold);
  }
  const west = tier === 0 ? [-1120, -985] : [-1160, -1110, -1057, -1006, -955, -901];
  const east = tier === 0 ? [1010, 1160] : [912, 962, 1013, 1065, 1122, 1178, 1224];
  for (const x of [...west, ...east]) {
    const lower = x >= lowerLimits[0] && x <= lowerLimits[1];
    const [upper, z] = upperSection(x),
      bottom = lower ? lowerSection(x)[0] : upper;
    const base = x < 0 ? 10 : x < 1050 ? 1.5 : 6;
    box(out, 'foundation', [x - 2.6, base, z - 8], [x + 2.6, bottom - 0.89, z + 8], concrete);
    if (lower)
      for (const side of [-1, 1]) {
        const q = z + side * 10.6;
        box(
          out,
          'foundation',
          [x - 2.8, bottom - 1.6, q - 1.8],
          [x + 2.8, upper - 0.95, q + 1.8],
          concrete,
        );
      }
  }
  for (const x of [-end, end]) {
    for (const z of [-14, 14]) {
      box(out, 'foundation', [x - 14, 10, z - 12], [x + 14, x < 0 ? 24.5 : 22.9, z + 12], stone);
      box(
        out,
        'tower',
        [x - 5, x < 0 ? 23.2 : 21.6, z - 4],
        [x + 5, x < 0 ? 25.55 : 23.95, z + 4],
        concrete,
      );
    }
  }
}
function build(out, tier) {
  deck(out, tier, upperSection, upperApproach, false);
  deck(out, tier, lowerSection, lowerApproach, true);
  mainTruss(out, tier);
  cables(out, tier);
  supports(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
