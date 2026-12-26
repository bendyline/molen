/**
 * Four Seasons Hotel Damascus: a T-shaped tower whose west, east and north arms step down twice,
 * on a stone base with two porticos toward the river and the entrance range in the north-east.
 *
 * Meters from the anchor, +X east, +Z south, y 0 the floor of the porticos. The base follows the two
 * mapped outlines of the building. The arms, storeys and openings were measured in three openly
 * licensed photographs (reference-rights/open-review.md) and scaled to the published height.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, profile, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.76, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'green hotel windows and shaded openings',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.04,
  },
};

const wall = [0.85, 0.81, 0.73];
const rim = [0.9, 0.87, 0.8];
const base = [0.72, 0.68, 0.6];
const roof = [0.66, 0.64, 0.59];
const pane = [0.07, 0.21, 0.21];
const bar = [0.2, 0.33, 0.32];
const shade = [0.2, 0.2, 0.18];
const groove = [0.5, 0.47, 0.41];

/** Lowest reach of the walls, top of the base, storey height, top of each step, tower and crown. */
const foot = -4.5;
const deck = 13.6;
const storey = 3.18;
const low = 31.65;
const middle = 44.4;
const high = 63.45;
const tower = 75;
const crown = 82.47;
const floorOf = (n) => deck + (n - 1) * storey;

/** The axis of the river front and the half widths measured from it. */
const axis = 0.5;
const east = (u) => axis + u;
const west = (u) => axis - u;

/** Mapped outline of the tower's base, the porticos cut back to their rear wall. */
const towerBase = [
  [31.73, 14.4],
  [20.6, 14.4],
  [20.6, 17.6],
  [12.08, 17.77],
  [11.84, 7],
  [-5.89, 7],
  [-5.81, 11.46],
  [-11.43, 11.59],
  [-11.31, 16.92],
  [-19.7, 17.09],
  [-19.7, 14.4],
  [-33.25, 14.4],
  [-33.78, -0.06],
  [-31.05, -0.81],
  [-31.01, -4.24],
  [-26.73, -4.19],
  [-26.67, -9.62],
  [-14.07, -9.48],
  [-14.03, -13.17],
  [17.18, -13.17],
  [17.16, -10.71],
  [28.97, -10.64],
  [28.94, -5.75],
  [31.84, -5.73],
];
const porticos = [
  [21.18, 31.73, 20.6],
  [-32.98, -21.1, 21.2],
];
/** Mapped outline of the northern range, closed below the tower. */
const range = [
  [25.4, -12.6],
  [25.66, -33],
  [25.55, -38.4],
  [25.2, -47.4],
  [37.9, -47.7],
  [37.4, -71],
  [-38.8, -70.2],
  [-38.8, -32.6],
  [-39.5, -14.8],
  [-12, -13.12],
  [-12, -12.6],
];
const rangeGround = [[25.4, -12.6], [20.6, -12.6], [20.6, -38.4], ...range.slice(2)];

const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, w] = ring[(i + 1) % ring.length];
    return sum + x * w - u * z;
  }, 0);
/** The ring moved outward by `by` meters, corners mitered. */
function grown(ring, by) {
  const sign = area(ring) > 0 ? 1 : -1;
  const edge = (a, b) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(sign * (b[1] - a[1])) / long, (-sign * (b[0] - a[0])) / long];
  };
  return ring.map((p, i) => {
    const m = edge(ring[(i + ring.length - 1) % ring.length], p);
    const n = edge(p, ring[(i + 1) % ring.length]);
    const k = by / Math.max(0.5, 1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + k * (m[0] + n[0]), p[1] + k * (m[1] + n[1])];
  });
}

/** An upright solid over any simple outline; `under` also closes it from below. */
function solid(out, slot, outline, y0, y1, color, under = false, top = [slot, color]) {
  const ring = area(outline) > 0 ? outline : [...outline].reverse();
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const normal = [(b[1] - a[1]) / long, 0, (a[0] - b[0]) / long];
    face(out, slot, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], normal, color);
  });
  const corners = triangulate(ring.flat());
  for (const [y, up] of under ? [[y1, 1], [y0, -1]] : [[y1, 1]])
    for (let i = 0; i < corners.length; i += 3) {
      const [a, b, c] = corners.slice(i, i + 3).map((k) => ring[k]);
      const turn = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
      const points = (turn * up > 0 ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]);
      const [look, tone] = up > 0 ? top : [slot, color];
      out.addTriangle(look, 'palette:#ffffff', points, [0, up, 0], [[0, 0], [1, 0], [1, 1]], tone);
    }
}

/** A wall's frame: `u` runs along the wall in world x or z, `d` outward. */
const sides = {
  south: { at: (plane) => (u, y, d) => [u, y, plane + d], out: [0, 0, 1], along: [1, 0, 0] },
  north: { at: (plane) => (u, y, d) => [u, y, plane - d], out: [0, 0, -1], along: [1, 0, 0] },
  east: { at: (plane) => (u, y, d) => [plane + d, y, u], out: [1, 0, 0], along: [0, 0, 1] },
  west: { at: (plane) => (u, y, d) => [plane - d, y, u], out: [-1, 0, 0], along: [0, 0, 1] },
};
const minus = (v) => v.map((n) => -n);
/** A quad wound so that it looks along `normal`. */
function face(out, slot, points, normal, color) {
  const [a, b, c] = points;
  const s = b.map((v, i) => v - a[i]);
  const t = c.map((v, i) => v - a[i]);
  const turn =
    (s[1] * t[2] - s[2] * t[1]) * normal[0] +
    (s[2] * t[0] - s[0] * t[2]) * normal[1] +
    (s[0] * t[1] - s[1] * t[0]) * normal[2];
  quad(out, slot, turn >= 0 ? points : [...points].reverse(), normal, color);
}
function tri(out, slot, [a, b, c], normal, color) {
  const s = b.map((v, i) => v - a[i]);
  const t = c.map((v, i) => v - a[i]);
  const turn =
    (s[1] * t[2] - s[2] * t[1]) * normal[0] +
    (s[2] * t[0] - s[0] * t[2]) * normal[1] +
    (s[0] * t[1] - s[1] * t[0]) * normal[2];
  const points = turn >= 0 ? [a, b, c] : [a, c, b];
  out.addTriangle(slot, 'palette:#ffffff', points, normal, [[0, 0], [1, 0], [1, 1]], color);
}
/** An upright rectangle `d` meters in front of a wall. */
function panel(out, slot, side, plane, u0, u1, y0, y1, d, color) {
  const p = sides[side].at(plane);
  face(out, slot, [p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d)], sides[side].out, color);
}

/**
 * A wall with real openings: columns of `{ c, w, rows, open }`, the glass set back behind piers and
 * spandrels. `open` columns are loggias, deeper and dark.
 */
function facade(out, level, side, plane, u0, u1, y0, y1, columns) {
  const p = sides[side].at(plane);
  const { along } = sides[side];
  let edge = u0;
  for (const column of [...columns].sort((a, b) => a.c - b.c)) {
    const [a, b] = [column.c - column.w / 2, column.c + column.w / 2];
    panel(out, 'stone', side, plane, edge, a, y0, y1, 0, wall);
    edge = b;
    const depth = column.open ? 1.1 : 0.35;
    const color = column.open ? shade : pane;
    let { rows } = column;
    if (level === 0 && rows.length > 2) {
      const groups = [];
      for (let i = 0; i < rows.length; i += 3)
        groups.push([rows[i][0], (rows[i + 2] ?? rows[i + 1] ?? rows[i])[1]]);
      rows = groups;
    }
    const [bottom, top] = [rows[0][0], rows[rows.length - 1][1]];
    panel(out, 'glass', side, plane, a, b, bottom, top, -depth, color);
    for (const [u, way] of [
      [a, along],
      [b, minus(along)],
    ])
      if (level > 0)
        face(out, 'stone', [p(u, bottom, 0), p(u, bottom, -depth), p(u, top, -depth), p(u, top, 0)], way, wall);
    if (level === 2 && !column.open && column.w > 2)
      panel(out, 'glass', side, plane, column.c - 0.06, column.c + 0.06, bottom, top, -depth + 0.05, bar);
    const gaps = [y0, ...rows.flat(), y1];
    for (let i = 0; i < gaps.length; i += 2) {
      const [from, to] = [gaps[i], gaps[i + 1]];
      if (to - from < 0.01) continue;
      panel(out, 'stone', side, plane, a, b, from, to, 0, wall);
      if (level === 0 || (level === 1 && rows.length > 2)) continue;
      if (i > 0)
        face(out, 'stone', [p(a, from, 0), p(b, from, 0), p(b, from, -depth), p(a, from, -depth)], [0, -1, 0], wall);
      if (i < gaps.length - 2)
        face(out, 'stone', [p(a, to, 0), p(b, to, 0), p(b, to, -depth), p(a, to, -depth)], [0, 1, 0], wall);
    }
    // The second storey of the arms has flat arches: two stone corners in the head of each window.
    if (level === 2 && column.arch) {
      const [, head] = rows[1];
      for (const [u, k] of [
        [a, 1],
        [b, -1],
      ]) {
        const [corner, foot0, bend, tip] = [
          p(u, head, -0.06),
          p(u, head - 0.75, -0.06),
          p(u + k * column.w * 0.12, head - 0.28, -0.06),
          p(u + k * column.w * 0.32, head, -0.06),
        ];
        tri(out, 'stone', [corner, foot0, bend], sides[side].out, wall);
        tri(out, 'stone', [corner, bend, tip], sides[side].out, wall);
      }
    }
  }
  panel(out, 'stone', side, plane, edge, u1, y0, y1, 0, wall);
}
/** Window rows of storeys `from`..`to`; the last two of an arm share one tall window. */
function storeys(from, to, tallTop = false) {
  const rows = [];
  for (let n = from; n <= to; n++) {
    const y = floorOf(n);
    if (tallTop && n === to - 1) {
      rows.push([y + 0.6, y + storey + 2.65]);
      break;
    }
    rows.push([y + 0.6, y + 2.65]);
  }
  return rows;
}
const loggias = (from, to, tallTop) => storeys(from, to, tallTop).map(([a, b]) => [a - 0.05, b + 0.1]);

/** Small dark openings under the coping, as on every step of the building. */
function crenels(out, level, side, plane, u0, u1, top) {
  if (level < 2) return;
  const n = Math.round((u1 - u0 - 1.2) / 0.95);
  for (let i = 0; i < n; i++) {
    const u = u0 + 0.6 + ((i + 0.5) * (u1 - u0 - 1.2)) / n;
    panel(out, 'glass', side, plane, u - 0.14, u + 0.14, top - 1.35, top - 0.75, 0.035, shade);
  }
}
/** Flat roof behind a low coping. */
function cap(out, level, x0, x1, z0, z1, top) {
  if (level === 0) {
    face(out, 'roof', [[x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1]], [0, 1, 0], roof);
    return;
  }
  const [o, i, y] = [0.14, 0.45, top - 0.4];
  face(out, 'roof', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], roof);
  box(out, 'trim', [x0 - o, y, z0 - o], [x1 + o, top, z0 + i], rim);
  box(out, 'trim', [x0 - o, y, z1 - i], [x1 + o, top, z1 + o], rim);
  box(out, 'trim', [x0 - o, y, z0 + i], [x0 + i, top, z1 - i], rim);
  box(out, 'trim', [x1 - i, y, z0 + i], [x1 + o, top, z1 - i], rim);
}
/** A blind end wall: one narrow window strip and one vertical joint. */
function blind(out, level, side, plane, u0, u1, y0, y1, slot, joint) {
  const rows = [[y0 + 1.4, y1 - 2.6]];
  facade(out, level, side, plane, u0, u1, y0, y1, [{ c: slot, w: 1.4, rows }]);
  if (level === 2) {
    for (let y = rows[0][0] + storey; y < rows[0][1] - 1; y += storey)
      panel(out, 'glass', side, plane, slot - 0.7, slot + 0.7, y - 0.35, y, -0.31, shade);
    panel(out, 'glass', side, plane, joint - 0.1, joint + 0.1, y0 + 0.6, y1 - 1.6, 0.035, groove);
  }
  crenels(out, level, side, plane, u0, u1, y1);
}

/** One of the two arms along the river; `s` is 1 for the east and -1 for the west. */
function arm(out, level, s) {
  const X = s > 0 ? east : west;
  const outer = s > 0 ? 'east' : 'west';
  const inner = s > 0 ? 'west' : 'east';
  const span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
  const pair = (a, b, rows, inside) => {
    const w = (b - a) / 2;
    return [
      { c: X(a + w * 0.53), w: 2.9, rows: inside ? loggias(...rows) : storeys(...rows), open: inside, arch: !inside },
      { c: X(b - w * 0.53), w: 2.9, rows: storeys(...rows), arch: true },
    ];
  };
  // Highest part beside the glass centre, then the two lower steps outward.
  facade(out, level, 'south', 11.8, ...span(8.5, 17.3), foot, high, pair(8.5, 17.3, [1, 15, true]));
  panel(out, 'stone', inner, X(8.5), 8, 11.8, foot, high, 0, wall);
  facade(out, level, 'north', -9.3, ...span(13.2, 17.3), foot, high, [
    { c: X(15.2), w: 2.6, rows: storeys(1, 15, true), arch: true },
  ]);
  blind(out, level, outer, X(17.3), -9.3, 11.8, middle - 0.4, high, 1.2, 4.3);
  cap(out, level, ...span(8.5, 17.3), -9.3, 11.8, high);
  crenels(out, level, 'south', 11.8, ...span(8.5, 17.3), high);
  crenels(out, level, 'north', -9.3, ...span(13.2, 17.3), high);

  facade(out, level, 'south', 15.4, ...span(17.3, 25.8), foot, middle, pair(17.3, 25.8, [1, 9, true], true));
  panel(out, 'stone', inner, X(17.3), 11.8, 15.4, foot, middle, 0, wall);
  facade(out, level, 'north', -9.3, ...span(17.3, 25.8), foot, middle, pair(17.3, 25.8, [1, 9, true]));
  panel(out, 'stone', outer, X(25.8), -9.3, -5, foot, low - 0.4, 0, wall);
  blind(out, level, outer, X(25.8), -9.3, 15.4, low - 0.4, middle, 2.5, 4.4);
  cap(out, level, ...span(17.3, 25.8), -9.3, 15.4, middle);
  crenels(out, level, 'south', 15.4, ...span(17.3, 25.8), middle);
  crenels(out, level, 'north', -9.3, ...span(17.3, 25.8), middle);

  facade(out, level, 'south', 19.2, ...span(25.8, 30.4), deck - 1, low, [
    { c: X(28.1), w: 2.6, rows: loggias(1, 5), open: true },
  ]);
  panel(out, 'stone', inner, X(25.8), 15.4, 19.2, deck - 1, low, 0, wall);
  facade(out, level, 'north', -5, ...span(25.8, 30.4), foot, low, [
    { c: X(28.1), w: 2.6, rows: storeys(1, 5), arch: true },
  ]);
  blind(out, level, outer, X(30.4), -5, 19.2, deck - 1, low, 5, 7.6);
  cap(out, level, ...span(25.8, 30.4), -5, 19.2, low);
  crenels(out, level, 'south', 19.2, ...span(25.8, 30.4), low);
  crenels(out, level, 'north', -5, ...span(25.8, 30.4), low);

  // The narrow return between this arm and the northern one; only the eastern has windows.
  const rows = storeys(1, 15, true);
  facade(out, level, outer, X(13.2), -13, -9.3, foot, high, s > 0 ? [{ c: -11.15, w: 2.4, rows }] : []);
  panel(out, 'stone', 'north', -13, ...span(11.3, 13.2), foot, high, 0, wall);
  cap(out, level, ...span(11.3, 13.2), -13, -9.3, high);
}

/** The highest part, its northern arm and the crown. */
function shaft(out, level) {
  const [x0, x1] = [west(11.3), east(11.3)];
  const bays = (z0, z1, last, tall) => [
    { c: z0 + (z1 - z0) * 0.27, w: 2.9, rows: storeys(1, last, tall), arch: true },
    { c: z0 + (z1 - z0) * 0.73, w: 2.9, rows: storeys(1, last, tall), arch: true },
  ];
  for (const [side, x] of [
    ['west', x0],
    ['east', x1],
  ]) {
    facade(out, level, side, x, -22, -13, deck - 1, tower, bays(-22, -13, 17));
    panel(out, 'stone', side, x, -13, 8, high - 0.4, tower, 0, wall);
    facade(out, level, side, x, -30.6, -22, deck - 1, middle, bays(-30.6, -22, 9, true));
    facade(out, level, side, x, -39.3, -30.6, deck - 1, low, bays(-39.3, -30.6, 5));
    crenels(out, level, side, x, -30.6, -22, middle);
    crenels(out, level, side, x, -39.3, -30.6, low);
  }
  panel(out, 'stone', 'north', -22, x0, x1, middle - 0.4, tower, 0, wall);
  // The window strip of the north end stands in a shallow projecting bay.
  facade(out, level, 'north', -24.2, 0.6, 7.4, middle - 0.4, 70, [{ c: 4, w: 1.4, rows: [[46.5, 67.5]] }]);
  panel(out, 'stone', 'west', 0.6, -24.2, -22, middle - 0.4, 70, 0, wall);
  panel(out, 'stone', 'east', 7.4, -24.2, -22, middle - 0.4, 70, 0, wall);
  face(out, 'trim', [[0.6, 70, -24.2], [7.4, 70, -24.2], [7.4, 70, -22], [0.6, 70, -22]], [0, 1, 0], rim);
  blind(out, level, 'north', -30.6, x0, x1, low - 0.4, middle, 1.5, -3);
  blind(out, level, 'north', -39.3, x0, x1, deck - 1, low, 1.5, -3);
  cap(out, level, x0, x1, -30.6, -22, middle);
  cap(out, level, x0, x1, -39.3, -30.6, low);

  // River front: glass centre, balconies on the lower storeys, plain windows above.
  const flank = (u) => ({ c: axis + u, w: 2.9, rows: [...loggias(1, 7), ...storeys(9, 17)] });
  facade(out, level, 'south', 8, x0, x1, foot, tower, [
    flank(-6.6),
    { c: axis, w: 7.4, rows: [[5.6, 9], [deck, 67.6]] },
    flank(6.6),
  ]);
  for (const s of [-1, 1]) {
    const [a, b] = [axis + s * 2.65, axis + s * 3.7].sort((m, n) => m - n);
    panel(out, 'stone', 'south', 8, a, b, deck, 55.7, 0, wall);
    if (level > 0) {
      const u = axis + s * 2.65;
      face(out, 'stone', [[u, deck, 8], [u, deck, 7.65], [u, 55.7, 7.65], [u, 55.7, 8]], [-s, 0, 0], wall);
      face(out, 'stone', [[a, 55.7, 8], [b, 55.7, 8], [b, 55.7, 7.65], [a, 55.7, 7.65]], [0, 1, 0], wall);
    }
    const [p, q] = [axis + s * 4.1, axis + s * 8.48].sort((m, n) => m - n);
    for (let n = 1; n <= 8; n++) {
      const y = floorOf(n);
      if (level === 0) {
        if (n % 2 === 0) panel(out, 'trim', 'south', 8, p, q, y - 0.35, y + 0.75, 2, rim);
        continue;
      }
      box(out, 'trim', [p, y - 0.35, 8], [q, y + (n === 8 ? 0.55 : 0.75), 11], rim);
    }
  }
  if (level > 0) {
    // The framed window at the head of the glass.
    const [l, r, b, t] = [axis - 3.1, axis + 3.1, 63.7, 70.2];
    box(out, 'trim', [l, b, 7.7], [r, b + 0.8, 9.1], rim);
    box(out, 'trim', [l, t - 0.8, 7.7], [r, t, 9.1], rim);
    box(out, 'trim', [l, b + 0.8, 7.7], [l + 0.8, t - 0.8, 9.1], rim);
    box(out, 'trim', [r - 0.8, b + 0.8, 7.7], [r, t - 0.8, 9.1], rim);
    panel(out, 'glass', 'south', 8, l + 0.8, r - 0.8, b + 0.8, t - 0.8, 0.5, pane);
  }
  if (level === 2) {
    for (const u of [-1.5, -0.75, 0.75, 1.5])
      panel(out, 'trim', 'south', 8, axis + u - 0.05, axis + u + 0.05, 56.4, 63.4, -0.25, rim);
    for (const y of [57.4, 58.4, 59.4, 60.4, 61.4, 62.4])
      panel(out, 'trim', 'south', 8, axis - 3.2, axis + 3.2, y - 0.05, y + 0.05, -0.3, rim);
    for (let n = 2; n <= 13; n++)
      panel(out, 'glass', 'south', 8, axis - 2.65, axis + 2.65, floorOf(n) - 0.35, floorOf(n), -0.3, bar);
    // Paired joints in the plain frieze over the window columns.
    const joints = (side, plane, us) => {
      for (const u of us)
        for (const d of [-0.5, 0.5])
          panel(out, 'glass', side, plane, u + d - 0.13, u + d + 0.13, 69.2, 72.6, 0.035, groove);
    };
    joints('south', 8, [axis - 6.6, axis + 6.6]);
    for (const [side, x] of [
      ['west', x0],
      ['east', x1],
    ])
      joints(side, x, [-19.6, -15.4, -10.5, -3.5, 3.5]);
    joints('north', -22, [-7.5, -3.2, 10]);
  }
  // Two set-back courses, then the crown with its plant-room openings.
  const [c0, c1] = [west(4.9), east(4.9)];
  if (level === 0) {
    cap(out, 0, x0, x1, -22, 8, tower);
    box(out, 'stone', [c0, tower, -15.6], [c1, crown, 3.1], wall);
    return;
  }
  face(out, 'trim', [[x0, tower, -22], [x1, tower, -22], [x1, tower, 8], [x0, tower, 8]], [0, 1, 0], rim);
  box(out, 'trim', [x0 + 0.6, tower, -21.4], [x1 - 0.6, tower + 1.1, 7.4], rim);
  box(out, 'roof', [x0 + 1.2, tower + 1.1, -20.8], [x1 - 1.2, tower + 1.2, 6.8], roof);
  box(out, 'stone', [c0, tower + 1.1, -15.6], [c1, crown - 1.6, 3.1], wall);
  box(out, 'trim', [c0 + 0.45, crown - 1.6, -15.15], [c1 - 0.45, crown - 0.8, 2.65], rim);
  box(out, 'roof', [c0 + 0.9, crown - 0.8, -14.7], [c1 - 0.9, crown, 2.2], rim);
  for (const [side, x] of [
    ['west', c0],
    ['east', c1],
  ])
    for (const z of [-11.4, -6.25, -1.1])
      panel(out, 'glass', side, x, z - 1.75, z + 1.75, 77.1, 79.6, 0.04, [0.45, 0.38, 0.29]);
}

/** Half a disc in plan, open side on the wall: the porch roofs of the river front. */
function halfDisc(out, level, radius, y0, y1) {
  const n = [6, 8, 16][level];
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [axis + radius * Math.cos(a), 8 + radius * Math.sin(a)];
  });
  solid(out, 'trim', ring, y0, y1, rim, true);
}
function column(out, level, x, z, radius, y0, y1) {
  const ring = [
    [y0, radius, radius, 'trim', rim],
    [y1, radius, radius, 'trim', rim],
  ];
  profile(out, ring, [4, 6, 12][level], [x, z]);
}

function ground(out, level) {
  solid(out, 'stone', towerBase, foot, level === 0 ? deck : 12.4, wall, false, ['roof', roof]);
  const roofRing = [
    [31.73, 20.6],
    [21.18, 20.6],
    [20.6, 17.6],
    ...towerBase.slice(3, 9),
    [-19.7, 17.09],
    [-21.1, 21.2],
    [-32.98, 21.2],
    ...towerBase.slice(12),
  ];
  if (level > 0) solid(out, 'trim', grown(roofRing, 0.3), 12.4, deck, rim, true, ['roof', roof]);
  for (const [x0, x1, z] of porticos) {
    box(out, 'stone', [x0, 10.1, 14.4], [x1, level === 0 ? deck : 12.4, z], wall);
    box(out, 'stone', [x0, -0.5, z - 2.2], [x0 + 2, 10.1, z], wall);
    box(out, 'stone', [x1 - 2, -0.5, z - 2.2], [x1, 10.1, z], wall);
    if (level === 0) continue;
    const mid = (x0 + x1) / 2;
    for (const x of [mid - 2.2, mid + 2.2])
      panel(out, 'glass', 'south', 14.4, x - 1.2, x + 1.2, 0.2, 6.8, 0.04, pane);
  }
  // River terrace over the street, with the louvres of the service floor below it.
  const terrace = 25.6;
  box(out, 'base', [-35, foot, 7], [33, -0.5, terrace], base);
  if (level > 0) {
    box(out, 'trim', [-35.15, -0.5, terrace - 0.5], [33.15, 0.1, terrace + 0.15], rim);
    for (let x = -32.6; x < 32; x += level === 2 ? 3.4 : 6.8)
      if (Math.abs(x - axis) > 4)
        panel(out, 'glass', 'south', terrace, x - 1.1, x + 1.1, -3, -1.5, 0.04, shade);
  }
  // Two curved porch roofs, one over the garden door and one on tall columns.
  if (level > 0) halfDisc(out, level, 7.2, 3.5, 5.4);
  halfDisc(out, level, 5.5, 15.8, 17.7);
  for (const u of [-3.3, -1.25, 1.25, 3.3]) {
    const front = 8 + Math.sqrt(4.5 * 4.5 - u * u);
    if (level === 0) panel(out, 'trim', 'south', front, axis + u - 0.5, axis + u + 0.5, 0, 15.8, 0, rim);
    else {
      column(out, level, axis + u, front, 0.5, 5.4, 15.8);
      const v = u * 1.4;
      column(out, level, axis + v, 8 + Math.sqrt(6.1 * 6.1 - v * v), 0.55, -0.5, 3.5);
    }
  }
  if (level > 0) {
    panel(out, 'glass', 'south', 8, axis - 1.5, axis + 1.5, -0.4, 2.9, 0.04, shade);
    for (const x of [16.1, -15.3]) {
      const z = x > 0 ? 17.78 : 17.1;
      panel(out, 'glass', 'south', z, x - 3.1, x + 3.1, 4.2, 6.9, 0.04, pane);
      panel(out, 'glass', 'south', z, x - 3.1, x + 3.1, 8.7, 9.9, 0.04, shade);
      panel(out, 'glass', 'south', z, x - 1.6, x + 1.6, -0.4, 2.2, 0.04, shade);
    }
    panel(out, 'glass', 'west', -33.86, 7, 10, 3.2, 11, 0.03, pane);
    panel(out, 'glass', 'east', 31.86, 7, 10, 3.2, 11, 0.03, pane);
  }

  // Northern range: entrance hall in the east, rows of small domes on the roof.
  if (level === 0) {
    solid(out, 'stone', range, -2.2, deck, wall, false, ['roof', roof]);
    return;
  }
  solid(out, 'stone', rangeGround, -2.2, 4.4, wall);
  solid(out, 'stone', range, 4.4, 12.4, wall, true);
  solid(out, 'trim', grown(range, 0.3), 12.4, deck, rim, true, ['roof', roof]);
  panel(out, 'glass', 'east', 20.6, -38.3, -12.7, -0.2, 4.2, 0.05, pane);
  for (const z of [-19.4, -25.9, -32.2]) box(out, 'stone', [23.9, -2.2, z - 0.7], [25.4, 4.4, z + 0.7], wall);
  if (level === 2)
    for (const [z, n] of [
      [-16.4, 6],
      [-25.4, 6],
      [-34.4, 6],
    ])
      for (let i = 0; i < n; i++) {
        const v = z + (i - (n - 1) / 2) * 1.05;
        panel(out, 'glass', 'east', 25.68, v - 0.13, v + 0.13, 6.9, 10.6, 0.04, groove);
      }
  for (const x of [-30, -19.5, -8.5])
    for (const z of [-60.5, -53, -46]) {
      const rings = [
        [deck, 2.3, 2.3, 'trim', rim],
        [deck + 0.4, 2.3, 2.3, 'trim', rim],
        [deck + 1.2, 1.55, 1.55, 'trim', rim],
        [deck + 1.6, 0.04, 0.04, 'trim', rim],
      ];
      profile(out, level === 2 ? rings : [rings[1], rings[3]], level === 2 ? 12 : 6, [x, z]);
    }
}

/** Solid cores behind the walls, so that no joint between panels lets the sky through. */
function cores(out) {
  const core = (x0, x1, z0, z1, top, by = 1.25, from = 0) =>
    box(out, 'stone', [x0 + by, from, z0 + by], [x1 - by, top - 1.5, z1 - by], wall);
  for (const X of [west, east]) {
    const block = (a, b, ...rest) => core(Math.min(X(a), X(b)), Math.max(X(a), X(b)), ...rest);
    block(8.5, 17.3, -9.3, 11.8, high);
    block(17.3, 25.8, -9.3, 15.4, middle);
    block(25.8, 30.4, -5, 19.2, low, 1.25, deck); // the open portico lies below
    block(11.3, 13.2, -13, -9.3, high, 0.5);
  }
  core(west(11.3), east(11.3), -22, 8, tower);
  core(west(11.3), east(11.3), -30.6, -22, middle);
  core(west(11.3), east(11.3), -39.3, -30.6, low);
}

function hotel(out, level) {
  ground(out, level);
  arm(out, level, -1);
  arm(out, level, 1);
  shaft(out, level);
  if (level > 0) cores(out);
}
export const buildMaster = layered((out) => hotel(out, 2));
export const buildDistrict = layered((out) => hotel(out, 1));
export const buildSkyline = layered((out) => hotel(out, 0));
