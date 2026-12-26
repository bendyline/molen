/** The suspended two-level girder and its adjoining viaducts at Yangsigang. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  tower: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  truss: { graph: 'metal_painted', slot: 'trim', metallic: 0.37, roughness: 0.56 },
  cable: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.63 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.91 },
};
// Linear colours. The open photographs show saturated gold steel, deck edges and tower feet, much paler legs above the
// road, off-white cables, grey hangers and grey concrete viaducts away from the river.
const gold = [0.78, 0.43, 0.085],
  cream = [0.9, 0.63, 0.36],
  cable = [0.7, 0.62, 0.52],
  hanger = [0.36, 0.39, 0.41];
const asphalt = [0.19, 0.19, 0.185],
  walkway = [0.55, 0.53, 0.47],
  soffit = [0.45, 0.46, 0.45],
  pad = [0.27, 0.105, 0.05];
const concrete = [0.55, 0.55, 0.52],
  anchorage = [0.72, 0.72, 0.68],
  paint = [0.78, 0.77, 0.71];
const roadY = (x) => 43.7 - 2.75 * Math.pow(x / 850, 2);
const mainHalf = 850,
  end = 1315,
  saddle = 236.85,
  sag = 188.9,
  anchorCable = 28;
// Published: 28 m between truss planes. The legs stand on the cable planes at the saddle and lean out to the road level.
const crest = saddle + 6.05,
  footZ = 21.8;
const legAt = (y) => {
  const k = Math.min(1, (crest - y) / (crest - roadY(mainHalf)));
  return { z: 14 + (footZ - 14) * k, x: 3.75 + 2.5 * k, half: 3 + 1.5 * k };
};
export const baseElevation = 12;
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
  return saddle + (anchorCable - saddle) * q - 6.1 * q * (1 - q);
}
function surface(out, key, vertices, color) {
  quad(out, key, vertices, normalFor(...vertices.slice(0, 3)), color);
}
/** A strip along the deck: its top (unless covered), and with a thickness its two sides and (unless hidden) its underside. */
function ribbon(out, key, a, b, section, edges, offset, thickness, color, under = color, top = true) {
  const at = (x, elevation, side) => {
    const [y, z, width] = section(x);
    return [x, y + elevation, z + edges(width)[side]];
  };
  const p = at(a, offset, 0),
    q = at(b, offset, 0),
    r = at(b, offset, 1),
    s = at(a, offset, 1);
  if (top) surface(out, key, [s, r, q, p], color);
  if (!thickness) return;
  const p0 = at(a, offset - thickness, 0),
    q0 = at(b, offset - thickness, 0),
    r0 = at(b, offset - thickness, 1),
    s0 = at(a, offset - thickness, 1);
  if (under) surface(out, key, [p0, q0, r0, s0], under);
  surface(out, key, [s0, r0, r, s], color);
  surface(out, key, [q0, p0, p, q], color);
}
const full = (width) => [-width, width];
// The first viaduct spans beside each tower are painted like the bridge; the photographs show grey concrete beyond.
const golden = (x) => x > -970 && x < 1030;
function deck(out, tier, section, approach, lower) {
  const joints = [
    ...approach.filter(([x]) => x < -mainHalf).map((sample) => sample[0]),
    ...line(-mainHalf, mainHalf, [4, 10, 29][tier]),
    ...approach.filter(([x]) => x > mainHalf).map((sample) => sample[0]),
  ];
  for (let i = 1; i < joints.length; i++) {
    const [a, b] = [joints[i - 1], joints[i]],
      suspended = a >= -mainHalf && b <= mainHalf,
      painted = golden((a + b) / 2),
      edge = painted ? gold : concrete;
    const key = suspended ? 'truss' : 'foundation';
    // The asphalt is the only top: a painted slab a few centimetres under it would flicker through from afar.
    ribbon(out, key, a, b, section, full, 0, suspended ? 1.29 : 1.61, edge, soffit, false);
    ribbon(out, 'road', a, b, section, full, 0, 0, asphalt);
    if (tier === 0) continue;
    const inside = lower ? 10.7 : 13.75;
    for (const side of [-1, 1]) {
      const path = (w) =>
        side < 0 ? [-w, -w + (lower ? 1.5 : 2.3)] : [w - (lower ? 1.5 : 2.3), w];
      const raise = lower ? 0.2 : suspended ? 0.6 : 0.16;
      ribbon(out, 'road', a, b, section, path, raise, raise, walkway, null);
      // The railing stands on the walk's outer edge and reads as one gold band.
      const rail = (w) => (side < 0 ? [-w, -w + 0.2] : [w - 0.2, w]);
      ribbon(out, key, a, b, section, rail, raise + 1.19, 1.19, edge, null);
      if (!suspended || tier === 1) continue;
      const barrier = () =>
        side < 0 ? [-inside - 0.63, -inside + 0.05] : [inside - 0.05, inside + 0.63];
      const rise = lower ? 0.68 : 0.72;
      ribbon(out, 'foundation', a, b, section, barrier, rise, rise, concrete, null);
    }
    if (tier !== 2) continue;
    for (const z of [-6.95, -3.45, 0, 3.45, 6.95]) {
      const stripe = () => [z - 0.07, z + 0.07];
      if (z === 0) ribbon(out, 'road', a, b, section, stripe, 0.04, 0, paint);
      else
        for (let x = a + 1; x + 6 < b; x += 24)
          ribbon(out, 'road', x, x + 6, section, stripe, 0.04, 0, paint);
    }
  }
}
/** A flat steel member of the truss: its broad faces (+1 towards +Z) and its two narrow sides when asked for. */
function member(out, a, b, width, depth, color, sides, faces = [-1, 1]) {
  const along = [b[0] - a[0], b[1] - a[1]],
    size = Math.hypot(...along),
    n = [(-along[1] / size) * (width / 2), (along[0] / size) * (width / 2)];
  const at = (p, s, d) => [p[0] + n[0] * s, p[1] + n[1] * s, p[2] + d];
  for (const d of faces.map((f) => (f * depth) / 2)) {
    const face = [at(a, -1, d), at(b, -1, d), at(b, 1, d), at(a, 1, d)];
    surface(out, 'truss', normalFor(...face.slice(0, 3))[2] * d > 0 ? face : face.reverse(), color);
  }
  if (!sides) return;
  for (const s of [-1, 1]) {
    const h = depth / 2,
      face = [at(a, s, -h), at(b, s, -h), at(b, s, h), at(a, s, h)],
      m = normalFor(...face.slice(0, 3));
    surface(out, 'truss', (m[0] * n[0] + m[1] * n[1]) * s > 0 ? face : face.reverse(), color);
  }
}
// Warren truss, 10 m deep: 94 panels of 18.1 m with a post at every node. The far levels keep the
// outward faces only, and the farthest one fewer, larger triangles.
function mainTruss(out, tier) {
  const joints = line(-mainHalf, mainHalf, [40, 188, 188][tier]);
  for (const z of [-14, 14])
    for (let i = 0; i < joints.length; i++) {
      const b = joints[i],
        even = i % 2 === 0;
      if (tier === 2)
        member(out, [b, roadY(b) - 10.06, z], [b, roadY(b) - 1.29, z], 0.5, 0.5, gold, true);
      if (i === 0) continue;
      const a = joints[i - 1];
      member(
        out,
        [a, roadY(a) + (even ? -1.2 : -10.1), z],
        [b, roadY(b) + (even ? -10.1 : -1.2), z],
        [2.6, 1.15, 0.9][tier],
        0.8,
        gold,
        tier === 2,
        tier === 2 ? [-1, 1] : [Math.sign(z)],
      );
    }
}
/** A three-sided rod without end faces: both ends stand inside other parts. */
function rod(out, key, a, b, radius, color) {
  const at = (p, i) => {
    const t = (i / 3) * Math.PI * 2;
    return [p[0] + radius * Math.sin(t), p[1], p[2] + radius * Math.cos(t)];
  };
  for (let i = 0; i < 3; i++) surface(out, key, [at(a, i), at(a, i + 1), at(b, i + 1), at(b, i)], color);
}
function cables(out, tier) {
  const n = [12, 26, 66][tier],
    outer = [2, 6, 12][tier];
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
      [3, 4, 6][tier],
    );
    // One pair of ropes at every truss panel, 18 m apart; fewer and thicker farther away.
    for (const x of line(-mainHalf, mainHalf, [10, 31, 94][tier]).slice(1, -1))
      rod(
        out,
        'cable',
        [x, roadY(x) - 0.3, z],
        [x, cableY(x), z],
        [0.6, 0.32, 0.2][tier],
        hanger,
      );
  }
}
/** One lofted leg section with cut corners (plain corners in the far level). Rings are [y, centre z, half x, half z]. */
function legPart(out, tier, x, side, rings, color, cap = false) {
  loft(
    out,
    'tower',
    rings.map(([y, z, hx, hz]) => {
      const c = tier === 0 ? 0 : 0.42 * Math.min(hx, hz);
      const corners =
        tier === 0
          ? [
              [-hx, -hz],
              [-hx, hz],
              [hx, hz],
              [hx, -hz],
            ]
          : [
              [-hx, -hz + c],
              [-hx, hz - c],
              [-hx + c, hz],
              [hx - c, hz],
              [hx, hz - c],
              [hx, -hz + c],
              [hx - c, -hz],
              [-hx + c, -hz],
            ];
      return corners.map(([u, v]) => [x + u, y, side * z + v]);
    }),
    color,
    { cap },
  );
}
function supports(out, tier) {
  for (const s of [-1, 1]) {
    const x = s * mainHalf,
      base = s < 0 ? 14.5 : 5.6,
      belt = roadY(x) + 0.5;
    for (const side of [-1, 1]) {
      const low = legAt(belt),
        cap = legAt(crest - 3.6);
      // Two separate red-brown footings stand just above the river; on the west bank they lie below the ground.
      const corners =
        tier === 0
          ? [
              [-10, -7.2],
              [-10, 7.2],
              [10, 7.2],
              [10, -7.2],
            ]
          : [
              [-10, -4],
              [-10, 4],
              [-7, 7.2],
              [7, 7.2],
              [10, 4],
              [10, -4],
              [7, -7.2],
              [-7, -7.2],
            ];
      const foot = [0, base].map((y) => corners.map(([u, v]) => [x + u, y, side * footZ + v]));
      loft(out, 'foundation', foot, pad);
      legPart(
        out,
        tier,
        x,
        side,
        [
          [base - 0.05, footZ, 7.75, 5.75],
          [belt, footZ, low.x, low.half],
        ],
        gold,
      );
      legPart(
        out,
        tier,
        x,
        side,
        [
          [belt, low.z, low.x, low.half],
          [crest - 3.6, cap.z, cap.x, cap.half],
        ],
        cream,
      );
      legPart(
        out,
        tier,
        x,
        side,
        [
          [crest - 3.6, cap.z, cap.x + 0.35, cap.half + 0.35],
          [crest, 14, 3.9, 3.2],
        ],
        gold,
        true,
      );
      if (tier > 0)
        legPart(
          out,
          tier,
          x,
          side,
          [
            [belt - 0.9, footZ, low.x + 0.55, low.half + 0.4],
            [belt + 0.5, footZ, low.x + 0.55, low.half + 0.4],
          ],
          gold,
          true,
        );
    }
    // Three cross beams, at the heights measured in the photograph: the crest, 40 percent down, and below the road.
    box(out, 'tower', [x - 2.6, crest - 15.6, -11.8], [x + 2.6, crest - 2.7, 11.8], cream);
    box(out, 'tower', [x - 2.8, 142.4, -14.3], [x + 2.8, 153.8, 14.3], cream);
    box(out, 'tower', [x - 4.6, roadY(x) - 16.4, -17.6], [x + 4.6, roadY(x) - 11.4, 17.6], gold);
  }
  const west = tier === 0 ? [-1120, -985] : [-1160, -1110, -1055, -988, -944, -901];
  const east = tier === 0 ? [1010, 1160] : [912, 962, 1013, 1065, 1122, 1178, 1224];
  for (const x of [...west, ...east]) {
    const lower = x >= lowerLimits[0] && x <= lowerLimits[1],
      [upper, z, width] = upperSection(x),
      base = x < 0 ? 10 : x < 1050 ? 1.5 : 6,
      color = golden(x) ? gold : concrete;
    // A column's ends stand in the ground and in the beam above, so it has four sides and no end faces.
    const column = (q, half, top) =>
      loft(
        out,
        'foundation',
        [base, top].map((y) => [
          [x - half, y, q - half],
          [x - half, y, q + half],
          [x + half, y, q + half],
          [x + half, y, q - half],
        ]),
        color,
        { cap: top > upper - 1 },
      );
    if (tier === 0) {
      for (const side of [-1, 1]) column(z + side * (width - 4), 2, upper - 1.6);
      continue;
    }
    if (!lower) {
      // Beyond the lower road a cap beam on two columns carries the upper viaduct.
      for (const side of [-1, 1]) column(z + side * (width - 4), 1.7, upper - 3.2);
      box(
        out,
        'foundation',
        [x - 1.9, upper - 3.3, z - width + 1.2],
        [x + 1.9, upper - 1.58, z + width - 1.2],
        color,
      );
      continue;
    }
    // Beside the river an outer column passes the lower road and reaches the upper one with a short bracket.
    const [deckY, lowerZ, lowerWidth] = lowerSection(x);
    for (const side of [-1, 1]) {
      const q = lowerZ + side * (lowerWidth + 1.8);
      column(q, 1.6, upper - 0.7);
      const near = z + side * (width - 1.5),
        lo = Math.min(near, q),
        hi = Math.max(near, q);
      box(out, 'foundation', [x - 1.3, upper - 3.1, lo], [x + 1.3, upper - 1.58, hi], color);
      if (tier === 2) column(lowerZ + side * 6, 1.6, deckY - 2.6);
    }
    box(
      out,
      'foundation',
      [x - 1.4, deckY - 3.6, lowerZ - lowerWidth - 0.6],
      [x + 1.4, deckY - 1.58, lowerZ + lowerWidth + 0.6],
      color,
    );
  }
  // White anchorages outside the viaduct: steep towards the river, a long slope behind.
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      const ring = ([x0, x1, y0, y1, z0, z1]) =>
        [
          [x0, y0, z0],
          [x1, y1, z0],
          [x1, y1, z1],
          [x0, y0, z1],
        ].map(([u, y, v]) => [s * u, y, side * v]);
      const rings = [ring([1293, 1329, 10, 10, 11, 26]), ring([1304, 1329, 31, 21.5, 12.6, 19.5])];
      loft(out, 'foundation', s * side > 0 ? rings.map((r) => [...r].reverse()) : rings, anchorage);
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
