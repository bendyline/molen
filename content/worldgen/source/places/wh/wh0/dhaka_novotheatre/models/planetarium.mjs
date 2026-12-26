/**
 * The Dhaka Novotheatre: a pale blue lattice dome behind a steel space-frame ring, between two
 * angled halls with white triangular porticos of seven clad columns each, above a fan of stairs.
 * Sizes in metres; y = 0 is the brick forecourt, the origin is the middle of the dome and +Z is
 * the entrance side. Front parts were fitted to open photographs, see
 * reference-rights/open-review.md. The rear follows the mapped outline.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  panels: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  blue: { slot: 'roof', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Window glass, door leaves and basin water',
    roughness: 0.3,
    metallic: 0.08,
  },
};
const white = rgb('e6e6e1');
const wall = rgb('949ca0');
const tower = rgb('82909a');
const base = rgb('97a0a5');
const joint = rgb('6d767c');
const clad = rgb('b9b9b5');
const cladJoint = rgb('5c5e5f');
const pane = rgb('2c4654');
const mullion = rgb('7d8f98');
const door = rgb('26333b');
const steel = rgb('b9c3c5');
const domeRib = rgb('6f8798');
const domeNode = rgb('93a5b1');
const domeTones = ['8fb0ca', '8aabc6', '94b4cc', '86a8c4', '90afc8'].map(rgb);
const tread = rgb('c5c0ae');
const riser = rgb('aaa593');
const strip = rgb('2f3133');
const parapet = rgb('b3b0a6');
const rim = rgb('c1bcb0');
const water = rgb('3f5552');
const deck = rgb('a5a8a6');
const tile = rgb('b39a7d');

function face(out, slot, points, color) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}

/**
 * Emits a closed body whose faces run one way round, turned so that they look outward. `color` is
 * one tint or a list with one for each face.
 */
function body(out, slot, faces, color) {
  let volume = 0;
  for (const p of faces)
    for (let i = 2; i < p.length; i++) {
      const [a, b, c] = [p[0], p[i - 1], p[i]];
      volume +=
        a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
  faces.forEach((p, i) =>
    face(out, slot, volume > 0 ? p : p.toReversed(), Array.isArray(color[0]) ? color[i] : color),
  );
}

function triangles(ring) {
  const flat = earcut(ring.flat());
  const list = [];
  for (let i = 0; i < flat.length; i += 3) {
    const [a, b, c] = flat.slice(i, i + 3);
    const turn =
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) -
      (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
    // Points on one straight wall give slivers without area.
    if (Math.abs(turn) > 1e-3) list.push(turn < 0 ? [a, c, b] : [a, b, c]);
  }
  return list;
}
const area = (ring) =>
  ring.reduce((sum, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    return sum + a * d - b * c;
  }, 0);

/** Pushes a flat outline from one depth to another; `at(a, b, depth)` places its points. */
function extrude(out, slot, outline, at, from, to, color, top = color) {
  const ring = area(outline) > 0 ? outline : outline.toReversed();
  const near = ring.map(([a, b]) => at(a, b, from));
  const far = ring.map(([a, b]) => at(a, b, to));
  const faces = ring.map((_, i) => {
    const k = (i + 1) % ring.length;
    return [near[i], near[k], far[k], far[i]];
  });
  const tints = faces.map(() => color);
  for (const [a, b, c] of triangles(ring)) {
    faces.push([near[c], near[b], near[a]], [far[a], far[b], far[c]]);
    tints.push(color, top);
  }
  body(out, slot, faces, tints);
}
const upright = (x, z, y) => [x, y, z];

/** A plan outline that runs with its outside on the left, so that offsets grow outward. */
const outline = (ring) => (area(ring) < 0 ? ring : ring.toReversed());

function offset(ring, d) {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const normal = (s, t) => {
      const [x, z] = [t[0] - s[0], t[1] - s[1]];
      const l = Math.hypot(x, z);
      return [-z / l, x / l];
    };
    const [n, m] = [normal(a, p), normal(p, b)];
    const k = d / (1 + n[0] * m[0] + n[1] * m[1]);
    return [p[0] + (n[0] + m[0]) * k, p[1] + (n[1] + m[1]) * k];
  });
}

const slab = (out, slot, ring, y0, y1, color, top) =>
  extrude(out, slot, ring, upright, y0, y1, color, top);

function block(out, slot, lo, hi, color) {
  slab(
    out,
    slot,
    [
      [lo[0], lo[2]],
      [hi[0], lo[2]],
      [hi[0], hi[2]],
      [lo[0], hi[2]],
    ],
    lo[1],
    hi[1],
    color,
  );
}

/** Oval rings [x, y, z, half width, half depth] stacked upward and closed at both ends. */
function turned(out, slot, rings, sides, color, shift = 0) {
  const rows = rings.map(([x, y, z, a, b = a]) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * (i + shift)) / sides;
      return [x + a * Math.sin(t), y, z + b * Math.cos(t)];
    }),
  );
  const faces = [];
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      faces.push([rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]]);
    }
  for (let i = 2; i < sides; i++) {
    faces.push([rows[0][0], rows[0][i], rows[0][i - 1]]);
    faces.push([rows.at(-1)[0], rows.at(-1)[i - 1], rows.at(-1)[i]]);
  }
  body(out, slot, faces, color);
}

/** A bar with three or four sides between two points. */
function bar(out, slot, a, b, size, color, sides = 4) {
  const d = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...d);
  const w = d.map((v) => v / length);
  const ref = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const x = cross(w, ref);
  const m = Math.hypot(...x);
  const s = x.map((v) => (v / m) * (size / 2));
  const t = cross(w, s);
  const ring = (c) =>
    Array.from({ length: sides }, (_, i) => {
      const t0 = (2 * Math.PI * (i + 0.5)) / sides;
      const [m0, m1] = [Math.SQRT2 * Math.cos(t0), Math.SQRT2 * Math.sin(t0)];
      return c.map((v, k) => v + m0 * s[k] + m1 * t[k]);
    });
  const [p, q] = [ring(a), ring(b)];
  body(
    out,
    slot,
    [
      p.toReversed(),
      q,
      ...p.map((_, i) => [p[i], p[(i + 1) % sides], q[(i + 1) % sides], q[i]]),
    ],
    color,
  );
}
const relief = (out, slot, at, ring, d0, d1, color) =>
  extrude(out, slot, ring, (u, y, d) => at(u, y, d), d0, d1, color);

/** A closed body turned about the middle of the dome: a (radius, height) outline between angles. */
function sweep(out, slot, profile, from, to, steps, color) {
  const ring = area(profile) > 0 ? profile : profile.toReversed();
  const tint = area(profile) > 0 ? color : (i) => color(ring.length - 2 - i);
  const rows = Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return ring.map(([r, y]) => [r * Math.sin(a), y, r * Math.cos(a)]);
  });
  const faces = [];
  const colors = [];
  for (let j = 1; j < rows.length; j++)
    ring.forEach((_, i) => {
      const k = (i + 1) % ring.length;
      faces.push([rows[j - 1][i], rows[j - 1][k], rows[j][k], rows[j][i]]);
      colors.push(typeof color === 'function' ? tint(i) : color);
    });
  for (const [a, b, c] of triangles(ring)) {
    const first = rows[0];
    const last = rows.at(-1);
    faces.push([first[c], first[b], first[a]], [last[a], last[b], last[c]]);
    colors.push(...Array(2).fill(typeof color === 'function' ? tint(-1) : color));
  }
  body(out, slot, faces, colors);
}

const zero = -3.9;
const terraceY = 2.4;
const roofY = 12.9;
const parapetY = 14;
const add = ([x, z], [a, b], k) => [x + a * k, z + b * k];
/** A wall seen from its corner: `at(distance from the corner, height, distance outward)`. */
function plane(corner, end, outside) {
  const length = Math.hypot(end[0] - corner[0], end[1] - corner[1]);
  const e = [(end[0] - corner[0]) / length, (end[1] - corner[1]) / length];
  let n = [e[1], -e[0]];
  if (n[0] * (outside[0] - corner[0]) + n[1] * (outside[1] - corner[1]) < 0) n = [-n[0], -n[1]];
  const at = (u, y, d = 0) => [
    corner[0] + e[0] * u + n[0] * d,
    y,
    corner[1] + e[1] * u + n[1] * d,
  ];
  return { at, e, n, length, plan: (u, d) => [at(u, 0, d)[0], at(u, 0, d)[2]] };
}
/** A thin flat strip on such a wall, facing outward. */
function stripe(out, slot, { at, n }, u0, u1, y0, y1, d, color) {
  const p = [at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d)];
  const m = normalFor(p[0], p[1], p[2]);
  face(out, slot, m[0] * n[0] + m[2] * n[1] > 0 ? p : p.toReversed(), color);
}

const wings = [
  { tip: [-41.35, 36.8], inner: [-17.6, 13.4], corner: [-40.85, 26.5], join: [-21.2, 7.13] },
  { tip: [42.7, 36.5], inner: [17.4, 12.3], corner: [42.2, 26.4], join: [22.1, 7.1] },
].map((w) => {
  const s = Math.sign(w.tip[0]);
  const edge = plane(w.tip, w.inner, [0, 60]);
  const front = plane(w.corner, w.join, w.tip);
  const side = plane(w.corner, [w.corner[0] - s * 0.15, 3.4], [s * 90, 10]);
  return { ...w, s, edge, front, side };
});
const [east, west] = wings;

/** Lower edges of the grey cladding over the glass: [end along the wall, height]. */
const frontSteps = [
  [7.7, 12.95],
  [14.1, 10.1],
  [21.7, 7.4],
  [26.5, 4.65],
];
const sideSteps = [
  [5, 12.95],
  [10, 10.4],
  [15.5, 7.7],
  [20, 5.3],
];
const sill = 2.95;
/** Two broad steps in place of four. */
const farSteps = ([a, b, , d]) => [
  [a[0], a[1]],
  [d[0], (b[1] + d[1]) / 2],
];

function halls(out, q) {
  // One roof level behind white parapets; the front edge between the halls ends inside the dome.
  const rear = [
    [39.9, -29.46],
    [34.96, -33.34],
    [18, -32.66],
    [-16.26, -33.1],
    [-33.47, -32.97],
    [-38.12, -29.45],
  ];
  const plan = [
    east.corner,
    east.front.plan(37.5, 0),
    west.front.plan(37.5, 0),
    west.corner,
    west.side.plan(23.1, 0),
    [40, -5],
    ...rear,
    [-38.6, -5],
    east.side.plan(23.1, 0),
  ];
  slab(out, 'concrete', plan, zero, roofY, wall);
  if (q.far) slab(out, 'roof', plan, roofY, parapetY, white, deck);
  else slab(out, 'roof', offset(outline(plan), -0.3), roofY - 0.1, roofY + 0.05, deck);
  const stage = [
    [17.5, -32],
    [34.45, -49.02],
    [24.68, -58.13],
    [-23.48, -58.13],
    [-32.7, -49.7],
    [-15.8, -32],
  ];
  slab(out, 'concrete', stage, zero, q.far ? 12 : 11.2, wall, deck);
  if (q.far) return;
  slab(out, 'roof', offset(outline(stage), -0.3), 11.1, 11.25, deck);
  const edge = (path, y0, y1) => {
    for (let i = 1; i < path.length; i++) {
      const p = plane(path[i - 1], path[i], [
        path[i][0] + (path[i][0] - 0) * 3,
        path[i][1] + (path[i][1] + 20) * 3,
      ]);
      const ends = [i > 1 ? 0.12 : 0, i < path.length - 1 ? 0.12 : 0];
      const u = [-ends[0], p.length + ends[1]];
      relief(
        out,
        'concrete',
        p.at,
        [
          [u[0], y0],
          [u[1], y0],
          [u[1], y1],
          [u[0], y1],
        ],
        -0.35,
        0.12,
        white,
      );
      for (const y of q.joints ? [2.9, 5.8, 8.7] : [])
        stripe(out, 'concrete', p, 0, p.length, y, y + 0.06, 0.03, joint);
    }
  };
  edge([[40, -8], ...rear, [-38.55, -8]], roofY - 0.1, parapetY);
  edge(stage, 11, 12);
}

function wing(out, q, w) {
  const { front, side, s } = w;
  const skin = (d0, d1, u, v) => {
    const miter = (d) => {
      const k = d / (1 + front.n[0] * side.n[0] + front.n[1] * side.n[1]);
      return add(add(w.corner, front.n, k), side.n, k);
    };
    return [
      front.plan(u, d1),
      miter(d1),
      side.plan(v, d1),
      side.plan(v, d0),
      miter(d0),
      front.plan(u, d0),
    ];
  };
  if (!q.far) slab(out, 'concrete', skin(-0.3, 0.15, 26.5, 23.1), zero, 2, base);
  slab(out, 'concrete', skin(-0.3, 0.5, 26.5, 23.3), 2, sill, white);
  const facade = (p, steps, end, tail) => {
    const glazed = [[-0.05, sill - 0.05]];
    const clad = [[steps[0][0], 12.95]];
    steps.forEach(([u, y], i) => {
      glazed.push([i ? steps[i - 1][0] : -0.05, y], [u, y]);
      if (i) clad.push([steps[i - 1][0], y], [u, y]);
    });
    glazed.push([steps.at(-1)[0], sill - 0.05]);
    clad.push(...tail, [end, 12.95]);
    relief(out, 'glass', p.at, glazed, -0.05, 0.05, pane);
    relief(out, 'concrete', p.at, clad, -0.05, 0.4, wall);
    if (!q.mullions) return;
    const height = (u) => steps.find(([v]) => u < v - 0.05)?.[1];
    const step = q.mullions;
    for (let u = step; u < steps.at(-1)[0] - 0.3; u += step)
      stripe(out, 'frame', p, u - 0.035, u + 0.035, sill, height(u), 0.09, mullion);
    for (let y = sill + step; y < 12.6; y += step) {
      const last = steps.findLast(([, top]) => top > y + 0.2);
      stripe(out, 'frame', p, 0.05, last[0], y, y + 0.07, 0.085, mullion);
    }
    if (q.joints)
      for (const y of [5.7, 8.6, 11.5]) {
        const from = steps.find(([, top]) => top < y + 0.2)?.[0];
        const start = steps[steps.findIndex(([v]) => v === from) - 1]?.[0] ?? steps.at(-1)[0];
        stripe(out, 'concrete', p, start + 0.02, end - 0.02, y, y + 0.05, 0.43, joint);
      }
  };
  const [frontEnd, sideEnd] = [
    [
      [26.5, 4.9],
      [33.2, 4.9],
      [33.2, 2.2],
      [36.8, 2.2],
    ],
    [
      [20, 2],
      [23.1, 2],
    ],
  ];
  facade(front, q.far ? farSteps(frontSteps) : frontSteps, 36.8, q.far ? [[36.8, 4.65]] : frontEnd);
  facade(side, q.far ? farSteps(sideSteps) : sideSteps, 23.1, q.far ? [[23.1, 5.3]] : sideEnd);
  frame(out, q, w);
  basin(out, q, w);
  drum(out, q, s);
  if (q.far) return;
  // Doors beside the dome, between white posts.
  const rect = (a, b, y0, y1) => [
    [a, y0],
    [b, y0],
    [b, y1],
    [a, y1],
  ];
  relief(out, 'glass', front.at, rect(26.5, 33.2, 2.2, 4.95), -0.05, 0.05, door);
  for (const u of q.fine ? [26.5, 31.9] : [])
    relief(out, 'concrete', front.at, rect(u, u + 1.3, 2.2, 4.95), 0, 0.3, white);
  // The white parapet dips where the hall runs into the dome.
  const dip = q.fine
    ? [
        [36.8, 13.1],
        [33, 13.15],
        [30.5, 13.32],
        [28.5, 13.6],
        [26.5, 13.87],
        [24.5, 13.97],
      ]
    : [
        [36.8, 13.1],
        [31, 13.25],
      ];
  relief(
    out,
    'concrete',
    front.at,
    [[1, roofY - 0.05], [36.8, roofY - 0.05], ...dip, [23, parapetY], [1, parapetY]],
    -0.35,
    0.52,
    white,
  );
  const peak = [s * 33.6, 11.3];
  turned(
    out,
    'roof',
    [
      [peak[0], roofY, peak[1], 3.2],
      [peak[0], 14.2, peak[1], 3.2],
      [peak[0], 17.35, peak[1], 0.05],
    ],
    4,
    tile,
    0.5,
  );
}

/** The white roof frame on its columns: a strip along the front and one along the side wall. */
function frame(out, q, w) {
  const { edge, s } = w;
  const x = w.tip[0];
  const back = edge.plan(0, 0);
  const n = edge.n.map((v) => -v);
  const run = edge.length;
  const inset = (v, d) => add(add(back, edge.e, v), n, d);
  const corner = (() => {
    // Where the inner edges of both strips meet.
    const [px, pz] = inset(0, 1.7);
    const k = (x - s * 1.7 - px) / edge.e[0];
    return [px + edge.e[0] * k, pz + edge.e[1] * k];
  })();
  slab(
    out,
    'panels',
    [w.tip, w.inner, inset(run, 1.7), corner, [x - s * 1.7, 4], [x, 4]],
    12.8,
    14.6,
    white,
  );
  if (q.joints) {
    stripe(out, 'panels', edge, 0, run, 13.4, 13.45, 0.03, joint);
    const flank = plane(w.tip, [x, 4], [s * 90, 20]);
    stripe(out, 'panels', flank, 0, flank.length, 13.4, 13.45, 0.03, joint);
  }
  for (let i = 0; i < 7; i++) {
    const v = 1.82 + 5.11 * i;
    const [cx, cz] = inset(v, 0.82);
    turned(
      out,
      'panels',
      [
        [cx, -0.3, cz, 0.65],
        [cx, 12.85, cz, 0.65],
      ],
      q.column,
      clad,
    );
    for (let y = 1.4; y < 12.7 && q.columnJoints; y += 1.45)
      turned(
        out,
        'panels',
        [
          [cx, y, cz, 0.68],
          [cx, y + 0.05, cz, 0.68],
        ],
        q.column,
        cladJoint,
      );
    if (!i || !q.beams) continue;
    const far = i > 1 ? 7.2 : (corner[0] - inset(v, 1.7)[0]) / n[0] + 1.75;
    slab(
      out,
      'panels',
      [inset(v - 0.25, 1.6), inset(v + 0.25, 1.6), inset(v + 0.25, far), inset(v - 0.25, far)],
      13,
      13.8,
      white,
    );
  }
}

/** The shallow water basin in which the portico columns stand. */
function basin(out, q, { s, front, corner }) {
  const ring = [
    front.plan(0, 0),
    [s * 46.2, 31.8],
    [s * 40, 42.2],
    [s * 18.7, 20.7],
    front.plan(27, 0),
  ];
  const inward = (d) => {
    const inner = offset(outline(ring), -d);
    return area(ring) < 0 ? inner : inner.toReversed();
  };
  const same = inward(0.8);
  slab(out, 'glass', [ring[0], ...inward(0.4).slice(1, 4), ring[4]], zero, 0.1, water);
  if (q.far) return;
  slab(
    out,
    'granite',
    [add(corner, front.e, -0.2), ring[1], ring[2], ring[3], same[3], same[2], same[1], same[0]],
    zero + 0.1,
    0.45,
    rim,
  );
}

/** The round tower behind each hall, cut by a plane that rises toward the dome. */
function drum(out, q, s) {
  const [cx, cz, r, sides] = [s < 0 ? -40 : 41, -3, 5.7, q.drum];
  const ring = (radius, y) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides;
      const x = radius * Math.sin(a);
      return [cx + x, y ?? 19.4 - s * 0.44 * x, cz + radius * Math.cos(a)];
    });
  const drop = (points, d) => points.map(([x, y, z]) => [x, y - d, z]);
  const band = (a, b) => a.map((_, i) => [a[i], a[(i + 1) % sides], b[(i + 1) % sides], b[i]]);
  const fan = (p) => p.slice(2).map((_, i) => [p[0], p[i + 1], p[i + 2]]);
  const [low, high] = [ring(r, zero), drop(ring(r), 0.6)];
  body(out, 'concrete', [...band(low, high), ...fan(low.toReversed()), ...fan(high)], tower);
  if (q.far) {
    const [under, over] = [drop(ring(r + 0.1), 1.3), ring(r + 0.1)];
    body(out, 'concrete', [...band(under, over), ...fan(under.toReversed()), ...fan(over)], white);
    return;
  }
  const [outer, inner] = [ring(r + 0.12), ring(r - 0.35)];
  const [skirt, foot] = [drop(outer, 1.3), drop(inner, 1.3)];
  body(
    out,
    'concrete',
    [...band(skirt, outer), ...band(outer, inner), ...band(inner, foot), ...band(foot, skirt)],
    white,
  );
  for (const y of q.joints ? [2.9, 5.8, 8.7, 11.6, 14.5] : [])
    turned(
      out,
      'concrete',
      [
        [cx, y, cz, r + 0.03],
        [cx, y + 0.06, cz, r + 0.03],
      ],
      sides,
      joint,
    );
}

/** The dome: rings of equal nodes ten degrees apart, closing in toward the top. */
const dome = { y: 6.1, r: 16.2 };
function lattice(rows) {
  return rows.map(([latitude, count, shift]) =>
    Array.from({ length: count }, (_, i) => {
      const t = (latitude * Math.PI) / 180;
      const a = (2 * Math.PI * (i + shift)) / count;
      return [
        dome.r * Math.cos(t) * Math.sin(a),
        dome.y + dome.r * Math.sin(t),
        dome.r * Math.cos(t) * Math.cos(a),
      ];
    }),
  );
}
const domeRows = [
  [-13.4, 22, 0],
  [-2.2, 22, 0.5],
  [7.6, 22, 0],
  [17, 22, 0.5],
  [26.6, 22, 0],
  [36, 22, 0.5],
  [46, 22, 0],
  [57, 17, 0.5],
  [68, 12, 0],
  [79, 6, 0],
  [90, 1, 0],
];
const farRows = [
  [-13.4, 14, 0],
  [7.6, 14, 0.5],
  [26.6, 14, 0],
  [46, 14, 0.5],
  [68, 7, 0],
  [90, 1, 0],
];
function shell(out, q) {
  const rows = lattice(q.far ? farRows : domeRows);
  const list = [];
  for (let j = 1; j < rows.length; j++) {
    const [low, high] = [rows[j - 1], rows[j]];
    const angle = (row, i) => {
      const spec = (q.far ? farRows : domeRows)[j - 1 + row];
      return (i + spec[2]) / spec[1];
    };
    if (high.length === 1) {
      low.forEach((p, i) => list.push([p, low[(i + 1) % low.length], high[0]]));
      continue;
    }
    // Walks round both rings and always joins the nearer next node.
    let [a, b] = [0, 0];
    const [m, k] = [low.length, high.length];
    while (a < m || b < k) {
      const next = [angle(0, a + 1), angle(1, b + 1)];
      const [p, r] = [low[a % m], high[b % k]];
      if (b >= k || (a < m && next[0] <= next[1])) list.push([p, low[++a % m], r]);
      else list.push([p, high[++b % k], r]);
    }
  }
  const middle = [0, dome.y, 0];
  const edges = new Map();
  list.forEach((points, t) => {
    let n = normalFor(...points);
    if (n.reduce((sum, v, i) => sum + v * (points[0][i] - middle[i]), 0) < 0) {
      points = points.toReversed();
      n = n.map((v) => -v);
    }
    const tone = domeTones[(t * 7) % 5];
    face(out, 'blue', points, q.inset ? domeRib : tone);
    if (q.inset) {
      // Far looks show the ribs as the uncovered rim of each triangle.
      const c = [0, 1, 2].map((i) => (points[0][i] + points[1][i] + points[2][i]) / 3);
      const k = 1 - q.inset;
      face(
        out,
        'blue',
        points.map((p) => p.map((v, i) => c[i] + (v - c[i]) * k + n[i] * 0.04)),
        tone,
      );
    }
    if (q.ribs)
      points.forEach((p, i) => {
        const pair = [p, points[(i + 1) % 3]];
        edges.set(
          pair
            .map((v) => v.map((x) => x.toFixed(3)).join())
            .toSorted()
            .join(' '),
          pair,
        );
      });
  });
  for (const [a, b] of edges.values()) bar(out, 'blue', a, b, q.ribs, domeRib, q.ribSides);
  if (!q.nodes) return;
  for (const node of rows.slice(1).flat()) {
    const n = node.map((v, i) => (v - middle[i]) / dome.r);
    disc(out, node, n, 0.2, 0.12);
  }
}
/** A round node cap on the dome. */
function disc(out, c, n, r, h) {
  const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const x = cross(n, ref);
  const m = Math.hypot(...x);
  const u = x.map((v) => v / m);
  const v = cross(n, u);
  const ring = (d) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI * i) / 3;
      return c.map((p, k) => p + n[k] * d + r * (Math.cos(a) * u[k] + Math.sin(a) * v[k]));
    });
  const [low, high] = [ring(-0.1), ring(h)];
  const fan = (p) => p.slice(2).map((_, i) => [p[0], p[i + 1], p[i + 2]]);
  body(
    out,
    'blue',
    [
      ...low.map((_, i) => [low[i], low[(i + 1) % 6], high[(i + 1) % 6], high[i]]),
      ...fan(low.toReversed()),
      ...fan(high),
    ],
    domeNode,
  );
}

const polar = (r, degrees, y) => {
  const a = (degrees * Math.PI) / 180;
  return [r * Math.sin(a), y, r * Math.cos(a)];
};
/** The steel space frame that curves round the front of the dome on four columns. */
function truss(out, q) {
  const step = 10.5;
  const [low, high] = [8.2, 10.85];
  if (q.far) {
    for (const [r, y] of [
      [23.4, high],
      [20, low],
    ])
      for (let i = 0; i < 4; i++)
        bar(out, 'frame', polar(r, i * 26 - 52, y), polar(r, i * 26 - 26, y), q.steel, steel, 3);
    return;
  }
  const beam = (a, b) => bar(out, 'frame', a, b, q.steel, steel, q.steelSides);
  const top = (r, i) => polar(r, Math.max(-5, Math.min(5, i - 0.5)) * step, high);
  const bottom = (r, i) => polar(r, i * step, low);
  const topRings = q.truss > 1 ? [17.7, 20.5, 23.4] : [17.7, 23.4];
  const lowRings = [17.8, 22.4];
  for (const r of topRings) for (let i = -5; i <= 5; i++) beam(top(r, i), top(r, i + 1));
  for (const r of lowRings) for (let i = -5; i < 5; i++) beam(bottom(r, i), bottom(r, i + 1));
  for (let i = -5; i <= 5; i++) {
    beam(bottom(lowRings[0], i), bottom(lowRings[1], i));
    lowRings.forEach((r, j) => {
      const above = q.truss > 1 ? topRings.slice(j, j + 2) : [topRings[j]];
      for (const t of above) {
        beam(bottom(r, i), top(t, i));
        beam(bottom(r, i), top(t, i + 1));
      }
    });
  }
  for (let i = -5; i <= 6; i++)
    for (let j = 1; j < topRings.length; j++) beam(top(topRings[j - 1], i), top(topRings[j], i));
}
function trussColumns(out, q) {
  for (const s of [-1, 1])
    for (const [r, a] of [
      [22.4, 31.5],
      [17.8, 47.4],
    ]) {
      const [x, , z] = polar(r, s * a, 0);
      turned(
        out,
        'panels',
        [
          [x, 2.2, z, 0.45],
          [x, 8.12, z, 0.45],
        ],
        q.column,
        clad,
      );
      for (let y = 3.8; y < 8 && q.columnJoints; y += 1.45)
        turned(
          out,
          'panels',
          [
            [x, y, z, 0.48],
            [x, y + 0.05, z, 0.48],
          ],
          q.column,
          cladJoint,
        );
    }
}

const stairs = { head: 29.5, foot: 36.6, half: 40.5 };
function steps(out, q) {
  const { head, foot, half } = stairs;
  const front = Array.from({ length: q.fan + 1 }, (_, i) => {
    const [x, , z] = polar(head, half - (2 * half * i) / q.fan, 0);
    return [x, z];
  });
  const terrace = [
    ...front,
    east.front.plan(26.8, 0.1),
    east.front.plan(36.5, -0.4),
    west.front.plan(36.5, -0.4),
    west.front.plan(26.8, 0.1),
  ];
  if (q.far) slab(out, 'granite', terrace, zero, terraceY, tread);
  else {
    slab(out, 'concrete', terrace, zero, terraceY - 0.1, parapet);
    slab(out, 'granite', offset(outline(terrace), 0.04), terraceY - 0.12, terraceY, tread);
  }
  // The last riser is the edge of the terrace.
  const count = q.steps;
  const rise = terraceY / count;
  const run = (foot - head) / (count - 1);
  const profile = (d, bottom) => {
    const list = [
      [head - 0.4, bottom],
      [foot + d, bottom],
    ];
    for (let i = 1; i < count; i++)
      list.push([foot - run * (i - 1) + d, rise * i + d], [foot - run * i + d, rise * i + d]);
    list.at(-1)[0] = head - 0.4;
    return list;
  };
  sweep(out, 'granite', profile(0, zero), -half, half, q.fan, (i) => (i % 2 ? riser : tread));
  for (const a of q.strips ? [4, 11.8, 21, 27.4, 34] : [])
    for (const s of [-1, 1])
      sweep(out, 'granite', profile(0.035, -0.2), s * a - 0.42, s * a + 0.42, 1, strip);
  for (const s of q.far ? [] : [-1, 1]) {
    const cheek = [
      [head - 0.4, zero],
      [foot + 0.3, zero],
      [foot + 0.3, 0.45],
      [head, terraceY + 0.12],
      [head - 0.4, terraceY + 0.12],
    ];
    sweep(out, 'concrete', cheek, s * half, s * (half + 0.7), 1, parapet);
    if (!q.fine) continue;
    for (const [r, top] of [
      [35.9, 0.95],
      [33.2, 1.95],
      [30.6, 2.95],
    ]) {
      const [a, b] = [s * 17.3, s * 20.1];
      const box = (r0, r1, y0, y1) => [
        [r0, y0],
        [r1, y0],
        [r1, y1],
        [r0, y1],
      ];
      sweep(out, 'concrete', box(r - 0.8, r + 0.5, -0.1, top), a, b, 1, white);
      const grille = box(r + 0.4, r + 0.54, top - 0.62, top - 0.14);
      sweep(out, 'concrete', grille, a + s * 0.4, b - s * 0.4, 1, joint);
    }
    if (!q.rails) continue;
    // Handrails up the stair and along the terrace to the hall.
    const post = (p, y) => bar(out, 'frame', [p[0], y, p[2]], [p[0], y + 1, p[2]], 0.07, steel);
    const line = (a, b) => {
      for (const h of [0.35, 0.68, 1])
        bar(
          out,
          'frame',
          [a[0], a[1] + h, a[2]],
          [b[0], b[1] + h, b[2]],
          h === 1 ? 0.08 : 0.05,
          steel,
        );
    };
    const at = (r) => polar(r, s * (half + 0.35), 0.38 + ((foot - r) * 2.1) / (foot - head));
    for (let i = 0; i <= 4; i++) {
      const p = at(foot - ((foot - head) * i) / 4);
      post(p, p[1]);
    }
    line(at(foot), at(head));
    const wingWall = s < 0 ? east : west;
    const [hx, hz] = wingWall.front.plan(26.9, 0.5);
    const from = polar(head - 0.3, s * (half - 0.3), terraceY);
    const to = [hx, terraceY, hz];
    for (let i = 0; i <= 6; i++) {
      const p = from.map((v, k) => v + ((to[k] - v) * i) / 6);
      post(p, terraceY - 0.05);
    }
    line(from, to);
  }
}

function build(out, q) {
  halls(out, q);
  for (const w of wings) wing(out, q, w);
  steps(out, q);
  trussColumns(out, q);
  truss(out, q);
  shell(out, q);
}

export function buildSkyline(out) {
  build(out, { far: true, column: 3, drum: 8, steps: 2, fan: 4, steel: 0.3 });
}
export function buildDistrict(out) {
  build(out, {
    column: 6,
    drum: 16,
    steps: 5,
    fan: 8,
    truss: 1,
    steel: 0.16,
    steelSides: 3,
    inset: 0.06,
    beams: true,
  });
}
export function buildStreet(out) {
  build(out, {
    column: 10,
    drum: 24,
    steps: 15,
    fan: 12,
    truss: 2,
    steel: 0.11,
    steelSides: 3,
    inset: 0.055,
    beams: true,
    fine: true,
    strips: true,
    mullions: 2.6,
    joints: true,
  });
}
export function buildCloseup(out) {
  build(out, {
    column: 18,
    columnJoints: true,
    drum: 40,
    steps: 15,
    fan: 20,
    truss: 2,
    steel: 0.09,
    steelSides: 4,
    ribs: 0.13,
    ribSides: 4,
    nodes: true,
    beams: true,
    fine: true,
    strips: true,
    mullions: 1.3,
    joints: true,
    rails: true,
  });
}
