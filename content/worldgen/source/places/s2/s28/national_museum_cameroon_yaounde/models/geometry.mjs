/** The former governor's palace: a white arcaded front with a raised middle and red hipped roofs. */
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

const C = -18.15; // axis of the raised middle
const HALF = 7.55; // half its width
const WEST = 7.7;
const EAST = -44;
const FRONT = 7.5;
const MID = 10.8;
const FLOOR = 2.1;
const LOW = -3.6;
const CORNICE = 13.5;
const RAIL = 14.5;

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
  slab(out, wall, 'trim', u0, u1, y0, y0 + 0.12, d - 0.14, d + 0.14, white);
  slab(out, wall, 'trim', u0, u1, y1 - 0.14, y1, d - 0.15, d + 0.15, white);
  if (detail < 2) {
    slab(out, wall, 'trim', u0, u1, y0 + 0.1, y1 - 0.12, d - 0.05, d + 0.05, shade);
    return;
  }
  const count = Math.max(1, Math.round((u1 - u0) / (detail > 2 ? pitch : pitch * 1.6)));
  for (let i = 0; i < count; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / count;
    slab(out, wall, 'trim', u - 0.08, u + 0.08, y0 + 0.1, y1 - 0.12, d - 0.07, d + 0.07, white);
  }
}
/** The key-pattern parapet of the upper gallery. */
function fretwork(out, wall, u, w, detail) {
  const [a, b] = [u - w / 2, u + w / 2];
  slab(out, wall, 'trim', a - 0.2, b + 0.2, 7.5, 7.68, -0.1, 0.16, white);
  slab(out, wall, 'trim', a, b, 8.56, 8.72, -0.3, -0.06, white);
  if (detail < 3) {
    slab(out, wall, 'trim', a, b, 7.68, 8.56, -0.24, -0.12, shade);
    return;
  }
  const bar = (u0, u1, y0, y1) => slab(out, wall, 'trim', u0, u1, y0, y1, -0.26, -0.1, white);
  const n = 4;
  const p = w / n;
  for (let i = 0; i < n; i++) {
    const s = a + i * p;
    bar(s, s + 0.09, 7.68, 8.3);
    bar(s + 0.09, s + p * 0.62, 7.95, 8.05);
    bar(s + p * 0.5, s + p * 0.5 + 0.09, 8.05, 8.56);
    bar(s + p * 0.5 + 0.09, s + p, 8.2, 8.3);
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

/** Hipped tile roof over a rectangle. */
function hip(out, x0, x1, z0, z1, y, rise) {
  const d = Math.min(x1 - x0, z1 - z0) / 2;
  const wide = x1 - x0 >= z1 - z0;
  const a = wide ? [x0 + d, y + rise, (z0 + z1) / 2] : [(x0 + x1) / 2, y + rise, z0 + d];
  const b = wide ? [x1 - d, y + rise, (z0 + z1) / 2] : [(x0 + x1) / 2, y + rise, z1 - d];
  const [p, q, r, s] = rect(x0, x1, z0, z1, y);
  if (wide) {
    face(out, 'roof', [p, q, b, a], tiles, [0, 1, -1]);
    face(out, 'roof', [r, s, a, b], tiles, [0, 1, 1]);
    face(out, 'roof', [q, r, b], tiles, [1, 1, 0]);
    face(out, 'roof', [s, p, a], tiles, [-1, 1, 0]);
  } else {
    face(out, 'roof', [p, q, a], tiles, [0, 1, -1]);
    face(out, 'roof', [r, s, b], tiles, [0, 1, 1]);
    face(out, 'roof', [q, r, b, a], tiles, [1, 1, 0]);
    face(out, 'roof', [s, p, a, b], tiles, [-1, 1, 0]);
  }
  face(out, 'roof', [p, q, r, s], ridge, [0, -1, 0]);
}
function cornice(out, wall, u0, u1, y, detail) {
  slab(out, wall, 'trim', u0, u1, y - 0.34, y, -0.3, 0.42, white);
  if (detail > 0) slab(out, wall, 'trim', u0, u1, y - 0.62, y - 0.32, -0.3, 0.2, white);
  slab(out, wall, 'roof', u0, u1, y, y + 0.2, -0.4, 0.1, gutter);
}

/** One arcaded wing between the middle and a gable end; `x0` is the end next to the middle. */
function wing(out, side, detail) {
  const inner = C + side * HALF;
  const outer = side > 0 ? WEST : EAST;
  const wall = plane([inner, FRONT], [outer, FRONT], [0, 1]);
  const L = wall.length;
  const bays = [2.35, 6.25, 10.15, 14.05];
  const w = 2.44;
  if (detail === 0) {
    slab(out, wall, 'wall', 0, L, LOW, CORNICE, -13.2, 0, white);
    for (const u of bays) {
      panel(out, wall, u, w, FLOOR + 0.8, 6.1, 0.05);
      panel(out, wall, u, w, 8.7, 11.5, 0.05);
    }
  } else {
    slab(out, wall, 'base', 0, L, LOW, FLOOR, -3.2, 0, rubble, granitePale);
    const open = (y0, y1, arch) => bays.map((u) => ({ u, w, y0, y1, arch }));
    const steps = [0, 6, 8, 14][detail];
    band(out, wall, 0, L, FLOOR, 7.1, open(FLOOR + 0.02, 6.45, true), 0.5, white, steps);
    band(out, wall, 0, L, 7.1, CORNICE - 0.3, open(7.68, 11.5, false), 0.5, white, steps);
    // the gallery behind: floor, ceiling and the inner wall with its doors
    slab(out, wall, 'wall', 0.1, L - 0.1, 7.0, 7.5, -2.9, -0.45, shade);
    slab(out, wall, 'wall', 0.1, L - 0.1, 11.9, 12.2, -2.9, -0.45, shade);
    slab(out, wall, 'wall', 0, L, LOW, CORNICE, -13.2, -2.8, shade);
    slab(out, wall, 'wall', L - 0.4, L, FLOOR - 0.05, CORNICE - 0.1, -2.9, -0.05, white);
    for (const u of bays) {
      panel(out, wall, u - 0.2, 1.5, FLOOR + 0.05, 4.7, -2.76);
      panel(out, wall, u - 0.2, 1.5, 7.55, 10.5, -2.76);
      balustrade(out, wall, u - w / 2, u + w / 2, FLOOR + 0.02, 3.02, -0.25, detail, 0.3);
      fretwork(out, wall, u, w, detail);
    }
    for (const u of [0.55, 4.3, 8.2, 12.1, 16]) {
      const half = u > 15 ? 0.28 : 0.24;
      slab(out, wall, 'trim', u - half, u + half, LOW, CORNICE - 0.6, -0.02, 0.13, white);
    }
    if (detail > 1)
      for (const u of bays)
        slab(out, wall, 'trim', u - 1.5, u + 1.5, 11.72, 11.9, -0.02, 0.12, white);
  }
  cornice(out, wall, 0, L + 0.42, CORNICE, detail);
  const deck = CORNICE + 0.2;
  balustrade(out, wall, 0.4, L - 0.2, deck, RAIL, -0.15, detail);
  if (detail > 0)
    for (const u of [4.3, 8.2, 12.1, 16, L - 0.25])
      slab(out, wall, 'trim', u - 0.3, u + 0.3, deck, RAIL + 0.25, -0.42, 0.12, white);
  // gable end and back with plain shuttered windows
  const back = side > 0 ? -10.8 : -10.4;
  const end = plane([outer, FRONT], [outer, back], [side, 0]);
  const stub = [side > 0 ? -7.7 : -30.4, outer].sort((a, b) => a - b);
  box(out, 'wall', stub[0], stub[1], LOW, CORNICE, back, -5.6, white, flat);
  cornice(out, end, -0.42, end.length + 0.3, CORNICE, detail);
  const rear = plane([stub[0], back], [stub[1], back], [0, -1]);
  cornice(out, rear, -0.3, rear.length + 0.3, CORNICE, detail);
  const flank = plane(
    [side > 0 ? stub[0] : stub[1], back],
    [side > 0 ? stub[0] : stub[1], -5.7],
    [-side, 0],
  );
  cornice(out, flank, -0.3, flank.length, CORNICE, detail);
  const windows = (p, list) => {
    for (const u of list)
      for (const [y0, y1] of [
        [3.1, 5.6],
        [8.4, 11.1],
      ]) {
        if (detail > 1) slab(out, p, 'trim', u - 0.85, u + 0.85, y0 - 0.16, y0, -0.02, 0.14, white);
        panel(out, p, u, 1.4, y0, y1, 0.05);
        if (detail > 1) slab(out, p, 'trim', u - 0.85, u + 0.85, y1, y1 + 0.16, -0.02, 0.1, white);
      }
  };
  const row = (n, l) => Array.from({ length: n }, (_, i) => (l * (i + 0.5)) / n);
  windows(end, row(4, end.length).slice(detail ? 1 : 0));
  windows(rear, row(3, rear.length));
}

function middle(out, detail) {
  const wall = plane([C + HALF, MID], [C - HALF, MID], [0, 1]);
  const L = wall.length;
  const bays = [HALF - 4.1, HALF, HALF + 4.1];
  const w = 2.75;
  const top = 15.45;
  if (detail === 0) {
    slab(out, wall, 'wall', 0, L, LOW, top, -16.4, 0, white, flat);
    for (const u of bays) {
      panel(out, wall, u, w, FLOOR, 6.3, 0.05);
      panel(out, wall, u, w, 8.8, 11.5, 0.05);
    }
  } else {
    slab(out, wall, 'base', 0.1, L - 0.1, LOW, FLOOR, -3.5, 0, rubble, granitePale);
    const open = (y0, y1, arch) => bays.map((u) => ({ u, w, y0, y1, arch }));
    const steps = [0, 6, 10, 18][detail];
    band(out, wall, 0, L, FLOOR, 7.1, open(FLOOR + 0.02, 6.72, true), 0.5, white, steps);
    band(out, wall, 0, L, 7.1, top - 0.3, open(7.68, 11.5, false), 0.5, white, steps);
    slab(out, wall, 'wall', 0.1, L - 0.1, 7.0, 7.5, -3.4, -0.45, shade);
    slab(out, wall, 'wall', 0.1, L - 0.1, 11.95, 12.3, -3.4, -0.45, shade);
    slab(out, wall, 'wall', 0, L, LOW, top, -16.4, -3.3, shade, flat);
    for (const u of [0, L]) {
      const [a, b] = u ? [L - 0.4, L] : [0, 0.4];
      slab(out, wall, 'wall', a, b, LOW, top - 0.1, -3.4, -0.05, white);
    }
    for (const [i, u] of bays.entries()) {
      fretwork(out, wall, u, w, detail);
      const shift = [-0.75, 0, 0.75][i];
      if (i !== 1) panel(out, wall, u + shift, 1.1, FLOOR + 0.05, 4.8, -3.26);
      panel(out, wall, u + shift, i === 1 ? 2.6 : 1.1, 7.55, i === 1 ? 10.9 : 10.3, -3.26);
    }
    // the black and gold door under its round head
    const n = detail > 1 ? 12 : 6;
    const r = 1.12;
    const head = Array.from({ length: n + 1 }, (_, i) => {
      const t = (Math.PI * i) / n;
      return wall.at(HALF + r * Math.cos(t), 4.75 + r * Math.sin(t), -3.24);
    });
    const door = [wall.at(HALF - r, FLOOR, -3.24), wall.at(HALF + r, FLOOR, -3.24), ...head];
    face(out, 'sign', door, black, wall.n);
    if (detail > 1) {
      for (const y of [2.55, 4.55, 4.95])
        slab(out, wall, 'sign', HALF - 0.95, HALF + 0.95, y, y + 0.08, -3.26, -3.19, gold);
      slab(out, wall, 'sign', HALF - 0.2, HALF + 0.2, 5.15, 5.65, -3.26, -3.19, gold);
    }
    for (const u of [0.75, 5.5, 9.6, L - 0.75]) {
      const h = u < 1 || u > 14 ? 0.62 : 0.24;
      slab(out, wall, 'trim', u - h, u + h, LOW, 12.5, -0.02, 0.14, white);
    }
    slab(out, wall, 'trim', 0, L, 12.5, 12.72, -0.02, 0.2, white);
    if (detail > 1)
      for (const u of bays)
        slab(out, wall, 'trim', u - 1.65, u + 1.65, 11.75, 11.95, -0.02, 0.13, white);
    plate(out, wall, 'MUSEUM', bays[0], 13.42, 2.85, 0.68, 0.02, detail);
    plate(out, wall, 'NATIONAL', bays[1], 13.42, 2.85, 0.68, 0.02, detail);
    plate(out, wall, 'MUSEE', bays[2], 13.42, 2.85, 0.68, 0.02, detail);
    for (const u of [0.85, L - 0.85])
      plate(out, wall, u < 1 ? 'NM' : 'MN', u, 13.4, 0.74, 1.1, 0.02, 1);
  }
  // cornice round the raised part, its balustrade and the stepped gable with the year
  const west = plane([C + HALF, MID], [C + HALF, -5.6], [1, 0]);
  const east = plane([C - HALF, MID], [C - HALF, -5.6], [-1, 0]);
  const rear = plane([C - HALF, -5.6], [C + HALF, -5.6], [0, -1]);
  for (const p of [wall, west, east, rear]) cornice(out, p, -0.42, p.length + 0.42, top, detail);
  const deck = top + 0.2;
  for (const p of [wall, west, east, rear])
    balustrade(out, p, 0.3, p.length - 0.3, deck, 16.5, -0.2, detail);
  for (const u of [0.28, L - 0.28])
    for (const d of [-0.28, -16.1])
      slab(out, wall, 'trim', u - 0.36, u + 0.36, deck, 16.72, d - 0.3, d + 0.3, white);
  const gable = [
    [3.55, 16.75],
    [2.9, 17.05],
    [2.25, 17.35],
  ];
  for (const [h, y] of gable)
    slab(out, wall, 'trim', HALF - h, HALF + h, deck, y, -0.42 + h * 0.02, 0.12 - h * 0.02, white);
  const crown = (d) =>
    [
      [-1.6, 17.3],
      [1.6, 17.3],
      [1.1, 17.6],
      [-1.1, 17.6],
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
  if (detail > 0)
    slab(out, wall, 'sign', HALF - 0.05, HALF + 0.05, 17.5, 19.9, -0.75, -0.65, shade);
  if (detail > 0)
    for (const u of [2.6, 7.55, 12.5])
      for (const [y0, y1] of [
        [3.1, 5.6],
        [8.4, 11.1],
      ])
        panel(out, rear, u, 1.4, y0, y1, 0.05);
  if (detail > 0) plate(out, wall, '1930', HALF, 16.75, 1.9, 0.62, 0.12, detail);
  // steps between white cheek walls
  const count = [3, 5, 13, 13][detail];
  for (let i = 0; i < count; i++) {
    const y = (FLOOR * (count - i)) / count - (i ? 0 : 0.01);
    const d0 = i ? (3.9 * i) / count - 0.02 : -0.3;
    slab(
      out,
      wall,
      'base',
      HALF - 6.1,
      HALF + 6.1,
      i ? -0.6 : LOW,
      y,
      d0,
      (3.9 * (i + 1)) / count,
      granite,
      granitePale,
    );
  }
  for (const s of [-1, 1]) {
    const [a, b2] = [HALF + s * 6.1, HALF + s * 7.4].sort((p, q) => p - q);
    slab(out, wall, 'trim', a, b2, LOW, FLOOR + 0.02, -0.1, 1.6, white);
    slab(out, wall, 'trim', a, b2, LOW, 1.1, 1.58, 3.7, white);
  }
  if (detail > 1) {
    // two bronze figures at the head of the steps
    for (const u of [HALF - 2.05, HALF + 2.05]) {
      slab(out, wall, 'sign', u - 0.28, u + 0.28, FLOOR, FLOOR + 0.18, 0.15, 0.7, black);
      slab(out, wall, 'sign', u - 0.2, u + 0.2, FLOOR + 0.16, FLOOR + 0.85, 0.28, 0.56, black);
      slab(out, wall, 'sign', u - 0.28, u + 0.28, FLOOR + 0.84, FLOOR + 1.4, 0.26, 0.58, black);
      slab(out, wall, 'sign', u - 0.13, u + 0.13, FLOOR + 1.39, FLOOR + 1.72, 0.3, 0.55, black);
    }
  }
}
/** The narrow back range that the map shows northwest of the palace. */
function range(out, detail) {
  const [x0, x1, z0, z1] = [WEST - 0.1, 44.1, -8.7, -2.5];
  box(out, 'wall', x0, x1, LOW, 10.4, z0, z1, white, flat);
  const front = plane([x0, z1], [x1, z1], [0, 1]);
  const back = plane([x0, z0], [x1, z0], [0, -1]);
  const end = plane([x1, z1], [x1, z0], [1, 0]);
  for (const p of [front, back, end]) {
    slab(out, p, 'trim', 0, p.length, 10.1, 10.42, -0.2, 0.36, white);
    const n = p === end ? 2 : [6, 9, 9, 9][detail];
    for (let i = 0; i < n; i++) {
      const u = (p.length * (i + 0.5)) / n;
      if (p === back && u < 6.2) continue;
      for (const [y0, y1] of [
        [2.9, 5],
        [6.9, 9],
      ]) {
        panel(out, p, u, 1.5, y0, y1, 0.05);
        if (detail > 1) slab(out, p, 'trim', u - 0.9, u + 0.9, y0 - 0.16, y0, -0.02, 0.14, white);
      }
    }
  }
  box(out, 'wall', x0, 13.6, LOW, 10.05, -5.2, -2.4, white, flat);
  hip(out, x0 - 0.1, x1 + 0.4, z0 - 0.4, z1 + 0.4, 10.42, 1.75);
}
function build(out, detail) {
  for (const side of [-1, 1]) wing(out, side, detail);
  middle(out, detail);
  range(out, detail);
  const y = CORNICE + 0.12;
  hip(out, EAST + 0.6, C - HALF, -5.2, FRONT - 0.7, y, 2.8);
  hip(out, C + HALF, WEST - 0.6, -5.2, FRONT - 0.7, y, 2.8);
  hip(out, EAST + 0.5, -30.8, -10, 1, y, 2.6);
  hip(out, -7.3, WEST - 0.5, -10.4, 1, y, 2.6);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
