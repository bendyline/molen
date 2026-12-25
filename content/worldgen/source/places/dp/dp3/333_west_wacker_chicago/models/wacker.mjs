/** 333 West Wacker: a curved green curtain wall in front of a taller flat slab, on a stepped banded stone base. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.25, roughness: 0.32 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.31, roughness: 0.48 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.89 },
  marble: { slot: 'trim', graph: 'stone_marble', metallic: 0.02, roughness: 0.62 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.86 },
};

const vision = ['6fa3a8', '79adb1', '689ca2', '74a9ac'].map(rgb);
const spandrel = rgb('4f838a');
const line = rgb('c3d2d1');
const brown = rgb('6f6a5e');
const dark = rgb('24383a');
const granite = rgb('a3a3a8');
const green = rgb('3b4d49');
const roofTint = rgb('8b8f8c');

// The mapped plan: two street sides at a right angle, its corner cut off, and the river curve.
const west = [-46.49, 5.25],
  east = [47.82, 5.5];
const cutWest = [-18.63, -22.53],
  cutEast = [20.04, -22.67];
const radius = 100.1;
const curve = (x) => 17.17 - radius + Math.sqrt(radius * radius - (x - 0.55) ** 2);
const chord = (x) => west[1] + ((east[1] - west[1]) * (x - west[0])) / (east[0] - west[0]);
const height = 148.6;
const base = 11.5;
const floor = (142 - base) / 31;
const level = (k) => base + floor * k;
// Top of the curved wall; its ends stop six floors lower and show the flat slab behind.
const curveTop = level(31),
  shoulder = level(25),
  notchFoot = level(3);
const inner = [-40, 41.4];
const notch = [
  [-3.6, -22.58],
  [0.7, -14.4],
  [5, -22.62],
];
const footing = -2.4;

function face(out, slot, points, tint, toward) {
  let p = points,
    n = normalFor(p[0], p[1], p[2]);
  if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = p.toReversed();
    n = normalFor(p[0], p[1], p[2]);
  }
  if (p.length === 4) return quad(out, slot, p, n, tint);
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    n,
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}
function cap(out, slot, ring, y, tint, up = 1) {
  const p = ring.map(([x, z]) => [x, y, z]);
  for (let i = 1; i < p.length - 1; i++) face(out, slot, [p[0], p[i], p[i + 1]], tint, [0, up, 0]);
}
/** Outward direction of a wall that runs west to east along the river, or back along the streets. */
const outward = (a, b) => {
  const h = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(a[1] - b[1]) / h, (b[0] - a[0]) / h];
};
function strip(out, slot, a, b, y, Y, tint, proud = 0) {
  const [u, v] = outward(a, b),
    [ax, az, bx, bz] = [a[0] + u * proud, a[1] + v * proud, b[0] + u * proud, b[1] + v * proud];
  face(
    out,
    slot,
    [
      [ax, y, az],
      [bx, y, bz],
      [bx, Y, bz],
      [ax, Y, az],
    ],
    tint,
    [u, 0, v],
  );
}

/** Curtain wall between two heights: a light window strip and a darker sill strip on every floor. */
function curtain(out, a, b, low, high, tier, shade = 0) {
  const each = [4, 2, 1, 1][tier];
  for (let k = 0; k < 40; k += each) {
    const y = Math.max(low, level(k)),
      Y = Math.min(high, level(k + each));
    if (Y - y < 0.05) continue;
    const middle = Math.max(y, Y - floor * each * 0.36);
    if (middle - y > 0.05) strip(out, 'glass', a, b, y, middle, vision[(shade + Math.floor(k / each)) % 4]);
    if (Y > middle) strip(out, 'glass', a, b, middle, Y, spandrel);
    if (tier > 1) {
      strip(out, 'steel', a, b, Y - 0.09, Y + 0.09, line, 0.1);
      if (tier > 2) strip(out, 'steel', a, b, middle - 0.06, middle + 0.06, line, 0.1);
    }
  }
  if (tier < 2) return;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.round(length / (tier > 2 ? 1.55 : 3.1)));
  for (let i = 0; i < count; i++) {
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const t = (i + 0.5) / count,
      w = 0.045 / length;
    strip(out, 'steel', at(t - w), at(t + w), low, high, line, 0.05);
  }
}

const nodes = (from, to, count) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / count;
    return [x, curve(x)];
  });

function tower(out, tier) {
  const n = [6, 12, 20, 30][tier];
  const middle = nodes(...inner, n);
  const left = [west, ...(tier > 1 ? [[-43.2, curve(-43.2)]] : []), middle[0]];
  const right = [middle.at(-1), ...(tier > 1 ? [[44.6, curve(44.6)]] : []), east];
  const run = (points, low, high, shade = 0) => {
    for (let i = 1; i < points.length; i++) curtain(out, points[i - 1], points[i], low, high, tier, shade);
  };
  run(left, base, shoulder);
  run(right, base, shoulder);
  run(middle, base, curveTop);
  // The flat slab stands free at both shoulders and above the curve.
  const a = [inner[0], chord(inner[0])],
    b = [inner[1], chord(inner[1])];
  run([west, a], shoulder, height, 1);
  run([b, east], shoulder, height, 1);
  run([a, b], curveTop, height, 1);
  run([a, middle[0]], shoulder, curveTop, 2);
  run([middle.at(-1), b], shoulder, curveTop, 2);
  cap(out, 'roof', [a, ...left], shoulder, roofTint);
  cap(out, 'roof', [b, ...right], shoulder, roofTint);
  cap(out, 'roof', [a, ...middle, b], curveTop, roofTint);
  // Street sides and the cut corner with its deep notch.
  run([east, cutEast], base, height, 1);
  run([cutWest, west], base, height, 1);
  run([cutEast, cutWest], base, notchFoot, 2);
  run([cutEast, notch[2], notch[1], notch[0], cutWest], notchFoot, height, 2);
  cap(out, 'roof', notch, notchFoot, roofTint);
  // Bronze louver floor and roof behind a low parapet.
  if (tier) {
    for (const [p, q] of [
      [east, cutEast],
      [cutEast, notch[2]],
      [notch[0], cutWest],
      [cutWest, west],
    ])
      strip(out, 'steel', p, q, level(28) + 0.2, level(29) - 0.4, brown, 0.16);
  }
  parapet(out, tier);
  const top = height - 1.1;
  for (const ring of [
    [west, notch[1], cutWest],
    [cutWest, notch[1], notch[0]],
    [west, east, notch[1]],
    [east, cutEast, notch[1]],
    [cutEast, notch[2], notch[1]],
  ])
    cap(out, 'roof', ring, top, roofTint);
  if (tier) box(out, 'roof', [-14, top, -9], [17, height - 0.2, 1], brown);
}

/** The ring of plan points moved outward by `by` (inward when negative), its corners mitred. */
function offset(ring, by) {
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      [u, v] = outward(a, b);
    return [u, v, a[0] * u + a[1] * v + by];
  });
  return ring.map((_, i) => {
    const [a, b, c] = lines[(i + ring.length - 1) % ring.length],
      [d, e, f] = lines[i],
      det = a * e - b * d;
    return [(c * e - b * f) / det, (a * f - c * d) / det];
  });
}
/** Inner side and coping of the parapet, so that it has a back when seen across the roof. */
function parapet(out, tier) {
  const ring = [west, east, cutEast, notch[2], notch[1], notch[0], cutWest];
  const rim = height + (tier > 1 ? 0.09 : 0);
  const outer = offset(ring, tier > 1 ? 0.1 : 0),
    inside = offset(ring, -0.35);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    strip(out, 'roof', inside[j], inside[i], height - 1.1, rim, roofTint);
    const at = ([x, z]) => [x, rim, z];
    face(out, 'roof', [at(outer[i]), at(outer[j]), at(inside[j]), at(inside[i])], roofTint, [0, 1, 0]);
  }
}

/** Stone base: courses of grey granite with dark green marble lines. It steps up toward the two sharp ends. */
function podium(out, tier) {
  const proud = 0.35;
  const made = [];
  const course = (a, b, low, high) => {
    made.push({ a, b, low, high });
    strip(out, 'granite', a, b, low, high, granite, proud);
    const [u, v] = outward(a, b);
    face(
      out,
      'granite',
      [
        [a[0], high, a[1]],
        [b[0], high, b[1]],
        [b[0] + u * proud, high, b[1] + v * proud],
        [a[0] + u * proud, high, a[1] + v * proud],
      ],
      granite,
      [0, 1, 0],
    );
    if (low > footing)
      face(
        out,
        'granite',
        [
          [a[0], low, a[1]],
          [b[0], low, b[1]],
          [b[0] + u * proud, low, b[1] + v * proud],
          [a[0] + u * proud, low, a[1] + v * proud],
        ],
        granite,
        [0, -1, 0],
      );
    bands(a, b, low, high, proud + 0.05);
  };
  const bands = (a, b, low, high, by) => {
    if (!tier) return;
    for (let y = 1.5; y < high - 0.4; y += 2.05)
      if (y > low) strip(out, 'marble', a, b, y, y + 0.42, green, by);
  };
  /** Closes the wedge between two neighboring courses, and the end of a course that has no neighbor. */
  const joints = () => {
    const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
    const seen = [];
    for (const { a: at } of made) {
      if (seen.some((p) => same(p, at))) continue;
      seen.push(at);
      const before = made.filter((c) => same(c.b, at)),
        after = made.filter((c) => same(c.a, at));
      const heights = [...new Set([...before, ...after].flatMap((c) => [c.low, c.high]))].sort((x, y) => x - y);
      const end = (list, by) => {
        const [u, v] = outward(list[0].a, list[0].b);
        return [at[0] + u * by, at[1] + v * by];
      };
      for (let i = 1; i < heights.length; i++) {
        const [low, high] = [heights[i - 1], heights[i]],
          middle = (low + high) / 2;
        const [m, n] = [before, after].map((list) => list.some((c) => c.low < middle && c.high > middle));
        if (m && n) {
          const [p, q] = [end(before, proud), end(after, proud)];
          if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.004) continue;
          strip(out, 'granite', p, q, low, high, granite);
          bands(end(before, proud + 0.05), end(after, proud + 0.05), low, high, 0);
          for (const [y, up] of [
            [high, 1],
            [low, -1],
          ])
            if (y > footing) cap(out, 'granite', [at, p, q], y, granite, up);
        } else if (m || n) {
          const p = end(m ? before : after, proud),
            along = m ? before[0] : after[0];
          const s = m ? 1 : -1;
          face(
            out,
            'granite',
            [
              [at[0], low, at[1]],
              [p[0], low, p[1]],
              [p[0], high, p[1]],
              [at[0], high, at[1]],
            ],
            granite,
            [s * (along.b[0] - along.a[0]), 0, s * (along.b[1] - along.a[1])],
          );
        }
      }
    }
  };
  const recess = (points, back, high) => {
    // Dark lobby glass set back behind an opening in the stone.
    const [a, b] = [points[0], points.at(-1)],
      [u, v] = outward(a, b),
      A = [a[0] - u * back, a[1] - v * back],
      E = [b[0] - u * back, b[1] - v * back];
    strip(out, 'granite', A, E, footing, 0.15, granite);
    strip(out, 'glass', A, E, 0.15, high, dark);
    strip(out, 'marble', a, A, footing, high, green);
    strip(out, 'marble', E, b, footing, high, green);
    cap(out, 'granite', [A, ...points, E], high, granite, -1);
    cap(out, 'granite', [A, ...points, E], 0.15, granite);
    for (let i = 1; i < points.length; i++) course(points[i - 1], points[i], footing, 0.15);
  };
  const xs = [west[0], -42.4, -38, -30, -21, -12, -4.5, 3, 12, 21, 30, 38, 43.2, east[0]];
  const p = xs.map((x) => [x, curve(x)]);
  p[0] = west;
  p[xs.length - 1] = east;
  for (let i = 1; i < p.length; i++) {
    const x = Math.abs((xs[i] + xs[i - 1]) / 2);
    const high = x > 36 ? base + 4.1 : x > 29 ? base + 2.05 : base;
    const open = i === 1 || i === xs.length - 1 ? 7 : i === 6 || i === 7 ? 6.2 : footing;
    course(p[i - 1], p[i], open, high);
  }
  recess([p[5], p[6], p[7]], 3.2, 6.2);
  // Open corners under both sharp ends, each with one stout column.
  for (const [tip, along, street] of [
    [west, p[1], cutWest],
    [east, p[xs.length - 2], cutEast],
  ]) {
    const h = Math.hypot(street[0] - tip[0], street[1] - tip[1]),
      back = [tip[0] + ((street[0] - tip[0]) * 5.6) / h, tip[1] + ((street[1] - tip[1]) * 5.6) / h];
    const wall = tip === west ? [back, along] : [along, back];
    // This wall looks toward the sharp end.
    const n = [tip[0] - (back[0] + along[0]) / 2, 0, tip[1] - (back[1] + along[1]) / 2];
    face(
      out,
      'marble',
      [
        [wall[0][0], footing, wall[0][1]],
        [wall[1][0], footing, wall[1][1]],
        [wall[1][0], 7, wall[1][1]],
        [wall[0][0], 7, wall[0][1]],
      ],
      green,
      n,
    );
    cap(out, 'granite', [tip, along, back], 7, granite, -1);
    cap(out, 'granite', [tip, along, back], 0.15, granite);
    strip(out, 'granite', ...(tip === west ? [tip, along] : [along, tip]), footing, 0.15, granite);
    strip(out, 'granite', ...(tip === west ? [back, tip] : [tip, back]), footing, 0.15, granite);
    column(out, [(tip[0] * 2 + along[0] + back[0]) / 4, (tip[1] * 2 + along[1] + back[1]) / 4], 7, tier);
    course(...(tip === west ? [back, tip] : [tip, back]), 7, base + 4.1);
    const mid = tip === west ? cutWest : cutEast;
    course(...(tip === west ? [mid, back] : [back, mid]), footing, base + 2.05);
  }
  for (const x of [-8.6, -0.4]) column(out, [x, curve(x) - 0.9], 6.2, tier);
  // City entrance in the cut corner.
  const door = [
    [5.6, -22.62],
    [-4.2, -22.58],
  ];
  course(cutEast, door[0], footing, base);
  course(door[1], cutWest, footing, base);
  course(door[0], door[1], 5.8, base);
  recess(door, 2.4, 5.8);
  joints();
  if (!tier) return;
  // Round vents in square marble panels near the ends.
  for (const x of [-35.4, 35.4]) {
    const a = [x - 2.2, curve(x - 2.2)],
      b = [x + 2.2, curve(x + 2.2)];
    strip(out, 'marble', a, b, 2.3, 6.9, green, 0.5);
    const [u, v] = outward(a, b),
      n = [6, 10, 14, 18][tier];
    const at = (i) => {
      const t = (2 * Math.PI * i) / n,
        s = Math.cos(t) * 1.7;
      return [x + v * s + u * 0.58, 4.6 + 1.7 * Math.sin(t), curve(x) - u * s + v * 0.58];
    };
    for (let i = 0; i < n; i++)
      face(out, 'steel', [[x + u * 0.58, 4.6, curve(x) + v * 0.58], at(i), at(i + 1)], line, [u, 0, v]);
  }
}
/** Octagonal column of dark green marble. */
function column(out, [x, z], high, tier) {
  const n = tier ? 8 : 4,
    r = 0.95;
  const at = (i, y) => [
    x + r * Math.cos((2 * Math.PI * (i + 0.5)) / n),
    y,
    z + r * Math.sin((2 * Math.PI * (i + 0.5)) / n),
  ];
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * (i + 1)) / n;
    face(out, 'marble', [at(i, 0), at(i + 1, 0), at(i + 1, high), at(i, high)], green, [Math.cos(t), 0, Math.sin(t)]);
  }
}

function build(out, tier) {
  podium(out, tier);
  tower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
