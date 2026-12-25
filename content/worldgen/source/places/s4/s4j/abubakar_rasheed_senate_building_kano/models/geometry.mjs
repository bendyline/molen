/**
 * Abubakar Rasheed Senate Building, Bayero University Kano. +Z is the entrance front (north-west),
 * where the open photograph of 2023 was taken; +X is the right-hand wing seen from there. The plan
 * comes from OSM way 1537407770, heights are read from the photograph at the scale of that plan.
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.74 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  blue: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  gold: { slot: 'roof', localRef: 'palette:#ffffff', name: 'Gilded dome', roughness: 0.45 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Senate glass', roughness: 0.36 },
};
const C = {
  tan: rgb('c3ae90'),
  screen: rgb('b09c80'),
  white: rgb('dde1e3'),
  lattice: rgb('c9ced1'),
  glass: rgb('3a3843'),
  bar: rgb('c4bcb6'),
  dark: rgb('24252b'),
  roof: rgb('a8a59d'),
  blue: rgb('2f86a6'),
  gable: rgb('4fa3bd'),
  gold: rgb('dd9a35'),
  plinth: rgb('a29d93'),
  soffit: rgb('b7a48a'),
};
const REF = 'palette:#ffffff';
const quad = (out, slot, points, normal, color) =>
  unitQuad(out, slot, points, normalize(normal), color);
const up = ([x, z], y) => [x, y, z];

/** Horizontal lid on a plan outline, cut into triangles so that inward corners stay open. */
function lid(out, slot, ring, y, color, down = false) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = ring.reduce((s, p, i) => s + cross([0, 0], p, ring[(i + 1) % ring.length]), 0);
  const left = area > 0 ? [...ring] : [...ring].reverse();
  const n3 = [0, down ? -1 : 1, 0];
  while (left.length > 2) {
    const n = left.length;
    const ear = left.findIndex((b, i) => {
      const [a, c] = [left[(i + n - 1) % n], left[(i + 1) % n]];
      if (cross(a, b, c) <= 1e-9) return false;
      const inside = (p) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
      return !left.some((p) => p !== a && p !== b && p !== c && inside(p));
    });
    const i = Math.max(0, ear);
    const three = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
    if (ear >= 0)
      out.addConvexPolygon(
        slot,
        REF,
        three.map((p) => up(p, y)),
        n3,
        (p) => p,
        color,
      );
    left.splice(i, 1);
  }
}
/** A vertical working plane: `a` runs along it from `from` to `to`, `d` stands off it outward. */
function plane(from, to, side) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const u = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const n = [u[1] * side, -u[0] * side];
  const at = (a, y, d) => [from[0] + u[0] * a + n[0] * d, y, from[1] + u[1] * a + n[1] * d];
  return { length, u, n, at };
}
/** Flat panel on a plane. */
function rect(out, slot, p, a0, a1, y0, y1, d, color) {
  const q = [p.at(a0, y0, d), p.at(a1, y0, d), p.at(a1, y1, d), p.at(a0, y1, d)];
  quad(out, slot, q, [p.n[0], 0, p.n[1]], color);
}
/** Box standing out of a plane from `d0` to `d1`; `skip` names faces that nothing can see. */
function slab(out, slot, p, a0, a1, y0, y1, d0, d1, color, skip = '') {
  if (!skip.includes('f')) rect(out, slot, p, a0, a1, y0, y1, d1, color);
  for (const [key, a, s] of [
    ['l', a0, -1],
    ['r', a1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a, y0, d0), p.at(a, y0, d1), p.at(a, y1, d1), p.at(a, y1, d0)],
        [p.u[0] * s, 0, p.u[1] * s],
        color,
      );
  for (const [key, y, s] of [
    ['b', y0, -1],
    ['t', y1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a0, y, d0), p.at(a1, y, d0), p.at(a1, y, d1), p.at(a0, y, d1)],
        [0, s, 0],
        color,
      );
}
/** Glass panel with a grid of bars. */
function glazing(out, p, a0, a1, y0, y1, cols, rows, d, color, barColor, w = 0.09) {
  rect(out, 'glass', p, a0, a1, y0, y1, d, color);
  for (let i = 0; i <= cols && cols; i++) {
    const a = a0 + ((a1 - a0) * i) / cols;
    rect(out, 'trim', p, a - w / 2, a + w / 2, y0, y1, d + 0.06, barColor);
  }
  for (let i = 0; i <= rows && rows; i++) {
    const y = y0 + ((y1 - y0) * i) / rows;
    rect(out, 'trim', p, a0, a1, y - w / 2, y + w / 2, d + 0.09, barColor);
  }
}

const FOOT = -3;
const COURT = 21.7;
const SIDE = 47.4;
const FRONT = 16.85;
const WING = 22.8;
const ARCADE = 7.9;
/** Window rows of the three upper floors, read from the wings and from the centre. */
const ROWS = [
  [9.4, 12.3],
  [14.3, 16.5],
  [18.3, 20.5],
];
const CENTRE = [
  [14.7, 16.7],
  [18.6, 21],
  [23, 25],
];

/** Tan corner bay: stacked windows between projecting screens. */
function cornerBay(out, p, a0, a1, detail, cols) {
  rect(out, 'wall', p, a0, a1, ARCADE, WING, 0.05, C.tan);
  for (const [i, [y0, y1]] of ROWS.entries()) {
    const low = i ? ROWS[i - 1][1] + 0.35 : ARCADE - 0.3;
    slab(out, 'wall', p, a0, a1, low, y0 - 0.05, 0.05, 0.45, C.screen);
    glazing(out, p, a0 + 0.25, a1 - 0.25, y0, y1, detail > 1 ? cols : 0, detail > 1 ? 2 : 0, 0.1, C.glass, C.bar);
  }
}
function wing(out, s, detail) {
  const x = (v) => v * s;
  // Planes run outward from the court, so the same numbers serve both wings.
  const front = plane([x(COURT), FRONT], [x(SIDE), FRONT], -s);
  const rear = plane([x(COURT), -FRONT], [x(SIDE), -FRONT], s);
  const end = plane([x(SIDE), FRONT], [x(SIDE), -FRONT], -s);
  const court = plane([x(COURT), FRONT], [x(COURT), 9.3], s);
  const w = front.length;
  lid(
    out,
    'roof',
    [
      [x(COURT), FRONT],
      [x(SIDE), FRONT],
      [x(SIDE), -FRONT],
      [x(COURT), -FRONT],
    ],
    WING - 0.6,
    C.roof,
  );
  if (detail)
    for (const p of [front, rear, end, court]) {
      const back = plane(p.at(p.length, 0, 0).filter((_, i) => i !== 1), p.at(0, 0, 0).filter((_, i) => i !== 1), 1);
      const inner = back.n[0] * p.n[0] + back.n[1] * p.n[1] < 0 ? back : plane(p.at(0, 0, 0).filter((_, i) => i !== 1), p.at(p.length, 0, 0).filter((_, i) => i !== 1), 1);
      rect(out, 'wall', inner, 0, p.length, WING - 0.6, WING, 0.4, C.white);
      const cap = [p.at(0, WING, 0), p.at(p.length, WING, 0), p.at(p.length, WING, -0.4), p.at(0, WING, -0.4)];
      quad(out, 'wall', cap, [0, 1, 0], C.white);
    }
  // Front: tan corner bays, white panels, one tall window with fins, open two-storey arcade.
  rect(out, 'wall', front, 0, w, ARCADE, WING, 0, C.white);
  const bay = 6.2;
  if (detail) {
    cornerBay(out, front, 0, bay, detail, 6);
    cornerBay(out, front, w - bay, w, detail, 6);
  }
  const [t0, t1] = [8.8, w - 8.8];
  glazing(out, front, t0, t1, 8.6, 20.9, detail > 1 ? 8 : 0, detail > 1 ? 9 : 0, 0.07, C.glass, C.bar, 0.08);
  for (let i = 1; detail && i < 4; i++) {
    const a = t0 + ((t1 - t0) * i) / 4;
    slab(out, 'wall', front, a - 0.33, a + 0.33, 8.6, 20.9, 0.05, 0.6, C.tan, 'b');
  }
  const deep = detail ? 3.4 : 0;
  rect(out, 'wall', front, 0, w, 0.4, ARCADE, -deep, C.white);
  rect(out, 'base', front, 0, w, FOOT, 0.4, 0, C.plinth);
  if (detail) {
    const under = [front.at(0, ARCADE, 0), front.at(w, ARCADE, 0), front.at(w, ARCADE, -deep), front.at(0, ARCADE, -deep)];
    quad(out, 'wall', under, [0, -1, 0], C.soffit);
    const floor = [front.at(0, 0.4, 0), front.at(w, 0.4, 0), front.at(w, 0.4, -deep), front.at(0, 0.4, -deep)];
    quad(out, 'base', floor, [0, 1, 0], C.plinth);
    // Closed outer end of the arcade.
    const stop = plane([x(SIDE - 0.3), FRONT], [x(SIDE - 0.3), FRONT - deep], s);
    rect(out, 'wall', stop, 0, deep, 0.4, ARCADE, 0, C.white);
    for (let i = 0; i < 5; i++) {
      const a = 1.4 + ((w - 2.8) * i) / 4;
      slab(out, 'wall', front, a - 1.05, a + 1.05, 0.4, ARCADE, -1.8, 0.15, C.tan, 'bt');
      rect(out, 'wall', plane(front.at(a + 1.05, 0, -1.8).filter((_, k) => k !== 1), front.at(a - 1.05, 0, -1.8).filter((_, k) => k !== 1), -s), 0, 2.1, 0.4, ARCADE, 0, C.tan);
    }
    for (let i = 0; i < 4; i++) {
      const a = 1.4 + ((w - 2.8) * (i + 0.5)) / 4;
      for (const y of [1.6, 5]) glazing(out, front, a - 1.2, a + 1.2, y, y + 1.7, detail > 1 ? 4 : 0, detail > 1 ? 1 : 0, 0.05 - deep, C.glass, C.bar);
    }
  }
  // Court side: the corner bay turns the corner.
  rect(out, 'wall', court, 0, court.length + 1, ARCADE, WING, 0, C.white);
  if (detail) cornerBay(out, court, 0, court.length, detail, 6);
  rect(out, 'wall', court, detail ? 3.4 : 0, court.length + 1, 0.4, ARCADE, 0, C.white);
  rect(out, 'base', court, 0, court.length + 1, FOOT, 0.4, 0, C.plinth);
  // End and rear are not in the photograph: plain window rows of the same heights.
  for (const p of [end, rear]) {
    rect(out, 'wall', p, 0, p.length, 0.4, WING, 0, C.white);
    rect(out, 'base', p, 0, p.length, FOOT, 0.4, 0, C.plinth);
    const n = Math.round(p.length / 5.2);
    const rows = [[1.6, 3.4], [5.2, 7], ...ROWS];
    for (const [y0, y1] of rows) {
      if (!detail) {
        rect(out, 'glass', p, 1.5, p.length - 1.5, y0, y1, 0.08, C.glass);
        continue;
      }
      for (let i = 0; i < n; i++) {
        const a = (p.length * (i + 0.5)) / n;
        glazing(out, p, a - 1.7, a + 1.7, y0, y1, detail > 1 ? 4 : 0, detail > 1 ? 1 : 0, 0.06, C.glass, C.bar);
      }
    }
    if (detail) {
      slab(out, 'wall', p, 0, p.length, ARCADE, ARCADE + 0.7, 0, 0.3, C.tan, 'lr');
      slab(out, 'wall', p, 0, p.length, WING - 1.2, WING, 0, 0.12, C.tan, 'lrt');
    }
  }
}
const GLYPHS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]],
  B: [[0, 0, 0, 1], [0, 1, 0.8, 0.8], [0.8, 0.8, 0, 0.52], [0, 0.52, 0.9, 0.26], [0.9, 0.26, 0, 0]],
  D: [[0, 0, 0, 1], [0, 1, 0.9, 0.66], [0.9, 0.66, 0.9, 0.34], [0.9, 0.34, 0, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.85, 1], [0, 0.5, 0.7, 0.5], [0, 0, 0.85, 0]],
  G: [[0.9, 1, 0, 0.8], [0, 0.8, 0, 0.2], [0, 0.2, 0.9, 0], [0.9, 0, 0.9, 0.45], [0.9, 0.45, 0.5, 0.45]],
  H: [[0, 0, 0, 1], [0.9, 0, 0.9, 1], [0, 0.5, 0.9, 0.5]],
  I: [[0.2, 0, 0.2, 1]],
  K: [[0, 0, 0, 1], [0, 0.4, 0.9, 1], [0.25, 0.55, 0.95, 0]],
  L: [[0, 1, 0, 0], [0, 0, 0.8, 0]],
  N: [[0, 0, 0, 1], [0, 1, 0.9, 0], [0.9, 0, 0.9, 1]],
  R: [[0, 0, 0, 1], [0, 1, 0.85, 0.76], [0.85, 0.76, 0, 0.5], [0.3, 0.5, 0.95, 0]],
  S: [[0.9, 1, 0, 0.78], [0, 0.78, 0.9, 0.3], [0.9, 0.3, 0, 0]],
  T: [[0.45, 0, 0.45, 1], [0, 1, 0.9, 1]],
  U: [[0, 1, 0, 0.12], [0, 0.12, 0.9, 0.12], [0.9, 0.12, 0.9, 1]],
};
/** The building name in plain strokes on the parapet. */
function name(out, p, centre, y, size) {
  const text = 'ABUBAKAR  RASHEED SENATE  BUILDING';
  const pitch = size * 1.06;
  let a = centre - (text.length * pitch) / 2;
  for (const letter of text) {
    for (const [x0, y0, x1, y1] of GLYPHS[letter] ?? []) {
      const [w, h] = [(x1 - x0) * size * 0.78, (y1 - y0) * size];
      const d = Math.hypot(w, h);
      const [nx, ny] = [(-h / d) * 0.09, (w / d) * 0.09];
      const at = (k, e) => p.at(a + x0 * size * 0.78 + w * k + nx * e, y + y0 * size + h * k + ny * e, 0.08);
      quad(out, 'trim', [at(0, -1), at(1, -1), at(1, 1), at(0, 1)], [p.n[0], 0, p.n[1]], C.white);
    }
    a += pitch * (letter === 'I' ? 0.6 : 1);
  }
}
function centre(out, detail) {
  const top = 28.4;
  const face = 27.4;
  const [w, z] = [20.5, 9.3];
  const front = plane([-w, z], [w, z], -1);
  const body = plane([-COURT, z - 1], [COURT, z - 1], -1);
  const rear = plane([-COURT, -FRONT], [COURT, -FRONT], 1);
  rect(out, 'wall', body, 0, body.length, 0.4, top, 0, C.white);
  rect(out, 'base', body, 0, body.length, FOOT, 0.4, 0, C.plinth);
  rect(out, 'wall', rear, 0, rear.length, 0.4, top, 0, C.white);
  rect(out, 'base', rear, 0, rear.length, FOOT, 0.4, 0, C.plinth);
  for (const s of [-1, 1]) {
    const side = plane([COURT * s, z - 1], [COURT * s, -FRONT], -s);
    rect(out, 'wall', side, 0, side.length, WING - 0.6, top, 0, C.white);
  }
  lid(
    out,
    'roof',
    [
      [-COURT, z - 1],
      [COURT, z - 1],
      [COURT, -FRONT],
      [-COURT, -FRONT],
    ],
    top,
    C.roof,
  );
  slab(out, 'wall', front, 0, 2 * w, 7, face, -1, 0, C.tan, 'b');
  // Window bands on both sides of the bowed curtain wall.
  for (const s of [-1, 1]) {
    const [a0, a1] = [w + s * 6.2, w + s * 15.7].sort((a, b) => a - b);
    for (const [i, [y0, y1]] of CENTRE.entries()) {
      glazing(out, front, a0, a1, y0, y1, detail > 1 ? 9 : 0, detail > 1 ? 2 : 0, 0.06, C.glass, C.bar);
      if (i && detail) slab(out, 'wall', front, a0, a1, CENTRE[i - 1][1] + 0.2, y0 - 0.15, 0, 0.3, C.lattice, 'lr');
    }
  }
  const n = [1, 4, 10][detail];
  const rows = detail > 1 ? 13 : 0;
  const bow = (i) => {
    const t = -1 + (2 * i) / n;
    return [t * 6, z + 0.1 + (detail ? 1.5 * (1 - t * t) : 0)];
  };
  for (let i = 0; i < n; i++) {
    const p = plane(bow(i), bow(i + 1), -1);
    rect(out, 'glass', p, 0, p.length, 9, 25.3, 0, C.glass);
    if (detail > 1) {
      rect(out, 'trim', p, 0, 0.09, 9, 25.3, 0.05, C.bar);
      for (let k = 0; k <= rows; k++) {
        const y = 9 + (16.2 * k) / rows;
        rect(out, 'trim', p, 0, p.length, y, y + 0.09, 0.05, C.bar);
      }
    }
  }
  if (detail) {
    lid(out, 'wall', Array.from({ length: n + 1 }, (_, i) => bow(i)), 25.3, C.tan);
    slab(out, 'wall', front, w - 6.6, w + 6.6, 25.3, face, 0, 0.05, C.tan, 'lr');
  }
  if (detail > 1) name(out, front, w, 26, 0.98);
  // Rear, not seen in the photograph: rows of windows like those of the wings.
  const m = 8;
  for (const [y0, y1] of [[5.4, 7], [10, 12.3], ...CENTRE])
    if (!detail) rect(out, 'glass', rear, 2, rear.length - 2, y0, y1, 0.08, C.glass);
    else
      for (let i = 0; i < m; i++) {
        const a = (rear.length * (i + 0.5)) / m;
        glazing(out, rear, a - 1.7, a + 1.7, y0, y1, detail > 1 ? 4 : 0, detail > 1 ? 1 : 0, 0.06, C.glass, C.bar);
      }
  const porch = plane([-5.4, -21.4], [7.2, -21.4], 1);
  slab(out, 'wall', porch, 0, porch.length, 4.2, 5, -4.55, 0, C.tan);
  rect(out, 'base', porch, 0, porch.length, FOOT, 0.4, 0, C.plinth);
  slab(out, 'base', porch, 0, porch.length, FOOT, 0.4, -4.55, 0, C.plinth, 'fb');
  for (const a of [0.6, 4.4, porch.length - 4.4, porch.length - 0.6])
    if (detail) slab(out, 'wall', porch, a - 0.4, a + 0.4, 0.4, 4.2, -1, -0.2, C.tan, 'bt');
  glazing(out, rear, 14.8, 30.4, 0.6, 4, detail > 1 ? 8 : 0, detail > 1 ? 2 : 0, 0.1, C.glass, C.bar);
  vault(out, top, detail);
}
/** Blue segmental roof over the middle, seen above the parapet. */
function vault(out, y, detail) {
  const n = [4, 8, 16][detail];
  const [half, rise, z0, z1] = [11, 3.2, 6.5, -13];
  const at = (i, z, k = 1) => {
    const t = -1 + (2 * i) / n;
    return [t * half * k, y + rise * k * (1 - t * t), z];
  };
  for (let i = 0; i < n; i++) {
    const p = [at(i, z0), at(i + 1, z0), at(i + 1, z1), at(i, z1)];
    const t = -1 + (2 * i + 1) / n;
    quad(out, 'blue', p, [(2 * t * rise) / half, 1, 0], C.blue);
    for (const [z, s] of [
      [z0 - 0.4, 1],
      [z1 + 0.4, -1],
    ]) {
      const [a, b] = [at(i, z), at(i + 1, z)];
      const p = [[a[0], y, z], [b[0], y, z], b, a].filter((v, k) => k < 2 || v[1] > y + 1e-6);
      out.addConvexPolygon('trim', REF, p, [0, 0, s], (v) => v, s > 0 ? C.gable : C.white);
    }
  }
}
function portico(out, detail) {
  const [half, z0, z1] = [15.85, 9.3, 32.8];
  const [low, top] = [8.2, 9.6];
  const front = plane([-half, z1], [half, z1], -1);
  // Paved floor and side roofs with their beams.
  slab(out, 'base', front, -0.2, 2 * half + 0.2, FOOT, 0.2, z0 - z1, 1.2, C.plinth, 'b');
  slab(out, 'wall', front, 0, 2 * half, low, top, z0 - z1, 0, C.tan, 't');
  lid(
    out,
    'roof',
    [
      [-half, z0],
      [half, z0],
      [half, z1],
      [-half, z1],
    ],
    top - 0.02,
    C.roof,
  );
  const rowsOf = detail ? [z1, z1 - 8.6, z1 - 17.2] : [z1];
  for (const z of rowsOf) {
    const p = plane([-half, z], [half, z], -1);
    for (const x of [15.15, 10.6])
      for (const s of [-1, 1]) slab(out, 'wall', p, half + s * x - 0.7, half + s * x + 0.7, 0.2, low, -1.4, 0, C.tan, 'bt');
    if (detail)
      for (const x of [15.15, 10.6])
        for (const s of [-1, 1]) {
          const b = plane([s * x + 0.7, z - 1.4], [s * x - 0.7, z - 1.4], -1);
          rect(out, 'wall', b, 0, 1.4, 0.2, low, 0, C.tan);
        }
  }
  // Middle gateway, lower and further forward, with the small gilded dome on its roof.
  const g = plane([-6.5, 34], [6.5, 34], -1);
  slab(out, 'wall', g, 0, 13, 6.2, 8.5, -21, 0, C.tan, 'b');
  for (const a of [0, 10.6]) slab(out, 'wall', g, a, a + 2.4, 0.2, 6.2, -2.6, 0, C.tan, 'bt');
  if (detail) {
    for (const a of [0, 10.6]) {
      const b = plane(g.at(a + 2.4, 0, -2.6).filter((_, i) => i !== 1), g.at(a, 0, -2.6).filter((_, i) => i !== 1), -1);
      rect(out, 'wall', b, 0, 2.4, 0.2, 6.2, 0, C.tan);
    }
    const under = [g.at(0, 6.2, 0), g.at(13, 6.2, 0), g.at(13, 6.2, -20), g.at(0, 6.2, -20)];
    quad(out, 'wall', under, [0, -1, 0], C.soffit);
  }
  // Entrance glass deep inside, with the white door surround.
  const hall = plane([-half, z0 + 4.2], [half, z0 + 4.2], -1);
  rect(out, 'wall', hall, 0, 2 * half, 0.2, low, -0.05, C.white);
  glazing(out, hall, half - 6, half + 6, 0.2, 6.2, detail > 1 ? 10 : 0, detail > 1 ? 5 : 0, 0.02, C.glass, C.bar, 0.07);
  for (const s of detail ? [-1, 1] : []) {
    glazing(out, hall, half + s * 9.6 - 1.6, half + s * 9.6 + 1.6, 0.2, 7.2, 0, 0, 0.02, C.dark, C.bar);
    for (const y of [1.6, 5]) glazing(out, hall, half + s * 13.6 - 0.9, half + s * 13.6 + 0.9, y, y + 1.7, detail > 1 ? 3 : 0, detail > 1 ? 1 : 0, 0.02, C.glass, C.bar);
  }
  if (detail) {
    slab(out, 'trim', hall, half - 2.9, half + 2.9, 2.7, 3.5, 0.1, 0.7, C.white);
    for (const s of [-1, 0, 1]) slab(out, 'trim', hall, half + s * 2.6 - 0.3, half + s * 2.6 + 0.3, 0.2, 2.7, 0.1, 0.7, C.white, 'bt');
  }
  const [n, m] = [[10, 2], [16, 4], [28, 8]][detail];
  const r = 2.8;
  const ball = (i, j) => {
    const [a, b] = [(i / n) * 2 * Math.PI, (j / m) * (Math.PI / 2)];
    return [r * Math.cos(b) * Math.cos(a), 10.4 + r * Math.sin(b), 22 + r * Math.cos(b) * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [ball(i, 0), ball(i + 1, 0)];
    quad(out, 'gold', [[a[0], 9.55, a[2]], [b[0], 9.55, b[2]], b, a], [a[0] + b[0], 0, a[2] + b[2] - 44], C.gold);
    for (let j = 0; j < m; j++) {
      const p = [ball(i, j), ball(i + 1, j), ball(i + 1, j + 1), ball(i, j + 1)];
      const c = p.reduce((s, v) => s.map((q, k) => q + v[k] / 4), [0, 0, 0]);
      const normal = [c[0], c[1] - 10.4, c[2] - 22];
      if (j === m - 1) out.addConvexPolygon('gold', REF, p.slice(0, 3), normalize(normal), (v) => v, C.gold);
      else quad(out, 'gold', p, normal, C.gold);
    }
  }
}
function build(out, detail) {
  for (const s of [-1, 1]) wing(out, s, detail);
  centre(out, detail);
  portico(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
