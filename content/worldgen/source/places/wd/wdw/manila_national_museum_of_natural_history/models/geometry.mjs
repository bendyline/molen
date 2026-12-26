/**
 * The National Museum of Natural History in Manila: a white neoclassical block of 1940 with a hollow
 * front of six Corinthian columns between two piers, a pedimented entrance on its cut corner, and
 * the dark overhanging roof and glazed dome of the 2018 rebuilding. Sizes in metres; y = 0 is the
 * paving at the foot of the front stairs. Front and corner were fitted to open photographs, see
 * reference-rights/open-review.md. The plan follows map-frame.json.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import mapFrame from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.82 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  stairs: { slot: 'foundation', graph: 'stone_granite', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Window glass, door leaves and dome panels',
    roughness: 0.35,
    metallic: 0.05,
  },
};
const white = rgb('e9e7e0');
const trim = rgb('efede6');
const joint = rgb('c9c6bd');
const flute = rgb('cfccc3');
const base = rgb('dedbd2');
const recess = rgb('dcdad3');
const step = rgb('b5a797');
const riser = rgb('8f8478');
const paving = rgb('a9a39a');
const pane = rgb('27333a');
const bronze = rgb('2a2a2b');
const wood = rgb('5b2a20');
const letters = rgb('4a4640');
const band = rgb('323c43');
const soffit = rgb('4b5055');
const sheetMetal = rgb('b9bbb9');
const deckTone = rgb('a7a9a7');
const domeWhite = rgb('e4e6e4');
const domeDark = rgb('4c5a63');
const rib = rgb('a59b8c');
const annexRoof = rgb('9f8c74');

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

/** Emits a closed body whose faces run one way round, turned so that they look outward. */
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
  for (const p of faces) face(out, slot, volume > 0 ? p : p.toReversed(), color);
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
function extrude(out, slot, outline, at, from, to, color) {
  const ring = area(outline) > 0 ? outline : outline.toReversed();
  const near = ring.map(([a, b]) => at(a, b, from));
  const far = ring.map(([a, b]) => at(a, b, to));
  const faces = ring.map((_, i) => {
    const k = (i + 1) % ring.length;
    return [near[i], near[k], far[k], far[i]];
  });
  for (const [a, b, c] of triangles(ring))
    faces.push([near[c], near[b], near[a]], [far[a], far[b], far[c]]);
  body(out, slot, faces, color);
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

const slab = (out, slot, ring, y0, y1, color) =>
  extrude(out, slot, ring, upright, y0, y1, color);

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

/** A square bar between two points. */
function bar(out, slot, a, b, size, color) {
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
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => c.map((v, k) => v + i * s[k] + j * t[k]));
  const [p, q] = [ring(a), ring(b)];
  body(
    out,
    slot,
    [
      p.toReversed(),
      q,
      ...[0, 1, 2, 3].map((i) => [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]]),
    ],
    color,
  );
}
/** A wall from one plan point to the next, outside on the left: `at(u, y, distance)`. */
function wallAt([x0, z0], [x1, z1]) {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [ex, ez] = [(x1 - x0) / length, (z1 - z0) / length];
  const at = (u, y, d = 0) => [x0 + ex * u - ez * d, y, z0 + ez * u + ex * d];
  return { at, length };
}
function sheet(out, slot, at, u0, u1, y0, y1, d, color) {
  face(out, slot, [at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d)], color);
}
/** A flat figure (u, y) pushed out of a wall. */
const relief = (out, slot, at, ring, d0, d1, color) =>
  extrude(out, slot, ring, (u, y, d) => at(u, y, d), d0, d1, color);
const slabOn = (out, slot, at, u0, u1, y0, y1, d, color) =>
  relief(
    out,
    slot,
    at,
    [
      [u0, y0],
      [u1, y0],
      [u1, y1],
      [u0, y1],
    ],
    -0.05,
    d,
    color,
  );
const arc = (u, y, r, from, to, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / steps;
    return [u + r * Math.cos(t), y + r * Math.sin(t)];
  });

/* ---------------------------------------------------------------- levels and plan */

const floor = 4.2;
const capital = 16.45;
const cornice = 19.2;
const deck = 22.3;
const footing = -6.3;
const { measuredOutline } = mapFrame.geometry;

/** The hollow front: s runs along the arc from its middle, d goes into the building. */
const front = { x: 5.47, z: 34.4, r: 80 };
const pitch = 3.99;
const [endPier, porchEnd, bayEnd] = [13.99, 13.3, 19.2];
const porch = 4;
const spot = (s, d) => {
  const t = s / front.r;
  const r = front.r + d;
  return [front.x + r * Math.sin(t), front.z + front.r - r * Math.cos(t)];
};
const sweep = (from, to, d, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => spot(from + ((to - from) * i) / steps, d));
/** A flat piece of the front around s: `at(u, y, distance toward the viewer)`. */
const flatAt = (s, d) => {
  const wall = wallAt(spot(s - 0.5, d), spot(s + 0.5, d));
  return (u, y, out = 0) => wall.at(u + 0.5, y, out);
};

const A = [-20.93, 35.5];
const D = [31.38, 35.5];
const B = measuredOutline[6];
const L = [-34.4, -35.65];
const R = [-45.5, -20.3];
const W1 = [-13.62, 35];
const W2 = [24.56, 35];
const sides = [
  { from: D, to: B, bays: 8 },
  { from: B, to: L, bays: 11 },
  { from: R, to: A, bays: 8 },
];
const sideBay = { from: 9.6, half: 4.3, depth: 1.5 };
const kalaw = wallAt(L, R);
const kalawAt = (u, y, d = 0) => kalaw.at(kalaw.length / 2 + u, y, d);
const kalawBay = { half: 4.32, depth: 1.4, order: 1 };
const plan = (p) => [p[0], p[2]];

/** The plan without recesses; the front bay is part of it. */
const fullRing = (steps) =>
  outline([A, W1, ...sweep(-bayEnd, bayEnd, 0.3, steps), W2, D, B, L, R]);
/** The plan of the main storeys with the porch and the recessed column bays. */
function storeyRing(steps) {
  const ring = [
    A,
    W1,
    ...sweep(-bayEnd, -porchEnd, 0.3, 2),
    ...sweep(-porchEnd, porchEnd, porch, steps),
    ...sweep(porchEnd, bayEnd, 0.3, 2),
    W2,
  ];
  const notch = (wall, u0, u1, depth) =>
    ring.push(...[[u0, 0], [u0, -depth], [u1, -depth], [u1, 0]].map(([u, d]) => plan(wall.at(u, 0, d))));
  for (const { from, to } of sides.slice(0, 2)) {
    ring.push(from);
    const wall = wallAt(from, to);
    for (const c of [sideBay.from, wall.length - sideBay.from])
      notch(wall, c - sideBay.half, c + sideBay.half, sideBay.depth);
  }
  ring.push(L);
  notch(kalaw, kalaw.length / 2 - kalawBay.half, kalaw.length / 2 + kalawBay.half, kalawBay.depth);
  ring.push(R);
  const last = wallAt(R, A);
  for (const c of [sideBay.from, last.length - sideBay.from])
    notch(last, c - sideBay.half, c + sideBay.half, sideBay.depth);
  return outline(ring);
}

/** A band laid along an open run of walls, outside on the left. */
function along(out, slot, path, y0, y1, d, color, inner = -0.2) {
  const line = (e) =>
    path.map((p, i) => {
      const normal = (s, t) => {
        const l = Math.hypot(t[0] - s[0], t[1] - s[1]);
        return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l];
      };
      const n = normal(...(i ? [path[i - 1], p] : [p, path[1]]));
      const m = i < path.length - 1 ? normal(p, path[i + 1]) : n;
      const k = e / (1 + n[0] * m[0] + n[1] * m[1]);
      return [p[0] + (n[0] + m[0]) * k, p[1] + (n[1] + m[1]) * k];
    });
  slab(out, slot, [...line(d), ...line(inner).toReversed()], y0, y1, color);
}
/** From the right side of the front bay round the building to its left side. */
const around = [W2, D, B, L, R, A, W1].map((p) => [...p]);
/** The same run as seen from outside, left to right. */
const seen = around;

/* ---------------------------------------------------------------- parts */

/** A projecting strip: a full box close up, its three visible faces from the street. */
function lip(out, at, u0, u1, y0, y1, d, detail) {
  if (detail > 2) {
    slabOn(out, 'trim', at, u0, u1, y0, y1, d, trim);
    return;
  }
  sheet(out, 'trim', at, u0, u1, y0, y1, d, trim);
  face(out, 'trim', [at(u0, y1, d), at(u1, y1, d), at(u1, y1, 0), at(u0, y1, 0)], trim);
  face(out, 'trim', [at(u0, y0, 0), at(u1, y0, 0), at(u1, y0, d), at(u0, y0, d)], trim);
}

function windowAt(out, at, u, w, lo, hi, detail, { cols = 2, rows = 3, d = 0.03, sill = true } = {}) {
  sheet(out, 'glass', at, u - w / 2, u + w / 2, lo, hi, d, pane);
  if (detail < 2) return;
  if (sill) lip(out, at, u - w / 2 - 0.14, u + w / 2 + 0.14, lo - 0.16, lo, 0.14 + d, detail);
  if (detail < 3) return;
  for (const [u0, u1, y0, y1] of [
    [u - w / 2 - 0.14, u - w / 2, lo, hi + 0.14],
    [u + w / 2, u + w / 2 + 0.14, lo, hi + 0.14],
    [u - w / 2, u + w / 2, hi, hi + 0.14],
  ])
    slabOn(out, 'trim', at, u0, u1, y0, y1, 0.07 + d, trim);
  for (let i = 1; i < cols; i++) {
    const x = u - w / 2 + (w * i) / cols;
    sheet(out, 'metal', at, x - 0.035, x + 0.035, lo, hi, d + 0.035, bronze);
  }
  for (let j = 1; j < rows; j++) {
    const y = lo + ((hi - lo) * j) / rows;
    sheet(out, 'metal', at, u - w / 2, u + w / 2, y - 0.03, y + 0.03, d + 0.04, bronze);
  }
}

/** An arched opening with its raised ring and keystone; `color` fills it. */
function archAt(out, at, u, w, lo, spring, detail, d, color, rise = w / 2, ringWidth = 0.32) {
  const n = [4, 4, 6, 14][detail];
  const curve = (grow) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = (Math.PI * i) / n;
      return [u + (w / 2 + grow) * Math.cos(t), spring + (rise + grow) * Math.sin(t)];
    });
  const shape = [[u + w / 2, lo], ...curve(0), [u - w / 2, lo]];
  for (const [a, b, c] of triangles(shape))
    face(out, 'glass', [a, b, c].map((i) => at(...shape[i], d)), color);
  if (detail < 2) return;
  const [inside, outside] = [curve(0.02), curve(ringWidth)];
  for (let i = 0; i < n; i++)
    if (detail < 3)
      face(
        out,
        'trim',
        [inside[i], outside[i], outside[i + 1], inside[i + 1]].map(([x, y]) => at(x, y, d + 0.06)),
        trim,
      );
    else relief(out, 'trim', at, [inside[i], outside[i], outside[i + 1], inside[i + 1]], -0.05, d + 0.12, trim);
  lip(out, at, u - 0.2, u + 0.2, spring + rise + 0.02, spring + rise + 0.62, d + 0.3, detail);
}

/** Corinthian column: base, fluted shaft, bell with two rows of leaves, abacus. */
function column(out, [x, z], r, y0, y1, detail) {
  const sides = [4, 6, 12, 20][detail];
  const cap = r * 2.3;
  const y2 = y1 - cap;
  if (!detail) {
    block(out, 'trim', [x - r * 0.9, y0, z - r * 0.9], [x + r * 0.9, y1, z + r * 0.9], white);
    return;
  }
  if (detail < 2) {
    turned(out, 'trim', [[x, y0, z, r * 1.05], [x, y2, z, r * 0.9], [x, y1, z, r * 1.45]], sides, white, 0.5);
    return;
  }
  const e = r * 1.42;
  block(out, 'trim', [x - e, y0, z - e], [x + e, y0 + r * 0.42, z + e], trim);
  turned(
    out,
    'trim',
    [
      [x, y0 + r * 0.4, z, r * 1.34],
      [x, y0 + r * 0.72, z, r * 1.34],
      [x, y0 + r * 0.86, z, r * 1.12],
      [x, y0 + r * 1.1, z, r * 1.18],
      [x, y0 + r * 1.2, z, r],
      [x, (y0 + y2) / 2, z, r * 0.96],
      [x, y2, z, r * 0.85],
      [x, y2 + 0.02, z, r * 0.98],
      [x, y2 + cap * 0.1, z, r * 0.92],
      [x, y2 + cap * 0.55, z, r * 0.98],
      [x, y2 + cap * 0.86, z, r * 1.3],
    ],
    sides,
    white,
  );
  block(out, 'trim', [x - r * 1.36, y2 + cap * 0.86, z - r * 1.36], [x + r * 1.36, y1, z + r * 1.36], trim);
  const leaf = (t, low, high, r0, r1, w) => {
    const at = (rr, side, y) => [
      x + rr * Math.sin(t) + side * Math.cos(t),
      y,
      z + rr * Math.cos(t) - side * Math.sin(t),
    ];
    const ring = [at(r0, -w, low), at(r0, w, low), at(r1, w * 0.7, high), at(r1, -w * 0.7, high)];
    const back = [at(r0 * 0.7, -w, low), at(r0 * 0.7, w, low), at(r0 * 0.7, w * 0.7, high), at(r0 * 0.7, -w * 0.7, high)];
    body(
      out,
      'trim',
      [ring, back.toReversed(), ...[0, 1, 2, 3].map((i) => [ring[(i + 1) % 4], ring[i], back[i], back[(i + 1) % 4]])],
      trim,
    );
  };
  const n = detail > 2 ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * 2 * Math.PI) / n;
    if (detail > 2) leaf((i * 2 * Math.PI) / n, y2 + cap * 0.08, y2 + cap * 0.42, r * 0.98, r * 1.24, r * 0.3);
    leaf(t, y2 + cap * 0.36, y2 + cap * 0.78, r * 1.02, r * 1.45, r * 0.26);
  }
  if (detail < 3) return;
  for (let i = 0; i < sides; i++) {
    const t = ((i + 0.5) * 2 * Math.PI) / sides;
    const at = (rr, side, y) => [
      x + rr * Math.sin(t) + side * Math.cos(t),
      y,
      z + rr * Math.cos(t) - side * Math.sin(t),
    ];
    const [low, high] = [y0 + r * 1.35, y2 - 0.12];
    const mid = (y0 + y2) / 2;
    const w = r * 0.075;
    const e2 = Math.cos(Math.PI / sides);
    const shaft = (y) => (y < mid ? 1 - (0.04 * (y - y0)) / (mid - y0) : 0.96 - (0.11 * (y - mid)) / (y2 - mid)) * r * e2 + 0.02;
    face(out, 'trim', [at(shaft(low), -w, low), at(shaft(low), w, low), at(shaft(mid), w, mid), at(shaft(mid), -w, mid)], flute);
    face(out, 'trim', [at(shaft(mid), -w, mid), at(shaft(mid), w, mid), at(shaft(high), w, high), at(shaft(high), -w, high)], flute);
  }
}

/** Flat pier of the same order against a wall. */
function pilaster(out, at, u, w, y0, y1, d, detail, fluted = false) {
  const cap = Math.min(1.35, w * 1.2);
  if (detail < 2) {
    slabOn(out, 'trim', at, u - w / 2, u + w / 2, y0, y1, d, white);
    return;
  }
  slabOn(out, 'trim', at, u - w / 2, u + w / 2, y0, y1 - cap, d, white);
  slabOn(out, 'trim', at, u - w / 2 - 0.14, u + w / 2 + 0.14, y0, y0 + 0.5, d + 0.14, trim);
  const flare = [
    [u - w / 2, y1 - cap],
    [u + w / 2, y1 - cap],
    [u + w / 2 + 0.1, y1 - cap * 0.4],
    [u + w / 2 + 0.24, y1 - 0.16],
    [u + w / 2 + 0.24, y1],
    [u - w / 2 - 0.24, y1],
    [u - w / 2 - 0.24, y1 - 0.16],
    [u - w / 2 - 0.1, y1 - cap * 0.4],
  ];
  relief(out, 'trim', at, flare, -0.05, d + 0.18, trim);
  if (detail < 3) return;
  const n = Math.max(2, Math.round(w / 0.3));
  for (let i = 0; i < n; i++) {
    const c = u + ((i + 0.5) / n - 0.5) * w;
    for (const [low, high, e] of [
      [0.92, 0.5, 0.26],
      [0.55, 0.2, 0.34],
    ])
      slabOn(out, 'trim', at, c - 0.09, c + 0.09, y1 - cap * low, y1 - cap * high, d + e, trim);
    if (fluted) sheet(out, 'trim', at, c - 0.04, c + 0.04, y0 + 0.62, y1 - cap - 0.1, d + 0.015, flute);
  }
}

/** Small railing before an upper window. */
function balcony(out, at, u, w, y, detail, d) {
  if (detail < 2) return;
  lip(out, at, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.2, y, d + 0.42, detail);
  if (detail < 3) {
    sheet(out, 'metal', at, u - w / 2, u + w / 2, y, y + 0.88, d + 0.36, bronze);
    return;
  }
  for (const h of [0.08, 0.82])
    slabOn(out, 'metal', at, u - w / 2, u + w / 2, y + h, y + h + 0.06, d + 0.38, bronze);
  const n = Math.round(w / 0.16);
  for (let i = 0; i <= n; i++) {
    const c = u - w / 2 + (w * i) / n;
    slabOn(out, 'metal', at, c - 0.02, c + 0.02, y, y + 0.84, d + 0.37, bronze);
  }
}

/** Ashlar courses drawn as thin lines, with upright joints that change from row to row. */
function courses(out, at, u0, u1, y0, y1, d = 0.012) {
  const h = 0.62;
  for (let j = 0; y0 + j * h < y1 - 0.1; j++) {
    const y = y0 + j * h;
    sheet(out, 'wall', at, u0, u1, y - 0.014, y + 0.014, d, joint);
    const w = 1.55;
    for (let u = u0 + (j % 2 ? 0.45 : 1.2); u < u1 - 0.25; u += w)
      sheet(out, 'wall', at, u - 0.012, u + 0.012, y + 0.014, Math.min(y1, y + h) - 0.014, d, joint);
  }
}

/** Row of palmettes on a raised edge. */
function cresting(out, at, u0, u1, y, gap, d, detail) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / gap));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    const shape = [
      [u - 0.24, y - 0.02],
      [u + 0.24, y - 0.02],
      [u + 0.3, y + 0.28],
      [u, y + 0.58],
      [u - 0.3, y + 0.28],
    ];
    if (detail > 2) {
      const leaf = [
        [-0.42, 0],
        [0.42, 0],
        [0.46, 0.14],
        [0.27, 0.22],
        [0.3, 0.42],
        [0, 0.62],
        [-0.3, 0.42],
        [-0.27, 0.22],
        [-0.46, 0.14],
      ];
      relief(out, 'trim', at, leaf.map(([x, h]) => [u + x, y - 0.02 + h]), d - 0.2, d, trim);
    }
    else
      for (const back of [0, 1]) {
        const p = shape.map(([x, h]) => at(x, h, d - 0.2 * back));
        for (const t of [[0, 1, 2], [0, 2, 4], [4, 2, 3]])
          face(out, 'trim', (back ? t.toReversed() : t).map((i) => p[i]), trim);
      }
  }
}

/* ---------------------------------------------------------------- body */

function shell(out, detail) {
  const steps = [4, 8, 12, 20][detail];
  slab(out, 'base', fullRing(steps), footing, floor + 0.02, base);
  if (detail) slab(out, 'wall', storeyRing(steps), floor - 0.05, capital, white);
  else slab(out, 'wall', outline([A, W1, ...sweep(-porchEnd, porchEnd, 3.4, steps), W2, D, B, L, R]), floor - 0.05, capital, white);
  slab(out, 'wall', fullRing(steps), capital - 0.02, deck, white);
  // Front bay, higher than the wings.
  const bay = outline([...sweep(-bayEnd, bayEnd, 0.3, steps), ...sweep(-bayEnd + 0.4, bayEnd - 0.4, 5, steps).toReversed()]);
  slab(out, 'wall', bay, deck - 0.1, 25, white);
  const run = [spot(-bayEnd + 0.2, 4), ...sweep(-bayEnd, bayEnd, 0.3, steps), spot(bayEnd - 0.2, 4)];
  along(out, 'trim', run, 24.62, 25.05, 0.38, trim, -0.3);
  if (detail) along(out, 'trim', run, 25.03, 25.5, 0.1, trim, -0.25);
  if (detail > 1) {
    const n = 20;
    for (let i = 0; i < n; i++) {
      const s = -bayEnd + 0.9 + ((2 * bayEnd - 1.8) * i) / (n - 1);
      cresting(out, flatAt(s, 0.3), -0.5, 0.5, 25.5, 1, 0.12, detail);
    }
  }
  // Bands of the wings and the other sides.
  along(out, 'trim', seen, 18.55, cornice, 1, trim);
  along(out, 'trim', seen, 22.15, detail ? 22.5 : 22.85, detail ? 0.3 : 0.15, trim, -0.25);
  if (detail) {
    along(out, 'trim', seen, 22.48, 22.85, 0.06, trim, -0.25);
    along(out, 'trim', seen, floor - 0.1, floor + 0.55, 0.16, trim);
    along(out, 'trim', seen, capital, 17.15, 0.12, trim);
    along(out, 'trim', seen, 18.25, 18.57, 0.4, trim);
  }
  if (detail > 1) along(out, 'trim', seen, 17.15, 17.32, 0.24, trim);
  for (let i = 1; i < seen.length; i++) {
    const wall = wallAt(seen[i - 1], seen[i]);
    if (detail > 1) cresting(out, wall.at, 0.3, wall.length - 0.3, 22.84, 1.95, 0.08, detail);
    if (detail > 1) {
      const n = Math.round(wall.length / (detail > 2 ? 0.86 : 1.5));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * wall.length) / n;
        if (i === 4 && Math.abs(u - wall.length / 2) < 6.4) continue;
        if (detail < 3) sheet(out, 'trim', wall.at, u - 0.3, u + 0.3, 18.29, 18.55, 0.43, joint);
        else slabOn(out, 'trim', wall.at, u - 0.17, u + 0.17, 18.3, 18.56, 0.82, trim);
      }
    }
  }
}

/** Windows of the two wings beside the front bay. */
function frontWings(out, detail) {
  for (const [p, q, u] of [
    [A, W1, 4.1],
    [W2, D, 3.05],
  ]) {
    const { at, length } = wallAt(p, q);
    for (const [lo, hi] of [
      [5.95, 8.3],
      [10.06, 12.42],
      [14.35, 16.2],
      [19.45, 21.2],
    ])
      if (detail) windowAt(out, at, u, 1.45, lo, hi, detail);
    if (detail > 2) {
      courses(out, at, 0.05, u - 1, floor + 0.62, capital);
      courses(out, at, u + 1, length - 0.05, floor + 0.62, capital);
    }
  }
}

/** One long side: column bays at both ends and a run of engaged piers between them. */
function side(out, { from, to, bays }, detail) {
  const { at, length } = wallAt(from, to);
  const c = length / 2;
  const w = 4.08;
  const ends = [sideBay.from, length - sideBay.from];
  for (const e of detail ? ends : []) {
    const [x, z] = plan(at(e, 0, -0.35));
    column(out, [x, z], 0.66, floor + 0.5, capital + 0.02, detail);
    for (const s of [-1, 1]) pilaster(out, at, e + s * (sideBay.half + 0.62), 1.15, floor + 0.5, capital, 0.2, detail);
    const inner = (u, y, d = 0) => at(u, y, d - sideBay.depth);
    for (const s of [-1, 1])
      for (const [lo, hi] of [
        [5.95, 8.6],
        [10.3, 12.4],
        [14.2, 16],
      ])
        windowAt(out, inner, e + s * 2.3, 1.3, lo, hi, detail, { sill: detail > 2 });
  }
  if (detail)
    for (const u of [1.65, length - 1.65])
      for (const [lo, hi] of [
        [5.95, 7.9],
        [10.5, 12.2],
        [14.9, 16.2],
      ])
        windowAt(out, at, u, 0.62, lo, hi, detail, { cols: 1, sill: false });
  const u0 = c - (bays * w) / 2;
  for (let k = 0; k < bays; k++) {
    const u = u0 + (k + 0.5) * w;
    if (!detail) {
      if (k % 2 === 0) sheet(out, 'glass', at, u - 0.65, u + 0.65, 6, 16, 0.05, pane);
      continue;
    }
    if (k) pilaster(out, at, u0 + k * w, 0.82, floor + 0.5, capital, 0.32, detail);
    windowAt(out, at, u, 1.3, 14, 16.05, detail, { rows: 4 });
    if (detail > 1) {
      balcony(out, at, u, 1.9, 13.9, detail, 0.03);
      archAt(out, at, u, 1.3, 5.95, 8.6, detail, 0.03, pane, 0.65, 0.24);
      windowAt(out, at, u, 1.2, 10.75, 12.7, detail);
      lip(out, at, u - 1, u + 1, 10.2, 10.42, 0.28, detail);
      windowAt(out, at, u, 0.9, 19.65, 20.95, detail, { rows: 2 });
    } else sheet(out, 'glass', at, u - 0.65, u + 0.65, 5.95, 12.7, 0.05, pane);
  }
  if (detail > 2)
    for (const [a, b] of [
      [0.05, 1.1],
      [2.2, ends[0] - sideBay.half - 1.3],
      [ends[1] + sideBay.half + 1.3, length - 2.2],
      [length - 1.1, length - 0.05],
    ])
      courses(out, at, a, b, floor + 0.62, capital);
  // Windows of the basement storey, which shows where the ground is lower.
  if (detail > 1)
    for (let u = 6; u < length - 4; u += 4.08) windowAt(out, at, u, 1.1, 1.5, 3.1, 2, { sill: false });
}

/* ---------------------------------------------------------------- front bay */

const strokes = {
  A: '00-25 25-40 12-32',
  F: '00-05 05-45 03-33',
  H: '00-05 40-45 03-43',
  I: '20-25',
  L: '05-00 00-40',
  M: '00-05 05-22 22-45 45-40',
  N: '00-05 05-40 40-45',
  O: '00-05 05-45 45-40 40-00',
  R: '00-05 05-45 45-43 43-03 13-40',
  S: '45-05 05-03 03-43 43-40 40-00',
  T: '20-25 05-45',
  U: '05-00 00-40 40-45',
  E: '00-05 05-45 03-33 00-40',
  Y: '05-23 23-45 23-20',
};
/** The museum's name in thin strokes; `place(u, y)` puts a point on its wall. */
function inscription(out, place, width, y, height) {
  const text = 'NATIONAL MUSEUM OF NATURAL HISTORY';
  const pace = width / text.length;
  for (const [i, letter] of [...text].entries()) {
    if (!strokes[letter]) continue;
    const u0 = (i + 0.14 - text.length / 2) * pace;
    const point = (code) => [u0 + (Number(code[0]) / 4) * pace * 0.72, y + (Number(code[1]) * height) / 5];
    for (const stroke of strokes[letter].split(' ')) {
      const [a, b] = stroke.split('-').map(point);
      const d = [b[0] - a[0], b[1] - a[1]];
      const l = Math.hypot(...d);
      const n = [(-d[1] / l) * height * 0.06, (d[0] / l) * height * 0.06];
      const p = [
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ];
      face(out, 'metal', p.map(([u, v]) => place(u, v)), letters);
    }
  }
}

function frontBay(out, detail) {
  const steps = [4, 8, 12, 20][detail];
  // Entablature over the columns.
  const layer = (y0, y1, d, half, color = trim) => {
    const run = [spot(-half, 1), ...sweep(-half, half, d, steps), spot(half, 1)];
    slab(out, 'trim', outline(run), y0, y1, color);
  };
  layer(capital, 18.6, -0.72, 14.75);
  if (detail) {
    layer(17.12, 17.26, -0.86, 14.88);
    layer(18.58, 19.12, -1.15, 15.15);
    layer(19.1, 19.45, -2, 16);
    layer(19.43, 19.62, -2.12, 16.1);
    layer(19.6, 21.05, -0.55, 14.4);
  } else {
    layer(18.58, 19.62, -2, 16);
    layer(19.6, 21.05, -0.55, 14.4);
  }
  for (let i = 0; i < 6; i++) column(out, spot((i - 2.5) * pitch, 0), detail > 1 ? 0.62 : 0.7, floor, capital + 0.02, detail);
  for (const s of [-1, 1]) pilaster(out, flatAt(s * endPier, 0.3), 0, 1.35, floor, capital + 0.02, 0.62, detail, true);
  for (let i = -3; i <= 3; i++) {
    const at = flatAt(i * pitch, porch);
    const upper = flatAt(i * pitch, 0.3);
    if (detail) windowAt(out, upper, 0, 1.4, 21.7, 23.56, detail);
    if (!detail) {
      if (i % 2) sheet(out, 'glass', flatAt(i * pitch, 3.4), -1.4, 1.4, floor, 11, 0.05, pane);
      continue;
    }
    windowAt(out, at, 0, 1.65, 13.45, 16.05, detail, { cols: 3, rows: 5, sill: false });
    balcony(out, at, 0, 2.3, 13.35, detail, 0.03);
    if (i % 2) {
      if (detail < 2) {
        archAt(out, at, 0, 2.75, floor, 9.9, detail, 0.05, wood, 1.4);
        continue;
      }
      archAt(out, at, 0, 2.75, 9.12, 9.9, detail, 0.05, pane, 1.4, 0.36);
      sheet(out, 'glass', at, -1.37, 1.37, floor, 8.42, 0.05, wood);
      slabOn(out, 'trim', at, -1.37, 1.37, 8.4, 9.14, 0.16, trim);
      for (const s of [-1, 1]) slabOn(out, 'trim', at, s * 1.54 - 0.17, s * 1.54 + 0.17, floor, 9.92, 0.17, trim);
      if (detail > 2) {
        slabOn(out, 'metal', at, -0.03, 0.03, floor, 8.4, 0.1, bronze);
        for (const s of [-1, 1])
          for (let k = 0; k < 4; k++)
            slabOn(out, 'glass', at, s * 0.68 - 0.42, s * 0.68 + 0.42, 4.45 + k * 0.98, 5.25 + k * 0.98, 0.1, rgb('6b3428'));
        for (const u of [-0.9, -0.45, 0, 0.45, 0.9]) sheet(out, 'metal', at, u - 0.03, u + 0.03, 9.14, 10.9, 0.08, bronze);
        sheet(out, 'metal', at, -1.3, 1.3, 9.95, 10.01, 0.09, bronze);
      }
    } else {
      windowAt(out, at, 0, 1.4, 6.1, 8.55, detail, { cols: 4, rows: 6 });
      if (detail > 2) slabOn(out, 'trim', at, -0.5, 0.5, 10.2, 11.9, 0.07, trim);
    }
  }
  if (!detail) return;
  // Moulding between the storeys of the porch and its ceiling beams.
  const ledge = sweep(-porchEnd, porchEnd, porch, steps);
  along(out, 'trim', ledge, 12.85, 13.1, 0.2, trim);
  if (detail < 2) return;
  for (let i = 0; i < 6; i++) {
    const at = flatAt((i - 2.5) * pitch, 0);
    const [p, q] = [at(-0.4, 0, 0), at(0.4, 0, 0)];
    const [r, s] = [at(0.4, 0, -porch), at(-0.4, 0, -porch)];
    slab(out, 'trim', outline([p, q, r, s].map(plan)), 15.95, capital + 0.01, trim);
  }
  for (const i of [-2, 0, 2]) {
    const [x, , z] = flatAt(i * pitch, 1.6)(0, 0);
    bar(out, 'metal', [x, 12.9, z], [x, capital, z], 0.05, bronze);
    turned(out, 'metal', [[x, 11.8, z, 0.05], [x, 12.05, z, 0.24], [x, 12.7, z, 0.3], [x, 13, z, 0.06]], 6, bronze);
  }
  const place = (u, y) => flatAt(u, -0.72)(0, y, 0.015);
  inscription(out, place, 15.4, 17.65, 0.66);
  // Wreaths and scrolls at both ends of the frieze.
  for (const s of detail > 2 ? [-1, 1] : []) {
    for (const u of [9.15, 13.35]) {
      const at = flatAt(s * u, -0.72);
      const n = 12;
      for (let k = 0; k < n; k++) {
        const [a, b] = [(2 * Math.PI * k) / n, (2 * Math.PI * (k + 1)) / n];
        const p = (r, t) => [r * Math.cos(t), 17.95 + r * Math.sin(t)];
        relief(out, 'trim', at, [p(0.26, a), p(0.44, a), p(0.44, b), p(0.26, b)], -0.03, 0.08, joint);
      }
    }
    for (let k = 0; k < 6; k++)
      slabOn(out, 'trim', flatAt(s * (10.1 + k * 0.45), -0.72), -0.14, 0.14, 17.7 + (k % 2) * 0.18, 18.05 + (k % 2) * 0.18, 0.07, joint);
  }
  const count = detail > 2 ? 40 : 20;
  for (let i = 0; i < count; i++) {
    const s = -15.3 + (30.6 * i) / (count - 1);
    slabOn(out, 'trim', flatAt(s, -1.15), -0.17, 0.17, 18.82, 19.11, 0.72, trim);
  }
  if (detail > 2) {
    for (const s of [-1, 1]) {
      // Pier walls beside the porch.
      const [a, b] = s < 0 ? [-bayEnd, -endPier - 0.72] : [endPier + 0.72, bayEnd];
      const wall = wallAt(spot(a, 0.3), spot(b, 0.3));
      courses(out, wall.at, 0.05, wall.length - 0.02, floor + 0.62, 24.5, 0.04);
      const end = s < 0 ? wallAt(W1, spot(-bayEnd, 0.3)) : wallAt(spot(bayEnd, 0.3), W2);
      courses(out, end.at, 0.03, end.length - 0.03, floor + 0.62, 24.5);
    }
    for (let i = -3; i < 3; i++) {
      const wall = wallAt(spot((i + 0.5) * pitch - 1.1, 0.3), spot((i + 0.5) * pitch + 1.1, 0.3));
      courses(out, wall.at, 0, wall.length, 21.4, 24.5);
    }
  }
}

/* ---------------------------------------------------------------- stairs */

const flight = { foot: 50.2, head: 38.2, split: 45.6 };
function stairs(out, detail) {
  const n = [2, 7, 14, 28][detail];
  for (let k = 0; k < n; k++) {
    const y = (floor * (k + 1)) / n;
    const z = flight.foot - ((flight.foot - flight.head) * k) / n;
    const lower = z > flight.split + 0.01;
    const [x0, x1] = lower ? [-11.2, 22.14] : [-11.3, 22.24];
    block(out, 'stairs', [x0, k ? y - floor / n - 0.03 : footing, 34], [x1, y, z], k % 2 && detail > 2 ? rgb('ab9d8e') : step);
    if (detail > 2) {
      const h = floor / n;
      if (k) face(out, 'stairs', [[x0, y - h, z + 0.012], [x1, y - h, z + 0.012], [x1, y - 0.035, z + 0.012], [x0, y - 0.035, z + 0.012]], riser);
    }
  }
  // Paving between the head of the stairs and the columns lies on the last step.
  for (const s of [-1, 1]) {
    const X = (x) => front.x + s * x;
    const ring = (list) => outline(list.map(([x, z]) => [X(x), z]));
    const cheek = [
      [14.6, flight.split],
      [17.4, flight.split],
      [18.9, 35.6],
      [16.5, 35.6],
      [16.35, 38.2],
    ];
    slab(out, 'base', ring(cheek), footing, floor + (detail ? 0.02 : 0.5), base);
    if (detail) slab(out, 'trim', ring(cheek.map(([x, z], i) => [x + [-0.08, 0.08, 0.08, -0.08, -0.08][i], z + (i < 2 ? 0.08 : 0)])), floor, floor + 0.5, trim);
    // Sloping cheek of the lower flight with its end block.
    const slope = [
      [flight.split - 0.2, footing],
      [flight.split - 0.2, 3.25],
      [flight.split + 0.2, 3.25],
      [flight.foot - 1.1, 1.35],
      [flight.foot - 0.35, 1.35],
      [flight.foot - 0.35, footing],
    ];
    const [e0, e1] = [X(16.05), X(17.6)].sort((a, b) => a - b);
    extrude(out, 'base', slope, (z, y, x) => [x, y, z], e0, e1, trim);
    if (!detail) continue;
    // Drum with garlands and the tall flagpole.
    const [px, pz] = [X(15.9), 44.4];
    block(out, 'trim', [px - 1.05, floor + 0.48, pz - 1.05], [px + 1.05, floor + 0.85, pz + 1.05], trim);
    turned(
      out,
      'trim',
      [
        [px, floor + 0.83, pz, 0.95],
        [px, floor + 1.1, pz, 0.82],
        [px, floor + 2.05, pz, 0.66],
        [px, floor + 2.12, pz, 0.78],
        [px, floor + 2.3, pz, 0.78],
      ],
      [4, 6, 10, 16][detail],
      trim,
    );
    turned(
      out,
      'metal',
      [
        [px, floor + 2.28, pz, 0.32],
        [px, floor + 2.75, pz, 0.24],
        [px, floor + 2.85, pz, 0.17],
        [px, 17.9, pz, 0.12],
        [px, 17.95, pz, 0.24],
        [px, 18.25, pz, 0.28],
        [px, 18.5, pz, 0.1],
      ].slice(0, detail > 1 ? 7 : 4),
      [3, 4, 6, 10][detail],
      bronze,
    );
    if (detail < 2) continue;
    if (detail > 2) {
      // Key pattern of the parapet, simplified to a row of small squares.
      for (let i = 0; i < 9; i++) {
        const u = px - 1.25 + i * 0.32;
        const y = floor + 0.14;
        face(out, 'trim', [[u - 0.1, y, flight.split + 0.095], [u + 0.1, y, flight.split + 0.095], [u + 0.1, y + 0.2, flight.split + 0.095], [u - 0.1, y + 0.2, flight.split + 0.095]], joint);
      }
    }
  }
}

/** Paving from the foot of the stairs to the mapped edge of the circle. */
function apron(out) {
  // Keep the thin surface above the viewer's 0.18 m land cover.
  const lift = 0.24;
  const rows = mapFrame.geometry.frontApronStations.map(({ station, lateralEdges, modelHeight }) =>
    lateralEdges.map((x) => [x, modelHeight + lift, station]),
  );
  for (let i = 1; i < rows.length; i++)
    face(out, 'base', [rows[i - 1][0], rows[i][0], rows[i][1], rows[i - 1][1]], paving);
}

/* ---------------------------------------------------------------- Kalaw corner */

function corner(out, detail) {
  const at = kalawAt;
  const order = kalawBay.order;
  // Entrance block with its low parapet; the storey above stands behind it.
  const ring = (half, d) => outline([at(-half, 0, -0.3), at(half, 0, -0.3), at(half, 0, d), at(-half, 0, d)].map(plan));
  slab(out, 'base', ring(6, 6.2), footing, floor + 0.2, base);
  if (detail) slab(out, 'trim', ring(6.22, 6.42), floor + 0.18, floor + 0.62, trim);
  const wallFront = [
    [-5.9, -0.2],
    [-5.9, 6.1],
    [5.9, 6.1],
    [5.9, -0.2],
  ].map(([u, d]) => plan(at(u, 0, d)));
  along(out, 'trim', wallFront, floor + (detail ? 0.6 : 0.1), 5.85, 0.05, trim, -0.35);
  const face0 = (u, y, d = 0) => at(u, y, 6.2 + d);
  archAt(out, face0, 0, 4.5, 0.05, 2.35, detail, 0.04, pane, 1.1, 0.34);
  if (detail > 1) {
    inscription(out, (u, y) => at(u, y, 6.165), 7.4, 5.1, 0.42);
    for (const y of [0.55, 1.3, 2.05, 2.8, 3.55])
      for (const [a, b] of [
        [-5.95, -2.65],
        [2.65, 5.95],
      ])
        sheet(out, 'base', face0, a, b, y - 0.03, y + 0.03, 0.02, joint);
    if (detail > 2)
      for (const u of [-1.5, -0.75, 0, 0.75, 1.5]) sheet(out, 'metal', face0, u - 0.04, u + 0.04, 0.05, 3.1, 0.08, bronze);
  }
  // Order of two piers and two columns before the recessed wall.
  const c1 = order - 0.1;
  for (const s of [-1, 1]) {
    const [u0, u1] = [s * 4.96 - 0.64, s * 4.96 + 0.64];
    const pier = [at(u0, 0, -0.1), at(u1, 0, -0.1), at(u1, 0, order), at(u0, 0, order)].map(plan);
    if (detail) {
      slab(out, 'trim', outline(pier), floor + 0.1, capital, white);
      pilaster(out, (u, y, d = 0) => at(u, y, d + order), s * 4.96, 1.28, floor + 0.1, capital, 0.06, detail);
      column(out, plan(at(s * 2.93, 0, c1 - 0.6)), 0.55, floor + 0.1, capital + 0.02, detail);
    } else slab(out, 'trim', outline(pier), floor + 0.1, capital + 0.01, white);
  }
  const front0 = (u, y, d = 0) => at(u, y, order + d);
  const beam = (half, d) => outline([at(-half, 0, -0.1), at(half, 0, -0.1), at(half, 0, order + d), at(-half, 0, order + d)].map(plan));
  slab(out, 'trim', beam(5.62, 0.08), capital - 0.01, 18.42, trim);
  if (detail) slab(out, 'trim', beam(5.74, 0.2), 17.1, 17.3, trim);
  slab(out, 'trim', beam(6.62, 1.05), 18.4, 19.02, trim);
  // Pediment.
  const [half, foot, tip] = [6.62, 19, 21.95];
  relief(out, 'trim', front0, [[-half, foot], [half, foot], [0, tip]], -order - 0.1, 0.12, recess);
  for (const s of [-1, 1]) {
    const rake = [
      [s * half, foot],
      [0, tip - 0.55],
      [0, tip + 0.02],
      [s * half, foot + 0.55],
    ];
    relief(out, 'trim', front0, rake, -order - 0.1, 1.05, trim);
  }
  // Raised middle of the attic.
  slab(out, 'wall', outline([at(-5.85, 0, -1), at(5.85, 0, -1), at(5.85, 0, 0.32), at(-5.85, 0, 0.32)].map(plan)), 19, detail ? 23.2 : 23.55, white);
  if (!detail) return;
  along(out, 'trim', [at(-5.85, 0, -1), at(-5.85, 0, 0.32), at(5.85, 0, 0.32), at(5.85, 0, -1)].map(plan), 22.9, 23.2, 0.22, trim);
  along(out, 'trim', [at(-5.85, 0, -1), at(-5.85, 0, 0.32), at(5.85, 0, 0.32), at(5.85, 0, -1)].map(plan), 23.18, 23.55, 0.05, trim);
  cresting(out, (u, y, d) => at(u, y, d + 0.32), -5.7, 5.7, 23.54, 1.6, 0.06, detail);
  const inner = (u, y, d = 0) => at(u, y, d - kalawBay.depth);
  archAt(out, inner, 0, 3.1, 6.6, 10.35, detail, 0.05, pane, 1.65, 0.45);
  windowAt(out, inner, 0, 1.72, 14.05, 16.1, detail, { cols: 3, rows: 4, sill: false });
  balcony(out, inner, 0, 2.6, 13.9, detail, 0.03);
  for (const s of [-1, 1])
    for (const [lo, hi] of [
      [6.2, 7.6],
      [10.5, 12.05],
      [14.8, 16.1],
    ])
      windowAt(out, inner, s * 3.95, 0.68, lo, hi, detail, { cols: 1, sill: false });
  if (detail < 3) {
    if (detail > 1)
      for (const u of [-0.75, 0, 0.75]) sheet(out, 'metal', inner, u - 0.05, u + 0.05, 6.6, 11.7, 0.09, bronze);
    return;
  }
  for (const u of [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2])
    sheet(out, 'metal', inner, u - 0.035, u + 0.035, 6.6, 10.4 + 1.55 * Math.sqrt(1 - (u / 1.56) ** 2), 0.09, bronze);
  for (let y = 7.2; y < 11; y += 0.55) sheet(out, 'metal', inner, -1.5, 1.5, y - 0.03, y + 0.03, 0.095, bronze);
  const end = kalaw.length / 2;
  for (const [a, b] of [
    [-end + 0.05, -5.65],
    [5.65, end - 0.05],
  ])
    courses(out, at, a, b, floor + 0.62, capital);
  for (let k = 0; k < 15; k++) {
    const u = -6.2 + (12.4 * k) / 14;
    slabOn(out, 'trim', front0, u - 0.16, u + 0.16, 18.12, 18.41, 0.8, trim);
  }
}

/** Low hall in the middle of the rear, known from the map only. */
function annex(out, detail) {
  const ring = outline([2, 3, 4, 5].map((i) => measuredOutline[i]));
  slab(out, 'base', ring, footing, detail ? 6.3 : 6.55, base);
  if (detail) slab(out, 'roof', offset(ring, 0.15), 6.28, 6.55, annexRoof);
}

/* ---------------------------------------------------------------- roof and dome */

const dome = { r: 20.7, y: 31, rise: 9, power: 1.8 };
function roofs(out, detail) {
  const steps = [4, 8, 12, 20][detail];
  // The edge follows the front in a flatter curve.
  const edge = outline([
    ...Array.from({ length: steps + 1 }, (_, i) => {
      const x = -20.4 + (51.4 * i) / steps;
      return [x, 32.5 + 2.6 * ((x - 5.3) / 25.7) ** 2];
    }),
    ...offset(outline([A, D, B, L, R]), -0.35).filter((p) => p[1] < 20),
  ]);
  const lift = (ring, y) => ring.map(([x, z]) => [x, y, z]);
  const rows = [
    [offset(edge, -3.1), deck - 0.1],
    [offset(edge, -3.1), 27.1],
    [edge, 28.35],
    [edge, 28.72],
    [offset(edge, -4.4), 29.75],
  ];
  const looks = [
    ['glass', band],
    ['metal', soffit],
    ['roof', sheetMetal],
    ['roof', sheetMetal],
  ];
  const lines = rows.map(([ring, y]) => lift(ring, y));
  for (let j = 1; j < lines.length; j++)
    for (let i = 0; i < edge.length; i++) {
      const k = (i + 1) % edge.length;
      const [a, b, c, d] = [lines[j - 1][i], lines[j - 1][k], lines[j][k], lines[j][i]];
      face(out, looks[j - 1][0], [a, b, c], looks[j - 1][1]);
      face(out, looks[j - 1][0], [a, c, d], looks[j - 1][1]);
    }
  for (const [a, b, c] of triangles(rows[4][0]))
    face(out, 'roof', [c, b, a].map((i) => lines[4][i]), deckTone);
  if (detail) slab(out, 'metal', offset(edge, -2), 26.2, 26.5, sheetMetal);
  if (detail > 1) {
    const inner = rows[0][0];
    for (let i = 0; i < inner.length; i++) {
      const q = inner[(i + 1) % inner.length];
      const wall = wallAt(inner[i], q);
      const n = Math.max(1, Math.round(wall.length / (detail > 2 ? 1.6 : 3.2)));
      for (let k = 0; k < n; k++) {
        const u = (k * wall.length) / n;
        sheet(out, 'metal', wall.at, u, u + 0.1, deck, 27, 0.03, rgb('1f2428'));
      }
    }
  }
  // White stair houses behind the wings.
  for (const [x0, x1] of [
    [-18.4, -13],
    [24, 28.4],
  ])
    block(out, 'wall', [x0, deck - 0.1, 29], [x1, 26.7, 33.9], white);
  // Glazed dome: rings of triangles, light and dark by turns.
  const n = [10, 18, 28, 28][detail];
  const m = [3, 5, 9, 9][detail];
  const ringAt = (j) => {
    const t = 1 - j / m;
    const y = dome.y + dome.rise * (1 - t ** dome.power);
    return Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * (i + (j % 2) / 2)) / n;
      return [dome.r * t * Math.sin(a), y, dome.r * t * Math.cos(a)];
    });
  };
  turned(out, 'metal', [[0, 29.6, 0, dome.r + 0.35], [0, dome.y - 0.1, 0, dome.r + 0.35], [0, dome.y + 0.12, 0, dome.r - 0.1]], n, sheetMetal);
  for (let j = 0; j < m; j++) {
    const [a, b] = [ringAt(j), j < m - 1 ? ringAt(j + 1) : null];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      if (!b) {
        face(out, 'glass', [a[i], a[k], [0, dome.y + dome.rise, 0]], i % 2 ? domeWhite : domeDark);
        continue;
      }
      // Odd rings are turned by half a step, so the upper corner alternates.
      const up = j % 2 ? k : i;
      face(out, 'glass', [a[i], a[k], b[up]], domeDark);
      const next = (up + 1) % n;
      face(out, 'glass', [b[up], a[k], b[next]], domeWhite);
      if (detail > 1) {
        const raise = (p) => [p[0], p[1] + 0.05, p[2]];
        for (const p of [a[i], a[k]]) {
          if (detail > 2) {
            bar(out, 'metal', raise(p), raise(b[up]), 0.16, rib);
            continue;
          }
          const q = b[up];
          const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
          const n2 = [(-(q[2] - p[2]) / l) * 0.13, 0, ((q[0] - p[0]) / l) * 0.13];
          const shift = (v, s) => raise(v).map((x, h) => x + s * n2[h]);
          const strip = [shift(p, -1), shift(q, -1), shift(q, 1), shift(p, 1)];
          face(out, 'metal', normalFor(...strip)[1] > 0 ? strip : strip.toReversed(), rib);
        }
      }
    }
  }
}

function build(out, detail) {
  shell(out, detail);
  frontWings(out, detail);
  frontBay(out, detail);
  for (const s of sides) side(out, s, detail);
  corner(out, detail);
  annex(out, detail);
  stairs(out, detail);
  if (detail) apron(out);
  roofs(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
