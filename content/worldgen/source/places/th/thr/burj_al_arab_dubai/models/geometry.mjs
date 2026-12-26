import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  membrane: {
    localRef: 'palette:#ffffff',
    name: 'white PTFE sail',
    slot: 'wall',
    roughness: 0.83,
    metallic: 0,
  },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.21 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue hotel glazing',
    slot: 'window',
    roughness: 0.24,
    metallic: 0.17,
  },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'roof', roughness: 0.8, metallic: 0 },
};

// Main dimensions come from three open photographs, solved together for the camera positions with
// the 321 m tip, the 210 m helipad and the mapped flank lines as controls. Heights in meters.
const fabric = [0.88, 0.87, 0.83];
const seam = [0.72, 0.72, 0.69];
const white = [0.9, 0.9, 0.88];
const shade = [0.74, 0.76, 0.76];
const navy = [0.045, 0.13, 0.36];
const deep = [0.08, 0.27, 0.45];
const mid = [0.17, 0.41, 0.55];
const pale = [0.42, 0.58, 0.64];
const ivory = [0.62, 0.57, 0.46];
const landing = [0.26, 0.43, 0.32];

// Protomaps/OSM way 12700546 in the reviewed local frame, inset slightly for the footing.
const foundation = [
  [0, -55.5],
  [38.5, 35.8],
  [31.4, 41.9],
  [23.2, 46.6],
  [14.4, 50],
  [5, 51.9],
  [-4.3, 52],
  [-13.7, 50.8],
  [-22.7, 47.9],
  [-30.9, 43.4],
  [-38.5, 37.8],
];
const podiumTop = 9;
const roof = 204.6;
const storey = 6.6;
const sailFoot = 24;
const sailTop = 189;
const headTop = 275.5;

const apex = [0, -55.5];
const along = [0.3879, 0.9217];
const wingEnd = [-0.8209, 0.571];
const wingWidth = 13.5;

/** Piecewise linear reading of `[height, value, ...]` rows. */
function read(rows, y) {
  const next = rows.findIndex(([h]) => h >= y);
  const k = next < 0 ? rows.length - 1 : Math.max(1, next);
  const [a, b] = [rows[k - 1], rows[k]];
  const t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])));
  return a.slice(1).map((v, i) => v + (b[i + 1] - v) * t);
}

// Distance from the apex of the plan to the outer corner of a wing.
const cornerRows = [
  [0, 86],
  [66, 86],
  [86, 85.3],
  [105, 84],
  [118, 82.5],
  [130, 81],
  [147, 78],
  [163, 74.8],
  [178, 69.8],
  [191, 65],
  [roof, 59.3],
];
// How far the sail stands out before the line between the wing ends.
const bowRows = [
  [0, 8.6],
  [60, 9],
  [99, 9.6],
  [119, 8.6],
  [139, 7.4],
  [160, 4.9],
  [181, 2.7],
  [roof, 1.2],
];
// Center line of one bowed leg of the exoskeleton: height, x, z.
const legRows = [
  [0, 43.2, 15.6],
  [60, 42.9, 15.3],
  [85, 42.4, 14.8],
  [100, 41.8, 14.1],
  [115, 40.6, 12.8],
  [130, 38.6, 10.5],
  [145, 35.2, 6.9],
  [160, 31.4, 2.6],
  [175, 27.6, -1.8],
  [185, 25, -5.2],
  [195, 22.5, -9],
  [205, 20.1, -12.9],
  [215, 17.8, -17],
  [225, 15.4, -21.2],
  [235, 13, -25.7],
  [245, 10.5, -30.4],
  [255, 7.9, -35.4],
  [265, 5.6, -40],
  [headTop, 4.4, -43.6],
];
const legPlane = [0.5144, 0.8575];
const legNormal = [0.8575, -0.5144];
const chord = [4.4, -44.4];

function corner(y) {
  const [t] = read(cornerRows, y);
  return [apex[0] + along[0] * t, apex[1] + along[1] * t];
}
function inner(y) {
  const [x, z] = corner(y);
  return [x + wingEnd[0] * wingWidth, z + wingEnd[1] * wingWidth];
}
/** A point of the sail; `u` runs from one wing end (-1) to the other (1). */
function sail(u, y, out = 0) {
  const [x, z] = inner(y);
  const [bow] = read(bowRows, y);
  return [u * x, y, z + (bow + out) * (1 - u * u) + out * 0.35];
}

function face(out, slot, points, direction, color) {
  const normal = normalFor(...points.slice(0, 3));
  const p = normal.reduce((n, v, i) => n + v * direction[i], 0) > 0 ? points : points.toReversed();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

/** Straight box between two points; `u` and `v` are its half sizes along the two given axes. */
function bar(out, a, b, u, v, color, slot = 'steel') {
  const ring = (p) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => p.map((n, k) => n + i * u[k] + j * v[k]));
  const rings = [ring(a), ring(b)];
  const inside = rings[0][0].map((n, k) => (n + rings[1][2][k]) / 2);
  const middle = [0, 1, 2].map((k) => (rings[0][0][k] + rings[0][1][k] + rings[1][0][k]) / 3);
  const normal = normalFor(rings[0][0], rings[0][1], rings[1][1]);
  const flipped = normal.reduce((n, w, k) => n + w * (middle[k] - inside[k]), 0) < 0;
  loft(out, slot, flipped ? rings.map((r) => r.toReversed()) : rings, color);
}

const mirror = (side) => (p) => [p[0] * side, p[1], p[2]];

function wing(out, side, level) {
  const m = mirror(side);
  const outward = [side * along[1], 0, -along[0]];
  const forward = [side * wingEnd[1], 0, -wingEnd[0]];
  const count = { master: 30, district: 15, skyline: 10 }[level];
  const height = (roof - (roof - 30 * storey)) / count;
  const strip = level === 'skyline' ? 0.42 : 0.31;
  const rear = [4.6, -44.6];
  const offset = (p, n, d) => [p[0] + n[0] * d, p[1], p[2] + n[2] * d];
  for (let i = 0; i < count; i++) {
    const y0 = roof - (i + 1) * height;
    const y1 = y0 + height;
    if (y1 <= podiumTop) continue;
    const [a, b] = [corner(y0), corner(y1)];
    const [c, d] = [inner(y0), inner(y1)];
    const lift = ([x, z], y) => m([x, y, z]);
    const dark = [9.5, -33];
    // Flank: a dark bay beside the mast, then lighter glass.
    if (level === 'skyline') {
      face(
        out,
        'glass',
        [lift(rear, y0), lift(a, y0), lift(b, y1), lift(rear, y1)],
        outward,
        i % 2 ? mid : [0.26, 0.48, 0.58],
      );
    } else {
      face(
        out,
        'glass',
        [lift(rear, y0), lift(dark, y0), lift(dark, y1), lift(rear, y1)],
        outward,
        i % 3 === 1 ? deep : navy,
      );
      face(
        out,
        'glass',
        [lift(dark, y0), lift(a, y0), lift(b, y1), lift(dark, y1)],
        outward,
        [pale, mid, [0.3, 0.51, 0.6]][(i * 5 + (i >> 2)) % 3],
      );
    }
    face(
      out,
      'glass',
      [lift(a, y0), lift(c, y0), lift(d, y1), lift(b, y1)],
      forward,
      [navy, deep, mid, deep][(i * 3 + (i >> 2)) % 4],
    );
    // White floor bands stand out before the glass.
    const top = y1;
    const low = y1 - height * strip;
    const depth = level === 'master' ? 0.4 : 0.25;
    for (const [from, to, n] of [
      [() => rear, corner, outward],
      [corner, inner, forward],
    ]) {
      const p = [lift(from(low), low), lift(to(low), low), lift(to(top), top), lift(from(top), top)];
      const q = p.map((v) => offset(v, n, depth));
      face(out, 'steel', q, n, white);
      if (level !== 'master') continue;
      face(out, 'steel', [p[0], p[1], q[1], q[0]], [0, -1, 0], shade);
      face(out, 'steel', [p[2], p[3], q[3], q[2]], [0, 1, 0], white);
    }
  }
  // White edges at both corners of the wing end.
  const steps = { master: 14, district: 6, skyline: 0 }[level];
  for (let i = 0; i < steps; i++) {
    const [y0, y1] = [i, i + 1].map((k) => podiumTop - 0.5 + ((roof + 0.9 - podiumTop) * k) / steps);
    for (const [place, r] of [
      [corner, 0.55],
      [inner, 0.75],
    ]) {
      const [a, b] = [place(y0), place(y1)];
      bar(
        out,
        m([a[0], y0, a[1]]),
        m([b[0], y1, b[1]]),
        [r * outward[0], 0, r * outward[2]],
        [r * -outward[2], 0, r * outward[0]],
        white,
      );
    }
  }
}

function sailFront(out, level) {
  const columns = { master: 18, district: 8, skyline: 4 }[level];
  const rows = { master: 12, district: 12, skyline: 5 }[level];
  const height = (sailTop - sailFoot) / rows;
  for (let row = 0; row < rows; row++) {
    const y0 = sailFoot + row * height;
    const shades = fabric.map((v) => v * (row % 2 ? 0.985 : 1));
    // Every panel swells a little between two seams.
    const cuts =
      level === 'skyline'
        ? [
            [0, 0],
            [1, 0],
          ]
        : level === 'district'
          ? [
              [0, 0],
              [0.5, 0.45],
              [1, 0],
            ]
          : [
              [0, 0],
              [0.05, 0],
              [0.3, 0.45],
              [0.7, 0.45],
              [1, 0],
            ];
    for (let k = 1; k < cuts.length; k++) {
      const [[f0, o0], [f1, o1]] = [cuts[k - 1], cuts[k]];
      const color = level === 'master' && k === 1 ? seam : shades;
      for (let i = 0; i < columns; i++) {
        const [u0, u1] = [i, i + 1].map((n) => (2 * n) / columns - 1);
        const [low, high] = [y0 + f0 * height, y0 + f1 * height];
        face(
          out,
          'membrane',
          [sail(u0, low, o0), sail(u1, low, o0), sail(u1, high, o1), sail(u0, high, o1)],
          [0, 0, 1],
          color,
        );
      }
    }
  }
  // Atrium glass above and below the sail stands a little behind it.
  const back = (u, y) => {
    const [x, , z] = sail(u, y);
    return [x, y, z - 1.6];
  };
  const bays = { master: 12, district: 6, skyline: 2 }[level];
  for (let i = 0; i < bays; i++) {
    const [u0, u1] = [i, i + 1].map((n) => (2 * n) / bays - 1);
    for (const [low, high, rim] of [
      [sailTop, roof, sailTop],
      [podiumTop, sailFoot, sailFoot],
    ]) {
      face(
        out,
        'glass',
        [back(u0, low), back(u1, low), back(u1, high), back(u0, high)],
        [0, 0, 1],
        level === 'skyline' || i % 4 > 1 ? navy : deep,
      );
      face(
        out,
        'membrane',
        [back(u0, rim), back(u1, rim), sail(u1, rim), sail(u0, rim)],
        [0, rim === sailTop ? 1 : -1, 0],
        white,
      );
    }
    if (level !== 'master' || i === 0 || i % 2) continue;
    for (const [low, high] of [
      [sailTop, roof],
      [podiumTop, sailFoot],
    ]) {
      const [a, b] = [back(u0, low), back(u0, high)];
      bar(out, a, b, [0.16, 0, 0], [0, 0, 0.3], white);
    }
  }
}

/** Mast, bowed leg, cross beams and lattice of one side. */
function truss(out, side, level) {
  const m = mirror(side);
  const n = [side * legNormal[0], 0, legNormal[1]];
  const d = [side * legPlane[0], 0, legPlane[1]];
  const scaled = (v, s) => v.map((x) => x * s);
  const at = (y) => {
    const [x, z] = read(legRows, y);
    return m([x, y, z]);
  };
  // Mast.
  const foot = m([chord[0], 0, chord[1]]);
  bar(out, foot, [foot[0], headTop, foot[2]], scaled(d, 3), scaled(n, 1.7), white);
  // Leg: a flat blade, 6.4 m deep in the plane of the frame.
  const heights = {
    master: [0, 60, 85, 100, 115, 130, 145, 160, 175, 190, 205, 220, 235, 250, 262, 273.4],
    district: [0, 85, 115, 145, 175, 205, 235, 255, 273.4],
    skyline: [0, 90, 145, 205, 273.4],
  }[level];
  const centers = heights.map(at);
  const rings = centers.map((p, i) => {
    const q = centers[Math.min(i + 1, centers.length - 1)];
    const o = centers[Math.max(i - 1, 0)];
    const run = Math.hypot(q[0] - o[0], q[2] - o[2]);
    const rise = q[1] - o[1];
    const length = Math.hypot(run, rise);
    // Across the leg inside its plane; level at the foot and at the top.
    const flat = i === 0 || i === centers.length - 1;
    const across = flat ? scaled(d, 3.5) : [d[0] * rise, run, d[2] * rise].map((v) => (3.2 * v) / length);
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => p.map((v, k) => v + a * across[k] + b * 1.25 * n[k]));
  });
  loft(out, 'steel', side > 0 ? rings : rings.map((r) => r.toReversed()), white);
  // Beams tie the leg to the mast at three levels.
  const levels = [192, 129.5, 67];
  for (const y of levels) {
    const p = at(y - 3);
    const mast = [foot[0] + d[0] * 2.4, y, foot[2] + d[2] * 2.4];
    bar(out, mast, p, [0, 2, 0], scaled(n, 1), white);
  }
  if (level === 'skyline') return;
  // A slender lattice falls from the leg to the mast in every bay.
  const bottoms = [132, 69.5, 3];
  for (const [i, y] of levels.entries()) {
    const start = at(y - 6);
    const from = [start[0] - d[0] * 4.4, y - 2.4, start[2] - d[2] * 4.4];
    const to = [foot[0] + d[0] * 4.6, bottoms[i], foot[2] + d[2] * 4.6];
    const slope = from.map((v, k) => v - to[k]);
    const size = Math.hypot(...slope);
    const horizontal = Math.hypot(slope[0], slope[2]);
    const aside = [
      (-d[0] * slope[1]) / size,
      horizontal / size,
      (-d[2] * slope[1]) / size,
    ].map((v) => v * 1.7);
    const rail = (s, t) => to.map((v, k) => v + slope[k] * t + aside[k] * s);
    const sides = level === 'master' ? 5 : 3;
    for (const s of [-1, 1]) tube(out, 'steel', rail(s, 0.02), rail(s, 0.98), 0.32, white, sides);
    if (level !== 'master') continue;
    const laces = 12;
    for (let k = 0; k < laces; k++) {
      const s = k % 2 ? 1 : -1;
      tube(
        out,
        'steel',
        rail(s, 0.02 + (0.96 * k) / laces),
        rail(-s, 0.02 + (0.96 * (k + 1)) / laces),
        0.2,
        white,
        4,
      );
    }
  }
}

/** The curved wall that joins the two masts at the back. */
function spine(out, level) {
  const points =
    level === 'skyline'
      ? [
          [-4.4, -45.4],
          [4.4, -45.4],
        ]
      : [
          [-4.4, -45.4],
          [-2.2, -47],
          [2.2, -47],
          [4.4, -45.4],
        ];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const [y0, y1] = [podiumTop - 1, 262];
    const n = [b[1] - a[1], 0, -(b[0] - a[0])];
    face(out, 'steel', [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], n, shade);
    const p = [a, b].map(([x, z]) => [x, z + 0.8]);
    face(
      out,
      'steel',
      [
        [p[0][0], roof - 1, p[0][1]],
        [p[1][0], roof - 1, p[1][1]],
        [p[1][0], y1, p[1][1]],
        [p[0][0], y1, p[0][1]],
      ],
      n.map((v) => -v),
      shade,
    );
    face(
      out,
      'steel',
      [[a[0], y1, a[1]], [b[0], y1, b[1]], [p[1][0], y1, p[1][1]], [p[0][0], y1, p[0][1]]],
      [0, 1, 0],
      white,
    );
  }
}

/** Spire with its slanted tip, higher on the side of the sail. */
function spire(out) {
  const [x, z0, z1] = [1.7, -45.9, -43.1];
  const ring = (rear, front) => [
    [-x, rear, z0],
    [x, rear, z0],
    [x, front, z1],
    [-x, front, z1],
  ];
  const rings = [ring(roof - 1, roof - 1), ring(313, 321)];
  loft(out, 'steel', normalFor(rings[0][0], rings[0][1], rings[1][1])[2] < 0 ? rings : rings.map((r) => r.toReversed()), white);
}

/** The restaurant: a flat oval tube across the mast. */
function restaurant(out, level) {
  const sides = { master: 24, district: 12, skyline: 6 }[level];
  const [cy, cz, half] = [198, -52, 30];
  const ring = (x, scale, lean = 0) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides;
      const [y, z] = [4.4 * scale * Math.sin(a), 10 * scale * Math.cos(a)];
      return [x + Math.sign(x) * lean * z, cy + y, cz + z];
    });
  // The ends lean back toward the sea.
  const stations = [-half, half].map((x) => ring(x, 1, -0.12));
  const orient = (rings) => {
    const n = normalFor(rings[0][0], rings[0][1], rings[1][1]);
    return n[1] * Math.sin(Math.PI / sides) + n[2] * Math.cos(Math.PI / sides) > 0
      ? rings
      : rings.map((r) => r.toReversed());
  };
  loft(out, 'steel', orient(stations), white, { cap: false });
  for (const x of [-half, half]) {
    const [rim, pane] = [ring(x, 1, -0.12), ring(x, 0.84, -0.12)];
    const sunk = pane.map(([px, y, z]) => [px - Math.sign(x) * 0.7, y, z]);
    const n = [Math.sign(x), 0, 0];
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      face(out, 'steel', [rim[i], rim[k], sunk[k], sunk[i]], n, white);
    }
    const p = x > 0 === normalFor(sunk[0], sunk[1], sunk[2])[0] > 0 ? sunk : sunk.toReversed();
    out.addConvexPolygon(
      'glass',
      'palette:#ffffff',
      p,
      normalFor(p[0], p[1], p[2]),
      (q) => [q[2], q[1]],
      navy,
    );
  }
}

function helipad(out, level) {
  const center = [0, 17.2];
  profile(
    out,
    [
      [197.5, 0.9, 0.9, 'steel', white],
      [203, 3, 3, 'steel', white],
      [206.8, 7, 7, 'steel', white],
      [208.7, 11.7, 11.7, 'steel', white],
      [209.4, 12, 12, 'steel', white],
      [210, 12, 12, 'deck', landing],
    ],
    { master: 32, district: 14, skyline: 8 }[level],
    center,
  );
  const tip = [center[0], 198.2, center[1]];
  if (level === 'skyline') {
    tube(out, 'steel', [0, sailTop - 2, 12], tip, 0.9, white, 4);
    return;
  }
  tube(out, 'steel', [0, sailTop - 1, 13.6], tip, 0.6, white, 6);
  for (const side of [-1, 1]) {
    const [x, z] = inner(sailTop);
    tube(out, 'steel', [side * (x - 0.4), sailTop, z], [side * 0.6, 201, center[1] - 0.6], 0.55, white, 6);
  }
  if (level !== 'master') return;
  const [cx, cz] = center;
  for (const [lo, hi] of [
    [
      [cx - 2.4, 209.9, cz - 3.2],
      [cx - 1.7, 210.05, cz + 3.2],
    ],
    [
      [cx + 1.7, 209.9, cz - 3.2],
      [cx + 2.4, 210.05, cz + 3.2],
    ],
    [
      [cx - 1.7, 209.9, cz - 0.35],
      [cx + 1.7, 210.05, cz + 0.35],
    ],
  ])
    box(out, 'steel', lo, hi, white);
}

function roofs(out) {
  const [c, i] = [corner(roof), inner(roof)];
  const ring = [
    [4.6, -44.6],
    c,
    i,
    [-i[0], i[1]],
    [-c[0], c[1]],
    [-4.6, -44.6],
  ].map(([x, z]) => [x, roof, z]);
  const p = normalFor(ring[0], ring[1], ring[2])[1] > 0 ? ring : ring.toReversed();
  out.addConvexPolygon('deck', 'palette:#ffffff', p, [0, 1, 0], (q) => [q[0], q[2]], shade);
}

function podium(out, level) {
  prism(out, 'base', foundation, 0, podiumTop, ivory);
  if (level === 'skyline') return;
  // One band of glass runs round the podium.
  for (const [i, a] of foundation.entries()) {
    const b = foundation[(i + 1) % foundation.length];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const size = Math.hypot(dx, dz);
    const n = [dz / size, 0, -dx / size];
    const outward = n[0] * (a[0] + b[0]) + n[2] * (a[1] + b[1]) > 0 ? n : n.map((v) => -v);
    const at = (t, y) => [a[0] + dx * t + outward[0] * 0.08, y, a[1] + dz * t + outward[2] * 0.08];
    const inset = Math.min(0.14, 1.1 / size + 0.02);
    face(
      out,
      'glass',
      [at(inset, 3.2), at(1 - inset, 3.2), at(1 - inset, 7), at(inset, 7)],
      outward,
      deep,
    );
  }
}

function hotel(out, level) {
  podium(out, level);
  sailFront(out, level);
  roofs(out);
  spine(out, level);
  spire(out);
  restaurant(out, level);
  helipad(out, level);
  for (const side of [-1, 1]) {
    wing(out, side, level);
    truss(out, side, level);
  }
}

export const buildSkyline = (out) => hotel(out, 'skyline');
export const buildDistrict = (out) => hotel(out, 'district');
export const buildMaster = (out) => hotel(out, 'master');
