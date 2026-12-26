/**
 * The Three Gorges Dam on the Yangtze: 2.3 km of concrete at one crest height, with the spillway's
 * twenty-three curved piers in the middle, a power station on either side of it standing at the
 * foot of the dam behind penstocks and a trestle road, the two guide walls that part the tailraces
 * from the stilling water, the block of the old temporary lock, the twin slabs of the ship lift and
 * the red gantry cranes along the crest.
 *
 * Frame (footprint.json): the origin is on the upstream face near the middle of the spillway, +X runs
 * along the dam to the left (northeast) bank and +Z downstream. Y = 0 is 60 m above sea level, so
 * `el(185)` is the crest, `el(175)` the full reservoir and `el(66)` the river below. The plan is the
 * mapped outline; the profiles are read from the photographs in reference-observations.json between
 * published levels. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  hall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const el = (metres) => metres - 60;
const FOOT = el(4); // foundations: the published height of 181 m below the crest

const CREST = rgb('cfcec8'),
  WALL = rgb('bfbeb7'),
  FACE = rgb('a7a6a0'),
  RIB = rgb('bbbab3'),
  STAIN = rgb('8b8a85'),
  DECK = rgb('a9a8a3');
const HALL = rgb('cfcec9'),
  ROOF = rgb('5e5d5b'),
  SKYLIGHT = rgb('4a5158'),
  VOID = rgb('35393b'),
  GATE = rgb('56626a'),
  WATER = rgb('5d6f6c');
const RED = rgb('cf4224'),
  RED_DARK = rgb('a8351f'),
  TRESTLE = rgb('a9b7bf');

const pick = (detail, ...values) => values[detail];

// ------------------------------------------------------------------------------ solids along the dam

const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** Triangles of a simple polygon given as [z, y] points, by ear clipping. */
function ears(polygon) {
  const area = polygon.reduce((s, p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const ring = area > 0 ? polygon.slice() : polygon.slice().reverse();
  const out = [];
  while (ring.length > 3) {
    let cut = -1;
    for (let i = 0; i < ring.length && cut < 0; i++) {
      const a = ring[(i + ring.length - 1) % ring.length],
        b = ring[i],
        c = ring[(i + 1) % ring.length];
      if (cross2(a, b, c) <= 1e-7) continue;
      const blocked = ring.some(
        (p) =>
          p !== a && p !== b && p !== c && cross2(a, b, p) >= 0 && cross2(b, c, p) >= 0 && cross2(c, a, p) >= 0,
      );
      if (!blocked) cut = i;
    }
    if (cut < 0) cut = 0;
    out.push([ring[(cut + ring.length - 1) % ring.length], ring[cut], ring[(cut + 1) % ring.length]]);
    ring.splice(cut, 1);
  }
  out.push(ring);
  return out;
}

/**
 * A solid of one cross-section from x0 to x1. The section runs clockwise as [z, y]: up the upstream
 * face, over the crest, down the downstream face; one that starts and ends at FOOT gets a floor. `paint`
 * colours a face by its index.
 */
function section(out, slot, profile, x0, x1, paint, { caps = [true, true], capColor = WALL } = {}) {
  for (let i = 0; i + 1 < profile.length; i++) {
    const [z, y] = profile[i],
      [Z, Y] = profile[i + 1];
    quad4(out, slot, [x1, y, z], [x0, y, z], [x0, Y, Z], [x1, Y, Z], typeof paint === 'function' ? paint(i) : paint);
  }
  const [z, y] = profile[0],
    [Z, Y] = profile[profile.length - 1];
  if (y === FOOT && Y === FOOT) quad4(out, slot, [x0, y, z], [x1, y, z], [x1, Y, Z], [x0, Y, Z], typeof paint === 'function' ? paint(0) : paint);
  const tris = caps.some(Boolean) ? ears(profile) : [];
  for (const t of tris) {
    // ears() returns counterclockwise in [z, y]: that faces -X.
    const at = (x) => t.map(([z, y]) => [x, y, z]);
    if (caps[0]) tri(out, slot, ...at(x0), capColor);
    if (caps[1]) tri(out, slot, ...at(x1).reverse(), capColor);
  }
}

const plate = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const DOWN = facade([0, 0], [1, 0]); // u is x, d is z
const UP = facade([0, 0], [-1, 0]); // u is -x, d is -z

// ------------------------------------------------------------------------------ cranes

/** A crest gantry: a portal across the dam with a big and a small winch house. */
function gantry(out, x, z, base, size, detail, { twin = true, houses = 2 } = {}) {
  const s = size;
  const box = (x0, x1, y0, y1, z0, z1, color = RED) =>
    abox(out, 'steel', [x + x0 * s, base + y0 * s, z + z0 * s], [x + x1 * s, base + y1 * s, z + z1 * s], color);
  const legs = [-9, 9];
  if (detail < 2) {
    for (const d of legs) abox(out, 'steel', [x - 5.5 * s, base, z + (d - 1.7) * s], [x + 5.5 * s, base + 22 * s, z + (d + 1.7) * s], RED, { bottom: false });
    box(-6, 6, 22, 25.5, -15, 15);
    abox(out, 'steel', [x - 5.5 * s, base + 25.5 * s, z + 1 * s], [x + 5.5 * s, base + 34 * s, z + 12 * s], RED, { bottom: false });
    return;
  }
  for (const d of legs) {
    for (const e of [-6, 6]) {
      if (detail === 3)
        beam(out, 'steel', [x + e * 1.12 * s, base, z + d * 1.06 * s], [x + e * 0.85 * s, base + 22.4 * s, z + d * s], 2.2 * s, 2.6 * s, RED);
      else box(e - 1.2, e + 1.2, 0, 22.4, d - 1.3, d + 1.3);
    }
    box(-7.4, 7.4, 0, 1.6, d * 1.06 - 1.3, d * 1.06 + 1.3, RED_DARK);
    box(-5.2, 5.2, 12, 13.6, d - 0.9, d + 0.9);
    if (detail === 3)
      for (const e of [-1, 1])
        beam(out, 'steel', [x + e * 5.6 * s, base + 2 * s, z + d * 1.03 * s], [x - e * 4.8 * s, base + 12 * s, z + d * s], 0.8 * s, 0.8 * s, RED);
  }
  for (const e of [-5.4, 5.4]) box(e - 1, e + 1, 22.4, 25.4, -16, twin ? 16 : 13);
  box(-7, 7, 25.4, 26.1, -16, 15, RED_DARK);
  box(-5.6, 5.6, 26.1, 34, 2.2, 12.4);
  if (houses > 1) box(-4.2, 4.2, 26.1, 32, -13.6, -5.6);
  if (detail === 3) {
    box(-5.9, 5.9, 34, 34.7, 1.9, 12.7, RED_DARK);
    if (houses > 1) box(-4.5, 4.5, 32, 32.6, -13.9, -5.3, RED_DARK);
    // Windows of the houses and the jib that hangs below the girders.
    for (const [zz, w, y] of [[12.4, 4.6, 29], ...(houses > 1 ? [[-13.6, 3.4, 28.4]] : [])])
      for (const u of [-0.6, 0, 0.6]) {
        const F = facade([x, z + zz * s], [zz > 0 ? 1 : -1, 0]);
        plate(out, 'dark', F, (u * w - 0.7) * s, (u * w + 0.7) * s, base + y * s, base + (y + 2) * s, 0.12, VOID);
      }
    for (const sx of [-1, 1]) {
      const F = facade([x + sx * 5.6 * s, z], [0, -sx]);
      for (const u of [-10, -7.3, -4.6]) plate(out, 'dark', F, (sx > 0 ? u - 0.7 : -u - 0.7) * s, (sx > 0 ? u + 0.7 : -u + 0.7) * s, base + 29 * s, base + 31 * s, 0.12, VOID);
    }
    beam(out, 'steel', [x, base + 24 * s, z - 9 * s], [x, base + 15 * s, z + 1 * s], 1 * s, 1.2 * s, RED);
    beam(out, 'steel', [x, base + 22 * s, z - 14 * s], [x, base + 9 * s, z - 14 * s], 0.5, 0.5, VOID);
    box(-1.2, 1.2, 6.5, 9, -15.2, -12.8, rgb('d8a024'));
    beam(out, 'steel', [x + 3 * s, base + 34 * s, z + 7 * s], [x + 3 * s, base + 40 * s, z + 7 * s], 0.5, 0.5, RED_DARK);
  }
}

// ------------------------------------------------------------------------------ dam sections

const SLOPE = 0.72; // run per rise of the downstream face
const onFace = (y) => 12 + (el(150) - y) * SLOPE;

/** The section of the powerhouse and end blocks: crest beam, recessed wall, sloping face. */
const damProfile = (toe = 82) => [
  [3, FOOT],
  [3, el(185)],
  [24, el(185)],
  [24, el(177.5)],
  [12, el(177.5)],
  [12, el(150)],
  [onFace(el(toe)), el(toe)],
  [onFace(el(toe)), FOOT],
];
const damPaint = (i) => [WALL, DECK, CREST, STAIN, STAIN, FACE, WALL][i];

const UNIT = 38.3;
const LEFT = { x0: 232, x1: 868, units: Array.from({ length: 14 }, (_, i) => 262 + UNIT * i), tail: 181, towers: [320, 520, 730, 846] };
const RIGHT = { x0: -917, x1: -357, units: Array.from({ length: 12 }, (_, i) => -384 - UNIT * i), tail: 190, towers: [-620, -896] };

/** A stair and lift tower standing out from the downstream face up to the crest. */
function faceTower(out, x, width, foot, detail) {
  const z0 = 11,
    z1 = 29;
  abox(out, 'concrete', [x - width / 2, foot, z0], [x + width / 2, el(190), z1], CREST, { bottom: true });
  if (detail < 2) return;
  const F = facade([x, z1], [1, 0]);
  for (const y of [180.2, 185.4])
    for (const u of [-1.7, 1.7])
      plate(out, 'dark', F, u - 1.2, u + 1.2, el(y), el(y + 3), 0.12, VOID);
  if (detail === 3) {
    const S = facade([x - width / 2, 20], [0, 1]);
    plate(out, 'dark', S, -2, 2, el(142), el(178), 0.12, GATE);
  }
}

/** The dam behind one power station: fins, the ribbed face, the trestle road and the intakes. */
function powerDam(out, { x0, x1, units, towers }, detail) {
  // The ends run a metre into their neighbours.
  section(out, 'concrete', damProfile(), x0 - 1, x1 + 1, damPaint);
  const face = (y, proud) => [y, onFace(y) + proud];
  // Intakes: a comb of trash-rack piers down the upstream face, the length of the station.
  const a = x0 + 8,
    b = x1 - 8;
  if (detail === 1) {
    for (const c of units) for (const e of [-0.25, 0.25]) plate(out, 'concrete', UP, -(c + e * UNIT) - 5, -(c + e * UNIT) + 5, el(62), el(180), -2.75, STAIN);
  } else {
    const n = Math.round((b - a) / (UNIT / (detail === 3 ? 6 : 4)));
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n,
        w = detail === 3 ? 1.9 : 2.6;
      fbox(out, 'concrete', UP, -x - w / 2, -x + w / 2, FOOT, el(184.6), -3.4, 0.6, WALL);
    }
    fbox(out, 'concrete', UP, -b, -a, el(181), el(184.8), -3.4, 0.9, CREST, { bottom: true });
  }
  // Fins under the crest beam, two to a unit and on past the units to the end towers, over the
  // raised strips that run down the face between them.
  const fins = [];
  for (let k = -1; k <= units.length * 2 + 3; k++) {
    const x = units[0] + (k - 0.5) * (UNIT / 2) * Math.sign(units[1] - units[0]);
    if (x > x0 + 4 && x < x1 - 4 && !towers.some((t) => Math.abs(t - x) < 7.6)) fins.push(x);
  }
  for (const x of fins) {
    const w = pick(detail, 0, 2.8, 1.8, 1.6),
      l = x - w / 2,
      r = x + w / 2;
    if (detail === 1) {
      quad4(out, 'concrete', [l, el(139), 21], [r, el(139), 21], [r, el(177.6), 21], [l, el(177.6), 21], CREST);
      quad4(out, 'concrete', [r, el(139), 21], [r, el(139), 12], [r, el(177.6), 12], [r, el(177.6), 21], WALL);
      quad4(out, 'concrete', [l, el(139), 12], [l, el(139), 21], [l, el(177.6), 21], [l, el(177.6), 12], WALL);
    } else fbox(out, 'concrete', DOWN, l, r, el(139), el(177.6), 12, 21, CREST);
    if (detail === 3) {
      // The slanting head of the fin.
      quad4(out, 'concrete', [l, el(171), 21], [r, el(171), 21], [r, el(177.4), 23.6], [l, el(177.4), 23.6], CREST);
      for (const sx of [-1, 1]) {
        const p = [[x + (sx * w) / 2, el(171), 21], [x + (sx * w) / 2, el(177.4), 21], [x + (sx * w) / 2, el(177.4), 23.6]];
        tri(out, 'concrete', ...(sx > 0 ? p : p.reverse()), CREST);
      }
    }
    const u = x + UNIT / 4,
      half = 5.6;
    if (u + half > x1 || u - half < x0) continue;
    const [y0, z0] = face(el(121), 0.9),
      [y1, z1] = face(el(148), 0.9);
    quad4(out, 'concrete', [u - half, y0, z0], [u + half, y0, z0], [u + half, y1, z1], [u - half, y1, z1], RIB);
    if (detail > 1)
      for (const sx of [-1, 1]) {
        const p = [[u + sx * half, y0, z0], [u + sx * half, y0, z0 - 1.4], [u + sx * half, y1, z1 - 1.4], [u + sx * half, y1, z1]];
        quad4(out, 'concrete', ...(sx > 0 ? p : p.reverse()), WALL);
      }
  }
  if (detail > 1) {
    fbox(out, 'concrete', DOWN, x0 + 4, x1 - 4, el(162), el(163.4), 12, 15.5, CREST, { bottom: true });
    if (detail === 3)
      for (const c of units)
        for (const e of [-0.42, -0.12, 0.12, 0.42]) plate(out, 'dark', DOWN, c + e * UNIT - 1.1, c + e * UNIT + 1.1, el(164), el(167.4), 12.12, VOID);
    // The pipe rail half way down the face.
    fbox(out, 'concrete', DOWN, x0 + 4, x1 - 4, el(130.5), el(132), onFace(el(130.5)) - 1, onFace(el(130.5)) + 2, STAIN, { bottom: true });
  }
  // The road at 120 m on its trestle.
  const road = 53;
  fbox(out, 'concrete', DOWN, x0 + 2, x1 - 2, el(117.4), el(120), onFace(el(120)) - 1.5, road, DECK, { bottom: true });
  if (detail > 1) {
    for (const d of [road - 1.2]) fbox(out, 'concrete', DOWN, x0 + 2, x1 - 2, el(120), el(121.2), d, d + 1, CREST);
    const n = Math.round((x1 - x0) / (detail === 3 ? UNIT / 3 : UNIT / 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + 5 + ((x1 - x0 - 10) * i) / n;
      fbox(out, 'steel', DOWN, x - 0.8, x + 0.8, el(80), el(117.4), road - 3, road - 1.4, TRESTLE);
      if (detail === 3) {
        fbox(out, 'steel', DOWN, x - 0.7, x + 0.7, el(98), el(117.4), road - 10, road - 8.6, TRESTLE);
        beam(out, 'steel', [x, el(116), road - 2.2], [x, el(104), road - 9.3], 0.7, 0.7, TRESTLE);
        if (i < n && i % 2 === 0) {
          const X = x0 + 5 + ((x1 - x0 - 10) * (i + 1)) / n;
          beam(out, 'steel', [x, el(98), road - 2.2], [X, el(116), road - 2.2], 0.7, 0.7, TRESTLE);
          beam(out, 'steel', [X, el(98), road - 2.2], [x, el(116), road - 2.2], 0.7, 0.7, TRESTLE);
        }
      }
    }
    fbox(out, 'steel', DOWN, x0 + 4, x1 - 4, el(114.6), el(117), road - 1.4, road - 0.4, TRESTLE, { bottom: true });
  }
  // The penstocks come out under the road in concrete humps.
  for (const c of units) {
    const top = [[c - 5, el(113), onFace(el(113)) - 1], [c + 5, el(113), onFace(el(113)) - 1]],
      low = [[c + 6.4, el(92), 80], [c - 6.4, el(92), 80]];
    const foot = [[c - 15, el(80), onFace(el(80)) - 2], [c + 15, el(80), onFace(el(80)) - 2], [c + 11, el(80), 82], [c - 11, el(80), 82]];
    quad4(out, 'concrete', low[1], low[0], top[1], top[0], CREST);
    quad4(out, 'concrete', foot[3], foot[2], low[0], low[1], WALL);
    if (detail === 0) continue;
    quad4(out, 'concrete', foot[2], foot[1], top[1], low[0], RIB);
    quad4(out, 'concrete', foot[0], foot[3], low[1], top[0], RIB);
  }
  for (const x of towers) faceTower(out, x, 13, el(120), detail);
}

/** The power station at the foot of the dam: annex and switchgear, the long hall, the tail deck. */
function powerhouse(out, { x0, x1, units, tail }, detail) {
  const a = x0 + (x0 > 0 ? 8 : 4),
    b = x1 - 4;
  // Yard, annex and tail deck stand on one block down to the river bed.
  abox(out, 'concrete', [x0 + 0.4, FOOT - 0.5, 56], [x1 - 0.4, el(82), tail], DECK, { bottom: true });
  abox(out, 'hall', [a, el(82), 84], [b, el(104), 99], HALL, { bottom: false });
  // The hall under its shallow arched roof.
  const eave = el(109.5),
    z0 = 98,
    z1 = 140;
  const arch = [[z0, el(82)], [z0, eave], [z0 + 9, el(112.6)], [119, el(114.2)], [z1 - 9, el(112.6)], [z1, eave], [z1, el(82)]];
  section(out, 'hall', arch.slice(0, 2), a, b, HALL, { caps: [false, false] });
  section(out, 'hall', arch.slice(5), a, b, HALL, { caps: [false, false] });
  section(out, 'roof', arch.slice(1, 6), a, b, ROOF, { caps: [false, false] });
  for (const t of ears(arch)) {
    tri(out, 'hall', ...t.map(([z, y]) => [a, y, z]), HALL);
    tri(out, 'hall', ...t.map(([z, y]) => [b, y, z]).reverse(), HALL);
  }
  if (detail > 0) {
    const per = detail === 1 ? 1 : 2;
    for (const c of units)
      for (let i = 0; i < per; i++) {
        const x = c + (per === 1 ? 0 : (i - 0.5) * UNIT * 0.5),
          w = detail === 1 ? 2.6 : 1.4;
        // A rooflight across the arch.
        for (const [p, q] of [[arch[2], arch[3]], [arch[3], arch[4]]])
          quad4(out, 'dark', [x + w, p[1] + 0.35, p[0]], [x - w, p[1] + 0.35, p[0]], [x - w, q[1] + 0.35, q[0]], [x + w, q[1] + 0.35, q[0]], SKYLIGHT);
      }
  }
  const T = facade([0, tail], [1, 0]);
  if (detail === 1) {
    for (const c of units) plate(out, 'dark', T, c - 13, c + 13, el(60), el(77.5), 0.2, GATE);
    return;
  }
  if (detail < 2) return;
  fbox(out, 'hall', facade([0, z1], [1, 0]), a, b, eave - 0.4, eave + 1.3, -1.2, 0.5, HALL, { bottom: true });
  // Draft-tube bays: three dark slots a unit between piers, under a heavy coping.
  fbox(out, 'concrete', T, x0, x1, el(79), el(83.2), 0, 2.4, CREST, { bottom: true });
  for (const c of units)
    for (let i = 0; i < 3; i++) {
      const u = c + (i - 1) * 11.6;
      plate(out, 'dark', T, u - 3.6, u + 3.6, el(58), el(79), 0.15, GATE);
      if (detail === 3) for (const e of [-1, 1]) fbox(out, 'concrete', T, u + e * 4.4 - 0.8, u + e * 4.4 + 0.8, el(50), el(79), 0, 2, WALL);
      else fbox(out, 'concrete', T, u + 4.4, u + 7.2, el(50), el(79), 0, 2, WALL);
    }
  // Gate rails on the tail deck, vents along the hall, switchgear on the annex.
  for (const z of [tail - 26, tail - 8]) abox(out, 'concrete', [x0 + 3, el(82), z], [x1 - 3, el(82.5), z + 1.6], STAIN, { bottom: false });
  for (const c of units) {
    abox(out, 'hall', [c - 2.2, el(82), 140], [c + 2.2, el(89), 143], HALL, { bottom: false });
    const z = 91;
    for (const e of detail === 3 ? [-0.36, -0.12, 0.12, 0.36] : [-0.25, 0.25]) {
      const x = c + e * UNIT;
      abox(out, 'steel', [x - 0.6, el(104), z - 4.6], [x + 0.6, el(114), z - 3.4], TRESTLE, { bottom: false });
      abox(out, 'steel', [x - 0.6, el(104), z + 3.4], [x + 0.6, el(114), z + 4.6], TRESTLE, { bottom: false });
      if (detail === 3) abox(out, 'steel', [x - 0.5, el(112.6), z - 3.5], [x + 0.5, el(113.6), z + 3.5], TRESTLE);
    }
    abox(out, 'steel', [c - 16, el(112.4), z - 4.4], [c + 16, el(113.4), z - 3.6], TRESTLE);
    abox(out, 'steel', [c - 16, el(112.4), z + 3.6], [c + 16, el(113.4), z + 4.4], TRESTLE);
    if (detail === 3) {
      abox(out, 'concrete', [c - 9, el(82), 85 - 11], [c + 9, el(90), 85 - 1.5], STAIN, { bottom: false });
      plate(out, 'dark', facade([0, 140], [1, 0]), c - 14, c - 8, el(84), el(90), 0.12, GATE);
      plate(out, 'dark', facade([0, 140], [1, 0]), c + 8, c + 14, el(84), el(90), 0.12, GATE);
    }
  }
}

const SPILL = { x0: -287, x1: 197 };
/** Curved outer edge of the spillway piers, and the chute between them, as [z, elevation]. */
const PIER = [[23, 177.5], [21.4, 166], [22.4, 154], [26.5, 142.5], [34, 130.5], [44, 119], [54, 111.4], [63, 109.4], [73, 112]];
const CHUTE = [[9, 158], [15, 155.5], [21, 147.5], [27, 137.5], [34.5, 126.5], [44.5, 115], [54.5, 107.6], [63, 105.6], [73, 108]];

/** The spillway: twenty-two surface chutes between curved piers over twenty-three deep outlets. */
function spillway(out, detail) {
  const { x0, x1 } = SPILL,
    bays = 22,
    pitch = (x1 - x0) / (bays + 0.62),
    pier = pitch * 0.62;
  const thin = (points) => (detail > 1 ? points : points.filter((_, i) => i !== 1 && i % 2 === 0));
  // One section the length of the spillway: crest bridge, the gates in its shade, the chute.
  const body = [[3, FOOT], [3, el(185)], [24, el(185)], [24, el(177.5)], [9.3, el(177.5)], ...thin(CHUTE).map(([z, y]) => [z, el(y)]), [73, FOOT]];
  section(out, 'concrete', body, x0 - 1, x1 + 1, (k) => (k === 0 ? WALL : k === 1 ? DECK : k === 2 ? CREST : k === 3 ? STAIN : k === body.length - 2 ? WALL : FACE));
  plate(out, 'dark', DOWN, x0, x1, el(157.9), el(177.5), 9.45, GATE);
  // The piers stand on it, their feet inside the chute.
  const curve = thin(PIER).map(([z, y]) => [z, el(y)]);
  const profile = [[9.4, el(140)], [9.4, el(177.55)], ...curve, [72.9, el(100)], [44, el(104)], [24, el(130)]];
  for (let i = 0; i <= bays; i++) {
    const x = x0 + pitch * i;
    section(out, 'concrete', profile.slice(1, profile.length - 2), x, x + pier, (k) => (k === 0 ? CREST : k < 3 ? CREST : RIB), { caps: [false, false] });
    for (const t of ears(profile)) {
      const at = (X) => t.map(([z, y]) => [X, y, z]);
      tri(out, 'concrete', ...at(x), FACE);
      tri(out, 'concrete', ...at(x + pier).reverse(), FACE);
    }
    if (detail > 1) fbox(out, 'concrete', UP, -x - pier, -x, FOOT, el(184.6), -3.4, 1.2, WALL);
    if (i < bays) plate(out, 'dark', UP, -x - pitch, -x - pier, el(157.8), el(177.6), detail > 1 ? -2.9 : -2.75, GATE);
  }
  // The deep outlets: walls standing out below the lip, a dark mouth between each pair.
  const wall = (x, w) => {
    const p = [[72.5, FOOT], [72.5, el(105.6)], [80, el(105)], [104, el(90)], [104, FOOT]];
    section(out, 'concrete', p, x - w / 2, x + w / 2, (k) => (k === 3 ? WALL : CREST), { capColor: WALL });
  };
  abox(out, 'concrete', [x0 - 1, FOOT, 72], [x1 + 1, el(84), 103.8], FACE, { bottom: true });
  abox(out, 'concrete', [x0 - 1, FOOT - 1, 103], [x1 + 1, el(66.5), 127.4], STAIN, { bottom: true });
  const outlets = 23,
    walls = detail === 1 ? 12 : 24;
  for (let i = 0; i < walls; i++) wall(x0 + 4 + ((x1 - x0 - 8) * i) / (walls - 1), detail === 1 ? 14 : 8.4);
  if (detail > 1)
    for (let i = 0; i < outlets; i++) {
      const x = x0 + 4 + ((x1 - x0 - 8) * (i + 0.5)) / outlets;
      plate(out, 'dark', DOWN, x - 3.6, x + 3.6, el(86.4), el(97), 73.15, VOID);
      plate(out, 'dark', facade([0, 104], [1, 0]), x - 3.2, x + 3.2, el(67), el(76), 0.15, VOID);
    }
}

/** The solid block either side of the spillway, and the guide wall that runs on from it. */
function guideWalls(out, detail) {
  for (const [x0, x1, tower] of [
    [-357, -287, -322],
    [197, 232, 214],
  ]) {
    section(out, 'concrete', damProfile(100), x0, x1, damPaint);
    if (detail > 1) fbox(out, 'concrete', UP, -x1, -x0, FOOT, el(184.6), -3.4, 0.6, WALL);
    faceTower(out, tower, 17, el(100), detail);
    // Stepped wall between the tailrace and the spillway's basin.
    const w0 = x0 < 0 ? -357 : 200,
      w1 = x0 < 0 ? -294 : 232;
    section(out, 'concrete', [[44, FOOT], [44, el(106)], [76, el(106)], [106, el(88)], [128, el(84)], [128, FOOT]], w0, w1, (k) => (k === 1 ? DECK : CREST), { capColor: STAIN });
  }
  const left = [[202, 126], [231, 126], [233, 352], [208, 345]];
  const wallRight = [[-294, 126], [-341, 127], [-343, 461], [-340, 502], [-324, 561], [-305, 603], [-271, 654], [-264, 669], [-271, 668], [-299, 642], [-326, 596], [-343, 545], [-355, 501], [-359.5, 401], [-357.4, 187], [-357, 124]];
  for (const ring of [left, detail > 1 ? wallRight : wallRight.filter((_, i) => i % 2 === 0 || i < 3 || i > 12)]) {
    extrude(out, 'concrete', ring, FOOT, el(82.6), STAIN, { topColor: DECK });
    if (detail > 1) {
      const n = ring.length;
      for (let i = 0; i < n; i++) {
        const a = ring[i],
          b = ring[(i + 1) % n],
          length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (length < 40 || (a[1] < 130 && b[1] < 130)) continue;
        beam(out, 'concrete', [a[0], el(83.2), a[1]], [b[0], el(83.2), b[1]], 1.2, 1.4, CREST);
      }
    }
  }
  if (detail > 1)
    for (const [x, z] of [[220, 340], [-267, 664], [-349, 420]]) {
      abox(out, 'concrete', [x - 2.4, el(60), z - 2.4], [x + 2.4, el(92), z + 2.4], CREST);
      abox(out, 'concrete', [x - 3.4, el(92), z - 3.4], [x + 3.4, el(94.4), z + 3.4], CREST);
    }
}

// ------------------------------------------------------------------------------ left bank

/** Frame of the ship lift: s runs down its axis from the upstream face, t to the left bank. */
const LIFT = (() => {
  const o = [1099.7, -14],
    a = [0.1945, 0.9809]; // along the mapped chamber, downstream
  return facade(o, [a[1], -a[0]]); // u = t, d = s
})();

function shipLift(out, detail) {
  const F = LIFT;
  const block = (slot, t0, t1, y0, y1, s0, s1, color) => fbox(out, slot, F, t0, t1, y0, y1, s0, s1, color, { bottom: true });
  // Upper head: two walls and the trough of water between them.
  block('concrete', -20, -9, FOOT, el(185), -4, 92, WALL);
  block('concrete', 9, 34, FOOT, el(185), -4, 96, WALL);
  block('concrete', -9.1, 9.1, FOOT, el(170), -3, 92, WALL);
  block('dark', -9.05, 9.05, el(170), el(174.6), -2, 91.9, WATER);
  // The gantry road on tapered piers that runs into the lift.
  const n = pick(detail, 3, 3, 5, 5);
  for (const t of [-14, 14]) {
    for (let i = 0; i < n; i++) {
      const s = 2 + (84 * i) / (n - 1);
      const base = 3.1,
        top = 2;
      const ring = (h, y) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([p, q]) => F.P(t + p, y, s + q));
      const A = ring(base, el(185)),
        B = ring(top, el(207.4));
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4;
        quad4(out, 'concrete', A[k], B[k], B[j], A[j], CREST);
      }
    }
    block('concrete', t - 1.7, t + 1.7, el(207.4), el(211), -3, 94, DECK);
  }
  // Two slabs of four towers with the chamber's slot between them, tied across at the top.
  const s0 = 93,
    s1 = 228;
  for (const side of [-1, 1]) {
    const t0 = side < 0 ? -26.5 : 9.6,
      t1 = side < 0 ? -9.6 : 26.5;
    block('concrete', t0, t1, FOOT, el(214), s0, s1, CREST);
    if (detail < 1) continue;
    const S = side < 0 ? facade(F.P(t0, 0, s0).filter((_, i) => i !== 1), F.normal) : facade(F.P(t1, 0, s1).filter((_, i) => i !== 1), F.normal.map((v) => -v));
    // Dark seams of the four towers and the windows between them.
    for (const u of [40, 88]) plate(out, 'dark', S, u, u + 7, el(84), el(196), 0.2, GATE);
    if (detail > 1) {
      for (let k = 0; k < 7; k++)
        for (const u of [40, 88]) fbox(out, 'concrete', S, u - 0.2, u + 7.2, el(96 + k * 14), el(99 + k * 14), 0, 0.7, WALL, { bottom: true });
      fbox(out, 'concrete', S, 0, 135, el(195.4), el(197), 0, 0.8, WALL, { bottom: true });
      const E = facade(F.P(t0, 0, s1).filter((_, i) => i !== 1), F.along);
      for (let k = 0; k < 7; k++) plate(out, 'dark', E, side < 0 ? 11 : 2.6, side < 0 ? 14.2 : 5.8, el(92 + k * 15), el(96 + k * 15), 0.12, VOID);
    }
  }
  // Inside the slot: the breast wall below the upper channel and the ties overhead.
  block('concrete', -9.7, 9.7, FOOT, el(170), 91, 97, STAIN);
  for (const s of pick(detail, [], [150, 214], [112, 134, 158, 182, 206, 224], [112, 134, 158, 182, 206, 224]))
    block('concrete', -9.7, 9.7, el(191), el(195), s, s + 3.4, WALL);
  block('steel', -9.7, 9.7, el(203), el(211), 168, 180, RED_DARK);
  block('dark', -9.7, 9.7, el(40), el(64), 97, 226, WATER);
  if (detail > 1)
    for (const t of [-9.6, 9.6])
      for (const s of [120, 148, 176, 204])
        block('dark', t > 0 ? 8.4 : -9.7, t > 0 ? 9.7 : -8.4, el(64), el(190), s, s + 5, GATE);
  // Lower head: gate walls, the bridge across and its red winch house.
  for (const [t0, t1] of [
    [-30, -9.6],
    [9.6, 26],
  ])
    block('concrete', t0, t1, FOOT - 1, el(84), 227, 256, WALL);
  block('concrete', -26, 22, el(84), el(88.4), 233, 243, DECK);
  block('steel', -25, -11, el(88.4), el(96), 232, 244, RED);
  if (detail > 1)
    for (const t of [-12, 12]) block('steel', t - 1.4, t + 1.4, el(88), el(103), 246, 249, rgb('dd9a2a'));
  // The bridge cranes on the gantry road.
  if (detail > 0)
    for (const s of [44, 78]) {
      block('steel', -16, 16, el(211), el(214), s, s + 9, RED);
      block('steel', -13, 1, el(214), el(222), s, s + 9, RED);
      if (detail > 1) block('steel', 5, 13, el(214), el(219.5), s + 1, s + 8, RED);
    }
}

function leftBank(out, detail) {
  // The massive block of the old temporary lock, on its mapped outline.
  const ring = [[868, 1.4], [868, 13.3], [933, 13.6], [932, -2], [978, -3.6], [978, 14], [1010, 10.6], [1081, -8.8], [1088, 26], [1038, 27], [1049.4, 63.6], [1024.3, 72.7], [1015.2, 45.6], [958.4, 47.5], [955.4, 66.2], [926.4, 65.6], [925, 47], [881, 47.4], [868, 48]];
  extrude(out, 'concrete', detail > 0 ? ring : ring.filter((_, i) => ![1, 2, 3, 5, 6].includes(i)), FOOT, el(185), WALL, { topColor: DECK });
  // Bank wall beyond the lift, down into the hillside.
  extrude(out, 'concrete', [[1112, -17], [1297.5, -66.3], [1302.5, -45.9], [1140, -3]], el(70), el(185), WALL, { topColor: DECK });
  if (detail > 1) {
    // Weathered streaks and lift joints on the bare walls.
    const F = facade([958.4, 47.5], [56.8, -1.9]);
    for (let i = 0; i < 7; i++) plate(out, 'concrete', F, 3 + i * 8, 5.2 + i * 8, el(100 + (i % 3) * 9), el(183.6), 0.12, STAIN);
    const B = facade([1140, -3], [162.5, -42.9]);
    for (let i = 0; i < 7; i++) plate(out, 'concrete', B, 30 + i * 19, 32 + i * 19, el(150), el(184), 0.12, STAIN);
    // Gate houses on the deck and the stair on the tower beside it.
    for (const [x, z, w, d, h] of [[890, 30, 8, 7, 9], [905, 34, 5, 5, 6], [946, 40, 7, 7, 7], [986, 28, 8, 8, 6], [1024, 30, 9, 8, 7], [996, 38, 5, 5, 5], [1040, 8, 9, 7, 6]])
      abox(out, 'concrete', [x - w / 2, el(185), z - d / 2], [x + w / 2, el(185 + h), z + d / 2], CREST, { bottom: false });
    if (detail === 3) {
      const S = facade([926.4, 65.6], [29, 0.6]);
      for (let k = 0; k < 14; k++) {
        const y = el(98 + k * 6);
        beam(out, 'concrete', S.P(k % 2 ? 9 : 21, y, 0.5), S.P(k % 2 ? 21 : 9, y + 6, 0.5), 0.9, 0.9, STAIN);
      }
    }
  }
  // The raised gate frame the tall crane works over.
  if (detail > 0)
    for (const x of [952, 972]) for (const z of [18, 40]) abox(out, 'concrete', [x - 2, el(185), z - 2], [x + 2, el(194), z + 2], CREST, { bottom: false });
  abox(out, 'concrete', [947, el(194), 13], [977, el(196.4), 45], DECK);
  if (detail === 0) return;
  // Mooring towers in the reservoir on the line of the lift's upper approach.
  for (const [x, z] of [[1058, -139], [1071, -72]])
    abox(out, 'concrete', [x - 4.5, el(60), z - 4.5], [x + 4.5, el(184), z + 4.5], WALL, { bottom: false });
}

function rightBank(out, detail) {
  section(out, 'concrete', damProfile(96), -1028, -917, damPaint);
  if (detail > 1) fbox(out, 'concrete', UP, 917, 1028, FOOT, el(184.6), -3.4, 0.6, WALL);
  // Intake tower of the underground station, standing in the reservoir on its own.
  abox(out, 'concrete', [-1307, el(60), -107], [-1052, el(185), -75], WALL, { bottom: false });
  if (detail > 0)
    for (let i = 0; i < 6; i++) {
      const x = -1290 + i * 40;
      abox(out, 'dark', [x, el(140), -107.3], [x + 22, el(180), -106], GATE);
      if (detail > 1) for (const e of [5.5, 11, 16.5]) abox(out, 'concrete', [x + e - 0.8, el(140), -108.4], [x + e + 0.8, el(181), -107], CREST);
    }
  abox(out, 'concrete', [-1075, el(177), -76], [-1058, el(185), 14], DECK);
}

/** Parapets, rails, gate hatches and huts along the whole crest. */
function crest(out, detail) {
  if (detail < 2) return;
  const top = el(185);
  const x0 = -1028,
    x1 = 868;
  for (const [z, Z] of [[23, 24.2], [-0.4, 0.8]]) {
    if (z < 0) fbox(out, 'concrete', DOWN, x0, x1, top - 0.5, top + 1.3, z, 3.2, CREST, { bottom: true });
    else fbox(out, 'concrete', DOWN, x0, x1, top, top + 1.4, z, Z, CREST);
  }
  for (const z of [5.6, 18.6]) fbox(out, 'concrete', DOWN, x0 + 6, x1 - 4, top, top + 0.35, z, z + 1, STAIN);
  const n = detail === 3 ? 60 : 30;
  for (let i = 0; i < n; i++) {
    const x = -1000 + (1850 * i) / n;
    abox(out, 'concrete', [x, top, 8.4], [x + 9, top + 0.9, 13.4], i % 3 ? CREST : STAIN, { bottom: false });
  }
  for (const x of [-840, -520, -360, -60, 120, 400, 610, 800])
    abox(out, 'concrete', [x - 4, top, 13.8], [x + 4, top + 7, 18], CREST, { bottom: false });
}

function cranes(out, detail) {
  const top = el(185);
  for (const x of [-900, -845, 60, 168, 270, 448, 668, 838]) gantry(out, x, 12.5, top, 1, detail);
  gantry(out, -1180, -91, top, 0.95, detail, { houses: 1 });
  gantry(out, 915, 30, top, 0.86, detail);
  gantry(out, 962, 29, el(196.4), 1, detail, { houses: 1 });
  // Tail-gate cranes on both power stations.
  if (detail > 1) for (const [x, tail] of [[262, 181], [300, 181], [-392, 190], [-420, 190]]) gantry(out, x, tail - 16, el(82), 0.78, detail === 3 ? 2 : 1);
}

function build(out, detail) {
  for (const station of [LEFT, RIGHT]) {
    powerDam(out, station, detail);
    powerhouse(out, station, detail);
  }
  spillway(out, detail);
  guideWalls(out, detail);
  rightBank(out, detail);
  leftBank(out, detail);
  shipLift(out, detail);
  crest(out, detail);
  cranes(out, detail);
}

/** The skyline level: the long level crest, dark fins, the pale spillway and halls, lift and cranes. */
function skyline(out) {
  for (const { x0, x1, units, tail } of [LEFT, RIGHT]) {
    section(out, 'concrete', damProfile(), x0, x1, damPaint, { caps: [false, false] });
    for (let i = 0; i < units.length; i += 3) {
      const [l, r] = [units[i] - 4, units[i] + 4];
      quad4(out, 'concrete', [l, el(139), 21], [r, el(139), 21], [r, el(177.6), 21], [l, el(177.6), 21], CREST);
      quad4(out, 'concrete', [r, el(139), 21], [r, el(139), 12], [r, el(177.6), 12], [r, el(177.6), 21], WALL);
      quad4(out, 'concrete', [l, el(139), 12], [l, el(139), 21], [l, el(177.6), 21], [l, el(177.6), 12], WALL);
    }
    fbox(out, 'concrete', DOWN, x0 + 2, x1 - 2, el(116), el(120), onFace(el(120)) - 1.5, 53, DECK, { bottom: true });
    abox(out, 'concrete', [x0, FOOT, 56], [x1, el(82), tail], DECK, { bottom: true });
    abox(out, 'hall', [x0 + 6, el(82), 84], [x1 - 4, el(104), 99], HALL, { bottom: false });
    const a = x0 + 6,
      b = x1 - 4;
    abox(out, 'hall', [a, el(82), 98], [b, el(109.5), 140], HALL, { bottom: false });
    section(out, 'roof', [[98, el(109.4)], [98.2, el(109.8)], [119, el(114.2)], [139.8, el(109.8)], [140, el(109.4)]], a, b, ROOF, { capColor: ROOF });
    plate(out, 'dark', facade([0, tail], [1, 0]), x0 + 12, x1 - 12, el(60), el(77), 0.3, GATE);
  }
  const { x0, x1 } = SPILL,
    bays = 9,
    pitch = (x1 - x0) / (bays + 0.55);
  const body = [[3, FOOT], [3, el(185)], [24, el(185)], [24, el(177.5)], [9, el(177.5)], [9, el(158)], [26, el(138)], [48, el(111)], [73, el(106)], [73, FOOT]];
  section(out, 'concrete', body, x0, x1, (k) => [WALL, DECK, CREST, GATE, GATE, STAIN, STAIN, STAIN, WALL][k]);
  const pier = [[22, el(177.5)], [22, el(154)], [46, el(118)], [73, el(112)]];
  for (let i = 0; i <= bays; i++) {
    const x = x0 + pitch * i,
      X = x + pitch * 0.55;
    section(out, 'concrete', pier, x, X, CREST, { caps: [false, false] });
    for (const [p, q, r] of [[[9, el(158)], pier[0], pier[1]], [[9, el(150)], pier[1], pier[2]], [[46, el(108)], pier[2], pier[3]]]) {
      tri(out, 'concrete', [x, p[1], p[0]], [x, r[1], r[0]], [x, q[1], q[0]], FACE);
      tri(out, 'concrete', [X, p[1], p[0]], [X, q[1], q[0]], [X, r[1], r[0]], FACE);
    }
  }
  abox(out, 'concrete', [x0, FOOT, 72], [x1, el(90), 104], STAIN, { bottom: true });
  for (const [a, b, t] of [[-357, -287, -322], [197, 232, 214]]) {
    section(out, 'concrete', damProfile(100), a, b, damPaint, { caps: [a > 0, a < 0] });
    faceTower(out, t, 17, el(100), 0);
    abox(out, 'concrete', [a < 0 ? a : a + 6, FOOT, 44], [b, el(98), 128], CREST, { bottom: true });
  }
  extrude(out, 'concrete', [[202, 126], [231, 126], [233, 352], [208, 345]], FOOT, el(82.6), STAIN, { topColor: DECK });
  extrude(out, 'concrete', [[-294, 126], [-341, 127], [-343, 461], [-305, 603], [-264, 669], [-326, 596], [-359.5, 440], [-357, 126]], FOOT, el(82.6), STAIN, { topColor: DECK });
  for (const x of [520, 846, -620, -896]) faceTower(out, x, 13, el(120), 0);
  section(out, 'concrete', damProfile(96), -1028, -917, damPaint, { caps: [true, false] });
  abox(out, 'concrete', [-1307, el(60), -107], [-1052, el(185), -75], WALL, { bottom: false });
  abox(out, 'concrete', [-1075, el(177), -76], [-1058, el(185), 14], DECK);
  leftBank(out, 0);
  const F = LIFT;
  fbox(out, 'concrete', F, -20, 34, FOOT, el(185), -4, 96, WALL);
  for (const [t0, t1] of [[-26.5, -9.6], [9.6, 26.5]]) fbox(out, 'concrete', F, t0, t1, FOOT, el(214), 93, 228, CREST);
  fbox(out, 'dark', F, -9.7, 9.7, FOOT, el(186), 95, 226, VOID);
  fbox(out, 'concrete', F, -16, 16, el(206), el(211), -3, 94, DECK, { bottom: true });
  for (const s of [0, 45]) fbox(out, 'concrete', F, -16.4, 16.4, el(185), el(206), s, s + 5, CREST);
  for (const x of [-872, 114, 270, 448, 668, 838, 940]) {
    const top = el(185);
    abox(out, 'steel', [x - 5, top, 5], [x + 5, top + 22, 20], RED, { bottom: false });
    abox(out, 'steel', [x - 6.5, top + 22, -3], [x + 6.5, top + 33, 27], RED);
  }
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['concrete', 'hall', 'roof', 'steel', 'dark'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
