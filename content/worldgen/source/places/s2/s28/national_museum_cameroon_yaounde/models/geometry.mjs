/** The former governor's palace: an arcaded white front with a raised middle, end pavilions, two long side ranges and red hipped roofs. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'stucco', roughness: 0.84, metallic: 0 },
  sign: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  door: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark doors and shutters',
    roughness: 0.6,
    metallic: 0,
  },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const white = tint('e9e8e8');
const shade = tint('d3d2d4');
const rubble = tint('cfcfd0');
const granite = tint('8e6a5b');
const granitePale = tint('a47e6d');
const tiles = tint('b4564b');
const ridge = tint('9c4a42');
const gutter = tint('44343c');
const flat = tint('b9b6b0');
const black = tint('23252c');
const gold = tint('d3a94f');
const plain = tint('33323a');
const shutter = tint('6d4a44');
const pane = tint('6f7f78');

const C = -18.15; // axis of the raised middle
const HALF = 6.66; // half its width
const FRONT = 6.8; // wall of the wings
const MID = 10.1;
const BACK = -5.6;
const FLOOR = 1.75;
const LOW = -3.6;
const DEEP = -8.9; // the open ground falls away under the southeast range
const SILL = 6.8;
const CORNICE = 11.75;
const RAIL = 12.7;
const STEP = 19.7; // the end pavilions run from here to END
const END = 25.4;
const REACH = 61.4; // far end of the side ranges
const RANGE = [-8.3, -3];

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mid = (points) => [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
/** One flat face with three or more corners, turned toward `hint`. */
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  const facing = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slot, p, facing, color);
  else out.addConvexPolygon(slot, 'palette:#ffffff', p, facing, (w) => [w[0] + w[2], w[1]], color);
}
function block(out, slot, low, high, color, topColor = color, floor = true) {
  const c = mid([...low, ...high]);
  low.forEach((p, i) => {
    const j = (i + 1) % low.length;
    const side = [p, low[j], high[j], high[i]];
    face(out, slot, side, color, sub(mid(side), c));
  });
  if (floor) face(out, slot, low, color, [0, -1, 0]);
  face(out, slot, high, topColor, [0, 1, 0]);
}
const rect = (x0, x1, z0, z1, y) => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
];
const box = (out, slot, x0, x1, y0, y1, z0, z1, color, topColor) =>
  block(out, slot, rect(x0, x1, z0, z1, y0), rect(x0, x1, z0, z1, y1), color, topColor);

/** Local axes of a wall: u runs from a to b, d points out of the building. */
function plane(a, b, out) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [out[0], 0, out[1]];
  const at = (u, y, d = 0) => [a[0] + ux * u + n[0] * d, y, a[1] + uz * u + n[2] * d];
  return { at, n, length, along: [ux, 0, uz] };
}
/** A wall band with openings [{ u, w, y0, y1, arch }]; the openings go right through its thickness. */
function band(out, wall, u0, u1, y0, y1, openings, thick, color, steps) {
  const back = wall.n.map((v) => -v);
  const both = (points) => {
    face(
      out,
      'wall',
      points.map(([u, y]) => wall.at(u, y)),
      color,
      wall.n,
    );
    face(
      out,
      'wall',
      points.map(([u, y]) => wall.at(u, y, -thick)),
      shade,
      back,
    );
  };
  const area = (a, b, c, d) => {
    if (b - a > 1e-3 && d - c > 1e-3)
      both([
        [a, c],
        [b, c],
        [b, d],
        [a, d],
      ]);
  };
  let from = u0;
  for (const o of openings) {
    const [a, b] = [o.u - o.w / 2, o.u + o.w / 2];
    area(from, a, y0, y1);
    area(a, b, y0, o.y0);
    const r = o.w / 2;
    const top = o.arch
      ? Array.from({ length: steps + 1 }, (_, i) => {
          const t = Math.PI - (Math.PI * i) / steps;
          return [o.u + r * Math.cos(t), o.y1 - r + r * Math.sin(t)];
        })
      : [
          [a, o.y1],
          [b, o.y1],
        ];
    for (let i = 0; i + 1 < top.length; i++)
      both([top[i], top[i + 1], [top[i + 1][0], y1], [top[i][0], y1]]);
    const line = [[a, o.y0], ...top, [b, o.y0], [a, o.y0]];
    const heart = wall.at(o.u, (o.y0 + o.y1) / 2, -thick / 2);
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3) continue;
      const f = [wall.at(...p), wall.at(...q), wall.at(...q, -thick), wall.at(...p, -thick)];
      face(out, 'wall', f, color, sub(heart, mid(f)));
    }
    from = b;
  }
  area(from, u1, y0, y1);
}
const slab = (out, wall, slot, u0, u1, y0, y1, d0, d1, color, topColor) =>
  block(
    out,
    slot,
    [wall.at(u0, y0, d0), wall.at(u1, y0, d0), wall.at(u1, y0, d1), wall.at(u0, y0, d1)],
    [wall.at(u0, y1, d0), wall.at(u1, y1, d0), wall.at(u1, y1, d1), wall.at(u0, y1, d1)],
    color,
    topColor,
  );
/** A parapet of posts and small balusters. */
function balustrade(out, wall, u0, u1, y0, y1, d, detail, pitch = 0.42) {
  if (detail < 2) {
    slab(out, wall, 'trim', u0, u1, y0, y1, d - 0.1, d + 0.1, detail ? white : shade);
    return;
  }
  slab(out, wall, 'trim', u0, u1, y0, y0 + 0.12, d - 0.14, d + 0.14, white);
  slab(out, wall, 'trim', u0, u1, y1 - 0.14, y1, d - 0.15, d + 0.15, white);
  const count = Math.max(1, Math.round((u1 - u0) / (detail > 2 ? pitch : pitch * 1.6)));
  for (let i = 0; i < count; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / count;
    slab(out, wall, 'trim', u - 0.08, u + 0.08, y0 + 0.1, y1 - 0.12, d - 0.07, d + 0.07, white);
  }
}
/** The key-pattern parapet of the upper gallery. */
function fretwork(out, wall, u, w, detail) {
  const [a, b] = [u - w / 2, u + w / 2];
  slab(out, wall, 'trim', a - 0.2, b + 0.2, SILL - 0.18, SILL, -0.1, 0.16, white);
  slab(out, wall, 'trim', a, b, SILL + 0.82, SILL + 0.96, -0.3, -0.06, white);
  if (detail < 3) {
    slab(out, wall, 'trim', a, b, SILL, SILL + 0.82, -0.24, -0.12, shade);
    return;
  }
  const bar = (u0, u1, y0, y1) =>
    slab(out, wall, 'trim', u0, u1, SILL + y0, SILL + y1, -0.26, -0.1, white);
  const n = Math.max(2, Math.round(w / 0.62));
  const p = w / n;
  for (let i = 0; i < n; i++) {
    const s = a + i * p;
    bar(s, s + 0.09, 0, 0.58);
    bar(s + 0.09, s + p * 0.62, 0.25, 0.35);
    bar(s + p * 0.5, s + p * 0.5 + 0.09, 0.35, 0.82);
    bar(s + p * 0.5 + 0.09, s + p, 0.48, 0.58);
  }
}
const strokes = {
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.35],
    [0.5, 0.35, 1, 1],
    [1, 1, 1, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.8, 0.5],
    [0, 0, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.4, 0.78, 0.4],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  I: [[0.5, 0, 0.5, 1]],
  O: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  L: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  1: [[0.5, 0, 0.5, 1]],
  9: [
    [1, 0, 1, 1],
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
  ],
  3: [
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
    [0.2, 0.5, 1, 0.5],
  ],
  0: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
};
function plate(out, wall, text, u, y, w, h, d, detail) {
  slab(out, wall, 'sign', u - w / 2, u + w / 2, y - h / 2, y + h / 2, d - 0.02, d + 0.05, gold);
  const f = d + 0.08;
  const m = 0.05;
  const p = [
    wall.at(u - w / 2 + m, y - h / 2 + m, f),
    wall.at(u + w / 2 - m, y - h / 2 + m, f),
    wall.at(u + w / 2 - m, y + h / 2 - m, f),
    wall.at(u - w / 2 + m, y + h / 2 - m, f),
  ];
  face(out, 'sign', p, black, wall.n);
  if (detail < 3) return;
  const pitch = Math.min(0.34, (w - 0.3) / text.length);
  const size = [pitch * 0.62, h * 0.48];
  [...text].forEach((letter, i) => {
    // the wall runs from right to left when seen from the front
    const start = u + (text.length * pitch) / 2 - i * pitch - (pitch - size[0]) / 2;
    for (const [x0, y0, x1, y1] of strokes[letter]) {
      const a = [start - x0 * size[0], y - size[1] / 2 + y0 * size[1]];
      const b = [start - x1 * size[0], y - size[1] / 2 + y1 * size[1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const s = [((a[1] - b[1]) / l) * 0.024, ((b[0] - a[0]) / l) * 0.024];
      const q = [
        [a[0] - s[0], a[1] - s[1]],
        [b[0] - s[0], b[1] - s[1]],
        [b[0] + s[0], b[1] + s[1]],
        [a[0] + s[0], a[1] + s[1]],
      ].map(([g, k]) => wall.at(g, k, f + 0.03));
      face(out, 'sign', q, gold, wall.n);
    }
  });
}
const panel = (out, wall, u, w, y0, y1, d, slot = 'door', color = plain) =>
  face(
    out,
    slot,
    [
      wall.at(u - w / 2, y0, d),
      wall.at(u + w / 2, y0, d),
      wall.at(u + w / 2, y1, d),
      wall.at(u - w / 2, y1, d),
    ],
    color,
    wall.n,
  );

/** Tile roof with a ridge from the raised middle to a hip at the outer end. */
function hip(out, x0, x1, z0, z1, y, rise, run) {
  const s = Math.sign(x1 - x0);
  const zm = (z0 + z1) / 2;
  const [a, b] = [
    [x0, y + rise, zm],
    [x1 - s * run, y + rise, zm],
  ];
  const [p, q, r, t] = [
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ];
  face(out, 'roof', [p, q, b, a], tiles, [0, 1, -1]);
  face(out, 'roof', [t, r, b, a], tiles, [0, 1, 1]);
  face(out, 'roof', [q, r, b], tiles, [s, 1, 0]);
  face(out, 'roof', [p, t, a], ridge, [-s, 0, 0]);
  face(out, 'roof', [p, q, r, t], ridge, [0, -1, 0]);
}
function cornice(out, wall, u0, u1, y, detail) {
  slab(out, wall, 'trim', u0, u1, y - 0.34, detail ? y : y + 0.1, -0.3, 0.42, white);
  if (detail > 0) slab(out, wall, 'trim', u0, u1, y - 0.62, y - 0.32, -0.3, 0.2, white);
  if (detail > 0) slab(out, wall, 'roof', u0, u1, y, y + 0.2, -0.4, 0.1, gutter);
}

const windows = (out, p, list, detail) => {
  for (const u of list)
    for (const [y0, y1] of [
      [2.7, 5],
      [7.3, 9.7],
    ]) {
      if (detail > 1) slab(out, p, 'trim', u - 0.8, u + 0.8, y0 - 0.16, y0, -0.02, 0.14, white);
      panel(out, p, u, 1.3, y0, y1, 0.05);
      if (detail > 1) slab(out, p, 'trim', u - 0.8, u + 0.8, y1, y1 + 0.16, -0.02, 0.1, white);
    }
};
const row = (n, l) => Array.from({ length: n }, (_, i) => (l * (i + 0.5)) / n);
/** Arches below and galleries above, with the gallery floors, the inner wall and its doors behind. */
function arcade(out, wall, length, openings, deep, detail) {
  if (detail === 0) {
    slab(out, wall, 'wall', 0, length, LOW, CORNICE, -deep, 0, white, flat);
    for (const o of openings) {
      panel(out, wall, o.u, o.w, FLOOR + 0.7, o.top, 0.05);
      panel(out, wall, o.u, o.w, SILL + 0.9, o.head, 0.05);
    }
    return;
  }
  const steps = [0, 6, 8, 14][detail];
  const low = openings.map((o) => ({ u: o.u, w: o.w, y0: FLOOR + 0.02, y1: o.top, arch: !o.flat }));
  const high = openings.map((o) => ({ u: o.u, w: o.w, y0: SILL, y1: o.head, arch: false }));
  slab(out, wall, 'base', 0, length, LOW, FLOOR, -2.7, 0, rubble, granitePale);
  band(out, wall, 0, length, FLOOR, 6.3, low, 0.45, white, steps);
  band(out, wall, 0, length, 6.3, CORNICE - 0.3, high, 0.45, white, steps);
  slab(out, wall, 'wall', 0.1, length - 0.1, 6.2, SILL - 0.1, -2.4, -0.4, shade);
  slab(out, wall, 'wall', 0.1, length - 0.1, 10.5, 10.8, -2.4, -0.4, shade);
  slab(out, wall, 'wall', 0, length, LOW, CORNICE, -deep, -2.3, shade, flat);
  for (const u of [0, length - 0.3])
    slab(out, wall, 'wall', u, u + 0.3, FLOOR - 0.05, CORNICE - 0.1, -2.4, -0.05, white);
  for (const o of openings) {
    const door = Math.min(1.3, o.w * 0.72);
    panel(out, wall, o.u - 0.15, door, FLOOR + 0.05, 4.2, -2.26);
    panel(out, wall, o.u - 0.15, door, SILL + 0.05, 9.1, -2.26);
    balustrade(out, wall, o.u - o.w / 2, o.u + o.w / 2, FLOOR + 0.02, 2.65, -0.25, detail, 0.3);
    fretwork(out, wall, o.u, o.w, detail);
    if (detail > 1)
      slab(
        out,
        wall,
        'trim',
        o.u - o.w / 2 - 0.3,
        o.u + o.w / 2 + 0.3,
        10.26,
        10.42,
        -0.02,
        0.12,
        white,
      );
  }
}
/** One wing: four bays beside the middle and a slightly projecting end pavilion with one bay. */
function wing(out, side, detail) {
  const x = (u) => C + side * u;
  const wall = plane([x(HALF), FRONT], [x(STEP), FRONT], [0, 1]);
  const pavilion = plane([x(STEP), FRONT + 0.37], [x(END), FRONT + 0.37], [0, 1]);
  const [L, P] = [wall.length, pavilion.length];
  const depth = FRONT - BACK;
  const bay = { w: 2.07, top: 5.72, head: 10.04 };
  arcade(
    out,
    wall,
    L,
    [1.68, 5, 8.32, 11.64].map((u) => ({ u, ...bay })),
    depth,
    detail,
  );
  arcade(out, pavilion, P, [{ u: 2.81, ...bay, w: 1.81 }], depth + 0.37, detail);
  if (detail > 0) {
    for (const u of [3.34, 6.66, 9.98])
      slab(out, wall, 'trim', u - 0.24, u + 0.24, LOW, CORNICE - 0.55, -0.02, 0.12, white);
    for (const u of [0.3, 1.1, 4.5, 5.4])
      slab(out, pavilion, 'trim', u - 0.24, u + 0.24, LOW, CORNICE - 0.55, -0.02, 0.12, white);
  }
  cornice(out, wall, 0, L, CORNICE, detail);
  cornice(out, pavilion, -0.3, P + 0.42, CORNICE, detail);
  const deck = CORNICE + 0.2;
  balustrade(out, wall, 0.1, L, deck, RAIL, -0.15, detail);
  balustrade(out, pavilion, 0.3, P - 0.3, deck, RAIL, -0.15, detail);
  if (detail > 0) {
    for (const u of [3.34, 6.66, 9.98])
      slab(out, wall, 'trim', u - 0.27, u + 0.27, deck, RAIL + 0.04, -0.36, 0.06, white);
    for (const u of [0.35, P - 0.35])
      slab(out, pavilion, 'trim', u - 0.35, u + 0.35, deck, RAIL + 0.27, -0.55, 0.12, white);
  }
  // gable end and back with plain windows; the back steps out behind the pavilions, as on the map
  const back = side > 0 ? -10.4 : -10;
  const inner = side > 0 ? -7.4 : -30.8;
  const end = plane([x(END), FRONT + 0.37], [x(END), back], [side, 0]);
  const rear = plane([inner, back], [x(END), back], [0, -1]);
  const flank = plane([inner, back], [inner, BACK], [-side, 0]);
  box(
    out,
    'wall',
    Math.min(inner, x(END)),
    Math.max(inner, x(END)),
    LOW,
    CORNICE,
    back,
    BACK + 0.1,
    white,
    flat,
  );
  cornice(out, end, -0.42, end.length + 0.3, CORNICE, detail);
  cornice(out, rear, -0.3, rear.length + 0.3, CORNICE, detail);
  cornice(out, flank, -0.3, flank.length, CORNICE, detail);
  windows(out, rear, row(3, rear.length), detail);
  if (detail) windows(out, end, [2.2, 6.2], detail);
}

function middle(out, detail) {
  const wall = plane([C + HALF, MID], [C - HALF, MID], [0, 1]);
  const L = wall.length;
  const bays = [HALF - 3.59, HALF, HALF + 3.59];
  const w = 2.38;
  const top = 13.6;
  const deep = MID - BACK;
  if (detail === 0) {
    slab(out, wall, 'wall', 0, L, LOW, top, -deep, 0, white, flat);
    for (const u of bays) {
      panel(out, wall, u, w, FLOOR, 5.6, 0.05);
      panel(out, wall, u, w, SILL + 0.9, 10.1, 0.05);
    }
  } else {
    slab(out, wall, 'base', 0.1, L - 0.1, LOW, FLOOR, -3.5, 0, rubble, granitePale);
    const open = (y0, y1, arch) => bays.map((u) => ({ u, w, y0, y1, arch }));
    const steps = [0, 6, 10, 18][detail];
    band(out, wall, 0, L, FLOOR, 6.3, open(FLOOR + 0.02, 5.93, true), 0.5, white, steps);
    band(out, wall, 0, L, 6.3, top - 0.3, open(SILL, 10.15, false), 0.5, white, steps);
    slab(out, wall, 'wall', 0.1, L - 0.1, 6.2, SILL - 0.1, -3.4, -0.45, shade);
    slab(out, wall, 'wall', 0.1, L - 0.1, 10.6, 10.9, -3.4, -0.45, shade);
    slab(out, wall, 'wall', 0, L, LOW, top, -deep, -3.3, shade, flat);
    for (const u of [0, L]) {
      const [a, b] = u ? [L - 0.4, L] : [0, 0.4];
      slab(out, wall, 'wall', a, b, LOW, top - 0.1, -3.4, -0.05, white);
    }
    for (const [i, u] of bays.entries()) {
      fretwork(out, wall, u, w, detail);
      const shift = [-0.6, 0, 0.6][i];
      if (i !== 1) panel(out, wall, u + shift, 1, FLOOR + 0.05, 4.2, -3.26);
      panel(out, wall, u + shift, i === 1 ? 2.3 : 1, SILL + 0.05, i === 1 ? 9.6 : 9.1, -3.26);
    }
    // the black and gold door under its round head
    const n = detail > 1 ? 12 : 6;
    const r = 0.98;
    const head = Array.from({ length: n + 1 }, (_, i) => {
      const t = (Math.PI * i) / n;
      return wall.at(HALF + r * Math.cos(t), 4.1 + r * Math.sin(t), -3.24);
    });
    const door = [wall.at(HALF - r, FLOOR, -3.24), wall.at(HALF + r, FLOOR, -3.24), ...head];
    face(out, 'sign', door, black, wall.n);
    if (detail > 1) {
      for (const y of [2.15, 3.95, 4.3])
        slab(out, wall, 'sign', HALF - 0.84, HALF + 0.84, y, y + 0.07, -3.26, -3.19, gold);
      slab(out, wall, 'sign', HALF - 0.18, HALF + 0.18, 4.48, 4.92, -3.26, -3.19, gold);
    }
    for (const u of [0.35, 1.1, HALF - 1.8, HALF + 1.8, L - 1.1, L - 0.35])
      slab(out, wall, 'trim', u - 0.24, u + 0.24, LOW, 10.95, -0.02, 0.14, white);
    slab(out, wall, 'trim', 0, L, 10.95, 11.15, -0.02, 0.2, white);
    if (detail > 1)
      for (const u of bays)
        slab(out, wall, 'trim', u - 1.45, u + 1.45, 10.38, 10.55, -0.02, 0.13, white);
    plate(out, wall, 'MUSEUM', bays[0], 11.95, 2.46, 0.52, 0.02, detail);
    plate(out, wall, 'NATIONAL', bays[1], 11.95, 2.46, 0.52, 0.02, detail);
    plate(out, wall, 'MUSEE', bays[2], 11.95, 2.46, 0.52, 0.02, detail);
    for (const u of [0.72, L - 0.72])
      plate(out, wall, u < 1 ? 'NM' : 'MN', u, 11.93, 0.58, 0.94, 0.02, 1);
  }
  // cornice round the raised part, its balustrade and the stepped gable with the year
  const west = plane([C + HALF, MID], [C + HALF, BACK], [1, 0]);
  const east = plane([C - HALF, MID], [C - HALF, BACK], [-1, 0]);
  const rear = plane([C - HALF, BACK], [C + HALF, BACK], [0, -1]);
  for (const p of [wall, west, east, rear]) cornice(out, p, -0.42, p.length + 0.42, top, detail);
  const deck = top + 0.2;
  const rail = 14.42;
  for (const p of [wall, west, east, rear])
    balustrade(out, p, 0.3, p.length - 0.3, deck, rail, -0.2, detail);
  for (const u of [0.28, L - 0.28])
    for (const d of [-0.28, 0.3 - deep])
      slab(out, wall, 'trim', u - 0.32, u + 0.32, deck, rail + 0.2, d - 0.3, d + 0.3, white);
  const gable = [
    [3.05, 14.65],
    [2.45, 14.93],
    [1.9, 15.17],
  ];
  for (const [h, y] of gable)
    slab(out, wall, 'trim', HALF - h, HALF + h, deck, y, -0.42 + h * 0.02, 0.12 - h * 0.02, white);
  const crown = (d) =>
    [
      [-1.35, 15.12],
      [1.35, 15.12],
      [0.98, 15.45],
      [-0.98, 15.45],
    ].map(([u, y]) => wall.at(HALF + u, y, d));
  const c = mid([...crown(0.08), ...crown(-0.38)]);
  const [f, b] = [crown(0.08), crown(-0.38)];
  face(out, 'trim', f, white, wall.n);
  face(
    out,
    'trim',
    b,
    white,
    wall.n.map((v) => -v),
  );
  for (let i = 1; i < 4; i++) {
    const s = [f[i], f[(i + 1) % 4], b[(i + 1) % 4], b[i]];
    face(out, 'trim', s, white, sub(mid(s), c));
  }
  if (detail > 0) {
    slab(out, wall, 'sign', HALF - 0.05, HALF + 0.05, 15.35, 17.75, -0.75, -0.65, shade);
    windows(out, rear, row(3, rear.length), detail);
    plate(out, wall, '1930', HALF, 14.8, 1.65, 0.5, 0.12, detail);
  }
  // steps between white cheek walls
  const count = [3, 5, 11, 11][detail];
  for (let i = 0; i < count; i++) {
    const y = (FLOOR * (count - i)) / count - (i ? 0 : 0.01);
    const d0 = i ? (3.5 * i) / count - 0.02 : -0.3;
    slab(
      out,
      wall,
      'base',
      HALF - 5.5,
      HALF + 5.5,
      i ? -0.6 : LOW,
      y,
      d0,
      (3.5 * (i + 1)) / count,
      granite,
      granitePale,
    );
  }
  for (const s of [-1, 1]) {
    const [a, b2] = [HALF + s * 5.5, HALF + s * 6.6].sort((p, q) => p - q);
    slab(out, wall, 'trim', a, b2, LOW, FLOOR + 0.02, -0.1, 1.5, white);
    slab(out, wall, 'trim', a, b2, LOW, 0.95, 1.48, 3.3, white);
  }
  if (detail > 1) {
    // two bronze figures at the head of the steps
    for (const u of [HALF - 1.8, HALF + 1.8]) {
      slab(out, wall, 'sign', u - 0.28, u + 0.28, FLOOR, FLOOR + 0.18, 0.15, 0.7, black);
      slab(out, wall, 'sign', u - 0.2, u + 0.2, FLOOR + 0.16, FLOOR + 0.85, 0.28, 0.56, black);
      slab(out, wall, 'sign', u - 0.28, u + 0.28, FLOOR + 0.84, FLOOR + 1.4, 0.26, 0.58, black);
      slab(out, wall, 'sign', u - 0.13, u + 0.13, FLOOR + 1.39, FLOOR + 1.72, 0.3, 0.55, black);
    }
  }
}
/** A low side range with a flat roof: open galleries northwest, shuttered windows southeast. */
function range(out, side, detail) {
  const x = (u) => C + side * u;
  const [z0, z1] = RANGE;
  const front = plane([x(END - 0.1), z1], [x(REACH), z1], [0, 1]);
  const L = front.length;
  const deep = z1 - z0;
  const foot = side > 0 ? LOW : DEEP;
  const narrow = [1.6, 3.7, 5.75].map((u) => ({ u, w: 1.5, top: 5.2, head: 9.9, flat: true }));
  const wide = Array.from({ length: 9 }, (_, i) => ({ u: 8.9 + 3.17 * i, top: 5.38, head: 9.9 }));
  if (side > 0) {
    const all = [...narrow, ...wide.map((o) => ({ ...o, w: 1.72 }))];
    arcade(out, front, L, all, deep, detail > 1 ? detail : 0);
  } else {
    slab(out, front, 'wall', 0, L, foot, CORNICE - 0.1, -deep, detail > 1 ? -0.3 : 0, white, flat);
    const all = [...narrow, ...wide.map((o) => ({ ...o, w: 1.45 }))];
    if (detail > 1) {
      const low = all.map((o) => ({ u: o.u, w: o.w, y0: 2.3, y1: o.top, arch: !o.flat }));
      const high = all.map((o) => ({ u: o.u, w: o.w, y0: 7.55, y1: 9.65, arch: false }));
      band(out, front, 0, L, foot, 6.3, low, 0.32, white, detail > 2 ? 12 : 6);
      band(out, front, 0, L, 6.3, CORNICE - 0.3, high, 0.32, white, 1);
    }
    const d = detail > 1 ? -0.27 : 0.05;
    for (const o of all) {
      panel(out, front, o.u, o.w, 2.3, o.top, d);
      panel(out, front, o.u, o.w, 7.55, 9.65, d);
      if (detail < 2) continue;
      slab(out, front, 'trim', o.u - 0.95, o.u + 0.95, 6.7, 6.86, -0.02, 0.14, white);
      slab(out, front, 'trim', o.u - 0.9, o.u + 0.9, 7.4, 7.55, -0.02, 0.1, white);
      slab(out, front, 'trim', o.u - 0.9, o.u + 0.9, 9.85, 10, -0.02, 0.1, white);
      if (detail < 3) continue;
      if (o.flat) {
        slab(out, front, 'trim', o.u - o.w / 2, o.u + o.w / 2, 9, 9.08, -0.28, -0.18, white);
        slab(out, front, 'trim', o.u - 0.04, o.u + 0.04, 7.55, 9.65, -0.28, -0.18, white);
        continue;
      }
      for (const s of [-1, 1]) {
        const u = o.u + s * 0.35;
        slab(out, front, 'trim', u - 0.27, u + 0.27, 8.65, 9.58, -0.28, -0.2, shutter);
        slab(out, front, 'trim', u - 0.27, u + 0.27, 7.62, 8.55, -0.28, -0.2, pane);
      }
    }
  }
  if (detail > 1)
    for (const u of [7.3, ...wide.slice(1).map((o) => o.u - 1.585), L - 0.3])
      slab(out, front, 'trim', u - 0.2, u + 0.2, foot, CORNICE - 0.55, -0.02, 0.1, white);
  const back = plane([x(END - 0.1), z0], [x(REACH), z0], [0, -1]);
  const end = plane([x(REACH), z1], [x(REACH), z0], [side, 0]);
  const deck = CORNICE + 0.05;
  for (const p of [front, end, back]) {
    cornice(out, p, p === end ? -0.42 : 0, p.length + 0.42, CORNICE - 0.15, detail);
    balustrade(out, p, 0.2, p.length - 0.2, deck, RAIL - 0.2, -0.15, detail > 2 ? 2 : detail);
    if (detail > 1 && p !== back)
      for (const u of row(Math.round(p.length / 3.17), p.length))
        slab(out, p, 'trim', u - 0.3, u + 0.3, deck, RAIL - 0.18, -0.32, 0.02, white);
  }
  windows(out, back, row([6, 9, 11, 11][detail], back.length).slice(side < 0 ? 0 : 1), detail);
  if (detail) windows(out, end, [2.6], detail);
}
function build(out, detail) {
  for (const side of [-1, 1]) {
    wing(out, side, detail);
    range(out, side, detail);
    hip(out, C + side * HALF, C + side * 20.6, BACK + 0.5, FRONT - 0.7, CORNICE + 0.1, 2.05, 3.2);
  }
  middle(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
