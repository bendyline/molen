/**
 * Lenin's Mausoleum on Red Square, Moscow (Alexey Shchusev, 1930): a stepped pyramid of polished red
 * granite cut by black labradorite bands, with the word ЛЕНИН over its door and a pillared chamber on
 * top. The lower tier is the tribune: red walls in front of the two stairs that climb from beside the
 * door to a walk behind the red parapet. A low granite wall with metal gates rings the court.
 *
 * Frame (footprint.json): the top chamber stands at the origin, +Z faces Red Square (northeast), +X
 * runs northwest along the Kremlin wall. Outlines follow the mapped parts; heights are read from
 * photographs. Granite is laid in slabs of slightly different tones, as it is seen on the building.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fbox, outwardRing, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  red: { slot: 'wall', graph: 'stone_granite', roughness: 0.5 },
  black: { slot: 'trim', graph: 'stone_granite', roughness: 0.35 },
  metal: { slot: 'door', graph: 'metal_painted', roughness: 0.6 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const RED = rgb('a8625c'),
  PORPHYRY = rgb('7c4d55'),
  LETTER = rgb('b5503f');
const BLACK = rgb('3a3733'),
  LABRADOR = rgb('4a4b4b'),
  PAVING = rgb('6b6d6e'),
  CURB = rgb('5d6062');
const DOOR = rgb('74806f'),
  BARS = rgb('2b2c2c'),
  VOID = rgb('1d1b1c'),
  GRASS = rgb('66794a');

/** A steady number in 0..1 for a slab, so that tones never change from build to build. */
const tone = (a, b, c) => {
  const n = Math.abs(Math.floor(a * 7919 + b * 104729 + c * 1299709)) % 997;
  return ((n * 463) % 997) / 997;
};
const shade = (color, k) => color.map((v) => Math.min(1, v * k));

/** A face laid in courses of slabs. */
function slabs(out, slot, F, a, b, y, Y, color, courses, size, d = 0) {
  if (!courses) {
    quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
    return;
  }
  for (let r = 0; r < courses; r++) {
    const n = Math.max(1, Math.round((b - a) / size) + (r % 2));
    const lo = y + ((Y - y) * r) / courses,
      hi = y + ((Y - y) * (r + 1)) / courses;
    for (let i = 0; i < n; i++) {
      const u = a + ((b - a) * i) / n,
        v = a + ((b - a) * (i + 1)) / n;
      const k = 0.88 + 0.24 * tone(F.P(u, 0, 0)[0] + r * 3.7, Y * 1.3 + i, F.P(v, 0, 0)[2] + courses);
      quad4(out, slot, F.P(u, lo, d), F.P(v, lo, d), F.P(v, hi, d), F.P(u, hi, d), shade(color, k));
    }
  }
}

/** A block between two corners; `lay` = [courses, slab length]. */
function mass(out, slot, [x0, z0, x1, z1], y, Y, color, { lay = [0, 0], top = true, bottom = false, topColor = color, sides = 'swne' } = {}) {
  const faces = {
    s: [facade([x0, z1], [1, 0]), x1 - x0],
    w: [facade([x0, z0], [0, 1]), z1 - z0],
    n: [facade([x1, z0], [-1, 0]), x1 - x0],
    e: [facade([x1, z1], [0, -1]), z1 - z0],
  };
  for (const k of sides) slabs(out, slot, faces[k][0], 0, faces[k][1], y, Y, color, ...lay);
  if (top) quad4(out, slot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
  if (bottom) quad4(out, slot, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color);
}

const GROUND = -1.2;
const COURT = 0.32,
  PORCH = 0.78;

/** Red granite letters set in the black lintel: center of each, in strokes [x, y] of a unit box. */
const LETTERS = [
  [-2.62, 'L'],
  [-1.33, 'E'],
  [0, 'N'],
  [1.32, 'I'],
  [2.64, 'N'],
];
function lettering(out, F, y, h, detail) {
  const w = 0.33,
    t = 0.14;
  const at = (c, p) => p.map(([u, v]) => F.P(c + u, y + v * h, 0.06));
  const stroke = (c, p) => quad4(out, 'red', ...at(c, p), LETTER);
  const post = (c, u) => stroke(c, [[u, 0], [u + t, 0], [u + t, 1], [u, 1]]);
  const bar = (c, a, b, v) => stroke(c, [[a, v], [b, v], [b, v + t / h], [a, v + t / h]]);
  for (const [c, letter] of LETTERS) {
    if (detail < 2) {
      stroke(c, [[-w, 0], [w, 0], [w, 1], [-w, 1]]);
      continue;
    }
    if (letter === 'L') {
      stroke(c, [[-w, 0], [-w + t, 0], [0, 0.78], [-0.08, 1]]);
      stroke(c, [[w - t, 0], [w, 0], [0.08, 1], [0, 0.78]]);
      stroke(c, [[-0.08, 1], [0, 0.78], [0.08, 1], [0, 1.001]]);
    } else if (letter === 'E') {
      post(c, -w);
      for (const v of [0, 0.5 - t / h / 2, 1 - t / h]) bar(c, -w + t, w, v);
    } else {
      post(c, -w);
      post(c, w - t);
      if (letter === 'N') bar(c, -w + t, w - t, 0.5 - t / h / 2);
      else stroke(c, [[-w + t, 0], [w - t, 0.76], [w - t, 1], [-w + t, 0.24]]);
    }
  }
}

/** The recessed front: black wall, stepped door frame, the overhanging lintel with the name. */
function front(out, detail) {
  const F = facade([0, 8.8], [1, 0]);
  slabs(out, 'black', F, -9.1, 9.1, COURT, 4.05, LABRADOR, detail > 1 ? 2 : 0, 2.1);
  const L = facade([0, 10.6], [1, 0]);
  // Lintel: soffit, face, and the raised slab with the letters.
  quad4(out, 'black', L.P(-9.05, 3.95, -1.8), L.P(9.05, 3.95, -1.8), L.P(9.05, 3.95, 0), L.P(-9.05, 3.95, 0), BLACK);
  slabs(out, 'black', L, -9.05, 9.05, 3.95, 5.32, BLACK, detail > 1 ? 1 : 0, 2.2);
  fbox(out, 'black', L, -4.3, 4.3, 3.9, 5.4, 0, 0.14, LABRADOR, { bottom: true });
  lettering(out, facade([0, 10.74], [1, 0]), 4.3, 0.72, detail);
  if (detail === 1) {
    quad4(out, 'metal', F.P(-1.05, PORCH, 0.12), F.P(1.05, PORCH, 0.12), F.P(1.05, 3.6, 0.12), F.P(-1.05, 3.6, 0.12), DOOR);
    return;
  }
  // Frame in three steps, darker than the wall.
  fbox(out, 'black', F, -2.4, -1.75, PORCH, 3.95, 0, 0.1, BLACK);
  fbox(out, 'black', F, 1.75, 2.4, PORCH, 3.95, 0, 0.1, BLACK);
  fbox(out, 'black', F, -1.68, -1.33, PORCH, 3.95, 0, 0.3, shade(BLACK, 0.85));
  fbox(out, 'black', F, 1.33, 1.68, PORCH, 3.95, 0, 0.3, shade(BLACK, 0.85));
  fbox(out, 'black', F, -1.33, 1.33, 3.6, 3.95, 0, 0.18, shade(BLACK, 0.8), { bottom: true });
  doors(out, F, 0, 1.05, PORCH, 3.6, detail);
}

function doors(out, F, u, half, y, Y, detail) {
  for (const s of [-1, 1]) {
    const a = s < 0 ? u - half : u + 0.015,
      b = s < 0 ? u - 0.015 : u + half;
    fbox(out, 'metal', F, a, b, y, Y, 0, 0.08, DOOR);
    if (detail < 3) continue;
    // A narrow sunk panel framed by a moulding, and a bronze pull.
    const m = (a + b) / 2;
    for (const [p, q, h, k] of [[m - 0.22, m - 0.16, y + 0.35, Y - 0.35], [m + 0.16, m + 0.22, y + 0.35, Y - 0.35]])
      fbox(out, 'metal', F, p, q, h, k, 0.08, 0.13, shade(DOOR, 0.8));
    for (const h of [y + 0.35, Y - 0.41]) fbox(out, 'metal', F, m - 0.16, m + 0.16, h, h + 0.06, 0.08, 0.13, shade(DOOR, 0.8), { bottom: true });
    fbox(out, 'metal', F, u + s * 0.13 - 0.025, u + s * 0.13 + 0.025, y + 1.05, y + 1.4, 0.08, 0.17, rgb('b08a4a'), { bottom: true });
  }
}

/** One of the two tribunes beside the door, s = -1 (southeast) or 1 (northwest). */
function tribune(out, s, detail) {
  const at = ([x0, z0, x1, z1]) => (s > 0 ? [x0, z0, x1, z1] : [-x1, z0, -x0, z1]);
  const lay = (rows, size) => (detail > 1 ? [rows, size] : [0, 0]);
  const flank = s > 0 ? 'e' : 'w',
    inner = s > 0 ? 'w' : 'e';
  // Red base: the long side wall, and the thin wall before the stair.
  mass(out, 'red', at([9.1, -6.6, 11.85, 12.5]), GROUND, 3.45, RED, { lay: lay(3, 2.3), sides: `${flank}n` });
  mass(out, 'red', at([5.6, 11.95, 11.85, 12.5]), GROUND, 3.45, RED, { lay: lay(3, 2.3), sides: `s${inner}` });
  quad4(out, 'red', ...((p) => (s > 0 ? p : [...p].reverse()))([[s * 11.3, GROUND, 11.95], [s * 5.6, GROUND, 11.95], [s * 5.6, 3.45, 11.95], [s * 11.3, 3.45, 11.95]]), shade(RED, 0.92));
  // Black ledges stepping back over it.
  mass(out, 'black', at([9.15, -6.4, 11.4, 5.2]), 3.3, 4.08, BLACK, { lay: lay(1, 2.6) });
  mass(out, 'black', at([7.4, 11.99, 11.4, 12.3]), 3.4, 4.08, BLACK, { lay: lay(1, 2.6) });
  mass(out, 'black', at([10.75, 5.2, 11.4, 12.2]), 3.3, 4.08, BLACK, { lay: lay(1, 2.6) });
  // The stair box on the flank.
  mass(out, 'black', at([10.4, 5.2, 10.85, 11.95]), GROUND, 5.02, BLACK, { lay: lay(1, 5) });
  mass(out, 'black', at([9.1, 5.2, 10.5, 6.9]), 3.4, 5.02, BLACK, {});
  if (detail === 1) {
    mass(out, 'black', at([8.9, 6.9, 10.5, 11.95]), GROUND, 3.6, BLACK, { sides: inner });
    return;
  }
  // Red steps: up behind the thin wall, then back along the flank.
  const up = 6;
  for (let i = 0; i < up; i++)
    mass(out, 'red', at([5.3 + i * 0.6, 10.6, 8.95, 11.95]), PORCH - 0.1 + i * 0.3, PORCH + 0.2 + i * 0.3, shade(RED, 0.95), { sides: `${inner}` });
  const rise = detail > 2 ? 9 : 4;
  for (let i = 0; i < rise; i++) {
    const z = 11.95 - (i * 5.05) / rise,
      y = PORCH + 2 - 0.2 + (i * 2.4) / rise;
    mass(out, 'red', at([8.95, 6.9, 10.4, z]), y - 0.3, y + 2.4 / rise, shade(RED, 0.95), { sides: `s` });
  }
  quad4(out, 'black', ...((p) => (s > 0 ? p : [...p].reverse()))([[s * 8.95, COURT, 10.6], [s * 8.95, COURT, 11.95], [s * 8.95, 2.7, 11.95], [s * 8.95, 2.7, 10.6]].reverse()), BLACK);
  // A grille across the foot of the stair.
  if (detail > 2) {
    const G = facade([s * 6.2, 11.3 + s * 0.65], [0, -s]);
    for (let i = 0; i < 9; i++) fbox(out, 'metal', G, 0.06 + i * 0.145, 0.09 + i * 0.145, 1.1, 3.1, -0.02, 0.02, BARS);
    for (const y of [1.15, 2.75]) fbox(out, 'metal', G, 0.02, 1.28, y, y + 0.05, -0.03, 0.03, BARS, { bottom: true });
  } else {
    const G = facade([s * 6.2, 11.3 + s * 0.65], [0, -s]);
    for (const u of [0.1, 0.45, 0.8, 1.1]) quad4(out, 'metal', G.P(u, 1.1, 0), G.P(u + 0.09, 1.1, 0), G.P(u + 0.09, 3.1, 0), G.P(u, 3.1, 0), BARS);
  }
}

/** The stepped pyramid over the tribune. */
function pyramid(out, detail) {
  const lay = (rows, size) => (detail > 1 ? [rows, size] : [0, 0]);
  // Black body and band; the band runs a hand past the body.
  mass(out, 'black', [-9.12, -8.25, 9.12, 8.8], GROUND, 4.05, LABRADOR, { lay: lay(2, 2.4), sides: 'wne', top: false });
  mass(out, 'black', [-9.3, -8.4, 9.3, 5.2], 4.05, 5.32, BLACK, { lay: lay(1, 2.3), sides: 'swne', bottom: true });
  quad4(out, 'black', [-9.05, 5.32, 10.6], [9.05, 5.32, 10.6], [9.05, 5.32, 5], [-9.05, 5.32, 5], BLACK);
  for (const s of [-1, 1]) {
    const F = facade([s * 9.05, s > 0 ? 10.6 : 5.2], [0, -s]);
    slabs(out, 'black', F, 0, 5.4, 3.95, 5.32, BLACK, detail > 1 ? 1 : 0, 2.6);
  }
  // Red parapet round the walk of the tribune.
  const p = 0.35;
  const [x, z0, z1] = [9.0, -8.15, 10.5];
  mass(out, 'red', [-x, z0, x, z1], 5.32, 6.6, RED, { lay: lay(1, 1.95), top: false });
  const cap = (a) => quad4(out, 'red', [a[0], 6.6, a[3]], [a[2], 6.6, a[3]], [a[2], 6.6, a[1]], [a[0], 6.6, a[1]], shade(RED, 1.06));
  cap([-x, z1 - p, x, z1]);
  cap([-x, z0, x, z0 + p]);
  cap([-x, z0 + p, -x + p, z1 - p]);
  cap([x - p, z0 + p, x, z1 - p]);
  // Inside of the parapet and the floor of the walk.
  const inside = [-x + p, z0 + p, x - p, z1 - p];
  const [a, b, c, d] = inside;
  for (const q of [[[a, d], [c, d]], [[c, d], [c, b]], [[c, b], [a, b]], [[a, b], [a, d]]])
    quad4(out, 'red', [q[1][0], 5.6, q[1][1]], [q[0][0], 5.6, q[0][1]], [q[0][0], 6.6, q[0][1]], [q[1][0], 6.6, q[1][1]], shade(RED, 0.85));
  quad4(out, 'black', [a, 5.6, d], [c, 5.6, d], [c, 5.6, b], [a, 5.6, b], PAVING);
  mass(out, 'red', [-7.35, -7.2, 7.35, 8.85], 5.6, 6.85, RED, { lay: lay(1, 2.4) });
  mass(out, 'red', [-5.5, -5.45, 5.5, 5.35], 6.85, 8.8, RED, { lay: lay(3, 1.75) });
  mass(out, 'red', [-4.35, -4.25, 4.35, 4.1], 8.8, 9.42, RED, { lay: lay(1, 1.9) });
  mass(out, 'red', [-3.5, -3.4, 3.5, 3.4], 9.42, 9.92, PORPHYRY, { lay: lay(1, 1.75) });
  chamber(out, detail);
}

/** The pillared chamber on top: five openings between black pillars on every side. */
function chamber(out, detail) {
  const r = 2.95,
    [y, low, high, Y] = [9.92, 10.12, 11.02, 11.62];
  mass(out, 'red', [-2.5, -2.5, 2.5, 2.5], Y, 11.95, PORPHYRY, { lay: detail > 1 ? [1, 1.7] : [0, 0] });
  if (detail === 1) {
    mass(out, 'red', [-r, -r, r, r], y, Y, PORPHYRY);
    for (const [o, t] of [[[0, r], [1, 0]], [[0, -r], [-1, 0]], [[r, 0], [0, -1]], [[-r, 0], [0, 1]]]) {
      const F = facade(o, t);
      for (let i = -2; i <= 2; i++) quad4(out, 'shade', F.P(i * 0.955 - 0.3, low, 0.05), F.P(i * 0.955 + 0.3, low, 0.05), F.P(i * 0.955 + 0.3, high, 0.05), F.P(i * 0.955 - 0.3, high, 0.05), VOID);
    }
    return;
  }
  mass(out, 'red', [-r, -r, r, r], y, low, PORPHYRY, { lay: [1, 1.9] });
  mass(out, 'red', [-r, -r, r, r], high, Y, PORPHYRY, { lay: [1, 1.5], bottom: true });
  mass(out, 'shade', [-1.9, -1.9, 1.9, 1.9], low, high, VOID, { top: false });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [sx * (r - 0.29), sz * (r - 0.29)];
      mass(out, 'red', [c[0] - 0.285, c[1] - 0.285, c[0] + 0.285, c[1] + 0.285], low, high, PORPHYRY, { top: false });
    }
  for (const [o, t] of [[[0, r], [1, 0]], [[0, -r], [-1, 0]], [[r, 0], [0, -1]], [[-r, 0], [0, 1]]]) {
    const F = facade(o, t);
    for (const u of [-1.4325, -0.4775, 0.4775, 1.4325]) fbox(out, 'black', F, u - 0.18, u + 0.18, low, high, -0.45, -0.05, LABRADOR);
  }
}

/** Court: paving, porch and steps, the low wall with its gates. */
function court(out, detail) {
  const slab = outwardRing([[-18.4, -10.9], [18.6, -10.9], [18.6, 18.6], [-18.4, 18.6]]);
  extrude(out, 'black', slab, GROUND, COURT, PAVING);
  // Porch: a black polished floor, three steps to the door.
  mass(out, 'black', [-12.8, 8.6, 12.9, 13.4], COURT - 0.1, PORCH, BLACK, { topColor: LABRADOR });
  for (const s of [-1, 1]) mass(out, 'black', s > 0 ? [3.7, 13.4, 12.9, 14.25] : [-12.8, 13.4, -3.7, 14.25], COURT - 0.1, PORCH, BLACK, { sides: 'swe', topColor: LABRADOR });
  if (detail > 1)
    for (const [z, y] of [[13.75, PORCH - 0.15], [14.1, PORCH - 0.3]]) mass(out, 'black', [-3.7, 13.35, 3.7, z], COURT - 0.1, y, BLACK, { sides: 's', topColor: LABRADOR });
  // Strips of lawn where the blue spruces stand.
  for (const [a, b] of [[-17.6, -3.2], [3.4, 17.8]]) quad4(out, 'shade', [a, COURT + 0.06, 18.1], [b, COURT + 0.06, 18.1], [b, COURT + 0.06, 15.3], [a, COURT + 0.06, 15.3], GRASS);
  const wall = (r, color = CURB, Y = 0.98) => mass(out, 'black', r, GROUND, Y, color, { lay: detail > 2 ? [1, 2.6] : [0, 0] });
  const t = 0.5;
  wall([-18.6, 18.5, -1.75, 19]);
  wall([1.75, 18.5, 18.8, 19]);
  for (const [x0, x1] of [[-18.6, -18.1], [18.3, 18.8]]) {
    wall([x0, 8.9, x1, 18.5]);
    wall([x0, -10.9, x1, 5.5]);
  }
  wall([-18.6, -11.1, 18.8, -10.6]);
  // Gate posts: red granite to the square, black on the flanks; metal leaves between.
  const gate = (F, half, color) => {
    for (const s of [-1, 1]) fbox(out, color === RED ? 'red' : 'black', F, s * half - 0.18, s * half + 0.18, GROUND, 1.42, -1.05, 0.08, color);
    if (detail < 2) return;
    for (const s of [-1, 1]) {
      const a = s < 0 ? -half + 0.25 : 0.03,
        b = s < 0 ? -0.03 : half - 0.25;
      fbox(out, 'metal', F, s < 0 ? b - 0.22 : a, s < 0 ? b : a + 0.22, 0.4, 1.3, -0.5, -0.42, DOOR, { bottom: true });
      for (const y of detail > 2 ? [0.5, 0.68, 0.86, 1.04, 1.22] : [0.55, 0.88, 1.2]) fbox(out, 'metal', F, a, b, y, y + 0.05, -0.49, -0.44, DOOR, { bottom: true });
      fbox(out, 'metal', F, s < 0 ? a : b - 0.08, s < 0 ? a + 0.08 : b, 0.35, 1.36, -0.52, -0.42, DOOR);
    }
  };
  gate(facade([0, 19.1], [1, 0]), 1.62, RED);
  gate(facade([18.9, 7.2], [0, -1]), 1.55, BLACK);
  gate(facade([-18.7, 7.2], [0, 1]), 1.55, BLACK);
}

/** The visitors' way out: a door in a stepped black frame under the northwest stair. */
function exit(out, detail) {
  const F = facade([11.85, 7], [0, -1]);
  if (detail === 1) {
    quad4(out, 'black', F.P(-1.6, COURT, 0.1), F.P(1.6, COURT, 0.1), F.P(1.6, 3.4, 0.1), F.P(-1.6, 3.4, 0.1), BLACK);
    quad4(out, 'metal', F.P(-1, COURT, 0.22), F.P(1, COURT, 0.22), F.P(1, 2.95, 0.22), F.P(-1, 2.95, 0.22), DOOR);
    return;
  }
  fbox(out, 'black', F, -1.7, -1.15, COURT, 3.45, 0, 0.16, BLACK);
  fbox(out, 'black', F, 1.15, 1.7, COURT, 3.45, 0, 0.16, BLACK);
  fbox(out, 'black', F, -1.7, 1.7, 3, 3.45, 0, 0.16, BLACK, { bottom: true });
  doors(out, F, 0, 1.15, COURT, 3, detail);
}

function build(out, detail) {
  court(out, detail);
  front(out, detail);
  tribune(out, -1, detail);
  tribune(out, 1, detail);
  exit(out, detail);
  pyramid(out, detail);
}

/** From afar: seven blocks, the black band, the name's slab and the dark openings of the chamber. */
function skyline(out) {
  mass(out, 'black', [-18.6, -11, 18.8, 19], GROUND, 0.7, CURB);
  mass(out, 'red', [-11.85, -6.6, -5.6, 12.5], 0.6, 3.5, RED);
  mass(out, 'red', [5.6, -6.6, 11.85, 12.5], 0.6, 3.5, RED);
  mass(out, 'black', [-9.3, -8.4, 9.3, 8.9], 0.6, 3.9, BLACK, { top: false });
  mass(out, 'black', [-10.8, -8.4, 10.8, 10.7], 3.9, 5.3, BLACK, { bottom: true });
  mass(out, 'red', [-9, -8.1, 9, 10.5], 5.3, 6.7, RED);
  mass(out, 'red', [-5.5, -5.45, 5.5, 5.35], 6.7, 8.8, RED);
  mass(out, 'red', [-4.2, -4.1, 4.2, 4], 8.8, 9.7, RED);
  mass(out, 'red', [-2.95, -2.95, 2.95, 2.95], 9.7, 11.9, PORPHYRY);
  mass(out, 'shade', [-2.5, -3, 2.5, 3], 10.1, 11.05, VOID, { sides: 'sn', top: false });
  mass(out, 'shade', [-3, -2.5, 3, 2.5], 10.1, 11.05, VOID, { sides: 'ew', top: false });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['red', 'black', 'metal', 'shade'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
