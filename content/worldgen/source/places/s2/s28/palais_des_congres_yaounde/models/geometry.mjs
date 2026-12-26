/**
 * Hilltop congress centre: a glazed foyer, a finned hall block, a stage tower and lower wings.
 * +X points east and +Z south; Y = 0 is the terrace in front of the long south side.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95, metallic: 0 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Foyer glass, windows and the shade behind the fins',
    roughness: 0.35,
    metallic: 0.1,
  },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const stone = tint('6f675f');
const tower = tint('c3b7aa');
const wing = tint('cdc3b6');
const cream = tint('e0dacb');
const white = tint('eae6db');
const panel = tint('b9c6b4');
const roofing = tint('a9a69d');
const paving = tint('b4aca0');
const pane = tint('5f7480');
const window = tint('46525a');
const deep = tint('55594f');

const LOW = -11.5;
const FOYER = { x0: -67.4, x1: 5, top: 20, sill: 15.6 };
const HALL = { x0: 5, x1: 44.4, top: 25, sill: 20.3 };
const FRONT = 43.5;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mid = (points) => [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}
/** Upright box; `skip` names sides that another part hides: w, e, n, s, t (top), b (floor). */
function box(
  out,
  slot,
  x0,
  x1,
  y0,
  y1,
  z0,
  z1,
  color,
  skip = '',
  topSlot = slot,
  topColor = color,
) {
  const p = (x, y, z) => [x, y, z];
  const side = {
    w: [
      [p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0)],
      [-1, 0, 0],
    ],
    e: [
      [p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0)],
      [1, 0, 0],
    ],
    n: [
      [p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0)],
      [0, 0, -1],
    ],
    s: [
      [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)],
      [0, 0, 1],
    ],
    b: [
      [p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1)],
      [0, -1, 0],
    ],
    t: [
      [p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)],
      [0, 1, 0],
    ],
  };
  for (const [k, [points, hint]] of Object.entries(side)) {
    if (skip.includes(k)) continue;
    face(out, k === 't' ? topSlot : slot, points, k === 't' ? topColor : color, hint);
  }
}
/** Local axes of a wall: u runs from a to b, d points out of the building. */
function plane(a, b, n) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const at = (u, y, d = 0) => [a[0] + ux * u + n[0] * d, y, a[1] + uz * u + n[1] * d];
  return { at, n: [n[0], 0, n[1]], length, along: [ux, 0, uz] };
}
const flat = (out, slot, w, u0, u1, y0, y1, d, color) =>
  face(out, slot, [w.at(u0, y0, d), w.at(u1, y0, d), w.at(u1, y1, d), w.at(u0, y1, d)], color, w.n);
/** A bar that stands out of a wall from depth d0 to d1. */
function bar(out, slot, w, u0, u1, y0, y1, d0, d1, color, ends = true) {
  flat(out, slot, w, u0, u1, y0, y1, d1, color);
  for (const [u, s] of [
    [u0, -1],
    [u1, 1],
  ])
    face(
      out,
      slot,
      [w.at(u, y0, d0), w.at(u, y0, d1), w.at(u, y1, d1), w.at(u, y1, d0)],
      color,
      w.along.map((v) => v * s),
    );
  if (!ends) return;
  for (const [y, s] of [
    [y0, -1],
    [y1, 1],
  ])
    face(out, slot, [w.at(u0, y, d0), w.at(u1, y, d0), w.at(u1, y, d1), w.at(u0, y, d1)], color, [
      0,
      s,
      0,
    ]);
}
/** Framed windows in rows, as shallow panes on a plain wall. */
function windows(out, w, us, rows, width, detail) {
  for (const [y0, y1] of rows)
    for (const u of us) {
      if (detail > 2) {
        for (const [a, b, c, d] of [
          [u - width / 2 - 0.12, u + width / 2 + 0.12, y0 - 0.14, y0],
          [u - width / 2 - 0.12, u + width / 2 + 0.12, y1, y1 + 0.12],
          [u - width / 2 - 0.12, u - width / 2, y0, y1],
          [u + width / 2, u + width / 2 + 0.12, y0, y1],
        ])
          bar(out, 'trim', w, a, b, c, d, 0, 0.12, white);
        bar(out, 'trim', w, u - 0.03, u + 0.03, y0, y1, 0.04, 0.09, white, false);
      }
      flat(out, 'glass', w, u - width / 2, u + width / 2, y0, y1, 0.04, window);
    }
}
const even = (n, a, b) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** The long glazed foyer: fourteen bays between white piers below a deep fascia. */
function foyer(out, detail) {
  const { x0, x1, top, sill } = FOYER;
  const back = FRONT - 0.9;
  box(out, 'wall', x0, x1, LOW, sill, 26, back, wing, 'estb');
  box(out, 'wall', x0 - 0.5, x1 - 0.7, sill, top, 26, FRONT + 0.7, cream, '', 'roof', roofing);
  const w = plane([x0, back], [x1, back], [0, 1]);
  const bay = w.length / 14;
  // solid end of the west wall in front of the glass line
  box(out, 'wall', x0, x0 + 0.7, LOW, sill, back, FRONT, wing, 'nt');
  if (detail === 0) {
    flat(out, 'glass', w, 0, w.length, 0, sill, 0, pane);
    for (let i = 1; i <= 14; i += 2)
      flat(out, 'trim', w, i * bay - 0.45, i * bay + 0.45, 0, sill, 0.5, white);
    return;
  }
  for (let i = 0; i < 14; i++) {
    const [a, b] = [i * bay, (i + 1) * bay];
    const low = i < 3;
    const y0 = low ? 8.2 : 0;
    flat(out, 'glass', w, a, b, y0, sill, 0, pane);
    if (low) flat(out, 'wall', w, a, b, 0, y0, 0.06, panel);
    if (i > 0) bar(out, 'trim', w, a - 0.36, a + 0.36, 0, sill, 0, 0.9, white, false);
    if (detail < 2) continue;
    if (low) bar(out, 'trim', w, a + 0.36, b - 0.36, y0 - 0.2, y0 + 0.15, 0, 0.3, white);
    if (i === 1) flat(out, 'trim', w, a + 1.3, a + 3.6, 0.05, 4.1, 0.12, white);
    // the fine grid of the glazing
    const columns = 3;
    for (let k = 1; k <= columns; k++) {
      const u = a + (bay * k) / (columns + 1);
      bar(out, 'trim', w, u - 0.06, u + 0.06, y0, sill, 0, 0.14, white, false);
    }
    const rows = detail > 2 ? 9 : 6;
    for (let k = 1; k < rows; k++) {
      const y = (sill * k) / rows;
      if (y < y0 + 0.4) continue;
      bar(
        out,
        'trim',
        w,
        a + 0.36,
        b - 0.36,
        y - 0.06,
        y + 0.06,
        0,
        detail > 2 ? 0.1 : 0.09,
        white,
      );
    }
  }
  if (detail < 2) return;
  // six round roof lights in one row
  for (let i = 0; i < 6; i++) {
    const x = -51 + i * 5.12;
    drum(out, x, 36, 0.36, top, top + 0.95, detail);
    drum(out, x, 36, 0.72, top + 0.95, top + 1.4, detail);
  }
}
function drum(out, x, z, r, y0, y1, detail) {
  const n = detail > 2 ? 10 : 6;
  const p = (i, y) => {
    const t = (2 * Math.PI * i) / n;
    return [x + r * Math.cos(t), y, z + r * Math.sin(t)];
  };
  for (let i = 0; i < n; i++) {
    const side = [p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1)];
    face(out, 'trim', side, white, sub(mid(side), [x, (y0 + y1) / 2, z]));
  }
  const cap = Array.from({ length: n }, (_, i) => p(i, y1)).toReversed();
  out.addConvexPolygon('trim', 'palette:#ffffff', cap, [0, 1, 0], (w) => [w[0], w[2]], white);
  if (r < 0.5) return;
  const low = Array.from({ length: n }, (_, i) => p(i, y0));
  out.addConvexPolygon('trim', 'palette:#ffffff', low, [0, -1, 0], (w) => [w[0], w[2]], white);
}

/** Hall block at the east end: vertical fins between a deep fascia and the canopy. */
function hall(out, detail) {
  const { x0, x1, top, sill } = HALL;
  const z0 = 24;
  const back = FRONT - 0.9;
  const inner = x1 - 0.9;
  box(out, 'wall', x0, inner, FOYER.sill, sill, z0, back, wing, 'sebt');
  box(out, 'wall', x0 - 0.7, x1 + 0.7, sill, top, z0, FRONT + 0.7, cream, '', 'roof', roofing);
  const south = plane([x0, back], [inner, back], [0, 1]);
  const east = plane([inner, back], [inner, z0], [1, 0]);
  for (const [w, n, first] of [
    [south, 24, 0],
    [east, 11, 1],
  ]) {
    flat(out, 'glass', w, 0, w.length, 5.7, sill, 0, deep);
    flat(out, 'glass', w, 0, w.length, LOW, 5.7, 0, window);
    const fins = detail === 0 ? Math.round(n / 3) : n;
    const width = detail === 0 ? 1.5 : 0.62;
    for (let i = first; i <= fins; i++) {
      const u = width / 2 + ((w.length - width - 0.1) * i) / fins;
      if (detail === 0) flat(out, 'trim', w, u - width / 2, u + width / 2, 5.7, sill, 0.6, white);
      else bar(out, 'trim', w, u - width / 2, u + width / 2, 5.7, sill, 0, 0.85, white, false);
    }
    if (detail > 1)
      for (const y of [5.75, 10.4, 15.2])
        bar(out, 'trim', w, 0.7, w.length - 0.1, y, y + 0.22, 0, 0.3, white);
    if (detail > 0)
      for (let u = 2.4; u < w.length; u += 4.9)
        bar(out, 'trim', w, u - 0.25, u + 0.25, LOW, 5, 0, 0.4, white, false);
  }
}
/** Upright body over a convex plan; `open` lists edges that another part hides. */
function prism(out, slot, plan, y0, y1, color, open = [], topSlot = slot, topColor = color) {
  const c = [0, 1].map((k) => plan.reduce((v, p) => v + p[k], 0) / plan.length);
  plan.forEach(([x, z], i) => {
    if (open.includes(i)) return;
    const [u, w] = plan[(i + 1) % plan.length];
    const side = [
      [x, y0, z],
      [u, y0, w],
      [u, y1, w],
      [x, y1, z],
    ];
    const n = [w - z, 0, x - u];
    const away = n[0] * ((x + u) / 2 - c[0]) + n[2] * ((z + w) / 2 - c[1]) < 0 ? -1 : 1;
    face(out, slot, side, color, [n[0] * away, 0, n[2] * away]);
  });
  const area = plan.reduce((v, [x, z], i) => {
    const [u, w] = plan[(i + 1) % plan.length];
    return v + x * w - u * z;
  }, 0);
  const ring = area > 0 ? plan.toReversed() : plan;
  const cap = (list, y, n, sl, col) =>
    out.addConvexPolygon(
      sl,
      'palette:#ffffff',
      list.map(([x, z]) => [x, y, z]),
      n,
      (w) => [w[0], w[2]],
      col,
    );
  cap(ring, y1, [0, 1, 0], topSlot, topColor);
  cap(ring.toReversed(), y0, [0, -1, 0], slot, color);
}
/** Terrace on a dark stone wall, with the canopy in front of the hall block. */
function terrace(out, detail) {
  const back = FRONT - 0.88;
  // the ring road passes the south-east corner, so both plans are cut there
  const plan = (x0, x1, z1, cut) => [
    [x0, back],
    [x0, z1],
    [cut, z1],
    [x1, 43.4],
    [x1, back],
  ];
  prism(out, 'base', plan(-67.3, 46, 49.5, 36.4), LOW, -0.5, stone);
  prism(out, 'trim', plan(-67.7, 46.3, 49.8, 36.6), -0.5, 0, white, [], 'trim', paving);
  prism(out, 'trim', plan(-10, 46.2, 49.4, 36.5), 4.9, 5.75, white);
  if (detail === 0) return;
  // low parapet of the terrace
  box(out, 'trim', -67.7, 36.5, 0, 0.95, 49.5, 49.78, white, 'b');
  const post = (x, z) =>
    box(out, 'trim', x - 0.22, x + 0.22, 0, 4.9, z - 0.22, z + 0.22, white, 'tb');
  for (let i = 0; i <= 9; i++) post(-9.4 + i * 5.05, 48.6);
  post(41.2, 45.4);
  post(45.7, 42.9);
}

/** Stage tower and the plain wings around it. */
function west(out, detail) {
  box(out, 'wall', -72, -51, LOW, 26.2, -5.6, 27.5, tower, 'b', 'roof', roofing);
  box(out, 'trim', -72.25, -50.75, 26.2, 26.75, -5.85, 27.75, cream, '', 'roof', roofing);
  box(out, 'wall', -73.4, -45, LOW, 10.4, -23, -5.6, wing, 'bst');
  box(out, 'trim', -73.9, -44.5, 10.4, 14.4, -23.5, -5.65, cream, '', 'roof', roofing);
  box(out, 'wall', -75.3, -66, LOW, 9, -32.8, 29.5, wing, 'bt');
  box(out, 'trim', -75.5, -65.8, 9, 9.35, -33, 29.7, cream, '', 'roof', roofing);
  // the narrow return between the low wing and the foyer
  if (detail === 0) return;
  const side = plane([-75.3, 29.5], [-75.3, -32.8], [-1, 0]);
  const pairs = even(7, 2, 60).flatMap((u) => [u - 0.95, u + 0.95]);
  windows(
    out,
    side,
    detail > 1 ? pairs : even(7, 2, 60),
    [
      [0.8, 2.3],
      [5, 6.5],
    ],
    detail > 1 ? 1.15 : 2.8,
    detail,
  );
  const end = plane([-75.3, 29.5], [-67.4, 29.5], [0, 1]);
  windows(
    out,
    end,
    [1.6, 4, 6.4],
    [
      [0.8, 2.4],
      [5, 6.6],
    ],
    1.35,
    detail,
  );
  const high = plane([-72, 27.5], [-72, -5.6], [-1, 0]);
  windows(out, high, even(10, 1.5, 31.5), [[22.4, 24.2]], 1.5, Math.min(detail, 2));
}
/** Auditorium roofs, east wing, office block and the north side. */
function rest(out, detail) {
  box(out, 'wall', -51, HALL.x0, FOYER.sill, 18.6, -10.2, 25.9, wing, 'wb', 'roof', roofing);
  box(out, 'wall', -21, 24, 18.6, 22.2, -8, 23.9, wing, 'b', 'roof', roofing);
  box(out, 'wall', 9.6, 19, 22.2, 29.6, -7.6, 2.2, white, 'b', 'roof', roofing);
  box(out, 'wall', -51.1, 25.6, LOW, 15.6, -10.3, 25.8, wing, 'b', 'roof', roofing);
  box(out, 'wall', 5.2, 25.6, 15.6, 18.6, -8.2, 23.9, wing, 'b', 'roof', roofing);
  box(out, 'wall', 25.6, 44.1, LOW, 18, -26.8, 23.94, wing, 'bt', 'roof', roofing);
  box(out, 'trim', 25.3, 44.6, 18, 20, -27.1, 23.9, cream, '', 'roof', roofing);
  box(out, 'wall', 25.6, 74.7, LOW, 13.2, -43.8, -27.2, wing, 'bt');
  box(out, 'trim', 25.2, 75.1, 13.2, 14.6, -44.2, -27.15, cream, '', 'roof', roofing);
  box(out, 'wall', -65.9, -16.2, LOW, 10.4, -32.6, -10.35, wing, 'bst');
  box(out, 'trim', -65.75, -15.9, 10.4, 12, -32.9, -10.35, cream, '', 'roof', roofing);
  box(out, 'wall', -16.15, 3, LOW, 11, -30.3, -10.35, wing, 'bs', 'roof', roofing);
  // canopy over the drive in front of the north entrance
  box(out, 'trim', -16.2, -5.8, 4.8, 5.8, -41.9, -30.35, white, 's');
  if (detail === 0) return;
  const lift = plane([9.6, 2.2], [19, 2.2], [0, 1]);
  windows(out, lift, [1.9, 3.7, 5.5, 7.6], [[26.4, 27.6]], 0.7, Math.min(detail, 2));
  const floors = [
    [1, 3],
    [4.9, 6.9],
    [8.8, 10.8],
  ];
  const wide = detail > 1 ? 1.7 : 2.8;
  const step = detail > 1 ? 3.05 : 6.1;
  const row = (length) => even(Math.round(length / step), 0.6, length - 0.6);
  for (const [a, b, n, levels] of [
    [[74.7, -43.8], [25.6, -43.8], [0, -1], floors],
    [[44.6, -27.2], [74.7, -27.2], [0, 1], floors],
    [[74.7, -27.2], [74.7, -43.8], [1, 0], floors],
    [
      [44.1, 23],
      [44.1, -26.5],
      [1, 0],
      [...floors, [12.7, 14.7]],
    ],
    [[-17.4, -32.6], [-65.4, -32.6], [0, -1], floors.slice(0, 2)],
    [[2.6, -30.3], [-5.4, -30.3], [0, -1], floors.slice(0, 2)],
    [[25.2, -10.3], [3.4, -10.3], [0, -1], floors],
  ]) {
    const w = plane(a, b, n);
    windows(out, w, row(w.length), levels, wide, detail);
  }
  // glazed north entrance below the canopy
  const door = plane([-5.9, -30.3], [-15.8, -30.3], [0, -1]);
  flat(out, 'glass', door, 0.6, 9.3, 0.5, 4.2, 0.05, window);
  for (const x of [-15.7, -6.3])
    for (const z of [-41.4, -31.2])
      box(out, 'trim', x - 0.25, x + 0.25, LOW, 4.8, z - 0.25, z + 0.25, white, 'tb');
  if (detail < 2) return;
  for (let u = 0.6; u < 9.4; u += 1.74)
    bar(out, 'trim', door, u - 0.06, u + 0.06, 0.5, 4.2, 0.05, 0.16, white, false);
}
function build(out, detail) {
  foyer(out, detail);
  hall(out, detail);
  terrace(out, detail);
  west(out, detail);
  rest(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
