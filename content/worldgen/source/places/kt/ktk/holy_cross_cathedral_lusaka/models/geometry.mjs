/**
 * Cathedral of the Holy Cross, Lusaka: a tall stone nave under a low folded roof whose pointed
 * front end shelters the entrance, five zigzag bays of concrete fins on each flank, low sawtooth
 * aisles, and pointed transept roofs. +Z is the west front. Sizes come from the mapped outline and
 * a camera fit of an open photo (see reference-rights/open-review.md).
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'brick_longformat', roughness: 0.92 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Cathedral glass and doors',
    roughness: 0.4,
  },
};

const stone = rgb('b79f7c');
const rubble = rgb('8b8577');
const pale = rgb('bdb49d');
const fin = rgb('b3ac98');
const paving = rgb('a9a393');
const copper = rgb('66705f');
const soffit = rgb('8f8877');
const dark = rgb('2c3231');
const wood = rgb('7a5a3e');
const lights = ['39434d', '4a3c40', '3a4844', '504a3a', '3c3f52'].map(rgb);

/** Middle of the nave in the model frame. */
const MID = 1.6;
const HALF = 8.4;
const EAVE = 22.75;
const RIDGE = 24;
const EDGE = 9;
const FRONT = 32.4;
const BAYS = 25.2;
const BAY = 7.5;
const CROSS = BAYS - 5 * BAY;
const REAR = -43.4;
const SILL = 8.1;
const DEEP = -5;

const at = (s, x, y, z) => [MID + s * x, y, z];
const roofAt = (x) => RIDGE - ((RIDGE - EAVE) * Math.abs(x)) / EDGE;
const aisleAt = (x) => 8.1 - 0.12 * (x - HALF);

/** Axis-aligned box with x measured from the nave's middle line on side s. */
function part(out, slot, s, x0, x1, y0, y1, z0, z1, tint, bottom = false) {
  const a = MID + s * x0;
  const b = MID + s * x1;
  abox(out, slot, [Math.min(a, b), y0, z0], [Math.max(a, b), y1, z1], tint, { bottom });
}

/** A flat polygon drawn so that it looks up (or down). */
function sheet(out, slot, points, tint, up = true) {
  const [a, b, c] = points;
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  fan(out, slot, y > 0 === up ? points : [...points].reverse(), tint);
}

/** Roof edge: a thin copper lip over a pale concrete fascia, seen from outside. */
function fascia(out, a, b, depth, tint = pale) {
  const low = (p, d) => [p[0], p[1] - d, p[2]];
  quad4(out, 'roof', low(a, 0.14), low(b, 0.14), b, a, copper);
  quad4(out, 'trim', low(a, depth), low(b, depth), low(b, 0.14), low(a, 0.14), tint);
}

/** A roof plate with an underside and a fascia on the listed edges, for either side. */
function plate(out, s, points, depth, edges) {
  const p = points.map(([x, y, z]) => at(s, x, y, z));
  sheet(out, 'roof', p, copper);
  sheet(
    out,
    'trim',
    p.map(([x, y, z]) => [x, y - depth, z]),
    soffit,
    false,
  );
  for (const i of edges) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    if (s > 0) fascia(out, a, b, depth);
    else fascia(out, b, a, depth);
  }
}

/** A convex upright polygon (x, y) between two z planes. */
function upright(out, slot, s, outline, z0, z1, tint) {
  let ring = outline.map(([x, y]) => [MID + s * x, y]);
  const area = ring.reduce((sum, [x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * y;
  }, 0);
  if (area < 0) ring = ring.reverse();
  fan(out, slot, ring.map(([x, y]) => [x, y, z1]), tint);
  fan(out, slot, ring.map(([x, y]) => [x, y, z0]).reverse(), tint);
  ring.forEach(([x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    quad4(out, slot, [x, y, z0], [u, v, z0], [u, v, z1], [x, y, z1], tint);
  });
}

function ground(out, detail) {
  const plan = [
    [-10.5, 44.5],
    [-10.5, 26],
    [-14.8, 26],
    [-14.8, -12],
    [-16, -12],
    [-16, -21.3],
    [-15.6, -21.3],
    [-15.6, -27.3],
    [-8.8, -27.3],
    [-8.8, -43.9],
    [8.8, -43.9],
    [8.8, -21.3],
    [16, -21.3],
    [16, -12],
    [18.2, -12],
    [18.2, 26],
    [10.5, 26],
    [10.5, 44.5],
  ];
  extrude(out, 'rubble', plan.map(([x, z]) => [MID + x, z]), DEEP, 0, rubble, {
    topSlot: 'concrete',
    topColor: paving,
  });
  const steps = [2, 8, 15, 15][detail];
  const run = 5.4 / steps;
  const rise = 2.7 / steps;
  for (let i = 0; i < steps; i++) {
    const z = 44.5 + run * i;
    part(out, 'concrete', 1, -10.5, 10.5, DEEP, -rise * (i + 1), z, z + run, paving);
  }
}

function walls(out, detail) {
  // Stone front, flank panel beside it, and the long stone east end.
  upright(
    out,
    'wall',
    1,
    [[-HALF, 0], [HALF, 0], [HALF, roofAt(HALF) - 0.4], [0, RIDGE - 0.4], [-HALF, roofAt(HALF) - 0.4]],
    BAYS,
    FRONT,
    stone,
  );
  upright(
    out,
    'wall',
    1,
    [[-HALF, 0], [HALF, 0], [HALF, roofAt(HALF) - 0.4], [0, RIDGE - 0.4], [-HALF, roofAt(HALF) - 0.4]],
    REAR,
    CROSS,
    stone,
  );
  part(out, 'wall', 1, -HALF + 0.4, HALF - 0.4, 0, SILL, CROSS, BAYS, stone);
  for (const s of [-1, 1]) {
    part(out, 'trim', s, 7.15, HALF + 0.08, 0, 22.3, FRONT - 0.2, FRONT + 0.3, pale);
    if (detail) part(out, 'trim', s, 7.4, HALF + 0.08, 0, 22.3, REAR - 0.25, REAR + 0.4, pale);
    // The crossing: narrow lights between concrete ribs under an upswept pointed roof.
    part(out, 'glass', s, HALF - 0.1, HALF + 0.05, SILL, 22.2, -18.4, -16.1, lights[0]);
    const ribs = detail ? [-18.5, -17.75, -17, -16.25] : [-17.4];
    for (const z of ribs) part(out, 'trim', s, HALF - 0.1, HALF + 0.4, SILL - 0.3, 22.3, z, z + 0.3, fin);
    plate(
      out,
      s,
      [
        [HALF - 0.2, 22.75, -13.4],
        [HALF - 0.2, 22.75, -21],
        [14.6, 24.15, -17.2],
      ],
      0.42,
      [1, 2],
    );
    if (detail < 2) continue;
    const slots = [
      [-23.4, 12.2],
      [-25.7, 17.6],
      [-28.2, 10.4],
      [-30.3, 15.1],
      [-32.9, 18.3],
      [-35.1, 11.6],
      [-37.6, 16.2],
      [-40.2, 13.1],
    ];
    for (const [z, y] of slots)
      part(out, 'glass', s, HALF - 0.1, HALF + 0.04, y, y + 1.7, z, z + 0.34, dark);
  }
}

/** Five gabled bays of tall fins with glass behind them. */
function bays(out, detail) {
  const count = [3, 6, 9, 9][detail];
  const top = RIDGE - 0.45;
  const valley = roofAt(HALF) - 0.45;
  const head = (t) => valley + (top - valley) * (1 - Math.abs(2 * t - 1));
  for (const s of [-1, 1]) {
    for (let bay = 0; bay < 5; bay++) {
      const z0 = BAYS - bay * BAY;
      const point = (x, y, t) => at(s, x, y, z0 - t * BAY);
      for (let i = 0; i < count; i++) {
        const a = i / count;
        const b = (i + 1) / count;
        const mid = a < 0.5 && b > 0.5;
        const pane = [point(HALF - 0.3, SILL, a), point(HALF - 0.3, SILL, b)];
        pane.push(point(HALF - 0.3, head(b), b));
        if (mid) pane.push(point(HALF - 0.3, top, 0.5));
        pane.push(point(HALF - 0.3, head(a), a));
        fan(out, 'glass', s > 0 ? pane : pane.reverse(), lights[(i * 2 + bay) % lights.length]);
        if (i === 0) continue;
        const z = z0 - a * BAY;
        const half = detail ? 0.09 : 0.16;
        part(out, 'trim', s, HALF - 0.3, HALF + 0.2, SILL, head(a), z - half, z + half, fin);
      }
      if (detail > 1) {
        for (let y = SILL + 1.7; y < valley - 0.6; y += 1.7)
          part(out, 'trim', s, HALF - 0.3, HALF - 0.02, y, y + 0.12, z0 - BAY, z0, fin, true);
      }
      if (bay) part(out, 'trim', s, HALF - 0.4, HALF + 0.3, SILL, valley, z0 - 0.3, z0 + 0.3, pale);
    }
    for (const z of detail ? [BAYS, CROSS] : [])
      part(out, 'trim', s, HALF - 0.4, HALF + 0.12, SILL, valley, z - 0.2, z + 0.2, pale);
    if (detail) part(out, 'trim', s, HALF - 0.4, HALF + 0.25, SILL - 0.2, SILL + 0.15, CROSS, BAYS, pale);
  }
}

function roof(out) {
  for (const s of [-1, 1]) {
    plate(
      out,
      s,
      [
        [0, RIDGE, BAYS],
        [0, RIDGE, 46.6],
        [EDGE, EAVE, 41.2],
        [EDGE, EAVE, BAYS],
      ],
      0.45,
      [1, 2],
    );
    plate(
      out,
      s,
      [
        [0, RIDGE, REAR - 3.2],
        [0, RIDGE, CROSS],
        [EDGE, EAVE, CROSS],
        [EDGE, EAVE, REAR - 0.6],
      ],
      0.45,
      [2, 3],
    );
    for (let bay = 0; bay < 5; bay++) {
      const a = BAYS - bay * BAY;
      const m = a - BAY / 2;
      const b = a - BAY;
      plate(out, s, [[0, RIDGE, a], [EDGE, EAVE, a], [EDGE, RIDGE, m]], 0.45, [1]);
      plate(out, s, [[0, RIDGE, a], [EDGE, RIDGE, m], [0, RIDGE, b]], 0.45, []);
      plate(out, s, [[0, RIDGE, b], [EDGE, RIDGE, m], [EDGE, EAVE, b]], 0.45, [1]);
    }
  }
}

function porch(out, detail) {
  for (const s of [-1, 1]) {
    // Portal frame: legs that widen upward and carry a shallow gable beam.
    upright(out, 'trim', s, [[7.1, 0], [8.35, 0], [8.35, 22.4], [6.2, 22.4], [6.2, 21]], 39.5, 40.7, pale);
    upright(out, 'trim', s, [[0, 22.2], [6.2, 21], [6.2, roofAt(6.2) - 0.42], [0, RIDGE - 0.42]], 39.6, 40.6, pale);
    plate(
      out,
      s,
      [
        [0, 8.35, FRONT],
        [0, 8.35, 44.4],
        [8.95, 8.15, 41.7],
        [8.95, 8.15, FRONT + 0.4],
      ],
      0.5,
      [1, 2, 3],
    );
    if (detail > 1) {
      part(out, 'trim', s, 3.95, 4.09, 0, 23, 42.2, 42.34, pale);
      part(out, 'trim', s, 7.55, 7.69, 0, 8, 41.2, 41.34, pale);
    }
  }
  // Entrance: dark glazing with a pair of tall wooden doors between grilles.
  const z = FRONT + 0.02;
  part(out, 'glass', 1, -5.2, 5.2, 0.05, 7.7, z - 0.1, z + 0.08, dark);
  part(out, 'glass', 1, -2.4, 2.4, 0.05, 5.7, z, z + 0.2, wood);
  for (const x of detail ? [-5.3, -2.55, 2.4, 5.15] : [-5.3, 5.15])
    part(out, 'trim', 1, x, x + 0.18, 0, 7.75, z, z + 0.35, pale);
  if (detail) part(out, 'trim', 1, -5.3, 5.33, 5.7, 5.9, z, z + 0.3, pale, true);
  if (detail < 2) return;
  part(out, 'glass', 1, -0.03, 0.03, 0.05, 5.7, z + 0.2, z + 0.23, dark);
  for (const s of [-1, 1]) {
    for (let x = 2.95; x < 5; x += 0.45) part(out, 'trim', s, x, x + 0.07, 0.05, 5.7, z + 0.08, z + 0.16, fin);
    for (let y = 0.9; y < 5.4; y += 0.9) part(out, 'trim', s, 2.55, 5.2, y, y + 0.07, z + 0.08, z + 0.15, fin, true);
  }
}

/** Low aisles: a square end by the porch, then four sawtooth bays with raked windows. */
function aisles(out, detail) {
  for (const s of [-1, 1]) {
    const x1 = 13.3;
    const first = BAYS - BAY;
    const quad = (slot, pts, tint) => {
      const p = pts.map(([x, y, z]) => at(s, x, y, z));
      quad4(out, slot, ...(s > 0 ? p : p.reverse()), tint);
    };
    quad('wall', [[x1, 0, BAYS], [x1, 0, first], [x1, aisleAt(x1), first], [x1, aisleAt(x1), BAYS]], stone);
    quad('wall', [[HALF, 0, BAYS], [x1, 0, BAYS], [x1, aisleAt(x1), BAYS], [HALF, aisleAt(HALF), BAYS]], stone);
    quad('wall', [[x1, 0, first], [11.3, 0, first], [11.3, aisleAt(11.3), first], [x1, aisleAt(x1), first]], stone);
    part(out, 'glass', s, 8.75, 11.4, 1, 7.2, BAYS - 0.1, BAYS + 0.05, dark);
    const bars = [1, 3, 5, 5][detail];
    for (let i = 0; detail && i <= bars; i++) {
      const x = 8.75 + (2.65 * i) / bars;
      part(out, 'trim', s, x - 0.09, x + 0.09, 0.9, 7.3, BAYS, BAYS + 0.25, fin);
    }
    if (detail)
      for (const y of [0.9, 2.9, 5, 7.15]) part(out, 'trim', s, 8.7, 11.45, y, y + 0.14, BAYS, BAYS + 0.17, fin, true);
    plate(
      out,
      s,
      [
        [HALF - 0.1, aisleAt(HALF - 0.1) + 0.3, first],
        [HALF - 0.1, aisleAt(HALF - 0.1) + 0.3, BAYS + 0.6],
        [x1 + 0.5, aisleAt(x1 + 0.5) + 0.3, BAYS + 0.6],
        [x1 + 0.5, aisleAt(x1 + 0.5) + 0.3, first],
      ],
      0.34,
      [1, 2, 3],
    );
    for (let bay = 1; bay < 5; bay++) {
      const a = BAYS - bay * BAY;
      const b = a - BAY;
      const inner = 11.3;
      const outer = 14.1;
      const on = (t, y, d = 0) => {
        const n = [BAY / 8.006, (outer - inner) / 8.006];
        return [inner + (outer - inner) * t + n[0] * d, y, a - BAY * t + n[1] * d];
      };
      const head = (t) => aisleAt(inner + (outer - inner) * t) - 0.02;
      quad('wall', [on(0, 0), on(1, 0), on(1, head(1)), on(0, head(0))], stone);
      quad('wall', [[outer, 0, b], [HALF, 0, b], [HALF, aisleAt(HALF), b], [outer, aisleAt(outer), b]], stone);
      // Raked window: its sill falls from the roof at the front to the ground at the rear post.
      const sill = (t) => 7.1 - 6.3 * t;
      const p = [on(0.06, sill(0.06), 0.04), on(0.95, sill(0.95), 0.04), on(0.95, head(0.95), 0.04), on(0.06, head(0.06), 0.04)];
      quad('glass', p, dark);
      const mullions = [0, 3, 6, 6][detail];
      for (let i = 1; i <= mullions; i++) {
        const t = 0.06 + (0.89 * i) / (mullions + 1);
        const w = 0.012;
        quad('trim', [on(t - w, sill(t - w), 0.2), on(t + w, sill(t + w), 0.2), on(t + w, head(t), 0.2), on(t - w, head(t), 0.2)], fin);
        quad('trim', [on(t - w, sill(t - w), 0.04), on(t - w, sill(t - w), 0.2), on(t - w, head(t), 0.2), on(t - w, head(t), 0.04)], fin);
        quad('trim', [on(t + w, sill(t + w), 0.2), on(t + w, sill(t + w), 0.04), on(t + w, head(t), 0.04), on(t + w, head(t), 0.2)], fin);
      }
      part(out, 'trim', s, outer - 0.35, outer + 0.18, 0, aisleAt(outer), b - 0.05, b + 0.45, pale);
      plate(
        out,
        s,
        [
          [HALF - 0.1, aisleAt(HALF - 0.1) + 0.3, b],
          [HALF - 0.1, aisleAt(HALF - 0.1) + 0.3, a],
          [inner + 0.45, aisleAt(inner + 0.45) + 0.3, a],
          [outer + 0.5, aisleAt(outer + 0.5) + 0.3, b],
        ],
        0.34,
        [2, 3],
      );
    }
  }
}

function transepts(out, detail) {
  for (const s of [-1, 1]) {
    part(out, 'wall', s, HALF, 15.4, 0, 7.75, -20.8, CROSS, stone);
    plate(
      out,
      s,
      [
        [HALF - 0.1, 7.9, -21.3],
        [HALF - 0.1, 7.9, CROSS + 0.15],
        [14.9, 8.15, CROSS + 0.15],
        [21.1, 8.38, -17.2],
        [14.9, 8.15, -21.3],
      ],
      0.4,
      [1, 2, 3, 4],
    );
    part(out, 'glass', s, 15.3, 15.46, 0.05, 5.6, -19.4, -14.6, dark);
    if (detail) {
      part(out, 'glass', s, 15.4, 15.52, 0.05, 3.4, -18.3, -15.7, wood);
      for (const z of [-19.5, -18.5, -15.7, -14.7]) part(out, 'trim', s, 15.4, 15.62, 0, 5.7, z, z + 0.18, pale);
    }
  }
  // Vestry on the north side of the chancel.
  part(out, 'wall', -1, HALF - 0.2, 15.2, 0, 4, -27, -20.8, stone);
  part(out, 'roof', -1, HALF - 0.2, 15.5, 4, 4.35, -27.3, -21.32, copper, true);
  if (detail) for (const z of [-25.9, -23.6]) part(out, 'glass', -1, 15.1, 15.26, 1.2, 2.9, z, z + 1.3, dark);
}

function build(out, detail) {
  ground(out, detail);
  walls(out, detail);
  bays(out, detail);
  roof(out);
  porch(out, detail);
  aisles(out, detail);
  transepts(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2.7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2.7, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2.7 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2.7 });
