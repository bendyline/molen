/** World One: a three-lobed shaft to 180 m, two lobes above it, and an open loggia at the top. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  body: { slot: 'wall', graph: 'concrete_plain', roughness: 0.7, metallic: 0 },
  slab: { slot: 'trim', graph: 'concrete_plain', roughness: 0.74, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.14 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark gray-blue windows',
    roughness: 0.25,
    metallic: 0.19,
  },
  canopy: {
    slot: 'window',
    localRef: 'palette:#bad3ce',
    name: 'shaded entry canopy',
    roughness: 0.31,
    metallic: 0.13,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.65],
    doubleSided: true,
  },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88, metallic: 0 },
};

const stone = [0.69, 0.69, 0.67];
const shade = [0.6, 0.6, 0.585];
const pane = [0.135, 0.165, 0.2];
const paneLight = [0.175, 0.21, 0.245];
const louver = [0.2, 0.215, 0.23];
const far = [0.395, 0.405, 0.41];
const farStrip = [0.26, 0.28, 0.3];
const steel = [0.73, 0.76, 0.76];
const roofColor = [0.45, 0.5, 0.46];
const { lower, upper } = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url)));

const foot = -5.2; // The ground falls to the west and southwest of the entry court.
const lobbyTop = 5.9;
const lobeTop = 180; // Mapped height of the shorter lobe.
const crownFoot = 271.9;
const top = 280.2;
const lowerFloors = 46;
const upperFloors = 28;

// A smooth closed line through the mapped outline, read by its running length.
function smooth(points) {
  const n = points.length;
  const line = [];
  for (let i = 0; i < n; i++) {
    const [p, q, r, s] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    for (let j = 0; j < 10; j++) {
      const t = j / 10;
      line.push(
        [0, 1].map(
          (a) =>
            q[a] +
            0.5 *
              t *
              (r[a] -
                p[a] +
                t * (2 * p[a] - 5 * q[a] + 4 * r[a] - s[a] + t * (3 * (q[a] - r[a]) + s[a] - p[a]))),
        ),
      );
    }
  }
  let length = 0;
  const stations = line.map((p, i) => {
    const start = length;
    const q = line[(i + 1) % line.length];
    length += Math.hypot(q[0] - p[0], q[1] - p[1]);
    return start;
  });
  const at = (distance) => {
    const d = ((distance % length) + length) % length;
    const i = stations.findLastIndex((start) => start <= d);
    const end = stations[i + 1] ?? length;
    const t = (d - stations[i]) / (end - stations[i]);
    const a = line[i];
    const b = line[(i + 1) % line.length];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const nearest = ([x, z]) =>
    stations[
      line.reduce(
        (best, [a, b], i) =>
          Math.hypot(a - x, b - z) < Math.hypot(line[best][0] - x, line[best][1] - z) ? i : best,
        0,
      )
    ];
  return { at, length, nearest };
}

// Bays of the lower shaft, 49 around it. The curved balconies sit on the two shoulders of each
// lobe with a pair of windows between them, as in the photograph from the north.
const lowerLine = smooth(lower);
const lowerBays = 49;
const step = lowerLine.length / lowerBays;
const within = (i, [a, b]) => i >= a && i <= b;
const lowerBalconies = [
  [0, 2],
  [9, 12],
  [15, 17],
  [26, 29],
  [32, 35],
  [40, 43],
  [46, 48],
];
const lowerRing = Array.from({ length: lowerBays }, (_, i) => ({
  at: lowerLine.at(i * step),
  balcony: lowerBalconies.some((range) => within(i, range)),
}));
// Above the short lobe the other two lobes go on over the same bays; a broad new front with
// eleven window bays closes the gap.
const upperLine = smooth(upper);
const joinA = 53;
const joinB = 26;
const startFront = upperLine.nearest(lowerLine.at(joinA * step));
const endFront = upperLine.nearest(lowerLine.at(joinB * step));
const frontLength = (endFront - startFront + upperLine.length) % upperLine.length;
const frontBays = Math.round(frontLength / step);
const upperRing = [
  ...Array.from({ length: joinA - joinB }, (_, i) => lowerRing[(joinB + i) % lowerBays]),
  ...Array.from({ length: frontBays }, (_, i) => ({
    at:
      i === 0
        ? lowerRing[joinA % lowerBays].at
        : upperLine.at(startFront + (frontLength * i) / frontBays),
    balcony: false,
  })),
];

const plans = [
  { base: lobbyTop, top: lobeTop, floors: lowerFloors, ring: lowerRing, middle: [0, 0] },
  { base: lobeTop, top: crownFoot, floors: upperFloors, ring: upperRing, middle: [-6, -1.5] },
];

const count = (tier) => tier.ring.length;
const spot = (tier, i) => tier.ring[((i % count(tier)) + count(tier)) % count(tier)];
function outward(tier, i) {
  const [a, b] = [spot(tier, i - 1).at, spot(tier, i + 1).at];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
}
/** The corner between two bays, moved outward by `offset`. */
function corner(tier, i, offset = 0) {
  const [x, z] = spot(tier, i).at;
  const [u, v] = outward(tier, i);
  return [x + u * offset, z + v * offset];
}
const between = (a, b, t) => a.map((value, k) => value + (b[k] - value) * t);
const at = ([x, z], y) => [x, y, z];

/** An upright strip over one bay, seen from outside. */
function strip(out, slot, a, b, low, high, color) {
  const points = [at(a, low), at(a, high), at(b, high), at(b, low)];
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
/** A level strip between two lines; `up` tells which side is seen. */
function ledge(out, slot, inner, outer, y, up, color) {
  const points = [at(inner[0], y), at(inner[1], y), at(outer[1], y), at(outer[0], y)];
  if (!up) points.reverse();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function lid(out, slot, line, [x, z], y, color, up = true) {
  for (let i = 0; i < line.length; i++) {
    const pair = [at(line[i], y), at(line[(i + 1) % line.length], y)];
    if (up) pair.reverse();
    const triangle = [[x, y, z], ...pair];
    out.addTriangle(
      slot,
      '',
      triangle,
      normalFor(...triangle),
      [
        [0, 0],
        [0, 1],
        [1, 0],
      ],
      color,
    );
  }
}
const outlineAt = (tier, offset = 0, every = 1) =>
  Array.from({ length: Math.ceil(count(tier) / every) }, (_, i) => corner(tier, i * every, offset));

const recess = -1.35;
// The lower wall starts a little lower, at the lobby ceiling; the upper one stands on it.
const wallFoot = (tier) => (tier === plans[0] ? tier.base - 0.2 : tier.base);
// Bays of the lower shaft that end under the open sky.
const shortLobe = [joinA - lowerBays, joinB - 1];

function balconies(out, tier, i, lowStart) {
  const face = [corner(tier, i), corner(tier, i + 1)];
  const back = [corner(tier, i, recess), corner(tier, i + 1, recess)];
  const height = (tier.top - tier.base) / tier.floors;
  strip(out, 'glass', back[0], back[1], lowStart, tier.top, pane);
  for (const [end, next] of [
    [0, spot(tier, i - 1)],
    [1, spot(tier, i + 1)],
  ]) {
    if (next.balcony) continue;
    const cheek = end === 0 ? [face[0], back[0]] : [back[1], face[1]];
    strip(out, 'body', cheek[0], cheek[1], lowStart, tier.top, shade);
  }
  for (let floor = 0; floor < tier.floors; floor++) {
    const y = tier.base + height * floor;
    // Two service floors just under the short lobe's roof are closed with louvers.
    const closed = tier === plans[0] && (floor === tier.floors - 3 || floor === tier.floors - 4);
    strip(out, 'body', face[0], face[1], y - 0.2, y + 0.95, stone);
    if (closed) {
      strip(out, 'glass', corner(tier, i, -0.2), corner(tier, i + 1, -0.2), y + 0.95, y + height - 0.2, louver);
      continue;
    }
    ledge(out, 'body', back, face, y + 0.35, true, shade);
    ledge(out, 'body', back, face, y - 0.2, false, shade);
  }
  if (tier === plans[1] || within(i, shortLobe))
    ledge(out, 'body', back, face, tier.top, false, shade);
}

function windows(out, tier, i) {
  const face = [corner(tier, i), corner(tier, i + 1)];
  const proud = [corner(tier, i, 0.05), corner(tier, i + 1, 0.05)];
  const height = (tier.top - tier.base) / tier.floors;
  strip(out, 'body', face[0], face[1], wallFoot(tier), tier.top, stone);
  for (let floor = 0; floor < tier.floors; floor++) {
    const y = tier.base + height * floor;
    strip(
      out,
      'glass',
      between(proud[0], proud[1], 0.15),
      between(proud[0], proud[1], 0.85),
      y + 0.75,
      y + height - 0.42,
      (floor * 5 + i * 3) % 7 < 2 ? paneLight : pane,
    );
  }
}

function detailedShaft(out, tier) {
  for (let i = 0; i < count(tier); i++) {
    if (spot(tier, i).balcony) balconies(out, tier, i, wallFoot(tier));
    else windows(out, tier, i);
  }
}

/** Middle distance: whole-floor window strips behind upright piers. */
function plainShaft(out, tier, rows, every, piers) {
  const sides = Math.ceil(count(tier) / every);
  for (let k = 0; k < sides; k++) {
    const i = k * every;
    const j = Math.min(i + every, count(tier));
    strip(out, 'body', corner(tier, i), corner(tier, j), wallFoot(tier), tier.top, piers ? stone : far);
    const height = (tier.top - tier.base) / rows;
    const proud = [corner(tier, i, 0.1), corner(tier, j, 0.1)];
    for (let row = 0; row < rows; row++) {
      const y = tier.base + height * row;
      strip(
        out,
        'glass',
        proud[0],
        proud[1],
        y + height * (piers ? 0.26 : 0.4),
        y + height * (piers ? 0.88 : 0.9),
        piers ? pane : farStrip,
      );
    }
  }
  // Chords of the two shafts differ here, so the upper one gets a floor of its own.
  if (tier === plans[1])
    lid(out, 'body', outlineAt(tier, 0, every), tier.middle, tier.base, shade, false);
  if (!piers) return;
  for (let i = 0; i < count(tier); i++) {
    if (spot(tier, i).balcony && spot(tier, i - 1).balcony) continue;
    const [x, z] = corner(tier, i, 0.2);
    const [u, v] = outward(tier, i);
    const half = 0.68;
    strip(
      out,
      'body',
      [x + v * half, z - u * half],
      [x - v * half, z + u * half],
      wallFoot(tier),
      tier.top,
      stone,
    );
  }
}

function terrace(out, every) {
  const tier = plans[0];
  // The roof of the short lobe lies a parapet below the rim.
  const line = outlineAt(tier, 0, every);
  const inner = outlineAt(tier, -0.45, every);
  for (let i = 0; i < line.length; i++) {
    const j = (i + 1) % line.length;
    if (!within(i * every, shortLobe)) continue;
    strip(out, 'body', line[i], line[j], lobeTop, lobeTop + 1.1, stone);
    ledge(out, 'body', [inner[i], inner[j]], [line[i], line[j]], lobeTop + 1.1, true, stone);
    strip(out, 'body', inner[j], inner[i], lobeTop + 0.05, lobeTop + 1.1, shade);
  }
  lid(out, 'roof', inner, tier.middle, lobeTop + 0.05, roofColor);
}

/** The top two floors: an open frame of posts under a ring beam, closed in front of the plant room. */
function crown(out, every, detail) {
  const tier = plans[1];
  const sides = Math.ceil(count(tier) / every);
  const line = outlineAt(tier, 0, every);
  const inner = outlineAt(tier, -1.1, every);
  const beam = top - 1.25;
  const deck = crownFoot + 0.4;
  const plant = outlineAt(tier, -4.6, every).map(([x, z]) => [
    tier.middle[0] + (x - tier.middle[0]) * 0.62,
    tier.middle[1] + (z - tier.middle[1]) * 0.62,
  ]);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const a = [line[i], line[j]];
    const b = [inner[i], inner[j]];
    strip(out, 'body', a[0], a[1], crownFoot, crownFoot + 1.05, stone);
    strip(out, 'body', b[1], b[0], deck, crownFoot + 1.05, shade);
    ledge(out, 'body', b, a, crownFoot + 1.05, true, stone);
    strip(out, 'body', a[0], a[1], beam, top, stone);
    strip(out, 'body', b[1], b[0], beam, top, shade);
    ledge(out, 'body', b, a, top, true, stone);
    ledge(out, 'body', b, a, beam, false, shade);
    strip(out, 'body', plant[i], plant[j], deck, beam - 0.6, far);
  }
  lid(out, 'roof', inner, tier.middle, deck, roofColor);
  lid(out, 'roof', plant, tier.middle, beam - 0.6, roofColor);
  const front = joinA - joinB;
  for (let i = 0; i < count(tier); i++) {
    // The posts stand between the window bays; the balcony ends are clear openings.
    if (spot(tier, i).balcony && spot(tier, i - 1).balcony) continue;
    if (!detail && i % 2) continue;
    const [u, v] = outward(tier, i);
    const [x, z] = corner(tier, i, -0.55);
    const half = detail ? 0.45 : 0.7;
    const ring = [
      [-half, -0.55],
      [half, -0.55],
      [half, 0.5],
      [-half, 0.5],
    ].map(([along, depth]) => [x - v * along + u * depth, z + u * along + v * depth]);
    for (let k = 0; k < 4; k++) {
      strip(out, 'body', ring[(k + 1) % 4], ring[k], crownFoot + 1.05, beam, stone);
    }
    if (i >= front + 2 && i < front + 8) {
      const pair = [corner(tier, i, -0.75), corner(tier, i + (detail ? 1 : 2), -0.75)];
      strip(out, 'glass', pair[0], pair[1], crownFoot + 1.05, beam, louver);
    }
  }
}

function entry(out, detail) {
  const tier = plans[0];
  const every = detail === 'skyline' ? 3 : 1;
  const line = outlineAt(tier, 0.1, every);
  const middle = tier.middle;
  const wallLine = outlineAt(tier, -1.2, every);
  for (let i = 0; i < line.length; i++) {
    const j = (i + 1) % line.length;
    strip(out, 'foundation', line[i], line[j], foot, 0.44, shade);
    if (detail === 'skyline') {
      strip(out, 'glass', corner(tier, i * every), corner(tier, Math.min(i * every + every, count(tier))), 0.44, lobbyTop - 0.2, pane);
      continue;
    }
    strip(out, 'glass', wallLine[i], wallLine[j], 0.44, lobbyTop - 0.2, pane);
    ledge(out, 'body', [wallLine[i], wallLine[j]], [corner(tier, i), corner(tier, j)], lobbyTop - 0.2, false, shade);
  }
  lid(out, 'foundation', line, middle, foot, shade, false);
  lid(out, 'foundation', line, middle, 0.44, shade);
  if (detail === 'skyline') return;
  // Lobby posts carry the piers down; two are left out at the doors.
  for (let i = 0; i < count(tier); i += 2) {
    const [x, z] = corner(tier, i, -0.6);
    if (z > 15 && x > 0 && x < 12) continue;
    box(out, 'body', [x - 0.55, 0.4, z - 0.55], [x + 0.55, lobbyTop - 0.15, z + 0.55], stone);
  }
  box(out, 'foundation', [-3, -1.6, 19], [13.8, 0.38, 34], shade);
  const threshold = [[-3, 0.38, 33.9], [-3, 0.03, 38], [13.8, 0.03, 38], [13.8, 0.38, 33.9]];
  quad(out, 'foundation', threshold, normalFor(...threshold.slice(0, 3)), shade);
  box(out, 'glass', [2.07, 0.39, 18.4], [8.73, 4.12, 22.05], [0.19, 0.27, 0.33]);
  for (const x of [2.18, 4.3, 6.48, 8.6])
    box(out, 'metal', [x - 0.09, 0.39, 22.01], [x + 0.09, 4.18, 22.12], steel);
  box(out, 'metal', [2.09, 4.06, 22.01], [8.69, 4.21, 22.12], steel);
  const canopy = (y, scale) => Array.from({ length: 20 }, (_, i) => {
    const turn = Math.PI / 2 - i * Math.PI / 10;
    return [5.4 + 9.3 * scale * Math.cos(turn), y - 0.45 * Math.sin(turn), 25.6 + 8 * scale * Math.sin(turn)];
  });
  const rim = canopy(5.75, 1);
  loft(out, 'metal', [canopy(5.42, 1), rim, canopy(5.74, 0.965)], steel, { cap: false });
  const glazing = canopy(5.74, 0.965);
  for (let i = 0; i < glazing.length; i++) {
    const triangle = [[5.4, 5.74, 25.6], glazing[i], glazing[(i + 1) % glazing.length]];
    const uv = [
      [0, 0],
      [0, 1],
      [1, 0],
    ];
    out.addTriangle('canopy', '', triangle, normalFor(...triangle), uv, [0.64, 0.75, 0.7]);
  }
  for (const x of [-1.5, 12.3]) {
    box(out, 'metal', [x - 0.23, 0.36, 29.5], [x + 0.23, 5.4, 29.96], steel);
    box(out, 'metal', [x - 0.14, 5.32, 20.2], [x + 0.14, 5.52, 31.15], steel);
  }
}

function tower(out, detail) {
  entry(out, detail);
  if (detail === 'master') {
    for (const tier of plans) detailedShaft(out, tier);
  } else if (detail === 'district') {
    plainShaft(out, plans[0], 23, 2, true);
    plainShaft(out, plans[1], 14, 2, true);
  } else {
    plainShaft(out, plans[0], 13, 3, false);
    plainShaft(out, plans[1], 8, 3, false);
  }
  const every = { master: 1, district: 2, skyline: 3 }[detail];
  if (detail !== 'skyline') terrace(out, every);
  else lid(out, 'roof', outlineAt(plans[0], 0, every), plans[0].middle, lobeTop, roofColor);
  if (detail !== 'skyline') crown(out, every, detail === 'master');
  else {
    const line = outlineAt(plans[1], 0, every);
    const proud = outlineAt(plans[1], 0.1, every);
    for (let i = 0; i < line.length; i++) {
      const j = (i + 1) % line.length;
      strip(out, 'body', line[i], line[j], crownFoot, top, stone);
      strip(out, 'glass', proud[i], proud[j], crownFoot + 1.05, top - 1.25, farStrip);
    }
    lid(out, 'roof', line, plans[1].middle, top, roofColor);
  }
}

export const buildModel = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
