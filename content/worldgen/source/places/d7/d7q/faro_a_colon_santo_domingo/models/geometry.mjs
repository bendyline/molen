/**
 * Faro a Colón, Santo Domingo Este. Plan in metres along the building: x runs along the long arm
 * toward the east-northeast, z across it toward the south, y 0 is the ground round the terrace. The
 * plan is the OpenStreetMap ring of way 53622354, turned by 8.55 degrees; heights, bays and
 * courses are read from open photographs of the north side.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.92 },
  marble: { graph: 'stone_marble', slot: 'wall', roughness: 0.6 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.93 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.94 },
  crown: { graph: 'metal_painted', slot: 'trim', roughness: 0.6 },
  shadow: { localRef: 'palette:#ffffff', name: 'Dark recesses', slot: 'window', roughness: 0.4 },
};
const C = {
  wall: rgb('8d8b82'),
  panel: rgb('9f9e96'),
  ledge: rgb('75736b'),
  dark: rgb('3d3e3d'),
  window: rgb('262a2c'),
  marble: rgb('c3c8cb'),
  glass: rgb('46606f'),
  roof: rgb('98958b'),
  base: rgb('a19d92'),
  crown: rgb('dfe3e3'),
};
const FOOT = -5;
/** Top of the terrace the walls stand on. */
const BASE = 2.6;
const NORTH = -16;
const SOUTH = 1.5;
/** The long arm: its roof sinks in one line from the crossing to the east end. */
const EAST = 105.3;
const EAST_TOP = 101.4;
const STEP = -49.4;
const roofAt = (x) => BASE + 23.1 - ((x - STEP) / (EAST_TOP - STEP)) * 9.6;
/** The high part round the crossing; its west end steps back in seven courses. */
const HIGH = BASE + 26.6;
const WEST = [-103.6, -97.7];
const WEST_NORTH = -17.2;
const WEST_SOUTH = 1.9;
/** The cross arms, split by a deep cleft on their axis. */
const ARM = { x0: -81, x1: -59, north: -31.2, south: 20.4, axis: -70, cleft: 1.6 };
const COURSES = [0, 4.2, 7.4, 10.6, 13.8, 17, 20.2, 23.4, 26.6].map((y) => y + BASE);
const TIERS = 7;
const TIER = 26 / TIERS;
const BAY = 15.97;

const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** Outline of the cross, moved out by d. */
const cross = (d) => [
  [WEST[0] - d, WEST_NORTH - d],
  [ARM.x0 - d, WEST_NORTH - d],
  [ARM.x0 - d, ARM.north - d],
  [ARM.x1 + d, ARM.north - d],
  [ARM.x1 + d, NORTH - d],
  [EAST + d, NORTH - d],
  [EAST + d, SOUTH + d],
  [ARM.x1 + d, SOUTH + d],
  [ARM.x1 + d, ARM.south + d],
  [ARM.x0 - d, ARM.south + d],
  [ARM.x0 - d, WEST_SOUTH + d],
  [WEST[0] - d, WEST_SOUTH + d],
];

/** Faces of the two long walls: u runs along x either way, normal to the north or south. */
const faceNorth = (x1, z) => ({ F: facade([x1, z], [-1, 0]), u: (x) => x1 - x });
const faceSouth = (x0, z) => ({ F: facade([x0, z], [1, 0]), u: (x) => x - x0 });

function longArm(out) {
  const [a, b] = [roofAt(STEP), roofAt(EAST_TOP)];
  for (const z of [NORTH, SOUTH])
    quad4(
      out,
      'concrete',
      [STEP, FOOT, z],
      [EAST, FOOT, z],
      [EAST_TOP, b, z],
      [STEP, a, z],
      C.wall,
    );
  quad4(
    out,
    'concrete',
    [EAST, FOOT, NORTH],
    [EAST, FOOT, SOUTH],
    [EAST_TOP, b, SOUTH],
    [EAST_TOP, b, NORTH],
    C.wall,
  );
  quad4(
    out,
    'roof',
    [STEP, a, NORTH],
    [EAST_TOP, b, NORTH],
    [EAST_TOP, b, SOUTH],
    [STEP, a, SOUTH],
    C.roof,
  );
  quad4(
    out,
    'concrete',
    [STEP, FOOT, NORTH],
    [STEP, FOOT, SOUTH],
    [STEP, a, SOUTH],
    [STEP, a, NORTH],
    C.wall,
  );
}
function highBlock(out, level) {
  extrude(out, 'concrete', rect(ARM.x0, STEP, NORTH, SOUTH), FOOT, HIGH, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const n = level ? TIERS : 3;
  for (let i = 0; i < n; i++) {
    const x = WEST[0] + ((WEST[1] - WEST[0]) * i) / (n - 1);
    const y0 = i ? BASE + ((HIGH - BASE) * i) / n : FOOT;
    extrude(
      out,
      'concrete',
      rect(x, ARM.x0 + 0.4, WEST_NORTH, WEST_SOUTH),
      y0,
      BASE + ((HIGH - BASE) * (i + 1)) / n,
      C.wall,
      { topSlot: 'roof', topColor: C.roof },
    );
  }
  // The core over the crossing carries the crown of the light.
  extrude(out, 'concrete', rect(-76, -64, -13.2, -1.3), HIGH - 0.1, 31, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
}

/** One cross arm: two slabs of seven courses that lean back, with a cleft between them. */
function arm(out, side, level) {
  const front = side < 0 ? ARM.north : ARM.south;
  const body = side < 0 ? NORTH + 0.3 : SOUTH - 0.3;
  const n = level ? TIERS : 3;
  const h = 26 / n;
  for (const wing of [-1, 1])
    for (let i = 0; i < n; i++) {
      const back = (3 * i) / (n - 1);
      const outer = ARM.axis + wing * (11 - (2 * i) / (n - 1));
      const inner = ARM.axis + wing * ARM.cleft;
      const z = front - side * back;
      const [x0, x1] = [Math.min(outer, inner), Math.max(outer, inner)];
      const y0 = i ? BASE + h * i : FOOT;
      const y1 = BASE + h * (i + 1);
      extrude(out, 'concrete', rect(x0, x1, Math.min(z, body), Math.max(z, body)), y0, y1, C.wall, {
        topSlot: 'roof',
        topColor: C.roof,
      });
      const W = side < 0 ? faceNorth(x1, z) : faceSouth(x0, z);
      const [u0, u1] = [W.u(x0), W.u(x1)].sort((p, q) => p - q);
      // Marble tables with the inscription on the north front, plain concrete panels on the south.
      const slot = side < 0 ? 'marble' : 'concrete';
      const color = side < 0 ? C.marble : C.panel;
      const low = i ? y0 : BASE;
      if (level > 1)
        fbox(out, slot, W.F, u0 + 0.45, u1 - 0.45, low + 0.3, y1 - 0.45, 0, 0.1, color);
      else
        quad4(
          out,
          slot,
          W.F.P(u0 + 0.45, low + 0.3, 0.1),
          W.F.P(u1 - 0.45, low + 0.3, 0.1),
          W.F.P(u1 - 0.45, y1 - 0.45, 0.1),
          W.F.P(u0 + 0.45, y1 - 0.45, 0.1),
          color,
        );
      if (!level) continue;
      fbox(out, 'concrete', W.F, u0 - 0.1, u1 + 0.1, y1 - 0.34, y1 + 0.04, 0, 0.28, C.ledge, {
        bottom: level > 1,
      });
      // The flank of the arm: ledge and three panels a course.
      const X = ARM.axis + wing * (11 - (2 * i) / (n - 1));
      const [z0, z1] = [Math.min(z, body), Math.max(z, body)];
      const S = wing > 0 ? facade([X, z1], [0, -1]) : facade([X, z0], [0, 1]);
      const L = z1 - z0 - 0.4;
      const shift = wing > 0 === side < 0 ? 0.4 : 0;
      fbox(out, 'concrete', S, shift, shift + L, y1 - 0.34, y1 + 0.04, 0, 0.2, C.ledge, {
        bottom: level > 1,
      });
      if (level > 1)
        for (let k = 0; k < 3; k++) {
          const [p, q] = [shift + 0.4 + (k * L) / 3, shift + ((k + 1) * L) / 3 - 0.4];
          quad4(
            out,
            'concrete',
            S.P(p, low + 0.5, 0.05),
            S.P(q, low + 0.5, 0.05),
            S.P(q, y1 - 0.7, 0.05),
            S.P(p, y1 - 0.7, 0.05),
            C.panel,
          );
        }
    }
  // Inside the cleft: a glass front with cross bars, and a concrete bridge above it.
  const depth = front - side * 7;
  const [z0, z1] = [Math.min(depth, body), Math.max(depth, body)];
  const [x0, x1] = [ARM.axis - ARM.cleft - 0.05, ARM.axis + ARM.cleft + 0.05];
  extrude(out, 'shadow', rect(x0, x1, z0, z1), FOOT, BASE + 18, C.glass);
  extrude(out, 'concrete', rect(x0, x1, z0, z1), BASE + 18, BASE + 23.4, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (!level) return;
  const G = side < 0 ? faceNorth(x1, depth) : faceSouth(x0, depth);
  for (const y of [3.4, 6.9, 10.6, 14.3])
    fbox(out, 'crown', G.F, 0, x1 - x0, BASE + y, BASE + y + 0.16, 0, 0.12, C.ledge);
  stairs(out, side, front, level);
}
function stairs(out, side, front, level) {
  const n = level > 1 ? 9 : 4;
  const [x0, x1] = [ARM.axis - 6, ARM.axis + 6];
  for (let i = 0; i < n; i++) {
    const z = front + side * (2.6 + ((i + 1) * 6) / n);
    extrude(
      out,
      'plinth',
      rect(x0, x1, Math.min(front, z), Math.max(front, z)),
      i === n - 1 ? FOOT : 0,
      BASE - (BASE * (i + 0.5)) / n,
      C.base,
    );
  }
  // Sloping cheeks beside the steps.
  for (const x of [x0 - 1.1, x1]) {
    const [a, b] = [front + side * 2.4, front + side * 9.6];
    const p = (u, y, z) => [u, y, z];
    const [p0, p1] = [x, x + 1.1];
    quad4(
      out,
      'plinth',
      p(p0, FOOT, a),
      p(p0, FOOT, b),
      p(p0, 0.5, b),
      p(p0, BASE + 0.5, a),
      C.base,
    );
    quad4(
      out,
      'plinth',
      p(p1, FOOT, a),
      p(p1, FOOT, b),
      p(p1, 0.5, b),
      p(p1, BASE + 0.5, a),
      C.base,
    );
    quad4(
      out,
      'plinth',
      p(p0, BASE + 0.5, a),
      p(p1, BASE + 0.5, a),
      p(p1, 0.5, b),
      p(p0, 0.5, b),
      C.base,
    );
    quad4(out, 'plinth', p(p0, FOOT, b), p(p1, FOOT, b), p(p1, 0.5, b), p(p0, 0.5, b), C.base);
    quad4(
      out,
      'plinth',
      p(p0, FOOT, a),
      p(p1, FOOT, a),
      p(p1, BASE + 0.5, a),
      p(p0, BASE + 0.5, a),
      C.base,
    );
  }
}

/** Courses, bays and panels of one long wall between two points of x. */
function relief(out, W, from, to, top, level) {
  const [lo, hi] = [Math.min(from, to), Math.max(from, to)];
  const span = (x0, x1) => [W.u(x0), W.u(x1)].sort((p, q) => p - q);
  // Ledges, each as far as the sloping roof allows.
  for (const y of COURSES.slice(1)) {
    let end = hi;
    while (end > lo && top(end) < y + 0.3) end -= 0.5;
    if (end - lo < 2) continue;
    const [u0, u1] = span(lo, end);
    fbox(out, 'concrete', W.F, u0, u1, y - 0.3, y, 0, 0.26, C.ledge, { bottom: level > 1 });
  }
  // Dark upright joints between the bays.
  const first = Math.ceil((lo + 56.8) / BAY);
  const joints = [];
  for (let k = first; -56.8 + k * BAY < hi - 0.6; k++) joints.push(-56.8 + k * BAY);
  for (const x of joints) {
    const [u0, u1] = span(x - 0.35, x + 0.35);
    const y = top(x) - 0.15;
    quad4(
      out,
      'shadow',
      W.F.P(u0, BASE, 0.32),
      W.F.P(u1, BASE, 0.32),
      W.F.P(u1, y, 0.32),
      W.F.P(u0, y, 0.32),
      C.dark,
    );
  }
  if (level < 2) return;
  // Four columns of panels a bay, over a row of small framed windows.
  const edges = [lo, ...joints, hi];
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, b] = [edges[i] + 0.6, edges[i + 1] - 0.6];
    const n = Math.max(1, Math.round((b - a) / 3.7));
    const w = (b - a) / n;
    for (let k = 0; k < n; k++) {
      const [x0, x1] = [a + k * w + 0.42, a + (k + 1) * w - 0.42];
      const [u0, u1] = span(x0, x1);
      const m = (u0 + u1) / 2;
      const at = (u, y, d) => W.F.P(u, y, d);
      quad4(
        out,
        'concrete',
        at(m - 1.15, BASE + 0.35, 0.07),
        at(m + 1.15, BASE + 0.35, 0.07),
        at(m + 0.95, BASE + 2.9, 0.07),
        at(m - 0.95, BASE + 2.9, 0.07),
        C.panel,
      );
      quad4(
        out,
        'shadow',
        at(m - 0.6, BASE + 0.8, 0.12),
        at(m + 0.6, BASE + 0.8, 0.12),
        at(m + 0.42, BASE + 2.4, 0.12),
        at(m - 0.42, BASE + 2.4, 0.12),
        C.window,
      );
      for (let j = 1; j + 1 < COURSES.length; j++) {
        const y0 = COURSES[j] + 0.3;
        const y1 = COURSES[j + 1] - 0.6;
        const limit = Math.min(top(x0), top(x1)) - 0.3;
        if (limit < y0 + 0.8) continue;
        const y = Math.min(y1, limit);
        quad4(
          out,
          'concrete',
          at(u0, y0, 0.07),
          at(u1, y0, 0.07),
          at(u1, y, 0.07),
          at(u0, y, 0.07),
          C.panel,
        );
      }
    }
  }
}
function crown(out, level) {
  const [cx, cz, y0, y1] = [-70, -7.25, 32, 36.5];
  const n = level > 1 ? 16 : level ? 10 : 6;
  const ring = (r) =>
    Array.from({ length: n }, (_, i) => [
      cx + r * Math.cos((i / n) * Math.PI * 2),
      cz + r * Math.sin((i / n) * Math.PI * 2),
    ]);
  extrude(out, 'crown', ring(2.5), 30.9, y0, C.crown);
  if (!level) {
    extrude(out, 'crown', ring(3), y0, y1, C.crown);
    return;
  }
  // Fins that lean out, held by a hoop.
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (r, w, y) => [cx + r * c - w * s, y, cz + r * s + w * c];
    const w = level > 1 ? 0.32 : 0.45;
    quad4(
      out,
      'crown',
      at(2.3, -w, y0 - 0.1),
      at(2.3, w, y0 - 0.1),
      at(3.3, w, y1),
      at(3.3, -w, y1),
      C.crown,
    );
    quad4(
      out,
      'crown',
      at(2, -w, y0 - 0.1),
      at(2, w, y0 - 0.1),
      at(3, w, y1),
      at(3, -w, y1),
      C.crown,
    );
    for (const e of [-w, w])
      quad4(
        out,
        'crown',
        at(2, e, y0 - 0.1),
        at(2.3, e, y0 - 0.1),
        at(3.3, e, y1),
        at(3, e, y1),
        C.crown,
      );
    quad4(out, 'crown', at(3, -w, y1), at(3.3, -w, y1), at(3.3, w, y1), at(3, w, y1), C.crown);
  }
  extrude(out, 'crown', ring(3), 34, 34.4, C.crown, { bottom: true });
}
function terrace(out, level) {
  extrude(out, 'plinth', cross(3.4), FOOT, 1.3, C.base);
  extrude(out, 'plinth', cross(1.7), level ? 1.2 : FOOT, BASE, C.base);
  if (level < 2) return;
  // Sloping blocks at the joints of the long arm.
  for (let k = 0; k <= 9; k++) {
    const x = -40.8 + k * BAY;
    if (x > EAST) break;
    for (const [z, s] of [
      [NORTH, -1],
      [SOUTH, 1],
    ]) {
      const [a, b] = [z + s * 1.2, z + s * 5];
      extrude(
        out,
        'plinth',
        rect(x - 1.3, x + 1.3, Math.min(a, b), Math.max(a, b)),
        FOOT,
        1.9,
        C.base,
      );
    }
  }
}
function build(out, level) {
  terrace(out, level);
  longArm(out);
  highBlock(out, level);
  arm(out, -1, level);
  arm(out, 1, level);
  crown(out, level);
  if (!level) return;
  const high = () => HIGH;
  relief(out, faceNorth(EAST_TOP, NORTH), STEP, EAST_TOP, roofAt, level);
  relief(out, faceSouth(STEP, SOUTH), STEP, EAST_TOP, roofAt, level);
  relief(out, faceNorth(STEP, NORTH), ARM.x1 + 0.4, STEP, high, level);
  relief(out, faceSouth(ARM.x1, SOUTH), ARM.x1 + 0.4, STEP, high, level);
  relief(out, faceNorth(ARM.x0, WEST_NORTH), WEST[1], ARM.x0 - 0.4, high, level);
  relief(out, faceSouth(WEST[1], WEST_SOUTH), WEST[1], ARM.x0 - 0.4, high, level);
}
const level = (n, maxTriangles) =>
  layered(
    outward((out) => build(out, n), { grade: 0, maxTriangles }),
    {
      over: ['plinth', 'roof', 'concrete', 'marble', 'shadow', 'crown'],
      grade: 0,
    },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 16000);
