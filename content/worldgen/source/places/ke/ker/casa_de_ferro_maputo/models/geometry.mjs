/**
 * Casa de Ferro, Maputo: a prefabricated house of pressed iron panels on three floors. A gabled
 * cross-wing with a side balcony stands at the northwest end, a two-storey iron-lace veranda and
 * its stair in the middle of the garden front, a flush bay beside it and a bracketed oriel on the
 * southeast gable. Red corrugated roofs with deep blue fascias. Parts, order and proportions come
 * from the open photographs in reference-rights/open-review.md; the outline is OSM way 239868593.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.87 },
  iron: { slot: 'wall', graph: 'metal_painted', roughness: 0.77 },
  rails: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  glass: {
    slot: 'window',
    localRef: 'palette:#677675',
    name: 'Tall house sash glazing',
    roughness: 0.64,
  },
};

const stone = rgb('a39f93');
const iron = rgb('949ea3');
const panel = rgb('b0b9bd');
const trim = rgb('c9cfcf');
const joint = rgb('8d979b');
const blue = rgb('33557a');
const red = rgb('a4564a');
const soffit = rgb('54606b');
const glass = rgb('4a565a');
const dark = rgb('59646a');

// Floor lines, eaves and ridge above the garden.
const FIRST = 2.5;
const SECOND = 6.0;
const EAVE = 9.0;
const RIDGE = 11.0;
// Wall lines: the wing and the veranda stand 1.6 m in front of the main wall.
const FRONT = 4.55;
const WALL = 2.95;
const REAR = -4.55;
const WEST = -8.05;
const WING = -3.5;
const BAY = 3.6;
const EAST = 8.35;
const WING_AXIS = (WEST + WING) / 2;
const RIDGE_Z = (WALL + REAR) / 2;

function quadUp(out, slot, points, color, toward) {
  let n = normalFor(points[0], points[1], points[2]);
  if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    points = [...points].reverse();
    n = normalFor(points[0], points[1], points[2]);
  }
  out.addQuad(slot, 'palette:#ffffff', points, n, [[0, 0], [1, 0], [1, 1], [0, 1]], color);
}

/** A roof slope with thickness: red above, a blue fascia round it and a dark soffit below. */
function slope(out, points, detail) {
  const thick = 0.26;
  const low = points.map(([x, y, z]) => [x, y - thick, z]);
  quadUp(out, 'roof', points, red, [0, 1, 0]);
  quadUp(out, 'rails', low, detail ? soffit : blue, [0, -1, 0]);
  const c = [0, 1, 2].map((k) => points.reduce((sum, p) => sum + p[k], 0) / 4);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const m = [0, 1, 2].map((k) => (points[i][k] + points[j][k]) / 2 - c[k]);
    quadUp(out, 'rails', [points[i], points[j], low[j], low[i]], blue, [m[0], 0, m[2]]);
  }
}

/** A wall seen from outside: `at(s, y, o)` with s in metres from its left end. */
const walls = {
  front: (z) => ({ at: (s, y, o) => [s, y, z + o], n: [0, 0, 1] }),
  rear: (z) => ({ at: (s, y, o) => [s, y, z - o], n: [0, 0, -1] }),
  east: (x) => ({ at: (s, y, o) => [x + o, y, s], n: [1, 0, 0] }),
  west: (x) => ({ at: (s, y, o) => [x - o, y, s], n: [-1, 0, 0] }),
};
function plate(out, slot, w, s0, s1, y0, y1, o, color) {
  quadUp(out, slot, [w.at(s0, y0, o), w.at(s1, y0, o), w.at(s1, y1, o), w.at(s0, y1, o)], color, w.n);
}

/** Pressed panels in a grid between the floor lines: a pale raised plate in each iron frame. */
function panels(out, w, s0, s1, bands, detail) {
  if (detail < 2) return;
  const count = Math.max(2, Math.round((s1 - s0) / 1.15));
  const step = (s1 - s0) / count;
  for (const [y0, y1, rows] of bands) for (let i = 0; i < count; i++) for (let r = 0; r < rows; r++) {
    const h = (y1 - y0) / rows;
    plate(out, 'iron', w, s0 + i * step + 0.07, s0 + (i + 1) * step - 0.07, y0 + r * h + 0.06, y0 + (r + 1) * h - 0.06, 0.035, panel);
  }
}
const GROUND_BAND = [0.45, FIRST - 0.2, 2];
const FIRST_BAND = [FIRST + 0.15, SECOND - 0.2, 4];
const SECOND_BAND = [SECOND + 0.15, EAVE - 0.15, 3];
const ALL = [GROUND_BAND, FIRST_BAND, SECOND_BAND];

function windowAt(out, w, s, y0, y1, width, lights, detail) {
  plate(out, 'rails', w, s - width / 2 - 0.1, s + width / 2 + 0.1, y0 - 0.1, y1 + 0.1, 0.08, trim);
  if (detail < 2) return plate(out, 'glass', w, s - width / 2, s + width / 2, y0, y1, 0.12, glass);
  const rows = y1 - y0 > 1.7 ? 3 : 2;
  for (let i = 0; i < lights; i++) for (let r = 0; r < rows; r++) {
    const a = s - width / 2 + (width * i) / lights;
    const h = (y1 - y0) / rows;
    plate(out, 'glass', w, a + 0.04, a + width / lights - 0.04, y0 + r * h + 0.03, y0 + (r + 1) * h - 0.03, 0.12, glass);
  }
}

/** Posts, rail and balusters along a straight balcony edge. */
function railing(out, a, b, detail) {
  const [y0, y1] = [a[1], b[1]];
  beam(out, 'rails', [a[0], y0 + 0.98, a[2]], [b[0], y1 + 0.98, b[2]], 0.09, 0.09, blue);
  if (!detail) return;
  beam(out, 'rails', [a[0], y0 + 0.14, a[2]], [b[0], y1 + 0.14, b[2]], 0.06, 0.06, trim);
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const count = Math.round(length / (detail > 1 ? 0.24 : 0.8));
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const p = [a[0] + (b[0] - a[0]) * t, y0 + (y1 - y0) * t, a[2] + (b[2] - a[2]) * t];
    beam(out, 'rails', [p[0], p[1] + 0.14, p[2]], [p[0], p[1] + 0.95, p[2]], 0.045, 0.045, trim);
  }
}

function body(out, detail) {
  // Cross-wing over the full depth, and the main block that runs into it.
  box(out, 'base', [WEST - 0.06, -1.6, REAR - 0.06], [WING + 0.06, 0.4, FRONT + 0.06], stone);
  box(out, 'base', [WING, -1.6, REAR - 0.06], [EAST + 0.06, 0.4, WALL + 0.06], stone);
  box(out, 'iron', [WEST, 0.38, REAR], [WING, EAVE, FRONT], iron);
  box(out, 'iron', [WING - 0.4, 0.38, REAR + 0.02], [EAST, EAVE, WALL], iron);
  const half = (WING - WEST) / 2;
  for (const [z, s] of [[FRONT, 1], [REAR, -1]]) {
    const n = [0, 0, s];
    const t = [[WEST, EAVE, z], [WING, EAVE, z], [WING_AXIS, EAVE + half * 0.72, z]];
    out.addTriangle('iron', 'palette:#ffffff', s > 0 ? t : [...t].reverse(), n, [[0, 0], [1, 0], [0.5, 1]], iron);
  }
  const g = [[EAST, EAVE, WALL], [EAST, EAVE, REAR], [EAST, RIDGE - 0.3, RIDGE_Z]];
  out.addTriangle('iron', 'palette:#ffffff', g, [1, 0, 0], [[0, 0], [1, 0], [0.5, 1]], iron);
  const faces = [
    [walls.front(FRONT), WEST, WING, ALL],
    [walls.front(WALL), WING, EAST, ALL],
    [walls.east(EAST), REAR, WALL, ALL],
    [walls.rear(REAR), WEST, EAST, ALL],
    [walls.west(WEST), REAR, FRONT, ALL],
    [walls.east(WING), WALL, FRONT, ALL],
  ];
  for (const [w, s0, s1, bands] of faces) {
    panels(out, w, s0 + 0.12, s1 - 0.12, bands, detail);
    if (!detail) continue;
    for (const y of [FIRST, SECOND]) plate(out, 'rails', w, s0, s1, y - 0.16, y + 0.12, 0.09, trim);
    plate(out, 'rails', w, s0, s1, 0.38, 0.5, 0.06, joint);
  }
  if (detail) {
    for (const [x, z] of [[WEST, FRONT], [WING, FRONT], [EAST, WALL], [EAST, REAR], [WEST, REAR]])
      box(out, 'rails', [x - 0.13, 0.35, z - 0.13], [x + 0.13, EAVE - 0.05, z + 0.13], trim);
  }
}

function roofs(out, detail) {
  // The wing's west slope reaches on over the side balcony.
  const wingPitch = 0.72;
  const wingEast = WING + 0.5;
  const wingWest = -9.58;
  const wy = (x) => RIDGE - 0.02 - Math.abs(x - WING_AXIS) * wingPitch;
  const [zf, zr] = [FRONT + 0.6, REAR - 0.55];
  slope(out, [[WING_AXIS, wy(WING_AXIS), zf], [wingEast, wy(wingEast), zf], [wingEast, wy(wingEast), zr], [WING_AXIS, wy(WING_AXIS), zr]], detail);
  slope(out, [[WING_AXIS, wy(WING_AXIS), zr], [wingWest, wy(-8.6) + 0.1, zr], [wingWest, wy(-8.6) + 0.1, zf], [WING_AXIS, wy(WING_AXIS), zf]], detail);
  // Main roof: the front slope steps out over the veranda.
  const pitch = 0.46;
  const my = (z) => RIDGE - Math.abs(z - RIDGE_Z) * pitch;
  const x1 = EAST + 0.62;
  const eaveFront = WALL + 0.65;
  slope(out, [[WING_AXIS, RIDGE, RIDGE_Z], [x1, RIDGE, RIDGE_Z], [x1, my(eaveFront), eaveFront], [WING_AXIS, my(eaveFront), eaveFront]], detail);
  // The rear slope ends in the valley it makes with the wing.
  slope(out, [[x1, RIDGE, RIDGE_Z], [WING_AXIS, RIDGE, RIDGE_Z], [-3.2, my(zr), zr], [x1, my(zr), zr]], detail);
  const over = FRONT + 0.55;
  slope(out, [[WING + 0.05, my(eaveFront) + 0.03, eaveFront - 0.12], [BAY + 0.35, my(eaveFront) + 0.03, eaveFront - 0.12], [BAY + 0.35, my(over) + 0.12, over], [WING + 0.05, my(over) + 0.12, over]], detail);
}

function veranda(out, detail) {
  const post = detail > 1 ? 0.1 : 0.14;
  const edge = FRONT - 0.12;
  const posts = [WING + 0.22, WING + 2.52, WING + 4.86, BAY + 0.02];
  for (const x of posts) beam(out, 'rails', [x, 0, edge], [x, EAVE - 0.55, edge], post * 1.2, post * 1.2, trim);
  for (const x of posts.filter((_, i) => detail || i % 3 === 0)) box(out, 'base', [x - 0.2, -1.6, edge - 0.2], [x + 0.2, 0.08, edge + 0.2], stone);
  for (const y of [FIRST, SECOND]) box(out, 'iron', [WING, y - 0.14, WALL], [BAY + 0.12, y + 0.02, FRONT], trim);
  // Plated band and its fringe of rings under the upper balcony.
  box(out, 'iron', [WING + 0.1, SECOND - 0.95, FRONT - 0.1], [BAY + 0.12, SECOND + 0.05, FRONT - 0.03], trim);
  box(out, 'iron', [BAY + 0.05, SECOND - 0.95, WALL + 0.04], [BAY + 0.12, SECOND + 0.05, FRONT - 0.1], trim);
  if (detail) {
    box(out, 'rails', [WING + 0.1, SECOND - 1.38, FRONT - 0.09], [BAY + 0.12, SECOND - 1.31, FRONT - 0.04], joint);
    const count = detail > 1 ? 22 : 8;
    for (let i = 1; i < count; i++) {
      const x = WING + 0.1 + ((BAY - WING) * i) / count;
      box(out, 'rails', [x - 0.04, SECOND - 1.33, FRONT - 0.09], [x + 0.04, SECOND - 0.94, FRONT - 0.04], joint);
    }
  }
  for (const y of [FIRST, SECOND]) railing(out, [WING + 0.1, y, edge], [BAY, y, edge], detail);
  railing(out, [BAY + 0.05, SECOND, edge], [BAY + 0.05, SECOND, WALL + 0.1], detail);
  // The stair runs down along the bay to the garden.
  const run = 3.7;
  const steps = detail > 1 ? 13 : detail ? 7 : 3;
  for (let i = 0; i < steps; i++) {
    const x = BAY + 0.1 + (run * i) / steps;
    const y = FIRST - (FIRST * (i + 1)) / (steps + 1);
    box(out, 'iron', [x, y - 0.1, WALL + 0.3], [x + run / steps + 0.06, y, FRONT - 0.2], dark);
  }
  for (const z of [WALL + 0.24, FRONT - 0.14]) {
    beam(out, 'rails', [BAY + 0.05, FIRST - 0.15, z], [BAY + 0.1 + run, 0.05, z], 0.09, 0.3, trim);
    railing(out, [BAY + 0.05, FIRST, z], [BAY + 0.1 + run, 0.12, z], detail);
  }
  box(out, 'base', [BAY + run - 0.35, -1.6, WALL + 0.1], [BAY + run + 0.45, 0.06, FRONT], stone);
}

function sideBalcony(out, detail) {
  const x = -9.32;
  const [z0, z1] = [-0.6, FRONT - 0.1];
  for (const y of [FIRST, SECOND]) {
    box(out, 'iron', [x - 0.06, y - 0.16, z0], [WEST, y + 0.02, z1], trim);
    railing(out, [x, y, z0], [x, y, z1], detail);
    if (detail) for (const z of [z0 + 0.04, z1 - 0.04]) {
      railing(out, [x, y, z], [WEST - 0.1, y, z], detail);
      beam(out, 'rails', [WEST - 0.05, y - 1.0, z], [x + 0.1, y - 0.12, z], 0.08, 0.08, joint);
    }
  }
  for (const z of detail ? [z0 + 0.04, 1.9, z1 - 0.04] : [z0 + 0.04, z1 - 0.04])
    beam(out, 'rails', [x, FIRST - 0.1, z], [x, 8.35, z], 0.12, 0.12, trim);
}

function oriel(out, detail) {
  const [z0, z1, x1] = [-3.0, 0.9, 9.42];
  box(out, 'iron', [EAST - 0.05, FIRST - 0.1, z0], [x1, 7.35, z1], iron);
  slope(out, [[EAST - 0.02, 8.0, z0 - 0.2], [EAST - 0.02, 8.0, z1 + 0.2], [x1 + 0.16, 7.42, z1 + 0.2], [x1 + 0.16, 7.42, z0 - 0.2]], detail);
  const w = walls.east(x1);
  for (const s of [-2.0, -0.1]) {
    windowAt(out, w, s, 3.6, 5.4, 0.85, 1, detail);
    windowAt(out, w, s, 6.0, 7.05, 0.7, 1, detail);
  }
  if (!detail) return;
  plate(out, 'rails', w, z0, z1, 5.62, 5.8, 0.06, trim);
  for (const z of [z0 + 0.1, z1 - 0.1]) beam(out, 'rails', [EAST, FIRST - 1.0, z], [x1 - 0.1, FIRST - 0.12, z], 0.1, 0.1, joint);
}

function openings(out, detail) {
  const wing = walls.front(FRONT);
  const main = walls.front(WALL);
  windowAt(out, wing, WING_AXIS, 0.65, 2.05, 1.6, 3, detail);
  windowAt(out, wing, WING_AXIS, 3.25, 5.4, 1.7, 3, detail);
  windowAt(out, wing, WING_AXIS, 6.75, 8.75, 1.6, 3, detail);
  // Door between two tall windows on both balconies, and the shaded garden floor under them.
  for (const [y, h] of [[FIRST + 0.1, 2.45], [SECOND + 0.1, 2.35]]) {
    windowAt(out, main, 0.05, y, y + h, 1.5, 3, detail);
    for (const x of [-2.2, 2.3]) windowAt(out, main, x, y + 0.35, y + h, 0.85, 1, detail);
  }
  for (const x of [-2.2, 0.05, 2.3]) windowAt(out, main, x, 0.6, 2.0, 1.0, 2, detail);
  // The flush bay: its outer windows sit higher, beside the inner stair.
  windowAt(out, main, 4.7, 2.95, 5.2, 0.9, 1, detail);
  windowAt(out, main, 7.15, 3.65, 5.75, 0.9, 1, detail);
  windowAt(out, main, 4.7, 6.45, 8.55, 0.9, 1, detail);
  windowAt(out, main, 7.15, 7.3, 8.6, 0.8, 1, detail);
  windowAt(out, main, 7.4, 0.8, 1.95, 0.9, 2, detail);
  windowAt(out, walls.east(EAST), 1.95, 0.7, 2.0, 0.8, 2, detail);
  windowAt(out, walls.east(EAST), -1.05, 8.12, 9.4, 0.8, 1, detail);
  // No open photograph shows the garden back: evenly spaced sashes, one door on each balcony.
  for (const x of detail ? [-6.9, -4.6, -1.6, 0.9, 3.6, 6.6] : [-5.8, -0.4, 5]) for (const [y0, y1] of [[0.8, 1.95], [3.1, 5.3], [6.6, 8.5]])
    windowAt(out, walls.rear(REAR), x, y0, y1, 0.9, 1, detail);
  for (const [y0, y1] of [[2.6, 5.0], [6.1, 8.4]]) for (const z of [0.6, 3.2])
    windowAt(out, walls.west(WEST), z, y0, y1, 0.9, 1, detail);
}

function build(out, detail) {
  body(out, detail);
  roofs(out, detail);
  veranda(out, detail);
  sideBalcony(out, detail);
  oriel(out, detail);
  openings(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
