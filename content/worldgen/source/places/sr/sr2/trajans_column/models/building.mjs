/**
 * Trajan's Column, Rome (AD 113), with the excavated floor of the Forum it stands on: the marble
 * column on its square pedestal, wound with the relief of the Dacian wars in 23 turns, under a square
 * platform with a railing, a round turret and the bronze Saint Peter of 1587. The column keeps the
 * Roman level, about 4.6 m under today's streets, in the court between the walls of the excavation;
 * southeast of it the standing granite shafts and the bases of the Basilica Ulpia.
 *
 * Frame (footprint.json): the origin is on the axis of the column, +Z runs southeast, square to the
 * side with the door and the inscription, +X northeast. Y = 0 is the Roman pavement; the streets are
 * at STREET, where the ground is graded and cut open along the walls (groundCutout). The column's
 * heights are its published courses. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 1 },
  masonry: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  marble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.88 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.8 },
  relief: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
  bronze: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.65, metallic: 0.15 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const EARTH = rgb('ab9674'),
  PAD = rgb('d8d2c4'),
  PLASTER = rgb('cdbd9f'),
  BRICK = rgb('a98370'),
  STONE = rgb('b3a48b'),
  COPING = rgb('d9d2c3'),
  MARBLE = rgb('dfd4c0'),
  PALE = rgb('e8dfcf'),
  WORN = rgb('cabca5'),
  RIDGE = rgb('ede4d4'),
  FIGURE = rgb('d5c8b1'),
  FIGURE2 = rgb('e3d8c4'),
  GRANITE = rgb('a3a5a5'),
  MENDED = rgb('937a69'),
  BRONZE = rgb('5d7b6d'),
  BRONZEDARK = rgb('465e54'),
  IRON = rgb('3f4446'),
  DARK = rgb('3a332b'),
  DOOR = rgb('46505a');
const pick = (detail, ...values) => values[detail];
const TAU = Math.PI * 2;
const at = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const s = (y, r) => [y, r, r];
/** Repeatable scatter in 0..1. */
const noise = (n) => {
  let v = Math.imul(Math.round(n * 16) + 0x9e37, 0x85ebca6b);
  v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
};

/** Height of today's streets over the Roman pavement. */
export const STREET = 4.6;
/** Inner face of the excavation's walls, from the south corner round by the west (mapped). */
const COURT = [
  [26.36, 65.2, 'earth'],
  [-30.04, 66.04, 'stone'],
  [-30.49, 50.53, 'stone'],
  [-24.34, 50.61, 'stone'],
  [-24.1, 20.57, 'brick'],
  [-24.36, 10.12, 'brick'],
  [-13.57, 10.09, 'brick'],
  [-13.84, -6.07, 'brick'],
  [-17.8, -9.49, 'plaster'],
  [-13.62, -14.39, 'arches'],
  [-9.68, -17.3, 'arches'],
  [-5.53, -18.75, 'arches'],
  [0.21, -19.73, 'arches'],
  [5.42, -18.9, 'arches'],
  [9.47, -17.37, 'arches'],
  [13.42, -14.46, 'arches'],
  [16.3, -11.51, 'plaster'],
  [17.81, -8.58, 'plaster'],
  [19.37, -4.63, 'plaster'],
  [19.95, 0.04, 'plaster'],
  [19.96, 6.37, 'plaster'],
  [22, 6.4, 'plaster'],
  [26.04, 10.47, 'stone'],
  [26.24, 43.93, 'stone'],
];
/** The ring moved outward by d metres, its corners mitred. */
export function courtRing(d) {
  const n = COURT.length;
  return COURT.map(([x, z], i) => {
    const [ax, az] = COURT[(i + n - 1) % n],
      [bx, bz] = COURT[(i + 1) % n];
    const e = [x - ax, z - az],
      f = [bx - x, bz - z],
      le = Math.hypot(...e),
      lf = Math.hypot(...f);
    // A side runs with the court on the side it faces: outward is the other way.
    const n1 = [e[1] / le, -e[0] / le],
      n2 = [f[1] / lf, -f[0] / lf];
    const m = [n1[0] + n2[0], n1[1] + n2[1]],
      k = 2 / (m[0] * m[0] + m[1] * m[1]);
    return [x + m[0] * k * d, z + m[1] * k * d];
  });
}

/** A round shaft lying from p to q. */
function log(out, p, q, r, sides, color) {
  const dx = q[0] - p[0],
    dz = q[2] - p[2],
    l = Math.hypot(dx, dz),
    ring = (c) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (i / sides) * TAU;
        return [c[0] - (dz / l) * r * Math.cos(a), c[1] + r * Math.sin(a), c[2] + (dx / l) * r * Math.cos(a)];
      });
  const A = ring(p),
    B = ring(q);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, 'granite', A[i], B[i], B[j], A[j], color);
  }
  fan(out, 'granite', A, color);
  fan(out, 'granite', B.slice().reverse(), color);
}

/** The floor of the excavation, its walls, their coping and railings. */
function court(out, detail) {
  const n = COURT.length,
    inner = courtRing(0),
    outer = courtRing(0.75),
    top = STREET + 0.35;
  // The floor in two convex-enough parts: the basilica's nave and the column's court.
  const flat = (points) => fan(out, 'earth', points.map(([x, z]) => [x, 0, z]), EARTH);
  flat([[-24.36, 10.12], [-24.1, 20.57], [-24.34, 50.61], [26.28, 50.61], [26.24, 43.93], [26.04, 10.47]]);
  flat([[-30.49, 50.53], [-30.04, 66.04], [26.36, 65.2], [26.28, 50.61], [-24.34, 50.61]]);
  flat([[-13.57, 10.195], [22, 10.442], [19.96, 6.37], [19.95, 0.04], [-13.9, 0.04]]);
  flat([[22, 10.442], [26.04, 10.47], [22, 6.4], [19.96, 6.37]]);
  flat([[-13.9, 0.04], [19.95, 0.04], [19.37, -4.63], [17.81, -8.58], [16.3, -11.51], [13.42, -14.46], [9.47, -17.37], [5.42, -18.9], [0.21, -19.73], [-5.53, -18.75], [-9.68, -17.3], [-13.62, -14.39], [-17.8, -9.49], [-13.84, -6.07]]);
  const tone = { earth: STONE, stone: STONE, brick: BRICK, plaster: PLASTER, arches: PLASTER };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      a = inner[i],
      b = inner[j],
      p = outer[i],
      q = outer[j],
      kind = COURT[i][2];
    const v = ([x, z], y) => [x, y, z];
    quad4(out, 'masonry', v(a, -0.6), v(b, -0.6), v(b, STREET), v(a, STREET), tone[kind]);
    quad4(out, 'marble', v(a, STREET), v(b, STREET), v(b, top), v(a, top), COPING);
    quad4(out, 'marble', v(a, top), v(b, top), v(q, top), v(p, top), COPING);
    quad4(out, 'marble', v(q, STREET - 0.8), v(p, STREET - 0.8), v(p, top), v(q, top), COPING);
    quad4(out, 'marble', v(b, STREET - 0.8), v(a, STREET - 0.8), v(p, STREET - 0.8), v(q, STREET - 0.8), COPING);
    if (detail < 2) continue;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = facade([a[0], a[1]], [(b[0] - a[0]) / length, (b[1] - a[1]) / length]);
    if (kind === 'arches') {
      // A blind arch of the retaining wall.
      const u = length / 2,
        r = Math.min(1.5, length * 0.34),
        steps = pick(detail, 0, 0, 6, 12);
      const arc = (rr) => Array.from({ length: steps + 1 }, (_, k) => [u + rr * Math.cos((k / steps) * Math.PI), 1.3 + rr * Math.sin((k / steps) * Math.PI)]);
      fan(out, 'dark', [F.P(u - r, 0, 0.05), F.P(u + r, 0, 0.05), ...arc(r).map(([x, y]) => F.P(x, y, 0.05))], DARK);
      const inside = arc(r),
        outside = arc(r + 0.35);
      for (let k = 0; k < steps; k++)
        quad4(out, 'relief', F.P(...inside[k], 0.09), F.P(...outside[k], 0.09), F.P(...outside[k + 1], 0.09), F.P(...inside[k + 1], 0.09), WORN);
    }
    if (kind === 'earth') continue;
    // Stone bollards on the coping, rails between them.
    const posts = Math.max(1, Math.round(length / pick(detail, 0, 0, 5, 2.6)));
    for (let k = 0; k < posts; k++) {
      const w = F.P((length * (k + 0.5)) / posts, 0, -0.38);
      lathe(out, 'granite', [w[0], w[2]], [s(top, 0.19), s(top + 0.85, 0.17), s(top + 1.05, 0.05)], pick(detail, 0, 0, 5, 8), COPING);
    }
    if (detail === 3)
      for (const y of [0.35, 0.8])
        beam(out, 'bronze', F.P(0.1, top + y, -0.38), F.P(length - 0.1, top + y, -0.38), 0.07, 0.07, IRON);
  }
}

/** Columns of the Basilica Ulpia: [x, z, height of the standing shaft; 0 for a base alone]. */
const BASILICA = [
  ...[-18.1, -12.6, -7.7, -2, 3.1, 8.4, 13.6, 19].map((x) => [x, 18.2, 0]),
  ...[[-18, 5.6], [-12.6, 6.4], [-7.5, 5.4], [-2.2, 6.6], [3, 5.8], [8.3, 6.2], [13.5, 5.2], [18.9, 6.3], [24.3, 5.8]].map(([x, h]) => [x, 25.8, h]),
  ...[[-28.6, 7.4], [-23.2, 7.8], [-17.7, 8.3], [-12.7, 8.1], [-7.4, 8.2], [-2.1, 7.9], [3.2, 8], [8.5, 7.6], [13.7, 7.7], [19.1, 7.3], [24.3, 7.4]].map(([x, h]) => [x, 52.3, h]),
  ...[-23, -17.7, -12.6, -7.4, -2, 3.4, 8.8, 14.1].map((x) => [x, 59.6, 0]),
];
function basilica(out, detail) {
  const sides = pick(detail, 4, 6, 10, 16);
  BASILICA.forEach(([x, z, height], i) => {
    if (detail > 1) abox(out, 'marble', [x - 0.75, -0.2, z - 0.75], [x + 0.75, 0.28, z + 0.75], WORN, { bottom: false });
    if (detail > 1) lathe(out, 'marble', [x, z], [s(0.28, 0.68), s(0.42, 0.7), s(0.6, 0.52)], sides, PALE);
    if (!height) {
      if (detail === 1) abox(out, 'marble', [x - 0.7, -0.2, z - 0.7], [x + 0.7, 0.5, z + 0.7], WORN, { bottom: false });
      return;
    }
    // The lower part is mended in brick on every second shaft.
    const mend = detail > 1 && i % 2 === 0 ? 0.6 + height * (0.2 + 0.25 * noise(i)) : 0;
    const bottom = detail > 1 ? 0.6 : -0.2;
    if (mend) lathe(out, 'relief', [x, z], [s(0.6, 0.47), s(mend, 0.46)], sides, MENDED, { capTop: false });
    lathe(out, 'granite', [x, z], [s(mend || bottom, 0.46), s(height, 0.41)], sides, GRANITE);
  });
  if (detail < 2) return;
  // Fallen drums and blocks along the rows.
  for (let i = 0; i < pick(detail, 0, 0, 18, 34); i++) {
    const x = -20 + 43 * noise(i * 3 + 1),
      z = i % 3 === 0 ? 14.2 + 2 * noise(i * 3 + 2) : i % 3 === 1 ? 61.6 + 2 * noise(i * 3 + 2) : 30 + 16 * noise(i * 3 + 2);
    const w = 0.5 + 0.7 * noise(i * 3 + 3);
    if (i % 4 === 0) {
      const a = noise(i + 77) * 0.8 - 0.4;
      log(out, [x - 1.2 * Math.cos(a), 0.24, z - 1.2 * Math.sin(a)], [x + 1.2 * Math.cos(a), 0.24, z + 1.2 * Math.sin(a)], 0.42, sides, GRANITE);
    } else abox(out, 'marble', [x - w / 2, -0.1, z - w / 3], [x + w / 2, 0.25 + 0.4 * noise(i + 9), z + w / 3], i % 2 ? PALE : WORN, { bottom: false });
  }
  // The great shaft lying northwest of the column, and the kerbs of the basilica's floor.
  log(out, [5, 0.5, -10.6], [11.6, 0.5, -6.6], 0.72, sides + 6, GRANITE);
  for (const z of [15.6, 62.8])
    abox(out, 'marble', [-23.6, -0.1, z], [25.6, 0.22, z + 0.7], WORN, { bottom: false });
}

const HALF = 2.62;
/** The four sides of a square of half-width h, facing out. */
const SIDES = (h) => [
  facade([-h, h], [1, 0]),
  facade([h, h], [0, -1]),
  facade([h, -h], [-1, 0]),
  facade([-h, -h], [0, 1]),
];

/** A square course with sloping sides: [y, half-width] from below. */
function courses(out, slot, layers, color) {
  for (let j = 0; j + 1 < layers.length; j++) {
    const [y0, h0] = layers[j],
      [y1, h1] = layers[j + 1];
    const c = (h, y) => [
      [-h, y, h],
      [h, y, h],
      [h, y, -h],
      [-h, y, -h],
    ];
    const lo = c(h0, y0),
      hi = c(h1, y1);
    for (let i = 0; i < 4; i++) quad4(out, slot, lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  }
  const [y, h] = layers.at(-1);
  fan(
    out,
    slot,
    [
      [-h, y, h],
      [h, y, h],
      [h, y, -h],
      [-h, y, -h],
    ],
    color,
  );
}

function pedestal(out, detail) {
  if (detail === 0) {
    courses(out, 'marble', [[-0.6, 3.1], [1.2, 3.1], [1.4, HALF], [4.3, HALF], [4.85, 2.95], [6.16, 2.5]], MARBLE);
    return;
  }
  abox(out, 'marble', [-4.5, -0.3, -4.5], [4.5, 0.15, 4.5], PAD, { bottom: false });
  courses(out, 'marble', [[-0.3, 3.1], [1.02, 3.1], [1.12, 2.98], [1.4, 2.74], [1.4, HALF], [4.28, HALF], [4.36, 2.74], [4.62, 2.95], [4.85, 2.95], [4.86, 2.62], [5.5, 2.58], [5.52, 2.46], [6.16, 2.46]], MARBLE);
  const sides = SIDES(HALF),
    w = HALF * 2;
  // The door and the inscription on the southeast side.
  const F = sides[0];
  const door = detail > 1 ? 0.6 : 0.62;
  fbox(out, 'marble', F, HALF - door - 0.24, HALF + door + 0.24, 0.15, 2.75, 0, detail > 1 ? 0.52 : 0.55, PALE);
  fbox(out, 'dark', F, HALF - door, HALF + door, 0.15, 2.5, 0.4, detail > 1 ? 0.6 : 0.68, DOOR);
  fbox(out, 'relief', F, HALF - 1.35, HALF + 1.35, 3.1, 4.12, 0, detail > 1 ? 0.06 : 0.12, PALE);
  if (detail < 2) return;
  // Lines of the inscription and the two Victories that hold it.
  if (detail === 3)
    for (let k = 0; k < 6; k++)
      quad4(out, 'dark', F.P(HALF - 1.2 + (k === 5 ? 0.3 : 0), 3.99 - k * 0.155, 0.075), F.P(HALF + 1.2 - (k === 5 ? 0.3 : 0), 3.99 - k * 0.155, 0.075), F.P(HALF + 1.2 - (k === 5 ? 0.3 : 0), 4.05 - k * 0.155, 0.075), F.P(HALF - 1.2 + (k === 5 ? 0.3 : 0), 4.05 - k * 0.155, 0.075), WORN);
  for (const side of [-1, 1]) {
    beam(out, 'relief', F.P(HALF + side * 1.75, 3.05, 0.02), F.P(HALF + side * 1.6, 4.1, 0.02), 0.42, 0.16, FIGURE);
    beam(out, 'relief', F.P(HALF + side * 1.95, 3.5, 0.02), F.P(HALF + side * 2.35, 4.15, 0.02), 0.34, 0.12, FIGURE2);
  }
  // Heaped arms on the other sides and beside the door: shields, and blades across them.
  sides.forEach((G, k) => {
    const list = pick(detail, 0, 0, 8, 14);
    for (let i = 0; i < list; i++) {
      const row = i % 2,
        u = 0.45 + ((w - 0.9) * (i + 0.5)) / list,
        y = (row ? 3.55 : 2.15) + 0.35 * (noise(k * 40 + i) - 0.5);
      if (k === 0 && (row || Math.abs(u - HALF) < 1.2)) continue;
      const rx = 0.24 + 0.16 * noise(k * 40 + i + 7),
        ry = 0.42 + 0.14 * noise(k * 40 + i + 13),
        ring = Array.from({ length: 8 }, (_, j) => [u + rx * Math.cos((j / 8) * TAU), y + ry * Math.sin((j / 8) * TAU)]);
      const tone = i % 3 ? FIGURE2 : FIGURE;
      fan(out, 'relief', ring.map(([a, b]) => G.P(a, b, 0.09)), tone);
      for (let j = 0; j < 8; j++) {
        const [a, b] = ring[j],
          [c, d] = ring[(j + 1) % 8];
        quad4(out, 'relief', G.P(a, b, 0), G.P(c, d, 0), G.P(c, d, 0.09), G.P(a, b, 0.09), tone);
      }
      if (detail === 3 && i % 2 === 0) {
        const lean = noise(k * 40 + i + 21) * 1.2 - 0.6;
        beam(out, 'relief', G.P(u - lean, y - 0.62, 0.02), G.P(u + lean, y + 0.62, 0.02), 0.12, 0.26, FIGURE);
      }
    }
    // Garlands and corner eagles of the upper course.
    const H = SIDES(2.6)[k],
      steps = pick(detail, 0, 0, 5, 10),
      swag = Array.from({ length: steps + 1 }, (_, j) => {
        const t = j / steps;
        return H.P(0.5 + 4.2 * t, 5.44 - 0.42 * Math.sin(t * Math.PI), 0.1);
      });
    beamPath(out, 'relief', swag, 0.24, 0.2, FIGURE2);
    const corner = [
      [-2.5, 2.5],
      [2.5, 2.5],
      [2.5, -2.5],
      [-2.5, -2.5],
    ][k];
    abox(out, 'relief', [corner[0] - 0.24, 4.84, corner[1] - 0.24], [corner[0] + 0.24, 5.62, corner[1] + 0.24], WORN, { bottom: false });
  });
}

const FOOT = 6.16,
  SHAFT = 6.99,
  NECK = 33.91,
  TOP = 35.07,
  TURNS = 23;
/** The shaft's radius, with the slight swelling of a column. */
const radius = (y) => {
  const t = (y - SHAFT) / (NECK - SHAFT);
  return 1.86 - 0.08 * t - 0.09 * t * t;
};

function shaft(out, detail) {
  const sides = pick(detail, 10, 16, 32, 48),
    rows = pick(detail, 2, 3, 6, 10);
  if (detail === 0) lathe(out, 'marble', [0, 0], [s(FOOT, 2.45), s(SHAFT, 2.1), s(SHAFT + 0.05, 1.86)], sides, PALE, { capTop: false });
  else
    lathe(out, 'marble', [0, 0], [s(FOOT, 2.3), s(FOOT + 0.14, 2.48), s(FOOT + 0.4, 2.53), s(FOOT + 0.66, 2.4), s(FOOT + 0.72, 2.12), s(SHAFT, 2.08), s(SHAFT + 0.06, 1.88)].filter((_, i) => detail > 1 || i % 2 === 0), sides, PALE, { capTop: false });
  const layers = Array.from({ length: rows + 1 }, (_, i) => {
    const y = SHAFT + ((NECK - SHAFT) * i) / rows;
    return s(y, radius(y));
  });
  lathe(out, 'marble', [0, 0], layers, sides, MARBLE, { capTop: false });
  // Echinus, abacus.
  if (detail < 2) lathe(out, 'marble', [0, 0], [s(NECK, 1.69), s(34.55, 2.15)], sides, WORN, { capTop: false });
  else {
    lathe(out, 'marble', [0, 0], [s(NECK, radius(NECK)), s(NECK, 1.8), s(NECK + 0.12, 1.8), s(34.5, 2.14), s(34.55, 2.14)], sides, MARBLE, { capTop: false });
    const eggs = pick(detail, 0, 0, 16, 28);
    for (let i = 0; i < eggs; i++) {
      const a = (i / eggs) * TAU;
      beam(out, 'relief', at(a, 1.84, 34.06), at(a, 2.14, 34.5), (eggs === 28 ? 0.3 : 0.5), 0.16, i % 2 ? PALE : FIGURE2);
    }
  }
  abox(out, 'marble', [-2.15, 34.55, -2.15], [2.15, TOP, 2.15], MARBLE);
  if (detail === 0) return;
  // The border of the relief: a raised line that climbs 23 turns.
  const per = pick(detail, 0, 12, 20, 32),
    pitch = (NECK - SHAFT) / TURNS,
    proud = pick(detail, 0, 0.1, 0.07, 0.07),
    tall = pick(detail, 0, 0.26, 0.16, 0.13);
  const total = Math.round((TURNS - 0.2) * per);
  // The band rises to the right as one looks at the column.
  const spot = (i) => {
    const y = SHAFT + 0.08 + (pitch * i) / per,
      a = -(i / per) * TAU + Math.PI / 2;
    return [a, y];
  };
  for (let i = 0; i < total; i++) {
    const [a, y] = spot(i),
      [b, z] = spot(i + 1);
    const p = (ang, yy, off) => at(ang, radius(yy) + off, yy);
    quad4(out, 'relief', p(a, y, proud), p(b, z, proud), p(b, z + tall, proud), p(a, y + tall, proud), RIDGE);
    if (detail < 2) continue;
    quad4(out, 'relief', p(a, y, -0.02), p(b, z, -0.02), p(b, z, proud), p(a, y, proud), WORN);
    quad4(out, 'relief', p(a, y + tall, proud), p(b, z + tall, proud), p(b, z + tall, -0.02), p(a, y + tall, -0.02), RIDGE);
  }
  if (detail < 2) return;
  // Figures of the relief, reduced to low upright folds between the lines.
  const crowd = pick(detail, 0, 0, 14, 48);
  for (let i = 0; i < TURNS * crowd - crowd / 4; i++) {
    const u = (i + 0.7 * noise(i)) / crowd,
      low = 0.22 * noise(i + 2100) * noise(i + 2500),
      y = SHAFT + 0.08 + pitch * u + tall + 0.05 + low,
      a = -u * TAU + Math.PI / 2;
    const h = (pitch - tall - 0.14 - low) * (1 - 0.6 * noise(i + 500)),
      half = (0.06 + 0.09 * noise(i + 900)) * (detail === 3 ? 1 : 2.4) / radius(y),
      lean = (noise(i + 3300) - 0.5) * 0.09,
      off = 0.04 + 0.05 * noise(i + 1300);
    const p = (ang, yy, o) => at(ang, radius(yy) + o, yy);
    const rise = (half * pitch) / TAU;
    const l0 = p(a + half, y - rise, -0.03),
      l1 = p(a + half + lean, y + h * 0.8, -0.03),
      m0 = p(a, y, off),
      m1 = p(a + lean, y + h, off),
      r0 = p(a - half, y + rise, -0.03),
      r1 = p(a - half + lean, y + h * 0.8, -0.03);
    const tone = noise(i + 1700) > 0.5 ? FIGURE : FIGURE2;
    quad4(out, 'relief', l0, m0, m1, l1, tone);
    quad4(out, 'relief', m0, r0, r1, m1, tone);
    tri(out, 'relief', l1, m1, r1, tone);
  }
  if (detail < 3) return;
  // Window slits of the stairs, four to a turn of the stairs.
  for (let i = 0; i < 43; i++) {
    const y = SHAFT + 0.9 + (25.2 * i) / 43,
      a = -(i / 4) * TAU + Math.PI / 4,
      half = 0.075 / radius(y);
    const p = (ang, yy) => at(ang, radius(yy) + 0.11, yy);
    quad4(out, 'dark', p(a + half, y), p(a - half, y), p(a - half, y + 0.42), p(a + half, y + 0.42), DARK);
  }
}

/** The platform's railing, the turret and the bronze apostle. */
function crown(out, detail) {
  const sides = pick(detail, 8, 12, 20, 32);
  if (detail < 2) lathe(out, 'marble', [0, 0], [s(TOP, 1.42), s(36.9, 1.42), s(37.6, 1.2), s(38.4, 0.75)], sides, PALE);
  else {
    lathe(out, 'marble', [0, 0], [s(TOP, 1.5), s(35.3, 1.5), s(35.3, 1.42), s(36.7, 1.4), s(36.75, 1.52), s(36.95, 1.55), s(37, 1.4), s(37.4, 1.3), s(37.75, 1.02), s(37.85, 0.72), s(38.1, 0.7), s(38.25, 0.92), s(38.4, 0.92)], sides, PALE);
    // Door to the platform, northeast.
    quad4(out, 'dark', [1.53, 35.12, 0.36], [1.53, 35.12, -0.36], [1.53, 36.55, -0.36], [1.53, 36.55, 0.36], DOOR);
    const e = 2.08;
    const square = [
      [-e, e],
      [e, e],
      [e, -e],
      [-e, -e],
    ];
    for (let k = 0; k < 4; k++) {
      const [ax, az] = square[k],
        [bx, bz] = square[(k + 1) % 4];
      for (const y of detail === 3 ? [35.3, 36.1] : [36.05]) beam(out, 'bronze', [ax, y, az], [bx, y, bz], 0.07, 0.07, IRON);
      const posts = pick(detail, 0, 0, 5, 14);
      for (let i = 0; i < posts; i++) {
        const t = i / posts;
        beam(out, 'bronze', [ax + (bx - ax) * t, TOP - 0.02, az + (bz - az) * t], [ax + (bx - ax) * t, 36.1, az + (bz - az) * t], i ? 0.05 : 0.09, i ? 0.05 : 0.09, IRON);
      }
    }
  }
  // Saint Peter looks northwest, the keys in his right hand and the book on his left arm.
  if (detail === 0) {
    lathe(out, 'bronze', [0, 0], [s(38.4, 0.62), s(40.6, 0.5), s(42.2, 0.2)], 5, BRONZE);
    return;
  }
  const around = pick(detail, 0, 6, 12, 20);
  lathe(out, 'bronze', [0, 0], [
    [38.4, 0.66, 0.6],
    [38.7, 0.6, 0.55],
    [39.6, 0.55, 0.46],
    [40.4, 0.56, 0.44],
    [41.05, 0.52, 0.34],
    [41.3, 0.3, 0.24],
    [41.42, 0.14, 0.14],
  ], around, BRONZE);
  sphere(out, 'bronze', [0, 41.68, -0.05], [0.21, 0.29, 0.24], BRONZE, pick(detail, 0, 6, 10, 16), pick(detail, 0, 3, 6, 10));
  // Right arm with the keys, left arm with the book.
  beam(out, 'bronze', [0.46, 41.02, 0], [0.8, 40.4, -0.2], 0.24, 0.24, BRONZE);
  beam(out, 'bronze', [0.8, 40.4, -0.2], [1.25, 40.62, -0.5], 0.17, 0.17, BRONZE);
  beam(out, 'bronze', [1.12, 40.6, -0.42], [1.62, 41.05, -0.72], 0.09, 0.12, BRONZEDARK);
  if (detail < 2) return;
  beam(out, 'bronze', [-0.44, 41.02, 0], [-0.6, 40.45, -0.12], 0.25, 0.25, BRONZE);
  beam(out, 'bronze', [-0.6, 40.45, -0.12], [-0.2, 40.38, -0.52], 0.18, 0.18, BRONZE);
  abox(out, 'bronze', [-0.5, 40.2, -0.66], [0.02, 40.34, -0.34], BRONZEDARK);
  // Beard, halo and the folds of the cloak.
  beam(out, 'bronze', [0, 41.62, -0.26], [0, 41.36, -0.3], 0.2, 0.14, BRONZE);
  const steps = pick(detail, 0, 0, 10, 20),
    halo = Array.from({ length: steps }, (_, i) => {
      const a = (i / steps) * TAU;
      return [0.42 * Math.cos(a), 41.84 + 0.42 * Math.sin(a) * 0.86, 0.17 + 0.42 * Math.sin(a) * 0.35];
    });
  beamPath(out, 'bronze', halo, 0.07, 0.07, BRONZEDARK, true);
  for (let i = 0; i < pick(detail, 0, 0, 6, 11); i++) {
    const a = (i / 11) * TAU + 0.2;
    beam(out, 'bronze', [0.62 * Math.cos(a), 38.45, 0.56 * Math.sin(a)], [0.5 * Math.cos(a + 0.35), 40.5, 0.4 * Math.sin(a + 0.35)], 0.13, 0.13, i % 2 ? BRONZE : BRONZEDARK);
  }
  beam(out, 'bronze', [-0.35, 41.05, 0.1], [0.5, 39.5, -0.42], 0.3, 0.16, BRONZE);
}

function build(out, detail) {
  court(out, detail);
  basilica(out, detail);
  pedestal(out, detail);
  shaft(out, detail);
  crown(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['earth', 'masonry', 'marble', 'granite', 'relief', 'bronze', 'dark'],
  });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
