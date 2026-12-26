/**
 * Canadian Centre for Architecture, Montreal: the low limestone museum of 1989 round the Shaughnessy House of
 * 1874. +X runs northeast along Rue Baile, +Z faces Boulevard René-Lévesque; level 0 is the lawn.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Twice the signed area of a plan ring in x and z. */
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);

/** The normal of a flat polygon by its own winding. */
function newell(points) {
  const n = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return normalize(n);
}

/** A flat convex polygon that faces the side `toward` points to. */
function poly(out, slot, points, toward, color) {
  let p = points;
  let n = newell(p);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, color);
  else out.addConvexPolygon(slot, 'metal', p, n, (q) => [q[0], q[2]], color);
}

/** A level or sloping surface over any plan outline, holes after the outer ring. */
function cap(out, slot, rings, height, up, color) {
  const points = rings.flat();
  const holes = [];
  let count = 0;
  for (const ring of rings) {
    if (count) holes.push(count);
    count += ring.length;
  }
  const y = typeof height === 'function' ? height : () => height;
  const ids = earcut(points.flat(), holes);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((k) => [points[k][0], y(...points[k]), points[k][1]]);
    poly(out, slot, p, [0, up, 0], color);
  }
}

/** Upright faces along a plan ring, looking away from its inside (or into it). */
function wall(out, slot, ring, y0, y1, color, { inward = false, open = false } = {}) {
  const side = area(ring) > 0 !== inward ? 1 : -1;
  for (let i = 0; i < ring.length - (open ? 1 : 0); i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const points = [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ];
    poly(out, slot, points, [(b[1] - a[1]) * side, 0, (a[0] - b[0]) * side], color);
  }
}

/** An upright block over a plan ring: walls, top and, on request, its underside. */
function solid(out, slot, ring, y0, y1, color, { bottom = false, top = slot, topColor } = {}) {
  wall(out, slot, ring, y0, y1, color);
  cap(out, top, [ring], y1, 1, topColor ?? color);
  if (bottom) cap(out, slot, [ring], y0, -1, color);
}

/** The plan ring of a rectangle by its middle, half sizes and turn (radians, x toward z). */
function rect(cx, cz, hx, hz, turn = 0) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ].map(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]);
}

/** A round or square bar without end faces. */
function bar(out, slot, a, b, radius, color, sides = 4) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (at) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      const [u, v] = [Math.cos(t) * radius, Math.sin(t) * radius];
      return at.map((n, k) => n + across[k] * u + other[k] * v);
    });
  const [p, q] = [ring(a), ring(b)];
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    const t = ((i + 1) / sides) * Math.PI * 2;
    const way = across.map((n, j) => n * Math.cos(t) + other[j] * Math.sin(t));
    poly(out, slot, [p[i], p[k], q[k], q[i]], way, color);
  }
}

/** Faces between two rows of points of one length, facing away from `inside(point)`. */
function skin(out, slot, lower, upper, away, color, closed = true) {
  const n = lower.length;
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const k = (i + 1) % n;
    const p = [lower[i], lower[k], upper[k], upper[i]];
    const mid = p.reduce((s, q) => s.map((v, j) => v + q[j] / 4), [0, 0, 0]);
    const way = away(mid, i);
    const shade = typeof color === 'function' ? color(i, mid) : color;
    // Two triangles where the four corners do not lie in one plane.
    const flat =
      Math.abs(
        dot(
          newell(p.slice(0, 3)),
          p[3].map((v, j) => v - p[0][j]),
        ),
      ) < 0.004;
    const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-4;
    if (same(p[2], p[3])) poly(out, slot, p.slice(0, 3), way, shade);
    else if (same(p[0], p[1])) poly(out, slot, p.slice(1), way, shade);
    else if (flat) poly(out, slot, p, way, shade);
    else {
      poly(out, slot, [p[0], p[1], p[2]], way, shade);
      poly(out, slot, [p[0], p[2], p[3]], way, shade);
    }
  }
}

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  historic: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.88, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  slate: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.75, metallic: 0.05 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.95, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'window glass',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.08,
  },
};
const stone = [0.5, 0.47, 0.42];
const plinth = [0.44, 0.415, 0.37];
const attic = [0.47, 0.44, 0.395];
const string = [0.54, 0.51, 0.46];
const gravel = [0.33, 0.28, 0.225];
const aluminum = [0.6, 0.62, 0.62];
const white = [0.72, 0.74, 0.72];
const dim = [0.05, 0.075, 0.08];
const green = [0.14, 0.42, 0.34];
const blue = [0.05, 0.09, 0.19];
const lead = [0.33, 0.31, 0.29];
const old = [0.31, 0.25, 0.185];
const trim = [0.44, 0.39, 0.315];
const mansard = [0.085, 0.09, 0.105];
const iron = [0.065, 0.07, 0.08];

const TOP = 10.7;
const DECK = 10;
const CORNICE = 9;
/** Outline of the museum, OpenStreetMap way 21280708. */
const museum = [
  [-47.6, -28.1],
  [43.5, -28.1],
  [44.2, -4.1],
  [40.9, -4],
  [40.9, 0.4],
  [42.3, 0.4],
  [42.3, 17],
  [37, 17],
  [36.68, 18.1],
  [36.1, 19.1],
  [35.2, 20],
  [33.7, 20.7],
  [32.2, 20.7],
  [30.8, 20.2],
  [29.8, 19.3],
  [29.2, 18.2],
  [29, 17],
  [26.7, 17],
  [26.2, 2.4],
  [25, 2.4],
  [24.7, -4],
  [-31.8, -4],
  [-32, 1.5],
  [-36.4, 1.5],
  [-36.4, 17.6],
  [-38.4, 17.6],
  [-38.4, 19],
  [-41, 20],
  [-44, 20.4],
  [-47, 20],
  [-49.6, 19],
  [-49.6, 17.6],
  [-51.7, 17.6],
  [-51.8, 0.2],
  [-50.3, 0],
  [-50.5, -4.6],
  [-52.9, -4.7],
  [-53.3, -20.9],
  [-47.7, -20.9],
];
/** Outline of the Shaughnessy House, way 1073073556, without its porches. */
const house = [
  [-15.4, 0.4],
  [12, 0.4],
  [12.3, 16.5],
  [11.1, 16.6],
  [9.9, 18.1],
  [6.7, 18.1],
  [5.2, 16.6],
  [-8.3, 16.6],
  [-9.9, 18.1],
  [-12.6, 18.1],
  [-13.9, 16.6],
  [-15.4, 16.5],
];

/** The ring moved to its inside by d. */
function inset(ring, d) {
  const side = area(ring) > 0 ? 1 : -1;
  const n = ring.length;
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return { p: [a[0] - u[1] * d * side, a[1] + u[0] * d * side], u };
  });
  return lines.map((q, i) => {
    const o = lines[(i + n - 1) % n];
    const det = o.u[0] * q.u[1] - o.u[1] * q.u[0];
    if (Math.abs(det) < 1e-3) return q.p;
    const t = ((q.p[0] - o.p[0]) * q.u[1] - (q.p[1] - o.p[1]) * q.u[0]) / det;
    return [o.p[0] + o.u[0] * t, o.p[1] + o.u[1] * t];
  });
}

/** A wall line from a to b, seen from outside from left to right. */
function plane(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const n = [-u[1], 0, u[0]];
  const p = (s, y, off) => [a[0] + u[0] * s + n[0] * off, y, a[1] + u[1] * s + n[2] * off];
  const face = (out, slot, s0, s1, y0, y1, off, color) =>
    poly(out, slot, [p(s0, y0, off), p(s1, y0, off), p(s1, y1, off), p(s0, y1, off)], n, color);
  return { p, face, n, l, u };
}

/** White frame, glass and bars of one window in a wall. */
function window(out, w, s, y0, y1, wide, cols, rows, detail, look = {}) {
  const { off = 0.04, frame = white, pane = dim, border = 0.09 } = look;
  const [a, b] = [s - wide / 2, s + wide / 2];
  if (!detail) {
    w.face(out, 'glass', a, b, y0, y1, off, pane);
    return;
  }
  w.face(out, 'metal', a - border, b + border, y0 - border, y1 + border, off, frame);
  const gap = 0.045;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const [s0, s1] = [a + (wide * i) / cols, a + (wide * (i + 1)) / cols];
      const [t0, t1] = [y0 + ((y1 - y0) * j) / rows, y0 + ((y1 - y0) * (j + 1)) / rows];
      w.face(out, 'glass', s0 + gap, s1 - gap, t0 + gap, t1 - gap, off + 0.035, pane);
    }
}

function walls(out, detail) {
  if (!detail) {
    wall(out, 'limestone', museum, -1.2, TOP, stone);
    cap(out, 'roof', [museum], TOP, 1, gravel);
    return;
  }
  wall(out, 'limestone', museum, -1.2, 3, plinth);
  wall(out, 'limestone', museum, 3, CORNICE, stone);
  wall(out, 'limestone', museum, CORNICE, TOP, attic);
  const inner = inset(museum, 0.5);
  cap(out, 'limestone', [museum, inner.toReversed()], TOP, 1, string);
  wall(out, 'limestone', inner, DECK, TOP, attic, { inward: true });
  cap(out, 'roof', [inner], DECK, 1, gravel);
  // The rounded string over the plinth and the open aluminum cornice.
  const string1 = inset(museum, -0.14);
  wall(out, 'limestone', string1, 2.95, 3.25, string);
  cap(out, 'limestone', [string1, museum.toReversed()], 3.25, 1, string);
  const lip = inset(museum, -1);
  wall(out, 'metal', lip, CORNICE - 0.02, CORNICE + 0.16, aluminum);
  cap(out, 'metal', [lip, museum.toReversed()], CORNICE + 0.16, 1, aluminum);
  cap(
    out,
    'metal',
    [lip, museum.toReversed()],
    CORNICE - 0.02,
    -1,
    aluminum.map((v) => v * 0.6),
  );
  if (detail < 2) return;
  for (const [i, a] of museum.entries()) {
    const b = museum[(i + 1) % museum.length];
    const w = plane(b, a);
    if (w.l < 4) continue;
    const n = Math.round(w.l / 1.07);
    for (let k = 0; k < n; k++) {
      const s = ((k + 0.5) * w.l) / n;
      bar(
        out,
        'metal',
        w.p(s, CORNICE - 0.55, 0),
        w.p(s, CORNICE, 0.85),
        0.055,
        aluminum.map((v) => v * 0.75),
        3,
      );
    }
  }
}

/** Rue Baile: fourteen equal bays; the fourth from each end carries a glazed oriel. */
function north(out, detail) {
  const w = plane(museum[1], museum[0]);
  const at = (x) => 43.5 - x;
  for (let i = 0; i < 14; i++) {
    const s = at(-43.6 + i * 6.4);
    if (i === 3 || i === 10) {
      const [q, d] = [2.1, 1.1];
      const foot = i === 3 ? 0 : 3;
      for (const [a, b, wide] of [
        [w.p(s - q, 0, d), w.p(s + q, 0, d), 2 * q],
        [w.p(s - q, 0, 0), w.p(s - q, 0, d), d],
        [w.p(s + q, 0, d), w.p(s + q, 0, 0), d],
      ]) {
        const side = plane([a[0], a[2]], [b[0], b[2]]);
        const spans = foot
          ? [
              [3.2, 6],
              [6.15, 8.7],
            ]
          : [
              [0.1, 2.9],
              [3.2, 6],
              [6.15, 8.7],
            ];
        for (const [y0, y1] of spans)
          window(
            out,
            side,
            wide / 2,
            y0,
            y1,
            wide - 0.2,
            wide > 2 ? 4 : 1,
            detail > 1 ? 4 : 2,
            detail,
            { off: 0, border: 0.1 },
          );
      }
      const box = [w.p(s - q, 0, 0), w.p(s + q, 0, 0), w.p(s + q, 0, d), w.p(s - q, 0, d)].map(
        (p) => [p[0], p[2]],
      );
      cap(out, 'metal', [box], 8.8, 1, aluminum);
      if (foot) cap(out, 'metal', [box], foot, -1, aluminum);
      else if (detail) {
        // The canopy over the entrance and the paving in front of it.
        const p = (u, y, off) => w.p(s + u, y, off);
        for (const k of [-1, 1])
          poly(
            out,
            'glass',
            [p(0, 3.5, d), p(0, 3.5, d + 1.7), p(k * 1.5, 2.95, d + 1.7), p(k * 1.5, 2.95, d)],
            [0, 1, 0],
            [0.25, 0.36, 0.33],
          );
        bar(out, 'metal', p(-1.5, 2.9, d + 1.7), p(1.5, 2.9, d + 1.7), 0.06, aluminum);
        w.face(out, 'metal', s - 0.9, s + 0.9, 0.1, 2.5, d + 0.09, [0.5, 0.5, 0.42]);
      }
      continue;
    }
    const ends = i < 3 || i > 10;
    if (ends) {
      window(out, w, s, 3.35, 6.1, 1.5, 4, 4, detail > 1 ? 1 : 0);
      window(out, w, s, 6.95, 8.15, 1.5, 4, 2, detail > 1 ? 1 : 0);
    }
    if (detail)
      for (const k of [-0.95, 0.95])
        window(out, w, s + k, 0.45, 1.75, 1.35, 2, 2, detail > 1 ? 1 : 0);
  }
}

function wings(out, detail) {
  // East wing: three rows of windows round its bay, single ones on the flat walls.
  const rows = [
    [0.5, 1.6, 2],
    [3.5, 6, 3],
    [6.9, 8.2, 2],
  ];
  const bay = museum.slice(7, 17);
  for (let i = 0; i + 1 < bay.length; i++) {
    const w = plane(bay[i + 1], bay[i]);
    if (w.l < 1.05) continue;
    for (const [y0, y1, n] of rows)
      window(out, w, w.l / 2, y0, y1, Math.min(1.25, w.l - 0.3), 2, n, detail > 1 ? 1 : 0);
  }
  const flat = [
    [
      [42.3, 17],
      [42.3, 0.4],
      [4, 9, 13],
    ],
    [
      [26.4, 2.4],
      [26.7, 17],
      [3, 7.5, 12],
    ],
    [
      [44.2, -4.1],
      [43.5, -28.1],
      [5, 11.5, 18],
    ],
    [
      [1.9, -4],
      [24.7, -4],
      [5, 11, 17],
    ],
    [
      [-31.8, -4],
      [-15.6, -4],
      [5, 11],
    ],
    [
      [-53.3, -20.9],
      [-52.9, -4.7],
      [5, 11],
    ],
  ];
  for (const [a, b, list] of flat) {
    const w = plane(a, b);
    for (const s of list) {
      window(out, w, s, 3.5, 6, 1.2, 2, 3, detail > 1 ? 1 : 0);
      window(out, w, s, 6.9, 8.2, 1.2, 2, 2, detail > 1 ? 1 : 0);
    }
  }
  // West wing: the theater under its metal gable, with the low room beside it.
  const [x0, x1, z0, z1, e, r] = [-50.9, -37, 0.8, 16, 10.2, 12.4];
  const m = (x0 + x1) / 2;
  const n = detail > 1 ? 24 : 1;
  for (const [a, k] of [
    [x0, -1],
    [x1, 1],
  ])
    for (let i = 0; i < n; i++) {
      const [u, v] = [i / n, (i + (n > 1 ? 0.8 : 1)) / n].map((t) => z0 + (z1 - z0) * t);
      poly(
        out,
        'slate',
        [
          [a, e, u],
          [a, e, v],
          [m, r, v],
          [m, r, u],
        ],
        [k * 0.3, 1, 0],
        i % 3 ? lead : lead.map((q) => q * 0.88),
      );
      if (n > 1) {
        const w = z0 + ((z1 - z0) * (i + 1)) / n;
        poly(
          out,
          'slate',
          [
            [a, e, v],
            [a, e, w],
            [m, r, w],
            [m, r, v],
          ],
          [k * 0.3, 1, 0],
          lead.map((q) => q * 0.55),
        );
      }
    }
  for (const [z, k] of [
    [z0, -1],
    [z1, 1],
  ])
    poly(
      out,
      'slate',
      [
        [x0, DECK - 0.1, z],
        [x1, DECK - 0.1, z],
        [x1, e, z],
        [m, r, z],
        [x0, e, z],
      ],
      [0, 0, k],
      [0.12, 0.1, 0.105],
    );
  const room = [
    [-36.4, 1.5],
    [-32, 1.5],
    [-32, 16.7],
    [-36.4, 16.7],
  ];
  wall(out, 'limestone', room.slice(1), -1.2, 5.9, stone, { open: true });
  cap(out, 'slate', [room], (x) => 5.9 - (x + 36.4) * 0.12 + 0.3, 1, lead);
  if (detail)
    window(out, plane([-36.4, 16.7], [-32, 16.7]), 2.2, 2.9, 5, 2, 2, 3, detail > 1 ? 1 : 0);
  if (detail > 1) {
    // Louvers of the plant room at the west corner.
    const w = plane([-52.9, -4.7], [-50.5, -4.6]);
    for (let i = 0; i < 6; i++)
      w.face(out, 'metal', 0.1, 2.3, 7 + i * 0.32, 7.2 + i * 0.32, 0.05, lead);
  }
}

/** A glazed pyramid or gable on the flat roof. */
function skylight(out, detail, x, z, hx, hz, rise, color, gable = false, curb = 0.5) {
  const y = DECK + curb;
  wall(out, 'metal', rect(x, z, hx, hz), DECK, y, white);
  const c = [
    [x - hx, y, z - hz],
    [x + hx, y, z - hz],
    [x + hx, y, z + hz],
    [x - hx, y, z + hz],
  ];
  const top = gable
    ? [
        [x, y + rise, z - hz],
        [x, y + rise, z + hz],
      ]
    : [
        [x, y + rise, z],
        [x, y + rise, z],
      ];
  const sides = [
    [c[0], c[1], top[0], top[0], [0, 0.6, -1]],
    [c[1], c[2], top[1], top[0], [1, 0.6, 0]],
    [c[2], c[3], top[1], top[1], [0, 0.6, 1]],
    [c[3], c[0], top[0], top[1], [-1, 0.6, 0]],
  ];
  for (const [a, b, d, e, way] of sides) {
    const same = Math.hypot(d[0] - e[0], d[2] - e[2]) < 1e-6;
    poly(out, 'glass', same ? [a, b, d] : [a, b, d, e], way, color);
    if (detail < 2) continue;
    // White bars over the panes.
    const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.3));
    for (let i = 0; i <= n; i++) {
      const p = lerp(a, b, i / n);
      const q = same ? lerp(p, d, 1 - Math.abs(1 - (2 * i) / n)) : lerp(e, d, i / n);
      const from = same ? p : p;
      if (Math.hypot(q[0] - from[0], q[1] - from[1], q[2] - from[2]) > 0.2 && i > 0 && i < n) {
        const end = same
          ? lerp(
              p,
              [p[0] + (d[0] - (a[0] + b[0]) / 2), d[1], p[2] + (d[2] - (a[2] + b[2]) / 2)],
              1 - Math.abs(1 - (2 * i) / n),
            )
          : q;
        bar(out, 'metal', p, end, 0.05, white, 3);
      }
    }
    if (same) bar(out, 'metal', a, d, 0.09, white, 3);
    const mid = same ? [lerp(a, d, 0.45), lerp(b, d, 0.45)] : [lerp(a, e, 0.5), lerp(b, d, 0.5)];
    bar(out, 'metal', mid[0], mid[1], 0.05, white, 3);
  }
  if (gable && detail > 1) bar(out, 'metal', top[0], top[1], 0.09, white, 3);
}

function roofscape(out, detail) {
  for (const x of [-10.6, -1.3, 8]) skylight(out, detail, x, -16, 3.4, 3.2, 3.2, green);
  skylight(out, detail, -23.7, -16.4, 3.3, 5.1, 2.9, blue, true);
  skylight(out, detail, 21.7, -17.2, 3.3, 4.8, 2.9, blue, true);
  skylight(out, detail, 34.5, 7.2, 2.2, 6.2, 1.6, blue, true);
  // The eight-sided lantern at the west end.
  const n = 8;
  const y = DECK + 0.5;
  const ring = Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n) * Math.PI * 2;
    return [-36.5 + Math.cos(t) * 3.7, -15.8 + Math.sin(t) * 3.7];
  });
  wall(out, 'metal', ring, DECK, y, white);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n];
    const top = [-36.5, y + 3, -15.8];
    poly(
      out,
      'glass',
      [[a[0], y, a[1]], [b[0], y, b[1]], top],
      [a[0] + b[0] + 73, 3, a[1] + b[1] + 31.6],
      green,
    );
    if (detail > 1) {
      bar(out, 'metal', [a[0], y, a[1]], top, 0.09, white, 3);
      const [p, q] = [a, b].map((c) => lerp([c[0], y, c[1]], top, 0.45));
      bar(out, 'metal', p, q, 0.05, white, 3);
    }
  });
  if (!detail) return;
  for (const [x, w] of [
    [-13.5, 6.4],
    [11.3, 5.9],
  ])
    skylight(out, detail, x, -24, w, 0.75, 0.5, green, false, 0.4);
  for (const x of [26.8, 33, 39.8]) skylight(out, detail, x, -15.4, 1.7, 1.6, 0.9, blue);
  skylight(out, detail, -21.5, -8.4, 1.6, 1.4, 0.9, blue);
  const block = (x, z, a, b, h) =>
    solid(out, 'metal', rect(x, z, a, b), DECK, DECK + h, [0.5, 0.49, 0.46]);
  block(-46.6, -11, 1.4, 1.6, 2);
  block(-43.6, -18.4, 1.3, 1.9, 1.8);
  block(-34, -7.4, 0.8, 0.8, 2.3);
  block(-26, -6.6, 0.8, 0.8, 2.5);
  block(-15.3, -8.4, 0.9, 0.9, 2.6);
  block(17.6, -7.6, 1, 0.9, 2.1);
}

/** The Shaughnessy House: gray stone, two full bays, slate mansard with iron cresting. */
function villa(out, detail) {
  const [eave, top] = [11.6, 15.6];
  if (!detail) {
    wall(out, 'historic', house, -1.2, eave, old);
  } else {
    wall(out, 'historic', house, -1.2, 2.3, trim);
    wall(out, 'historic', house, 2.3, eave - 0.7, old);
    const band = (y0, y1, d, slot, color) => {
      const line = inset(house, -d);
      wall(out, slot, line, y0, y1, color);
      cap(out, slot, [line, house.toReversed()], y1, 1, color);
      cap(out, slot, [line, house.toReversed()], y0, -1, color);
    };
    band(2.3, 2.6, 0.12, 'historic', trim);
    band(6.45, 6.75, 0.12, 'historic', trim);
    wall(out, 'historic', house, eave - 0.7, eave, iron);
    band(eave - 0.35, eave, 0.5, 'metal', iron);
  }
  // Mansard: steep slate up to a flat roof.
  const up = inset(house, 1.15);
  const lower = house.map(([x, z]) => [x, eave, z]);
  const upper = up.map(([x, z]) => [x, top, z]);
  const side = area(house) > 0 ? 1 : -1;
  for (let i = 0; i < lower.length; i++) {
    const k = (i + 1) % lower.length;
    const way = [(lower[k][2] - lower[i][2]) * side, 0.6, (lower[i][0] - lower[k][0]) * side];
    skin(out, 'slate', [lower[i], lower[k]], [upper[i], upper[k]], () => way, mansard, false);
  }
  cap(out, 'roof', [up], top, 1, gravel);
  if (detail) {
    // Iron cresting along the roof edge.
    up.forEach((a, i) => {
      const b = up[(i + 1) % up.length];
      const w = plane(b, a);
      const back = plane(a, b);
      const n = detail > 1 ? Math.max(1, Math.round(w.l / 0.9)) : 1;
      if (detail < 2) {
        for (const q of [w, back]) q.face(out, 'metal', 0, q.l, top, top + 0.45, 0, iron);
        return;
      }
      for (const y of [0.12, 0.62])
        bar(out, 'metal', [a[0], top + y, a[1]], [b[0], top + y, b[1]], 0.05, iron, 3);
      for (let k = 0; k < n; k++)
        bar(
          out,
          'metal',
          w.p(((k + 0.5) * w.l) / n, top, 0),
          w.p(((k + 0.5) * w.l) / n, top + 0.95, 0),
          0.06,
          iron,
          3,
        );
    });
  }
  const fine = detail > 1;
  // One arched or straight window with a stone surround.
  const light = (w, s, y0, y1, wide, arch) => {
    if (detail) {
      w.face(
        out,
        'historic',
        s - wide / 2 - 0.26,
        s + wide / 2 + 0.26,
        y0 - 0.25,
        y1 + (arch ? 0.1 : 0.35),
        0.05,
        trim,
      );
      if (arch) {
        const p = (t, r) => w.p(s + Math.cos(t) * r, y1 + Math.sin(t) * r * 0.75, 0.05);
        const seg = fine ? 6 : 3;
        const fan = (r, off, slot, color) => {
          const pts = Array.from({ length: seg + 1 }, (_, i) =>
            p((i / seg) * Math.PI, r).map((v, k) => v + w.n[k] * off),
          );
          poly(out, slot, pts, w.n, color);
        };
        fan(wide / 2 + 0.26, 0, 'historic', trim);
        fan(wide / 2, 0.04, 'glass', dim);
      }
    }
    w.face(out, 'glass', s - wide / 2, s + wide / 2, y0, y1, 0.09, dim);
    if (fine) {
      w.face(out, 'metal', s - 0.03, s + 0.03, y0, y1, 0.12, [0.16, 0.2, 0.17]);
      w.face(
        out,
        'metal',
        s - wide / 2,
        s + wide / 2,
        (y0 + y1) / 2 - 0.04,
        (y0 + y1) / 2 + 0.04,
        0.12,
        [0.16, 0.2, 0.17],
      );
    }
  };
  const stack = (w, s, wide) => {
    if (detail) light(w, s, 0.6, 1.6, wide, false);
    light(w, s, 3.2, 5.7, wide, false);
    light(w, s, 7.3, 9.1, wide, true);
  };
  const front = plane([-8.3, 16.6], [5.2, 16.6]);
  for (const s of [1.5, 5, 8.6, 12.1]) stack(front, s, 1.15);
  for (const [a, b] of [
    [
      [-12.6, 18.1],
      [-9.9, 18.1],
    ],
    [
      [6.7, 18.1],
      [9.9, 18.1],
    ],
  ]) {
    const w = plane(a, b);
    if (detail) for (const s of [0.27, 0.73]) stack(w, w.l * s, 0.95);
    else stack(w, w.l / 2, 2);
  }
  if (fine)
    for (const [a, b] of [
      [
        [-13.9, 16.6],
        [-12.6, 18.1],
      ],
      [
        [-9.9, 18.1],
        [-8.3, 16.6],
      ],
      [
        [5.2, 16.6],
        [6.7, 18.1],
      ],
      [
        [9.9, 18.1],
        [11.1, 16.6],
      ],
    ])
      stack(plane(a, b), plane(a, b).l / 2, 0.8);
  for (const [a, b, list] of [
    [
      [12.3, 16.5],
      [12, 0.4],
      [10.5, 14],
    ],
    [
      [-15.4, 0.4],
      [-15.4, 16.5],
      [3, 6.5],
    ],
  ])
    for (const s of list) light(plane(a, b), s, 7.3, 9.1, 1.05, true);
  if (detail) dormers(out, fine);
  // Chimneys at both ends.
  for (const x of [-15, 11.7])
    solid(out, 'historic', rect(x, 9.6, 0.55, 0.9), eave - 1, 17.2, trim);
  if (detail)
    for (const x of [-13.6, 10.4]) solid(out, 'historic', rect(x, 3.8, 0.9, 0.5), eave, 17, trim);
  porches(out, detail);
}

function dormers(out, fine) {
  const one = (w, s, wide, rows) => {
    const [y0, y1] = [12.1, 14.2];
    const p = (u, y, off) => w.p(s + u, y, off);
    const h = wide / 2;
    // Cheeks reach back to the sloping slate.
    w.face(out, 'metal', s - h, s + h, y0, y1, 0.12, iron);
    for (const k of [-1, 1])
      poly(
        out,
        'metal',
        [p(k * h, y0, 0.12), p(k * h, y1, 0.12), p(k * h, y1, -0.8), p(k * h, y0, -0.2)],
        [w.u[0] * k, 0, w.u[1] * k],
        iron,
      );
    const peak = y1 + 0.55;
    poly(
      out,
      'metal',
      [p(-h - 0.25, y1, 0.3), p(h + 0.25, y1, 0.3), p(0, peak, 0.3)],
      w.n,
      [0.2, 0.2, 0.21],
    );
    for (const k of [-1, 1])
      poly(
        out,
        'metal',
        [
          p(k * (h + 0.25), y1, 0.3),
          p(0, peak, 0.3),
          p(0, peak, -1.1),
          p(k * (h + 0.25), y1, -0.9),
        ],
        [w.u[0] * k, 2, w.u[1] * k],
        [0.25, 0.25, 0.26],
      );
    const n = rows;
    for (let i = 0; i < n; i++) {
      const c = s - h + ((i + 0.5) * wide) / n;
      w.face(
        out,
        'glass',
        c - wide / n / 2 + 0.17,
        c + wide / n / 2 - 0.17,
        y0 + 0.25,
        y1 - 0.15,
        0.16,
        dim,
      );
    }
  };
  const front = plane([-8.3, 16.6], [5.2, 16.6]);
  one(front, 3.2, 3, 3);
  one(front, 10.4, 3, 3);
  for (const [a, b] of [
    [
      [-12.6, 18.1],
      [-9.9, 18.1],
    ],
    [
      [6.7, 18.1],
      [9.9, 18.1],
    ],
  ])
    one(plane(a, b), plane(a, b).l / 2, 1.5, 1);
  if (!fine) return;
  for (const [a, b, list] of [
    [
      [12.3, 16.5],
      [12, 0.4],
      [3.4, 12.5],
    ],
    [
      [-15.4, 0.4],
      [-15.4, 16.5],
      [4, 12.6],
    ],
  ])
    for (const s of list) one(plane(a, b), s, 1.4, 1);
}

/** Open porches with stone steps at both ends and the round glasshouse in the west. */
function porches(out, detail) {
  const post = [0.1, 0.12, 0.16];
  for (const [x0, x1, z0, z1] of [
    [12.2, 14.8, 8, 15.8],
    [-18.1, -15.4, 9, 15.8],
  ]) {
    solid(out, 'historic', plateAt(x0, z0, x1, z1), -1.2, 2.2, trim);
    const roof = plateAt(x0 - 0.2, z0 - 0.2, x1 + 0.2, z1 + 0.3);
    const inner = x0 > 0 ? x0 : x1;
    const slope = (x) => 6.2 - Math.abs(x - inner) * 0.28;
    cap(out, 'slate', [roof], slope, 1, lead);
    cap(out, 'metal', [roof], (x) => slope(x) - 0.45, -1, post);
    if (detail)
      roof.forEach((a, i) => {
        const b = roof[(i + 1) % 4];
        const p = [
          [a[0], slope(a[0]) - 0.45, a[1]],
          [b[0], slope(b[0]) - 0.45, b[1]],
          [b[0], slope(b[0]), b[1]],
          [a[0], slope(a[0]), a[1]],
        ];
        poly(out, 'metal', p, [a[0] + b[0] - x0 - x1, 0, a[1] + b[1] - z0 - z1], post);
      });
    const outer = x0 > 0 ? x1 - 0.2 : x0 + 0.2;
    if (detail)
      for (const z of [z0 + 0.3, z1 - 0.2])
        bar(out, 'metal', [outer, 2.2, z], [outer, 5.2, z], 0.13, post);
    const n = [3, 5, 11][detail] ?? 11;
    for (let i = 0; i < n; i++) {
      const [z, y] = [z1 + (i * 3.4) / n, 2.2 - (2.2 * (i + 1)) / n + 0.02];
      const q = plateAt(x0 + 0.35, z, x1 - 0.35, z + 3.4 / n);
      cap(out, 'historic', [q], y + 0.18, 1, trim);
      wall(
        out,
        'historic',
        [
          [q[2][0], q[2][1]],
          [q[3][0], q[3][1]],
        ],
        y - 0.6,
        y + 0.18,
        trim,
        { open: true },
      );
    }
    if (detail)
      for (const x of [x0 + 0.15, x1 - 0.15]) {
        const p = (u, z0a, y) => [u, y, z0a];
        for (const k of [-1, 1])
          poly(
            out,
            'historic',
            [
              p(x + k * 0.2, z1, -0.3),
              p(x + k * 0.2, z1 + 3.6, -0.3),
              p(x + k * 0.2, z1 + 3.6, 0.7),
              p(x + k * 0.2, z1, 3),
            ],
            [k, 0, 0],
            trim,
          );
        poly(
          out,
          'historic',
          [
            p(x - 0.2, z1, 3),
            p(x + 0.2, z1, 3),
            p(x + 0.2, z1 + 3.6, 0.7),
            p(x - 0.2, z1 + 3.6, 0.7),
          ],
          [0, 1, 0.5],
          trim,
        );
        poly(
          out,
          'historic',
          [
            p(x - 0.2, z1 + 3.6, -0.3),
            p(x + 0.2, z1 + 3.6, -0.3),
            p(x + 0.2, z1 + 3.6, 0.7),
            p(x - 0.2, z1 + 3.6, 0.7),
          ],
          [0, 0, 1],
          trim,
        );
      }
  }
  const n = detail > 1 ? 16 : 8;
  const [cx, cz, r] = [-19.6, 12.6, 3];
  const ring = Array.from({ length: n }, (_, i) => [
    cx + Math.cos((i / n) * Math.PI * 2) * r,
    cz + Math.sin((i / n) * Math.PI * 2) * r,
  ]);
  wall(out, 'historic', ring, -1.2, 2.2, trim);
  wall(out, 'glass', ring, 2.2, 5, [0.07, 0.12, 0.12]);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n];
    const peak = [cx, 6.7, cz];
    poly(
      out,
      'glass',
      [[a[0], 5, a[1]], [b[0], 5, b[1]], peak],
      [a[0] + b[0] - 2 * cx, 2, a[1] + b[1] - 2 * cz],
      [0.12, 0.17, 0.17],
    );
    if (detail > 1) {
      bar(out, 'metal', [a[0], 5, a[1]], peak, 0.06, [0.5, 0.52, 0.5], 3);
      bar(out, 'metal', [a[0], 2.2, a[1]], [a[0], 5, a[1]], 0.07, post, 3);
      bar(out, 'metal', [a[0], 5, a[1]], [b[0], 5, b[1]], 0.09, post, 3);
    }
  });
}
const plateAt = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

function build(out, level) {
  const detail = { skyline: 0, district: 1, master: 2 }[level];
  walls(out, detail);
  north(out, detail);
  wings(out, detail);
  roofscape(out, detail);
  // The link between the museum and the house.
  const link = plateAt(-15.5, -4.1, 1.9, 0.5);
  solid(out, 'limestone', link, -1.2, 7.6, stone, { top: 'roof', topColor: gravel });
  villa(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
