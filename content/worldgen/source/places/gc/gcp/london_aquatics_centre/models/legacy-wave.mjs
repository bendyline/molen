/** Double-curvature legacy roof and glazed infill at the London Aquatics Centre. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import grade from '../site-grade-grid.json' with { type: 'json' };
import surveyedRoof from '../site-roof-profile.json' with { type: 'json' };

export const surfaces = {
  metal: { graph: 'metal_painted', slot: 'roof', metallic: 0.42, roughness: 0.55 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.22, roughness: 0.64 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  timber: {
    localRef: 'palette:#ffffff',
    name: 'warm slatted timber soffit',
    slot: 'roof',
    metallic: 0,
    roughness: 0.77,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'post-Games glazing',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.27,
  },
  canopy: {
    localRef: 'palette:#ffffff',
    name: 'elevated planter foliage',
    slot: 'trim',
    metallic: 0,
    roughness: 0.95,
  },
};
const silver = [0.68, 0.69, 0.65],
  hem = [0.62, 0.65, 0.65],
  glass = [0.13, 0.27, 0.31],
  timber = [0.32, 0.28, 0.255]; // weathered to a dark grey brown
const recess = [0.13, 0.13, 0.135];
const concrete = [0.55, 0.56, 0.51],
  white = [0.77, 0.79, 0.75];
const terraceStone = [0.54, 0.51, 0.46];
const terraceSoil = [0.26, 0.23, 0.17];
const leaf = [0.21, 0.25, 0.15];
const tint = (rgb, f) => rgb.map((a) => a * f);
// Surveyed cross sections record each station's real footprint edges and crown profile.
const profile = surveyedRoof.sections;
function dimensions(z) {
  const j = profile.findIndex((row) => row[0] >= z);
  if (j < 0) return profile.at(-1).slice(1);
  if (j === 0) return profile[0].slice(1);
  const a = profile[j - 1],
    b = profile[j],
    before = profile[Math.max(0, j - 2)],
    after = profile[Math.min(profile.length - 1, j + 1)];
  const t = (z - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((item, k) => {
    const i = k + 1;
    const slopeA = ((b[i] - before[i]) / (b[0] - before[0])) * (b[0] - a[0]);
    const slopeB = ((after[i] - a[i]) / (after[0] - a[0])) * (b[0] - a[0]);
    const h = t * t * (3 - 2 * t);
    const blended =
      item + (b[i] - item) * h + slopeA * t * (1 - t) * (1 - t) - slopeB * t * t * (1 - t);
    return Math.min(Math.max(blended, Math.min(item, b[i])), Math.max(item, b[i]));
  });
}
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function roofPoint(z, t) {
  const [left, right, ...heights] = dimensions(z);
  const across = (t + 1) * 0.5;
  const span = across * (heights.length - 1);
  const i = Math.min(heights.length - 2, Math.floor(span));
  const along = span - i;
  const y = heights[i] + along * (heights[i + 1] - heights[i]);
  return [left + (right - left) * across, y, z];
}
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const between = (table, z) => {
  const k = Math.min(table.length - 1, Math.max(1, table.findIndex((row) => row[0] >= z)));
  const [a, b] = [table[k - 1], table[k]];
  const t = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0])));
  return a[1] + (b[1] - a[1]) * t;
};

/**
 * Head of the glass along the hall, scaled in a photograph from the river: an arch that starts at the
 * deck beside the two landings of the roof at the bridge end and runs out at the other tip.
 */
const HEAD = [
  [-72, 5],
  [-68, 11.4],
  [-60, 16.4],
  [-50, 19.6],
  [-40, 21],
  [-25, 21.6],
  [-10, 22.6],
  [2, 23.2],
  [12, 22.8],
  [25, 21.4],
  [34, 18.6],
  [42, 14],
  [47, 8.02],
  [62, 8.02],
];
const RIM = 0.67;
const TUCK = 0.4; // the timber starts behind the metal rim
const LAP = 0.06; // and just inside it
const [TIP, BRIDGE] = [-72, 62];

// Towards both ends the ribs fan out: a rib with its foot at z starts further out at the rim.
const FAN = { bridge: 15.8 / BRIDGE ** 2, tip: 6.6 / TIP ** 2 };
const rimOf = (z) => (z > 0 ? z + FAN.bridge * z * z : z - FAN.tip * z * z);
const footOf = (o) =>
  o > 0
    ? (Math.sqrt(1 + 4 * FAN.bridge * o) - 1) / (2 * FAN.bridge)
    : (1 - Math.sqrt(1 - 4 * FAN.tip * o)) / (2 * FAN.tip);
/** Stations of the roof surface along the hall and across it; the underside meets the rim at the same points. */
const roofStations = (tier) =>
  profile
    .slice(1)
    .flatMap((row, i) => line(profile[i][0], row[0], [1, 2, 5][tier]).slice(0, -1))
    .concat(profile.at(-1)[0]);
const ACROSS = [6, 12, 26];

/** One rib of the timber underside: from the rim of the roof inward and down to the glass or the deck. */
function sideRib(z, side) {
  const out = rimOf(z);
  const [x, y] = roofPoint(out, side);
  const [inner] = roofPoint(z, side * 0.713);
  return { outer: [x - side * LAP, y - TUCK, out], inner: [inner, Math.max(between(HEAD, z), deckAt(z)), z] };
}
function endRibs(z, steps) {
  const [a, b] = [sideRib(z, -1), sideRib(z, 1)];
  return line(0, 1, steps).map((t) => {
    const [x, y, far] = roofPoint(a.outer[2], 2 * t - 1);
    const inner = [a.inner[0] + (b.inner[0] - a.inner[0]) * t, a.inner[1], z];
    // Between the landings at the bridge a low glass front stays open under the beak.
    if (z > 0) inner[1] += (11.5 - inner[1]) * Math.min(1, 14 * Math.min(t, 1 - t));
    return { outer: [x, y - TUCK, far - Math.sign(z) * LAP], inner };
  });
}
function rib({ outer, inner }, u) {
  const landing = inner[1] <= deckAt(inner[2]) + 0.05 ? 1 : 0.35;
  const drop = (1 - landing) * u + landing * Math.sin((u * Math.PI) / 2);
  return [
    outer[0] + (inner[0] - outer[0]) * u,
    outer[1] + (inner[1] - outer[1]) * drop,
    outer[2] + (inner[2] - outer[2]) * u,
  ];
}
const stations = (tier) => roofStations(tier).map(footOf);

function underside(out, tier) {
  const rows = [1, 3, 6][tier];
  const ends = ACROSS[tier];
  const strips = [
    stations(tier).map((z) => sideRib(z, 1)),
    stations(tier).map((z) => sideRib(z, -1)),
    endRibs(TIP, ends),
    endRibs(BRIDGE, ends),
  ];
  for (const ribs of strips) {
    const faces = [];
    for (let i = 1; i < ribs.length; i++)
      for (let k = 0; k < rows; k++) {
        const [u, v] = [k / rows, (k + 1) / rows];
        const p = [rib(ribs[i - 1], u), rib(ribs[i], u), rib(ribs[i], v), rib(ribs[i - 1], v)];
        const color = tint(timber, 0.95 + 0.05 * (k % 3));
        faces.push([[p[0], p[1], p[2]], color], [[p[0], p[2], p[3]], color]);
      }
    // A strip is one skin: it is turned as a whole, so that steep parts at the landings keep their side.
    const up = faces.reduce((sum, [[a, b, c]]) => {
      return sum + (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    }, 0);
    for (const [face, color] of faces)
      triangle(out, 'timber', up > 0 ? face.toReversed() : face, undefined, color);
  }
}

function triangle(out, key, points, dir, color) {
  const edge = (a, b) => a.map((v, i) => b[i] - v);
  const [e, f] = [edge(points[0], points[1]), edge(points[0], points[2])];
  if (Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) < 1e-4)
    return;
  const n = normalFor(...points);
  const p = !dir || n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : points.toReversed();
  out.addTriangle(
    key,
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function roof(out, tier) {
  const zs = roofStations(tier);
  const ts = line(-1, 1, ACROSS[tier]);
  for (let i = 0; i < zs.length - 1; i++) {
    const z = zs[i],
      next = zs[i + 1];
    for (let j = 0; j < ts.length - 1; j++) {
      const t = ts[j],
        far = ts[j + 1];
      const [a, b, c, d] = [
        roofPoint(z, t),
        roofPoint(next, t),
        roofPoint(next, far),
        roofPoint(z, far),
      ];
      surface(out, 'metal', [a, b, c, d], [0, 1, 0], tint(silver, 0.98 + 0.006 * (j % 5)));
      const [e, f, g, h] = [a, b, c, d].map(([x, y, w]) => [x, y - RIM, w]);
      if (j === 0) surface(out, 'trim', [a, b, f, e], [-1, 0, 0], hem);
      if (j === ts.length - 2) surface(out, 'trim', [c, d, h, g], [1, 0, 0], hem);
      if (i === 0) surface(out, 'trim', [a, d, h, e], [0, 0, -1], hem);
      if (i === zs.length - 2) surface(out, 'trim', [b, c, g, f], [0, 0, 1], hem);
    }
  }
}
/** Glass between the deck and the underside, with level transoms. */
function pane(out, a, b, c, d, outward, tier, i) {
  if (Math.max(c[1] - b[1], d[1] - a[1]) < 0.15) return; // no glass where the roof lands
  const color = tint(glass, 0.9 + 0.05 * (i % 4));
  triangle(out, 'glass', [a, b, c], outward, color);
  triangle(out, 'glass', [a, c, d], outward, color);
  if (tier === 0) return;
  const proud = (p, q, y) => {
    const t = (y - p[1]) / Math.max(0.01, q[1] - p[1]);
    return p.map((v, k) => v + (q[k] - v) * t + outward[k] * 0.08);
  };
  const [step, half] = tier === 1 ? [4.4, 0.13] : [2.2, 0.06];
  for (let y = DECK + step; y < Math.min(c[1], d[1]) - half; y += step)
    surface(
      out,
      'trim',
      [proud(a, d, y - half), proud(b, c, y - half), proud(b, c, y + half), proud(a, d, y + half)],
      outward,
      white,
    );
  if (tier === 1 || i % 2 || d[1] - a[1] < 0.5) return;
  const shift = (p, w) => p.map((v, k) => v + (k === 0 ? outward[0] * 0.1 : k === 2 ? w + outward[2] * 0.1 : 0));
  const wide = outward[0] ? 0.08 : 0;
  if (wide)
    surface(out, 'trim', [shift(a, -wide), shift(a, wide), shift(d, wide), shift(d, -wide)], outward, white);
}
function glazing(out, tier) {
  for (const side of [-1, 1]) {
    const ribs = stations(tier).map((z) => sideRib(z, side).inner);
    const foot = ([x, y, z]) => [x + side * (y - deckAt(z)) * 0.08, deckAt(z) - 0.1, z];
    for (let i = 1; i < ribs.length; i++)
      pane(out, foot(ribs[i - 1]), foot(ribs[i]), ribs[i], ribs[i - 1], [side, 0, 0], tier, i);
  }
  const front = endRibs(BRIDGE, ACROSS[tier]).map(({ inner }) => inner);
  const foot = ([x, , z]) => [x, DECK - 0.1, z];
  for (let i = 1; i < front.length; i++)
    pane(out, foot(front[i - 1]), foot(front[i]), front[i], front[i - 1], [0, 0, 1], tier, i);
}
/**
 * The podium: its deck lies level with the bridge and falls away towards the far tip. Edges and heights
 * are read from point samples of the Environment Agency surface model.
 */
const DECK = 8.02;
const DECK_LINE = [
  [-74, 4.9],
  [-60, 5.6],
  [-50, 6.3],
  [-42, 7.3],
  [-32, DECK],
  [70, DECK],
];
const RIVER_EDGE = [
  [-74, 20],
  [-67, 29],
  [-60, 34.5],
  [-50, 39],
  [-38, 42],
  [-20, 44.5],
  [0, 45.5],
  [30, 46.5],
  [50, 46],
  [60, 43],
  [70, 39],
];
const LAND_EDGE = [
  [-74, -20],
  [-67, -29],
  [-60, -34],
  [-50, -38.5],
  [-38, -40.5],
  [-20, -41.5],
  [30, -41.5],
  [50, -40.5],
  [70, -39],
];
const deckAt = (z) => between(DECK_LINE, z);
function terrainAt(x, z) {
  const [ox, oz] = grade.origin;
  const [width, rows] = grade.size;
  const u = (x - ox) / grade.stepMeters,
    v = (z - oz) / grade.stepMeters;
  const i = Math.floor(u),
    j = Math.floor(v);
  if (i < 0 || i + 1 >= width || j < 0 || j + 1 >= rows)
    throw new Error('Podium point lies outside the retained Stratford height samples');
  const dx = u - i,
    dz = v - j;
  const at = (col, row) => grade.elevationsMeters[col + width * row];
  const near = at(i, j) * (1 - dx) + at(i + 1, j) * dx;
  const far = at(i, j + 1) * (1 - dx) + at(i + 1, j + 1) * dx;
  return near * (1 - dz) + far * dz - grade.modelDatumElevationMeters;
}

function footingHeight(x, z) {
  return Math.min(0, terrainAt(x, z) - 0.62);
}

function podium(out, tier) {
  const spacing = [18, 9, 4][tier];
  const zs = line(-74, 70, Math.round(144 / spacing));
  const sides = [
    { edge: RIVER_EDGE, side: 1 },
    { edge: LAND_EDGE, side: -1 },
  ];
  for (let i = 1; i < zs.length; i++) {
    const [z, next] = [zs[i - 1], zs[i]];
    const top = [z, next].map(deckAt);
    const across = sides.map(({ edge }) => [between(edge, z), between(edge, next)]);
    surface(
      out,
      'base',
      [
        [across[1][0], top[0], z],
        [across[1][1], top[1], next],
        [across[0][1], top[1], next],
        [across[0][0], top[0], z],
      ],
      [0, 1, 0],
      terraceStone,
    );
    for (const [k, { side }] of sides.entries()) {
      const [x, far] = across[k];
      // Towards the river a pale band hangs over a dark wall set back below it.
      const band = side > 0 && tier > 0 ? 4 : 0;
      const wall = (inset, lift, a, b, key, color) =>
        surface(
          out,
          key,
          [
            [x - side * inset, a(x, z, top[0]) + lift, z],
            [far - side * inset, a(far, next, top[1]) + lift, next],
            [far - side * inset, b(far, next, top[1]), next],
            [x - side * inset, b(x, z, top[0]), z],
          ],
          [side, 0, 0],
          color,
        );
      const ground = (px, pz) => footingHeight(px, pz);
      const deck = (_x, _z, y) => y;
      const under = (_x, _z, y) => y - band;
      if (!band) wall(0, 0, ground, deck, 'base', concrete);
      else {
        wall(0, 0, under, deck, 'base', tint(concrete, 1.12));
        const lobby = z >= 38 && next <= 62;
        wall(1.3, 0, ground, under, lobby ? 'glass' : 'base', lobby ? tint(glass, 0.8) : recess);
        surface(
          out,
          'base',
          [
            [x, top[0] - band, z],
            [far, top[1] - band, next],
            [far - side * 1.3, top[1] - band, next],
            [x - side * 1.3, top[0] - band, z],
          ],
          [0, -1, 0],
          concrete,
        );
      }
    }
  }
  for (const [z, n] of [
    [-74, -1],
    [70, 1],
  ]) {
    const xs = line(between(LAND_EDGE, z), between(RIVER_EDGE, z), [2, 4, 8][tier]);
    for (let i = 1; i < xs.length; i++) {
      const [a, b] = [xs[i - 1], xs[i]];
      surface(
        out,
        'base',
        [
          [a, footingHeight(a, z), z],
          [b, footingHeight(b, z), z],
          [b, deckAt(z), z],
          [a, deckAt(z), z],
        ],
        [0, 0, n],
        concrete,
      );
    }
  }
  // The plate of the bridge stays open below its outer edge.
  box(out, 'base', [-39.0, 5.85, 64], [39.2, DECK + 0.005, 78.9], tint(concrete, 1.08));
}

export const publicBridgeLink = [
  [24.35, 78.86],
  [38.13, 78.86],
  [36.05, 91.38],
  [34.42, 96.78],
  [25.47, 96.78],
  [23.69, 91.38],
];

function bridgeLanding(out, tier) {
  const walkingY = 8.02;
  const underside = 6.83;
  const cap = publicBridgeLink.map(([x, z]) => [x, walkingY, z]);
  const center = [30.28, walkingY, 88.1];
  for (let i = 0; i < cap.length; i++) {
    const first = cap[i],
      second = cap[(i + 1) % cap.length];
    const face = [center, second, first];
    out.addTriangle(
      'base',
      'palette:#ffffff',
      face,
      [0, 1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      terraceStone,
    );
    surface(
      out,
      'base',
      [[first[0], underside, first[2]], [second[0], underside, second[2]], second, first],
      [(first[0] + second[0]) / 2 - center[0], 0, (first[2] + second[2]) / 2 - center[2]],
      concrete,
    );
  }
  if (!tier) return;
  for (const group of [
    {
      box: [-29.7, 66.4, -17.1, 77.8],
      trees: [
        [-27.3, 68.9, 2.9],
        [-22.5, 71.9, 3.2],
        [-18.9, 76.3, 2.6],
      ],
    },
    {
      box: [17.8, 67.2, 30.7, 77.8],
      trees: [
        [27.7, 68.3, 2.7],
        [23.2, 71.5, 2.9],
        [20.0, 76.0, 2.5],
      ],
    },
  ]) {
    const [west, north, east, south] = group.box;
    box(out, 'base', [west, walkingY, north], [east, walkingY + 0.43, south], concrete);
    box(
      out,
      'base',
      [west + 0.29, walkingY + 0.415, north + 0.29],
      [east - 0.29, walkingY + 0.445, south - 0.29],
      terraceSoil,
    );
    for (const [x, z, height] of group.trees) {
      const y = walkingY + 0.44;
      beam(out, 'canopy', [x, y, z], [x, y + height * 0.73, z], 0.095, 0.095, terraceSoil);
      loft(
        out,
        'canopy',
        [
          [0.52, 0.36],
          [0.74, 1.08],
          [0.96, 0.73],
          [1.02, 0.16],
        ].map(([step, radius]) =>
          radialRing(y + step * height, radius, radius * 0.83, tier === 1 ? 5 : 7).map(
            ([a, b, d]) => [a + x, b, d + z],
          ),
        ),
        leaf,
      );
    }
  }
}

function entranceDoors(out, tier) {
  if (!tier) return;
  const opening = [-3.75, 5.63],
    floor = 8.02,
    head = 11.5;
  const z = BRIDGE + 0.05;
  surface(
    out,
    'glass',
    [
      [opening[0], floor, z],
      [opening[1], floor, z],
      [opening[1], head, z],
      [opening[0], head, z],
    ],
    [0, 0, 1],
    tint(glass, 0.57),
  );
  box(
    out,
    'trim',
    [opening[0] - 0.14, head, z - 0.04],
    [opening[1] + 0.14, head + 0.18, z + 0.13],
    white,
  );
  for (let i = 0; i <= 4; i++) {
    const x = opening[0] + (i * (opening[1] - opening[0])) / 4;
    box(out, 'trim', [x - 0.067, floor, z - 0.048], [x + 0.067, head + 0.03, z + 0.1], white);
  }
}

export const siteFootingControls = [RIVER_EDGE, LAND_EDGE]
  .flat()
  .map(([z, x]) => [x, footingHeight(x, z), z]);

function build(out, tier) {
  podium(out, tier);
  bridgeLanding(out, tier);
  entranceDoors(out, tier);
  glazing(out, tier);
  underside(out, tier);
  roof(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
