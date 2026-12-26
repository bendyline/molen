/** Allianz Parque (Nubank Parque): dark woven wall, white roof ring and five green stair towers. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  structure: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  mesh: { slot: 'wall', graph: 'metal_perforated_round', roughness: 0.6, metallic: 0.15 },
  woven: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.05 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'shaded concourse glazing',
    roughness: 0.32,
    metallic: 0.15,
  },
  liner: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'grey translucent roof sheets',
    roughness: 0.45,
    metallic: 0.09,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'green spectator rows',
    roughness: 0.83,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'mown grass',
    roughness: 0.95,
    metallic: 0,
  },
  paint: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'white pitch markings',
    roughness: 0.94,
    metallic: 0,
  },
};

const concrete = [0.5, 0.49, 0.46];
const shell = [0.062, 0.067, 0.073];
const strip = [0.33, 0.35, 0.36];
const shoulder = [0.17, 0.185, 0.21];
const roofWhite = [0.8, 0.8, 0.78];
const translucent = [0.155, 0.15, 0.145];
const steel = [0.8, 0.81, 0.8];
const green = [0.012, 0.17, 0.08];
const glass = [0.045, 0.055, 0.065];
const white = [0.86, 0.85, 0.77];
const seatTints = [
  [0.05, 0.19, 0.075],
  [0.065, 0.235, 0.095],
  [0.042, 0.165, 0.065],
];

/** Mapped rings in the model frame, meters: OpenStreetMap relations 4597633 and 4597632. */
const outline = [
  [117, -12], [114.6, -21.5], [111.9, -29.2], [104.7, -44.7], [96.9, -57.1], [89.8, -65.1],
  [81, -73], [75.9, -76.6], [63.7, -82.9], [42.7, -87.3], [16.5, -87], [-12, -87.6],
  [-54.1, -87.8], [-64.5, -83.5], [-77.3, -75.8], [-82.1, -71.3], [-88.5, -60.5], [-91.7, -50.6],
  [-94, -35.9], [-95.9, 0.7], [-96, 13.7], [-94.2, 30.5], [-92.5, 39.9], [-89.7, 51.1],
  [-85.5, 62], [-79.2, 71.2], [-68, 79.2], [-52.9, 84.9], [-39.2, 87.1], [1.7, 85.8],
  [31.5, 86.1], [44.4, 85], [64.9, 80.2], [73.9, 75.7], [89.4, 65], [100.5, 52.4],
  [108.8, 39], [116.2, 19.2], [118, 9.3],
];
/** Where the white sheets end and the translucent ones begin. */
const sheetEdge = [
  [89.5, -6.8], [87.2, -19.1], [82.7, -30.4], [73.5, -43.2], [65.1, -50.8], [53.9, -55.9],
  [32.3, -60.2], [-16.9, -59.1], [-41.8, -59.1], [-52.8, -56.9], [-60, -50.4], [-65.2, -37.2],
  [-68.1, -21.8], [-70, 8.3], [-69.6, 18], [-66.5, 34.7], [-59.6, 49.2], [-51.2, 55.4],
  [-39.5, 57.9], [3.2, 56.8], [41.9, 56.4], [56.9, 51.7], [69.5, 44.5], [76.9, 36.6],
  [82.1, 28.4], [87.7, 15], [89.3, 7.7],
];
const opening = [
  [50.7, -30.5], [47.7, -42.4], [40.1, -48.6], [34.1, -49.6], [-41.3, -48.9], [-47.9, -46.6],
  [-52.7, -42.9], [-55.4, -36.6], [-56.5, -24.6], [-56.6, 30.8], [-54.1, 41.1], [-46.2, 47.1],
  [-40.3, 47.8], [29.1, 47.2], [41.1, 44.8], [48.8, 35.8], [50.1, 30.4],
];
/** The five mapped stair towers: wall corner, two outer corners, wall corner. */
const towers = [
  [[116.7, -12.3], [127.1, -13], [127.3, 9.9], [118, 9.3]],
  [[64.9, 80.2], [68.5, 88.6], [46, 95.5], [44.4, 85]],
  [[-79.2, 71.2], [-86.4, 76.5], [-100.6, 55.7], [-89.7, 51.1]],
  [[-91.7, -50.6], [-101.5, -54.8], [-88.3, -77.1], [-82.1, -71.3]],
  [[42.7, -87.3], [44.6, -97.4], [66.4, -91.3], [63.7, -82.9]],
];
const FOOT = -2.5;
const EAVE = 38.2;

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

/** Distance from the pitch center to a ring along direction (c, s). */
function reach(polygon, c, s) {
  let best = 0;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const [ex, ez] = [b[0] - a[0], b[1] - a[1]];
    const det = c * ez - s * ex;
    if (Math.abs(det) < 1e-9) continue;
    const t = (a[0] * ez - a[1] * ex) / det;
    const u = (a[0] * s - a[1] * c) / det;
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.max(best, t);
  }
  return best;
}
/** The rectangle of turf inside the lowest row, with cut corners. */
const surround = [
  [58.4, -30], [48, -40.3], [-48, -40.3], [-58.4, -30], [-58.4, 30], [-48, 40.3], [48, 40.3],
  [58.4, 30],
];

/** Sampled rings: directions follow the outer wall evenly, so its bends stay round. */
function rings(sides) {
  const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const total = outline.reduce((sum, p, i) => sum + length(p, outline[(i + 1) % outline.length]), 0);
  const directions = [];
  let edge = 0;
  let walked = 0;
  for (let i = 0; i < sides; i++) {
    const target = (total * i) / sides;
    while (walked + length(outline[edge], outline[(edge + 1) % outline.length]) < target) {
      walked += length(outline[edge], outline[(edge + 1) % outline.length]);
      edge++;
    }
    const a = outline[edge];
    const b = outline[(edge + 1) % outline.length];
    const t = (target - walked) / length(a, b);
    const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const r = Math.hypot(x, z);
    directions.push([x / r, z / r]);
  }
  const at = (polygon) => directions.map(([c, s]) => reach(polygon, c, s));
  const radii = {
    wall: at(outline),
    sheet: at(sheetEdge),
    opening: at(opening),
    pitch: at(surround),
  };
  const place = (values, y) => directions.map(([c, s], i) => [c * values[i], y, s * values[i]]);
  return {
    ring: (name, y, inset = 0) => place(radii[name].map((r) => r - inset), y),
    between: (from, to, t, y) =>
      place(radii[from].map((r, i) => r + (radii[to][i] - r) * t), y),
  };
}

/** Light strips woven over a dark wall: alternate cells of a grid on one flat facet. */
function weave(out, [ax, az], [bx, bz], low, high, rows, cells, phase) {
  const length = Math.hypot(bx - ax, bz - az);
  // Left of the run; turned round where that side faces the pitch.
  const left = [(az - bz) / length, (bx - ax) / length];
  const flip = left[0] * (ax + bx) + left[1] * (az + bz) < 0;
  const n = left.map((v) => v * (flip ? -0.09 : 0.09));
  const at = (t, y) => [ax + (bx - ax) * t + n[0], y, az + (bz - az) * t + n[1]];
  const height = (high - low) / rows;
  for (let row = 0; row < rows; row++)
    for (let cell = (row + phase) % 2; cell < cells; cell += 2) {
      const [t0, t1] = [(cell + 0.06) / cells, (cell + 0.94) / cells];
      const [y0, y1] = [low + height * (row + 0.1), low + height * (row + 0.88)];
      const p = [at(t0, y0), at(t1, y0), at(t1, y1), at(t0, y1)];
      face(out, 'woven', flip ? p.reverse() : p, strip);
    }
}

const SIDES = { master: 88, district: 40, skyline: 18 };

function facade(out, detail) {
  const { ring } = rings(SIDES[detail]);
  loft(out, 'mesh', [ring('wall', FOOT), ring('wall', 34.4)], shell, { cap: false });
  loft(out, 'woven', [ring('wall', 34.4), ring('wall', EAVE, 2.4)], shoulder, { cap: false });
  if (detail !== 'skyline') {
    const wall = ring('wall', 0);
    wall.forEach(([x, , z], i) => {
      const [nx, , nz] = wall[(i + 1) % wall.length];
      if (detail === 'master') weave(out, [nx, nz], [x, z], 4, 34, 10, 4, 0);
      else weave(out, [nx, nz], [x, z], 4, 34, 5, 2, 0);
    });
  }
  // Offices along the west side, with the green end wall beside gate A.
  box(out, 'glazing', [-55, FOOT, -94.4], [15.7, 31, -86], glass);
  box(out, 'mesh', [-55.3, 30.9, -94.7], [16, 31.7, -85.5], shoulder);
  box(out, 'steel', [-55.7, FOOT, -95], [-54.9, 32.2, -85], green);
  box(out, 'steel', [15.6, FOOT, -95], [16.4, 32.2, -85], green);
  if (detail === 'skyline') return;
  for (let floor = 0; floor < 6; floor++) {
    const y = 7 + floor * 4;
    box(out, 'woven', [-54.9, y, -94.75], [15.6, y + 0.95, -94.3], strip);
    if (detail === 'master')
      box(out, 'glazing', [-55.79, y + 1.4, -93.8], [-55.6, y + 2.5, -88.6], glass);
  }
}

function canopy(out, detail) {
  const { ring } = rings(SIDES[detail]);
  loft(out, 'roof', [ring('wall', EAVE, 2.4), ring('sheet', 41)], roofWhite, { cap: false });
  loft(out, 'liner', [ring('sheet', 41), ring('opening', 41.5)], translucent, { cap: false });
  loft(out, 'steel', [ring('opening', 40.4), ring('opening', 41.5)].reverse(), steel, {
    cap: false,
  });
  loft(
    out,
    'structure',
    [ring('opening', 40.4), ring('sheet', 40.1), ring('wall', EAVE - 0.9, 2.4)],
    concrete,
    { cap: false },
  );
  if (detail === 'skyline') return;
  // The truss along the edge of the opening, and the ribs of the translucent sheets.
  const [top, bottom] = [ring('opening', 40.4, -0.5), ring('opening', 36.8, -0.5)];
  for (let i = 0; i < top.length; i += 2) {
    const next = (i + 2) % top.length;
    beam(out, 'steel', bottom[i], bottom[next], 0.45, 0.45, steel);
    if (detail === 'master') beam(out, 'steel', bottom[i], top[next], 0.3, 0.3, steel);
  }
  if (detail !== 'master') return;
  const [inner, outer] = [ring('opening', 41.62, -0.4), ring('sheet', 41.12, 0.4)];
  for (let i = 0; i < inner.length; i += 2)
    beam(out, 'steel', inner[i], outer[i], 0.3, 0.12, [0.4, 0.4, 0.39]);
}

/** A stair tower: two green fins, woven front, and the white lattice that carries the roof. */
function tower(out, corners, detail) {
  const [a, b, c, d] = corners;
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const middle = mix(mix(a, d, 0.5), mix(b, c, 0.5), 0.5);
  const top = 41;
  for (const [near, far, other] of [
    [a, b, c],
    [d, c, b],
  ]) {
    const width = Math.hypot(other[0] - far[0], other[1] - far[1]);
    const inward = [((other[0] - far[0]) / width) * 1.1, ((other[1] - far[1]) / width) * 1.1];
    const back = mix(far, near, 1.35);
    const plan = [far, back, [back[0] + inward[0], back[1] + inward[1]]];
    plan.push([far[0] + inward[0], far[1] + inward[1]]);
    const area = plan.reduce((sum, p, i) => {
      const q = plan[(i + 1) % 4];
      return sum + p[0] * q[1] - p[1] * q[0];
    }, 0);
    if (area > 0) plan.reverse();
    loft(
      out,
      'steel',
      [FOOT, top].map((y) => plan.map(([x, z]) => [x, y, z])),
      green,
    );
  }
  const [left, right] = [mix(b, a, 0.06), mix(c, d, 0.06)];
  const lid = [left, right, mix(c, d, 1.1), mix(b, a, 1.1)].map(([x, z]) => [x, 38.6, z]);
  const wall = [left, right].flatMap(([x, z], i) =>
    (i === 0 ? [FOOT, 38.6] : [38.6, FOOT]).map((y) => [x, y, z]),
  );
  const outward = normalFor(...wall.slice(0, 3));
  const turned = outward[0] * (left[0] - middle[0]) + outward[2] * (left[1] - middle[1]) < 0;
  face(out, 'mesh', turned ? [...wall].reverse() : wall, shell);
  face(out, 'structure', normalFor(...lid.slice(0, 3))[1] < 0 ? lid.reverse() : lid, concrete);
  if (detail !== 'skyline')
    weave(
      out,
      mix(left, right, 0.07),
      mix(left, right, 0.93),
      6,
      38,
      detail === 'master' ? 11 : 4,
      detail === 'master' ? 12 : 5,
      0,
    );

  // Lattice: from the two fins up to a ridge, then down to the edge of the white sheets.
  const heart = Math.hypot(...middle);
  const run = heart - reach(sheetEdge, middle[0] / heart, middle[1] / heart) + 2;
  const back = [(-middle[0] / heart) * run, (-middle[1] / heart) * run];
  const at = (p, t, y) => [p[0] + back[0] * t, y, p[1] + back[1] * t];
  const roofAt = (t) => 41.2 + 0.6 * t;
  const ridge = 50.5;
  const chord = (p) => [at(p, 0, top), at(p, 0.32, ridge), at(p, 0.66, 47.2), at(p, 1, 42)];
  const [l, r] = [chord(mix(b, c, 0.02)), chord(mix(c, b, 0.02))];
  const thick = { master: 0.75, district: 0.9, skyline: 1.3 }[detail];
  const bar = (p, q, k = 1) => beam(out, 'steel', p, q, thick * k, thick * k, steel);
  const count = detail === 'skyline' ? [1] : [1, 2, 3];
  for (const side of [l, r])
    if (detail === 'skyline') {
      bar(side[0], side[1]);
      bar(side[1], side[3]);
    } else for (let i = 0; i < 3; i++) bar(side[i], side[i + 1]);
  for (const i of count) bar(l[i], r[i]);
  if (detail === 'skyline') return;
  if (detail === 'master') for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 3],
  ])
    bar(i % 2 === 0 ? l[i] : r[i], i % 2 === 0 ? r[j] : l[j], 0.7);
  for (const [p, side] of [
    [b, l],
    [c, r],
  ]) {
    const foot = (t) => at(p, t, roofAt(t));
    bar(side[0], foot(1), 0.8);
    if (detail === 'district') continue;
    bar(side[1], foot(0.32), 0.7);
    bar(side[2], foot(0.66), 0.7);
    bar(side[1], foot(0.66), 0.6);
    bar(side[1], foot(0.1), 0.6);
  }
}

function terrace(out, detail) {
  const { between } = rings({ master: 72, district: 36, skyline: 14 }[detail]);
  const rows = { master: 9, district: 3, skyline: 1 }[detail];
  const stands = (from, to, low, high, shift) => {
    const step = (i) => [from + ((to - from) * i) / rows, low + ((high - low) * i) / rows];
    for (let row = 0; row < rows; row++) {
      const [t0, y0] = step(row);
      const [t1, y1] = step(row + 1);
      const tread = (t, y) => between('pitch', 'wall', t, y);
      loft(
        out,
        'seats',
        [tread(t1, y1), tread(t0, y1), tread(t0, y0)],
        seatTints[(row + shift) % 3],
        { cap: false },
      );
    }
  };
  const at = (t, y) => between('pitch', 'wall', t, y);
  loft(out, 'structure', [at(0, 1.6), at(0, 0.2)], concrete, { cap: false });
  stands(0, 0.44, 1.6, 14.4, 0);
  if (detail !== 'skyline')
    loft(out, 'glazing', [at(0.46, 18.2), at(0.44, 14.4)], glass, { cap: false });
  stands(0.42, 0.84, 18.2, 33, 1);
  loft(out, 'structure', [at(0.86, 38.4), at(0.84, 33)], concrete, { cap: false });
}

function pitch(out, detail) {
  box(out, 'foundation', [-59, -0.4, -41], [59, 0.2, 41], concrete);
  const stripes = detail === 'skyline' ? 3 : 10;
  for (let i = 0; i < stripes; i++) {
    const x = -58.6 + (i * 117.2) / stripes;
    box(
      out,
      'turf',
      [x, 0.22, -40.3],
      [x + 117.2 / stripes, 0.41, 40.3],
      i % 2 === 0 ? [0.12, 0.27, 0.06] : [0.17, 0.35, 0.085],
    );
  }
  if (detail === 'skyline') return;
  const line = (x0, z0, x1, z1) => box(out, 'paint', [x0, 0.44, z0], [x1, 0.46, z1], white);
  const w = 0.16;
  for (const z of [-34, 34]) line(-52.5, z - w, 52.5, z + w);
  for (const x of [-52.5, 0, 52.5]) line(x - w, -34, x + w, 34);
  const count = detail === 'master' ? 32 : 20;
  loft(
    out,
    'paint',
    [radialRing(0.47, 9.05, 9.05, count), radialRing(0.47, 9.25, 9.25, count)].reverse(),
    white,
    { cap: false },
  );
  for (const sign of [-1, 1]) {
    const x = sign * 52.5;
    for (const [depth, width] of [
      [16.5, 20.16],
      [5.5, 9.16],
    ]) {
      const a = Math.min(x, x - sign * depth),
        b = Math.max(x, x - sign * depth);
      line(a, -width - w, b, -width + w);
      line(a, width - w, b, width + w);
      line(x - sign * depth - w, -width, x - sign * depth + w, width);
    }
    for (const z of [-3.66, 3.66])
      beam(out, 'paint', [x, 0.42, z], [x, 2.86, z], 0.12, 0.12, white);
    beam(out, 'paint', [x, 2.86, -3.66], [x, 2.86, 3.66], 0.12, 0.12, white);
  }
}

function arena(out, detail) {
  facade(out, detail);
  pitch(out, detail);
  terrace(out, detail);
  canopy(out, detail);
  for (const corners of towers) tower(out, corners, detail);
}

export const buildModel = (out) => arena(out, 'master');
export const buildDistrict = (out) => arena(out, 'district');
export const buildSkyline = (out) => arena(out, 'skyline');
