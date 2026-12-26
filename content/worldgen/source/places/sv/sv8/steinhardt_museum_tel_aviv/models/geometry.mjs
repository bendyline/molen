/**
 * Steinhardt Museum of Natural History: a glazed bar in a pale concrete frame, a faceted timber
 * chest that hangs in front of it round the north-west corner, a stone base and an open passage.
 * +Z runs south along the street front, +X is east. U runs south from the north roof edge and V
 * east from the street-side roof edge, as the photographs were measured.
 */
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.88, metallic: 0 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.74, metallic: 0 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.34, metallic: 0.14 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
};

const LENGTH = 59.9;
const WIDTH = 33.2;
const FOOT = -2.9;
const TOP = 25;
const RIM = 23.9;
const SLAB = 7.1;
const SILL = 8.2;
const FLOOR = 3.925;
const P = (u, v, y) => [v - WIDTH / 2, y, u - LENGTH / 2];

const concrete = rgb('c9bd9f');
const concreteShade = rgb('b8ad92');
const joint = rgb('a59b83');
const stones = ['b9b8b1', 'b1b0aa', 'c0bfb8'].map(rgb);
const PLANKS = ['8a5b40', '905f43', '956648', '85573d', '8d5d41'].map(rgb);
const soffit = rgb('5e3a26');
const GLASS = ['7ba0bb', '6f95b2', '85a9c2', '6a8ead'].map(rgb);
const mullion = rgb('ccd2d4');
const PANELS = ['a9a59b', '9a978f', 'bccad2', 'b2aea3', 'c6d2d8', 'a19e96'].map(rgb);
const pane = rgb('4c6478');
const charcoal = rgb('55575b');
const charcoalJoint = rgb('43464a');
const lobby = rgb('3f5059');
const paving = rgb('aba79d');
const bed = rgb('6b8049');
const letter = rgb('2f3032');
const membrane = rgb('b9b8b1');
const plant = rgb('a9adad');

/** Repeatable variation without a random source. */
const pick = (list, a, b) => list[(a * 7 + b * 13 + ((a * b) % 5) * 3) % list.length];

function box(out, slot, u0, u1, v0, v1, y0, y1, color, options) {
  const [a, b] = [P(u0, v0, y0), P(u1, v1, y1)];
  abox(out, slot, a, b, color, options);
}

/** The timber chest: top edge, mid ridge and lower edge from the garden end round to the street. */
const CHEST = {
  top: [
    [0, 24, 22.2],
    [-1, 8.6, 20.7],
    [-1, 3.6, 18.9],
    [-0.8, -0.7, 18.3],
    [32.6, -1.5, 20],
    [45.4, -1, 19.2],
    [54.6, -0.6, 18],
  ],
  mid: [
    [-1, 24.6, 13.6],
    [-2.2, 8.3, 12.9],
    [-2.1, 4, 12.4],
    [-2, -2.2, 12],
    [31.1, -2.4, 13.6],
    [45.4, -2.2, 13.5],
    [54.7, -2.2, 12.4],
  ],
  low: [
    [0.2, 23.6, 7.4],
    [0, 6.6, 5.5],
    [0, 3.4, 6],
    [-0.4, -0.4, 6.7],
    [33, -1.1, 7],
    [46.4, -1.1, 6.6],
    [54.9, -1, 6.4],
  ],
};

function boards(out, a, b, c, d, seed, detail) {
  // a-b lower edge, d-c upper edge, seen from outside; rows of boards with varied tones.
  const mix = (p, q, t) => p.map((value, i) => value + (q[i] - value) * t);
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const rows = detail === 2 ? 15 : detail === 1 ? 3 : 1;
  const columns = detail === 2 ? Math.max(1, Math.round(long / 2.7)) : 1;
  const point = (s, t) => mix(mix(a, b, s), mix(d, c, s), t);
  // A sheet of the same wood 4 cm behind the boards, so no light shows at their joints.
  const [p, q] = [b.map((v, i) => v - a[i]), d.map((v, i) => v - a[i])];
  const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const size = Math.hypot(...n);
  const back = (s, t) => point(s, t).map((v, i) => v - (n[i] / size) * 0.04);
  for (let k = 0; detail === 2 && k < 4; k++)
    for (let j = 0; j < 3; j++) {
      const [s0, s1, t0, t1] = [k / 4, (k + 1) / 4, j / 3, (j + 1) / 3];
      tri(out, 'wood', back(s0, t0), back(s1, t0), back(s1, t1), PLANKS[1]);
      tri(out, 'wood', back(s0, t0), back(s1, t1), back(s0, t1), PLANKS[1]);
    }
  for (let r = 0; r < rows; r++) {
    // Joints run in half bond, so every other row starts with a short board.
    const cuts = [0];
    for (let k = 1; k <= columns; k++) cuts.push((k - (r % 2 && columns > 1 ? 0.5 : 0)) / columns);
    if (cuts.at(-1) < 1) cuts.push(1);
    const [t0, t1] = [r / rows, (r + 1) / rows];
    for (let k = 0; k + 1 < cuts.length; k++) {
      const [s0, s1] = [cuts[k], cuts[k + 1]];
      const color = pick(PLANKS, r + seed * 3, k * 2 + (r % 3));
      tri(out, 'wood', point(s0, t0), point(s1, t0), point(s1, t1), color);
      tri(out, 'wood', point(s0, t0), point(s1, t1), point(s0, t1), color);
    }
  }
}

function chest(out, detail) {
  const [top, mid, low] = [CHEST.top, CHEST.mid, CHEST.low].map((ring) =>
    ring.map(([u, v, y]) => P(u, v, y)),
  );
  for (let i = 0; i + 1 < top.length; i++) {
    boards(out, low[i], low[i + 1], mid[i + 1], mid[i], i, detail);
    boards(out, mid[i], mid[i + 1], top[i + 1], top[i], i + 7, detail);
  }
  // Lid and underside run back behind the glass; both ends close against it.
  const inner = CHEST.top.map(([u, v], i) => (i < 3 ? [3, Math.max(v, 3)] : [Math.max(u, 3), 3]));
  for (let i = 0; i + 1 < top.length; i++) {
    const [p, q] = [inner[i], inner[i + 1]];
    const lid = (at, k) => P(at[0], at[1], CHEST.top[k][2] + 0.1);
    const under = (at) => P(at[0], at[1], 6.6);
    tri(out, 'wood', top[i], top[i + 1], lid(q, i + 1), PLANKS[3]);
    tri(out, 'wood', top[i], lid(q, i + 1), lid(p, i), PLANKS[3]);
    tri(out, 'wood', low[i + 1], low[i], under(p), soffit);
    tri(out, 'wood', low[i + 1], under(p), under(q), soffit);
  }
  const last = top.length - 1;
  const [end, start] = [inner[last], inner[0]];
  fan(
    out,
    'wood',
    [
      low[last],
      P(end[0], end[1], 6.6),
      P(end[0], end[1], CHEST.top[last][2] + 0.1),
      top[last],
      mid[last],
    ],
    PLANKS[1],
  );
  fan(
    out,
    'wood',
    [
      P(start[0], start[1], 6.6),
      low[0],
      mid[0],
      top[0],
      P(start[0], start[1], CHEST.top[0][2] + 0.1),
    ],
    PLANKS[1],
  );
  // The dark boarded ceiling over the entrance, with its edge below the concrete slab.
  box(out, 'wood', 2.6, 54.9, 2.4, 21, 6.55, SLAB, soffit);
}

/** Glazing: `at(s, y, d)` gives the point s along the wall, d metres in front of the glass. */
function curtain(out, at, s0, s1, bays, y0, detail) {
  const levels = [];
  for (let f = 0; f < 4; f++) levels.push(SILL + f * FLOOR, SILL + f * FLOOR + 2.35);
  levels.push(RIM);
  const shown = levels.filter((y) => y > y0);
  const rows = [y0, ...shown];
  const count = detail === 2 ? bays : 1;
  const step = (s1 - s0) / count;
  for (let r = 0; r + 1 < rows.length; r++)
    for (let k = 0; k < count; k++) {
      const [a, b] = [s0 + k * step, s0 + (k + 1) * step];
      quad4(
        out,
        'glass',
        at(a, rows[r], 0),
        at(b, rows[r], 0),
        at(b, rows[r + 1], 0),
        at(a, rows[r + 1], 0),
        detail === 2 ? pick(GLASS, k, r + 2) : GLASS[r % 2],
      );
    }
  if (!detail) return;
  const strip = (a, b, ya, yb, d) =>
    quad4(out, 'frame', at(a, ya, d), at(b, ya, d), at(b, yb, d), at(a, yb, d), mullion);
  for (const y of rows.slice(1, -1)) strip(s0, s1, y - 0.06, y + 0.06, 0.07);
  const lines = detail === 2 ? bays : Math.round(bays / 3);
  for (let k = 0; k <= lines; k++) {
    const s = s0 + ((s1 - s0) * k) / lines;
    const half = detail === 2 ? 0.045 : 0.07;
    strip(s - half, s + half, y0, RIM, 0.12);
  }
}

function frameAndGlass(out, detail) {
  // Roof slab, floor slab, south wall and the concrete core at the garden end.
  box(out, 'concrete', 0, LENGTH, 0, WIDTH, RIM, TOP, concrete);
  box(out, 'concrete', 3, LENGTH, 0.02, WIDTH, SLAB, SILL, concreteShade);
  box(out, 'concrete', LENGTH - 0.7, LENGTH, 0, WIDTH, SILL, RIM, concrete, { bottom: false });
  box(out, 'concrete', 0, 6, 28, WIDTH, SLAB, RIM, concrete, { bottom: false });
  quad4(
    out,
    'roof',
    P(LENGTH - 0.5, 0.5, TOP + 0.04),
    P(LENGTH - 0.5, WIDTH - 0.5, TOP + 0.04),
    P(0.5, WIDTH - 0.5, TOP + 0.04),
    P(0.5, 0.5, TOP + 0.04),
    membrane,
  );
  curtain(out, (s, y, d) => P(s, 0.5 - d, y), 1.7, 54, 46, 16.6, detail);
  curtain(out, (s, y, d) => P(s, 0.5 - d, y), 54, LENGTH - 0.7, 5, SILL, detail);
  curtain(out, (s, y, d) => P(1.7 - d, 28 - s, y), 0, 5.5, 5, SILL, detail);
  curtain(out, (s, y, d) => P(1.7 - d, 28 - s, y), 5.5, 27.5, 19, 16.6, detail);
  if (detail) {
    // The upright strip of windows in the concrete core and the joints of its shuttering.
    const north = (s0, s1, y0, y1, d, slot, color) =>
      quad4(out, slot, P(-d, s1, y0), P(-d, s0, y0), P(-d, s0, y1), P(-d, s1, y1), color);
    for (let f = 0; f < 4; f++)
      for (const [a, b] of [
        [0.1, 2.2],
        [2.32, 3.8],
      ])
        north(29.3, 30.2, SILL + f * FLOOR + a, SILL + f * FLOOR + b, 0.05, 'glass', pane);
    for (let f = 0; f < 4; f++)
      north(28, WIDTH, SILL + f * FLOOR - 0.03, SILL + f * FLOOR + 0.03, 0.035, 'concrete', joint);
    const south = (v0, v1, y0, y1) =>
      quad4(
        out,
        'concrete',
        P(LENGTH + 0.035, v0, y0),
        P(LENGTH + 0.035, v1, y0),
        P(LENGTH + 0.035, v1, y1),
        P(LENGTH + 0.035, v0, y1),
        joint,
      );
    for (let f = 0; f < 5; f++) south(0, WIDTH, SILL + f * FLOOR - 0.03, SILL + f * FLOOR + 0.03);
    for (let k = 1; k < 6; k++) south((WIDTH * k) / 6 - 0.03, (WIDTH * k) / 6 + 0.03, SLAB, TOP);
  }
  // Plant on the roof is not visible in the photographs; low generic boxes set well back.
  box(out, 'panel', 18, 30, 12, 20, TOP, TOP + 1.3, plant, { bottom: false });
  box(out, 'panel', 36, 44, 13, 19, TOP, TOP + 1, plant, { bottom: false });
}

/** Garden side: gray panels in three tones with narrow upright windows of varied length. */
function gardenSide(out, detail) {
  const v = WIDTH - 0.35;
  const [u0, u1] = [6, LENGTH - 0.7];
  const columns = detail === 2 ? 44 : 22;
  const rows = 8;
  const w = (u1 - u0) / columns;
  const h = (RIM - SILL) / rows;
  const face = (a, b, y0, y1, d, slot, color) =>
    quad4(out, slot, P(b, v + d, y0), P(a, v + d, y0), P(a, v + d, y1), P(b, v + d, y1), color);
  if (!detail) {
    face(u0, u1, SILL, RIM, 0, 'panel', PANELS[0]);
    for (let k = 0; k < 9; k++) {
      const a = u0 + 2.5 + k * 5.8;
      face(a, a + 1.2, SILL + (k % 3) * 2, RIM - (k % 2) * 4, 0.06, 'glass', pane);
    }
    return;
  }
  const strips = new Map();
  for (let c = 1, k = 0; c < columns - 1; c += [2, 3, 2, 4, 2, 3][k % 6], k++)
    strips.set(
      c,
      [
        [0, 7],
        [3, 7],
        [1, 5],
        [0, 4],
        [2, 7],
        [0, 7],
        [4, 7],
        [0, 2],
      ][(k * 3) % 8],
    );
  for (let c = 0; c < columns; c++) {
    const strip = strips.get(c);
    const [a, b] = [u0 + c * w, u0 + (c + 1) * w];
    for (let r = 0; r < rows; ) {
      const glazed = strip && r >= strip[0] && r <= strip[1];
      const end = glazed ? strip[1] + 1 : Math.min(rows, r + 1 + ((c + r) % 2));
      const stop = !glazed && strip && r < strip[0] ? Math.min(end, strip[0]) : end;
      face(
        a,
        b,
        SILL + r * h,
        SILL + stop * h,
        0,
        glazed ? 'glass' : 'panel',
        glazed ? pane : pick(PANELS, c, r),
      );
      if (glazed && detail === 2) {
        for (const s of [a + 0.05, b - 0.05])
          face(s - 0.05, s + 0.05, SILL + r * h, SILL + stop * h, 0.08, 'frame', charcoalJoint);
        for (let q = r; q <= stop; q++)
          face(a, b, SILL + q * h - 0.05, SILL + q * h + 0.05, 0.05, 'frame', charcoalJoint);
      }
      r = stop;
    }
  }
}

function ground(out, detail) {
  // Stone base below the timber chest, dark block and glazed lobby in the open passage.
  box(out, 'stone', 3.8, 22, 1.8, WIDTH - 0.4, FOOT, SLAB, stones[0], { bottom: false });
  box(out, 'stone', 0, 6, 28, WIDTH, FOOT, SLAB, stones[1], { bottom: false });
  box(out, 'concrete', 49.6, 54, 1, 9.6, FOOT, SLAB, charcoal, { bottom: false });
  box(out, 'glass', 22, 34, 7, WIDTH - 3, FOOT, SLAB, lobby, { bottom: false });
  box(out, 'concrete', 16, 57, -1.2, WIDTH - 0.6, FOOT, 0.3, paving, { bottom: false });
  if (detail) {
    for (const [k, v] of [
      [0, -1.6],
      [1, -2],
    ])
      box(out, 'concrete', 16, 35, v, -1, FOOT, 0.2 - k * 0.1, paving, { bottom: false });
    box(out, 'stone', 35.5, 56.5, -4.4, -1.3, FOOT, 0.5, stones[2], { bottom: false });
    quad4(
      out,
      'roof',
      P(56.1, -4, 0.54),
      P(56.1, -1.7, 0.54),
      P(35.9, -1.7, 0.54),
      P(35.9, -4, 0.54),
      bed,
    );
    // Entrance glazing between the stone wall and the lobby, and the doors.
    box(out, 'glass', 22, 22.4, 1.9, 7, 0.3, SLAB, lobby, { bottom: false });
  }
  if (detail === 2) {
    const west = (u0, u1, y0, y1, v, slot, color) =>
      quad4(out, slot, P(u0, v, y0), P(u1, v, y0), P(u1, v, y1), P(u0, v, y1), color);
    const north = (v0, v1, y0, y1, slot, color) =>
      quad4(out, slot, P(3.76, v1, y0), P(3.76, v0, y0), P(3.76, v0, y1), P(3.76, v1, y1), color);
    // Courses of the stone base with single blocks in other tones.
    for (let r = 0; r < 8; r++)
      for (let k = 0; k < 9; k++) {
        const tone = pick(stones, k + r, r * 2 + 1);
        if (tone === stones[0]) continue;
        const u = 4 + k * 2 + (r % 2);
        if (u + 1.5 < 19.2)
          west(u, u + 1.5, -0.4 + r * 0.78, 0.36 + r * 0.78, 1.765, 'stone', tone);
        const s = 2.2 + k * 2.9 + (r % 2);
        north(s, s + 1.6, -0.4 + r * 0.78, 0.36 + r * 0.78, 'stone', tone);
      }
    // Museum name in three scripts beside the entrance.
    for (let k = 0; k < 9; k++)
      west(20, 21.4 - (k % 3) * 0.2, 2 + k * 0.4, 2.24 + k * 0.4, 1.74, 'frame', letter);
    for (const y of [2.6, 4.9]) {
      west(49.6, 54, y - 0.03, y + 0.03, 0.96, 'concrete', charcoalJoint);
      quad4(
        out,
        'concrete',
        P(54.04, 1, y - 0.03),
        P(54.04, 9.6, y - 0.03),
        P(54.04, 9.6, y + 0.03),
        P(54.04, 1, y + 0.03),
        charcoalJoint,
      );
    }
    for (let k = 0; k <= 10; k++)
      west(22 + k * 1.48, 22.1 + k * 1.48, 0.3, 6.5, 6.95, 'frame', mullion);
    west(22, 34, 2.7, 2.8, 6.94, 'frame', mullion);
  }
  // Leaning pairs of columns under the garden side and a slender post beside the dark block.
  if (detail) {
    for (const u of [41, 49, 57])
      for (const lean of [-1.7, 1.7])
        beam(
          out,
          'concrete',
          P(u + lean * 0.12, WIDTH - 2.2, FOOT),
          P(u + lean, WIDTH - 2.2, SLAB + 0.1),
          0.62,
          0.62,
          concrete,
        );
    beam(out, 'frame', P(54.4, 11, FOOT), P(54.4, 11, SLAB), 0.3, 0.3, charcoalJoint);
  } else
    box(out, 'concrete', 41, 57, WIDTH - 2.6, WIDTH - 1.8, FOOT, SLAB, concreteShade, {
      bottom: false,
    });
}

function build(out, detail) {
  chest(out, detail);
  frameAndGlass(out, detail);
  gardenSide(out, detail);
  ground(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
