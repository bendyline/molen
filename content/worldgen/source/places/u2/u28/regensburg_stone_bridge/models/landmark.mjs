import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.92 },
  worn: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  vault: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.94 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.66 },
};

const ashlar = rgb('b5aa92');
const archStone = rgb('c9baa1');
const vaultStone = rgb('9c907a');
const lowerStone = rgb('8f8b7d');
const footing = rgb('a7a193');
const trim = rgb('a9a18f');
const cap = rgb('b2ab9c');
const road = rgb('aaa79b');
const centerPavers = rgb('96958a');
const fixtures = rgb('4e514e');
const beacon = rgb('cdad4a');
const lamp = rgb('cabda1');
const { axis, stations, length, width, deckStart, deckEnd, crownRise, piers } = site.bridge;
const half = width * 0.5;

function center(s) {
  const j = stations.findIndex((m) => m >= s);
  const i = j < 0 ? stations.length - 1 : Math.max(1, j);
  const t = (s - stations[i - 1]) / (stations[i] - stations[i - 1]);
  return axis[i - 1].map((v, axisIndex) => v + t * (axis[i][axisIndex] - v));
}
function F(s) {
  const a = center(s - 1.2),
    b = center(s + 1.2);
  return facade(
    center(s),
    b.map((v, i) => v - a[i]),
  );
}
const deck = (s) =>
  deckStart +
  ((deckEnd - deckStart) * s) / length +
  crownRise * Math.sin(Math.PI * Math.max(0, Math.min(1, s / length))) -
  site.terrainDatum;
const masonryY = (s) => deck(s) - 0.21;
const along = (s, y, depth) => F(s).P(0, y, depth);

function faces(out, key, a, b, y0, y1, top0, top1, d0, d1, color, floor, roof) {
  const A = F(a),
    B = F(b);
  const p = A.P(0, y0, d0),
    q = B.P(0, y1, d0);
  const r = B.P(0, top1, d0),
    s = A.P(0, top0, d0);
  const P = A.P(0, y0, d1),
    Q = B.P(0, y1, d1);
  const R = B.P(0, top1, d1),
    S = A.P(0, top0, d1);
  quad4(out, key, P, Q, R, S, color);
  quad4(out, key, q, p, s, r, color);
  if (floor) quad4(out, key, p, q, Q, P, color);
  if (roof) quad4(out, key, S, R, r, s, color);
}

function course(out, slot, marks, height, d0, d1, thickness, color, floor = false) {
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1],
      b = marks[i];
    const ya = height(a),
      yb = height(b);
    faces(out, slot, a, b, ya, yb, ya + thickness, yb + thickness, d0, d1, color, floor, true);
  }
}

/** Width and tallness change with the observed pier rhythm and the rising deck. */
function bays() {
  return Array.from({ length: piers.length + 1 }, (_, i) => {
    const before = piers[i - 1];
    const after = piers[i];
    let a = before ? before.station + before.halfWidth : 3.33;
    let b = after ? after.station - after.halfWidth : length - 0.71;
    const halfSpan = !after;
    const pad = Math.max(0, b - a - 16.7) * 0.5;
    a += pad;
    b -= pad;
    const radius = halfSpan ? Math.max(5.1, (b - a) * 1.52) : (b - a) * 0.5;
    const center = a + radius;
    const crown = 1.0 + ((i * 13) % 5) * 0.19;
    const rise = Math.min(radius * (halfSpan ? 0.94 : 0.87), masonryY(center) - crown - 1.46);
    const spring = masonryY(center) - crown - rise;
    return { a, b, radius, center, rise, spring };
  });
}

function arch(out, row, index, level) {
  const { a, b, center, radius, rise, spring } = row;
  const segments = [4, 7, 14, 20][level];
  const theta0 = Math.PI;
  const theta1 = Math.acos(Math.max(-1, Math.min(1, (b - center) / radius)));
  const vertices = Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments;
    const angle = theta0 + (theta1 - theta0) * t;
    const x = i === 0 ? a : i === segments ? b : center + Math.cos(angle) * radius;
    return [x, spring + rise * Math.sin(angle)];
  });
  for (let i = 1; i <= segments; i++) {
    const [a, ya] = vertices[i - 1],
      [b, yb] = vertices[i];
    faces(
      out,
      'stone',
      a,
      b,
      ya,
      yb,
      masonryY(a),
      masonryY(b),
      -half,
      half,
      ashlar,
      level === 0,
      false,
    );
    if (level === 0) continue;
    quad4(
      out,
      'vault',
      along(a, ya, -half),
      along(b, yb, -half),
      along(b, yb, half),
      along(a, ya, half),
      vaultStone,
    );
    for (const side of [-1, 1]) {
      const d = (half + 0.024) * side;
      const trimHeight = 0.35 + (index % 3) * 0.035;
      const ring = [
        along(a, ya, d),
        along(b, yb, d),
        along(b, yb + trimHeight, d),
        along(a, ya + trimHeight, d),
      ];
      if (side < 0) ring.reverse();
      quad4(out, 'cut', ...ring, (i + index) % 6 === 1 ? cap : archStone);
    }
  }
}

function cutwater(out, pier, level) {
  const { rim, station, top, left, right } = pier;
  const frame = F(station);
  const plan = (s, d) => frame.P(s - station, 0, d).filter((_, i) => i !== 1);
  const y0 = -2.42;
  if (level === 0) {
    const a = rim[0][0] - 0.24,
      b = rim.at(-1)[0] + 0.24;
    const ring = [
      [a, -half],
      [station - 0.52, left],
      [b, -half],
      [b, half],
      [station, right],
      [a, half],
    ];
    const points = outwardRing(ring.map(([s, d]) => plan(s, d)));
    extrude(out, 'worn', points, y0, top, footing, { bottom: false });
    return;
  }
  const sections = rim.filter(([s], i) => i === 0 || s > rim[i - 1][0]);
  const outline = [
    ...sections.map(([s, a]) => [s, a]),
    ...sections.toReversed().map(([s, , b]) => [s, b]),
  ];
  const ring = (scale) =>
    outwardRing(outline.map(([s, d]) => plan(station + (s - station) * scale, d * scale)));
  extrude(out, 'worn', ring(1.025), y0, top - 0.2, lowerStone, { bottom: false });
  extrude(out, 'cut', ring(1), top - 0.2, top, footing, { bottom: false });
  if (level < 2) return;
  for (const side of [-1, 1]) {
    const lateral = (side < 0 ? -left : right) - 0.34;
    if (lateral < 7) continue;
    // The low band is the surviving dressed protection above the submerged footing.
    const ring = outwardRing(
      [
        [station - 1.7, side * lateral * 0.78],
        [station - 0.45, side * lateral],
        [station + 1.6, side * lateral * 0.82],
        [station - 0.4, side * lateral * 0.65],
      ].map(([s, d]) => plan(s, d)),
    );
    extrude(out, 'cut', ring, top - 0.03, top + 0.065, cap, { bottom: false });
  }
}

function shafts(out, sequence, level) {
  for (const [i, pier] of piers.entries()) {
    const A = sequence[i],
      B = sequence[i + 1];
    const { station } = pier;
    const a = A.b,
      b = B.a;
    const base = Math.min(pier.top - 0.09, A.spring - 0.3, B.spring - 0.3);
    // Slightly broader spring-course support, hidden end caps wherever a bank closes the vault.
    faces(
      out,
      'stone',
      a,
      b,
      base,
      base,
      masonryY(a),
      masonryY(b),
      -half,
      half,
      ashlar,
      false,
      false,
    );
    const thickness = b - a;
    const f = F((a + b) * 0.5);
    const archTop = Math.min(masonryY(a), masonryY(b)) - 1.03;
    fbox(
      out,
      'stone',
      f,
      -thickness / 2,
      thickness / 2,
      base - 0.01,
      archTop,
      -half + 0.035,
      half - 0.035,
      ashlar,
    );
    if (level > 0) {
      const bandY = Math.min(A.spring, B.spring) - 0.34;
      if (bandY > base + 0.13)
        fbox(
          out,
          'worn',
          f,
          -thickness / 2 - 0.032,
          thickness / 2 + 0.032,
          base - 0.1,
          bandY,
          -half - 0.04,
          half + 0.04,
          lowerStone,
        );
    }
    cutwater(out, pier, level);
    if (Math.abs((a + b) * 0.5 - station) > 0.9)
      throw new Error('An arch stopped short of the mapped cutwater station');
  }
  const south = sequence[0],
    north = sequence.at(-1);
  for (const [a, b, base] of [
    [0, south.a, -0.86],
    [north.b, length, 2.87],
  ]) {
    faces(
      out,
      'stone',
      a,
      b,
      base,
      base,
      masonryY(a),
      masonryY(b),
      -half,
      half,
      ashlar,
      true,
      false,
    );
    const f = F(a === 0 ? a : b);
    fbox(out, 'stone', f, -0.12, 0.12, base, masonryY(a === 0 ? a : b), -half, half, footing);
  }
}

function promenade(out, level) {
  const count = [9, 25, 39, 55][level];
  const evenly = Array.from({ length: count + 1 }, (_, i) => (i * length) / count);
  const marks =
    level === 0 ? evenly : [...new Set([...evenly, ...stations])].toSorted((a, b) => a - b);
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1],
      b = marks[i];
    quad4(
      out,
      'paving',
      along(a, deck(a), half),
      along(b, deck(b), half),
      along(b, deck(b), -half),
      along(a, deck(a), -half),
      road,
    );
    faces(
      out,
      'stone',
      a,
      b,
      masonryY(a) - 0.028,
      masonryY(b) - 0.028,
      deck(a),
      deck(b),
      -half,
      half,
      ashlar,
      false,
      false,
    );
  }
  for (const side of [-1, 1]) {
    const d = (half - 0.26) * side;
    course(
      out,
      'stone',
      marks,
      (s) => deck(s) - 0.026,
      d - 0.28,
      d + 0.28,
      level === 0 ? 0.99 : 0.83,
      trim,
    );
    if (level >= 1) {
      course(out, 'cut', marks, (s) => deck(s) + 0.796, d - 0.33, d + 0.33, 0.16, cap);
      course(out, 'worn', marks, (s) => deck(s) - 0.36, d - 0.38, d + 0.38, 0.19, lowerStone);
    }
  }
  if (level < 2) return;
  // A subdued transverse edge and two differently laid paving zones read at pedestrian height.
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1],
      b = marks[i];
    quad4(
      out,
      'paving',
      along(a, deck(a) + 0.012, 1.69),
      along(b, deck(b) + 0.012, 1.69),
      along(b, deck(b) + 0.012, -1.69),
      along(a, deck(a) + 0.012, -1.69),
      centerPavers,
    );
  }
  for (const [i, station] of [
    25.8, 53.1, 79.3, 106.5, 135.2, 161.8, 190, 216.8, 244.5, 271, 293.2,
  ].entries()) {
    const f = F(station),
      y = deck(station);
    const d = (half - 0.68) * (i % 2 === 0 ? 1 : -1);
    fbox(out, 'metal', f, -0.095, 0.095, y, y + 3.02, d - 0.067, d + 0.067, fixtures);
    fbox(out, 'cut', f, -0.117, 0.117, y + 2.84, y + 3.13, d - 0.115, d + 0.115, lamp);
    fbox(out, 'metal', f, -0.17, 0.17, y + 3.13, y + 3.2, d - 0.16, d + 0.16, fixtures, {
      bottom: true,
    });
  }
  const s = 30.8,
    y = deck(s) - 1.02;
  const f = F(s),
    d = half + 0.083;
  const a = f.P(-0.36, y, d),
    b = f.P(0, y - 0.36, d),
    c = f.P(0.36, y, d),
    e = f.P(0, y + 0.36, d);
  tri(out, 'metal', a, b, c, beacon);
  tri(out, 'metal', a, c, e, beacon);
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  const sequence = bays();
  for (const [i, row] of sequence.entries()) arch(out, row, i, level);
  shafts(out, sequence, level);
  promenade(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
