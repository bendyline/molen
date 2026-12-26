/** Eastern State: surviving radial prison, later infill, castellated gatehouse and perimeter. */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { beam, loft, normalFor, radialRing } from './authored-structure-mesh.mjs';
import { B, c, cleanRing, landmarkSurfaces, rgb } from './landmark-model-helpers.mjs';
import { layered } from './layered-faces.mjs';
import { quad } from './structure-mesh.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['concrete'];

const framePath = new URL(
  '../../../content/worldgen/source/places/dr/dr4/eastern_state_penitentiary/map-frame.json',
  import.meta.url,
);
const stone = rgb('898778'),
  weather = rgb('74766b'),
  pale = rgb('b7b5a7'),
  roofColor = rgb('555a59');
function oriented(r, positive = true) {
  r = cleanRing(r);
  const area = r.reduce(
    (s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * a[1],
    0,
  );
  if (area > 0 !== positive) r.reverse();
  return r;
}
function prism(o, rings, y0, y1, color = stone, capColor = roofColor, slot = 'stone') {
  const rr = rings.map((r, i) => oriented(r, i === 0));
  for (const r of rr)
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        length = Math.hypot(b[0] - a[0], b[1] - a[1]),
        dx = (b[0] - a[0]) / length,
        dz = (b[1] - a[1]) / length;
      quad(
        o,
        slot,
        [
          [a[0], y0, a[1]],
          [b[0], y0, b[1]],
          [b[0], y1, b[1]],
          [a[0], y1, a[1]],
        ],
        [dz, 0, -dx],
        color,
      );
    }
  const points = rr.flat(),
    holes = [];
  let n = rr[0].length;
  for (const r of rr.slice(1)) {
    holes.push(n);
    n += r.length;
  }
  const ii = earcut(points.flat(), holes);
  for (const [y, normal, col] of [
    [y0, [0, -1, 0], color],
    [y1, [0, 1, 0], capColor],
  ])
    for (let i = 0; i < ii.length; i += 3) {
      const p = ii.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      o.addTriangle(
        'concrete',
        'palette:#ffffff',
        p,
        normal,
        p.map((q) => [q[0], q[2]]),
        col,
      );
    }
}
function bar(o, a, b, y, h, w, color = stone, slot = 'stone') {
  beam(o, slot, [a[0], y + h / 2, a[1]], [b[0], y + h / 2, b[1]], w, h, color);
}
function rect(a, b, w) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz),
    nx = dz / len,
    nz = -dx / len;
  return [a, b].flatMap((p, i) =>
    i === 0
      ? [
          [p[0] + (nx * w) / 2, p[1] + (nz * w) / 2],
          [p[0] - (nx * w) / 2, p[1] - (nz * w) / 2],
        ]
      : [
          [p[0] - (nx * w) / 2, p[1] - (nz * w) / 2],
          [p[0] + (nx * w) / 2, p[1] + (nz * w) / 2],
        ],
  );
}
function planeWindow(o, x, y, z, w, h, nx, nz, detail) {
  const tx = nz,
    tz = -nx,
    pp = (u, v, d = 0.05) => [x + tx * u + nx * d, y + v, z + tz * u + nz * d];
  quad(o, 'glass', [pp(-w / 2, 0), pp(w / 2, 0), pp(w / 2, h), pp(-w / 2, h)], [nx, 0, nz], c.dark);
  if (detail < 2) return;
  for (const u of [-w / 2 - 0.09, w / 2 + 0.09])
    beam(o, 'stone', pp(u, -0.1, 0.1), pp(u, h + 0.1, 0.1), 0.16, 0.18, pale);
  for (const v of [-0.1, h + 0.1])
    beam(o, 'stone', pp(-w / 2 - 0.18, v, 0.12), pp(w / 2 + 0.18, v, 0.12), 0.18, 0.18, pale);
  beam(o, 'metal', pp(0, 0, 0.15), pp(0, h, 0.15), 0.05, 0.05, c.dark);
  if (detail > 2)
    for (const v of [0.35, 0.7])
      beam(o, 'metal', pp(-w / 2, h * v, 0.16), pp(w / 2, h * v, 0.16), 0.055, 0.055, pale);
}
function pitched(o, a, b, w, eave, rise, detail, lights = true) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz),
    tx = dx / len,
    tz = dz / len,
    nx = tz,
    nz = -tx;
  for (const sign of [-1, 1]) {
    const p = [
      [a[0] + (sign * nx * w) / 2, eave, a[1] + (sign * nz * w) / 2],
      [b[0] + (sign * nx * w) / 2, eave, b[1] + (sign * nz * w) / 2],
      [b[0], eave + rise, b[1]],
      [a[0], eave + rise, a[1]],
    ];
    if (sign > 0) p.reverse();
    quad(o, 'roof', p, normalFor(...p), roofColor);
  }
  for (const [p, sign] of [
    [a, -1],
    [b, 1],
  ])
    o.addConvexPolygon(
      'stone',
      'palette:#ffffff',
      [
        [p[0] + (nx * w) / 2, eave, p[1] + (nz * w) / 2],
        [p[0] - (nx * w) / 2, eave, p[1] - (nz * w) / 2],
        [p[0], eave + rise, p[1]],
      ],
      [tx * sign, 0, tz * sign],
      (p) => [p[0], p[1]],
      stone,
    );
  if (!detail || !lights) return;
  const count = Math.max(1, Math.floor(len / (detail === 1 ? 18 : 6.4)));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.55) / count,
      x = a[0] + dx * t,
      z = a[1] + dz * t;
    // Paired cell skylights and the raised corridor lanterns are characteristic of the surviving roofs.
    for (const sign of [-1, 1]) {
      const cx = x + nx * sign * w * 0.29,
        cz = z + nz * sign * w * 0.29,
        yy = eave + rise * 0.42;
      const aa = [cx - tx * 0.7, cz - tz * 0.7],
        bb = [cx + tx * 0.7, cz + tz * 0.7];
      prism(o, [rect(aa, bb, 1.3)], yy, yy + 0.55, pale, c.glass, 'concrete');
    }
    if (detail > 1 && i % 3 === 0) {
      const aa = [x - tx * 1.1, z - tz * 1.1],
        bb = [x + tx * 1.1, z + tz * 1.1];
      prism(o, [rect(aa, bb, 1.3)], eave + rise, eave + rise + 0.65, weather, c.glass, 'metal');
    }
  }
}
/**
 * Heights are metres above the Fairmount Avenue pavement at the gate (27.45 m). Roof lines, widths, walls and towers
 * follow the United States Geological Survey laser points of 2015 (Delaware Valley, public domain).
 */
const wings = [
  { name: 'Cellblock 1', a: [26.1, 19.8], b: [82.7, 79.2], w: 22.4, e: 5.6, r: 3.2 },
  { name: 'Cellblock 2', a: [35, -3.6], b: [91, -2.6], w: 12.6, e: 5.6, r: 2.8 },
  { name: 'Cellblock 3 / hospital', a: [26.1, -26], b: [88.8, -86.4], w: 12.6, e: 5.7, r: 2.7 },
  { name: 'Cellblock 4', a: [3.6, -21], b: [5.5, -94], w: 12.6, e: 9.2, r: 3 },
  { name: 'Cellblock 5', a: [-10.4, -19.1], b: [-76.2, -87.9], w: 12, e: 9.7, r: 2.7 },
  { name: 'Cellblock 6', a: [-11.5, -4.7], b: [-85, -6.3], w: 12, e: 9.3, r: 2.9 },
  { name: 'Cellblock 7', a: [-8.6, 7], b: [-78.9, 74.6], w: 14.6, e: 9.6, r: 3.6 },
];
const added = [
  { a: [-0.1, 25.4], b: [55.5, 83.1], w: 15, e: 5.6, r: 1.55 }, // Cellblock 9
  { a: [5.6, 25.9], b: [-52.8, 81.1], w: 15, e: 5.65, r: 1.4 }, // Cellblock 8
  { a: [27.7, 6], b: [84.2, 35.2], w: 14.6, e: 5.8, r: 1.5 }, // Cellblock 10
  { a: [20.3, -8.3], b: [90.5, -44.6], w: 14.6, e: 6, r: 1.2 }, // Cellblock 11
  { a: [-26.7, 6.9], b: [-81.8, 28.3], w: 14, e: 11.5, r: 0.7 }, // Cellblock 12
  { a: [-38.3, -80.5], b: [-17.4, -90.2], w: 12.3, e: 11, r: 2.6 }, // Building between Cellblocks 4 and 5
];
/** Flat-roofed blocks [outline, top]. */
const blocks = [
  // Cellblock 14, three storeys
  [
    [
      [38.3, -28.3],
      [44.2, -34],
      [60.5, -49],
      [78, -62.5],
      [92.3, -73.3],
      [92.3, -59],
      [85, -52.9],
      [65.8, -41.6],
      [48.4, -28.2],
      [47.5, -23.5],
      [43.5, -22.5],
    ],
    11.7,
  ],
  // Raised part of Cellblock 3 and the lower block at its inner end
  [
    [
      [59.7, -72.5],
      [67.5, -78.3],
      [80, -67.5],
      [71.7, -59.2],
    ],
    11.75,
  ],
  [
    [
      [29.2, -48.3],
      [35.8, -43.7],
      [19, -26.5],
      [14.5, -30.5],
    ],
    8,
  ],
  // Cellblock 15
  [
    [
      [78.7, -30.8],
      [92, -36.7],
      [92, -8.3],
      [78.7, -8.3],
    ],
    7.9,
  ],
  // Block beside Cellblock 7
  [
    [
      [-87.5, 46.7],
      [-75.8, 38.3],
      [-68.3, 45.8],
      [-80, 55.8],
    ],
    7.95,
  ],
];
/** Passages between the hub and the cellblocks [from, to, width, top]. */
const links = [
  [[3.4, -9], [3.6, -21.5], 4.6, 13.5],
  [[0, -8], [-10.8, -19.5], 4.6, 13.4],
  [[-1.5, -5], [-12, -5], 4.6, 13.5],
  [[0, -1], [-9, 7.4], 4.6, 13.4],
  [[3.2, 0], [2.8, 27], 5, 6.9],
  [[7.5, 1], [27, 20.7], 4.6, 6.8],
  [[9, -2.5], [28.2, 6.3], 5, 6.95],
  [[9, -4.5], [36, -3.6], 5, 7],
  [[9, -6.5], [21, -8.7], 5, 6.85],
  [[7.5, -9.5], [27, -26.9], 4.6, 6.75],
];
/** Flat roofs of the cell yards and later infill between the wings. */
const infill = 5.4;
/** Small buildings in the yard: wall top and roof rise of each part that `ridges` returns. */
const outbuildings = {
  'buildings/35184447538975': [
    [11.3, 2.8],
    [9.3, 2.4],
  ],
  'buildings/35185780674594': [[5, 0.2]],
  'buildings/35184447538972': [[4.5, 0.4]],
  'buildings/35184447538971': [[4.4, 1.8]],
  'buildings/35185874880453': [[4.4, 1]],
};
/** Ridge lines [from, to, width] that keep the roof of a small outbuilding on its own walls. */
function ridges(ring) {
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
    far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  if (ring.length === 8) {
    // The L-shaped building in the north-west yard: a long wing and a short one beside it.
    const [p0, p1, p2, p3, p4, p5] = ring,
      t = (p3[0] - p0[0]) / (p1[0] - p0[0]),
      corner = [p3[0], p0[1] + (p1[1] - p0[1]) * t];
    return [
      [mid(p0, corner), mid(p4, p5), far(p0, corner)],
      [mid(corner, p3), mid(p1, p2), far(corner, p3)],
    ];
  }
  const edges = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]),
    [a, b] = edges.sort((e, f) => far(f[0], f[1]) - far(e[0], e[1]))[0],
    length = far(a, b),
    t = [(b[0] - a[0]) / length, (b[1] - a[1]) / length],
    along = ring.map((p) => (p[0] - a[0]) * t[0] + (p[1] - a[1]) * t[1]),
    across = ring.map((p) => (p[1] - a[1]) * t[0] - (p[0] - a[0]) * t[1]),
    n0 = Math.min(...across),
    n1 = Math.max(...across),
    at = (u) => [
      a[0] + t[0] * u - (t[1] * (n0 + n1)) / 2,
      a[1] + t[1] * u + (t[0] * (n0 + n1)) / 2,
    ];
  return [[at(Math.min(...along)), at(Math.max(...along)), n1 - n0]];
}
/** Corners of the outer wall [x, z], its top there, and the tops of the round tower and of the watch box on it. */
const corners = [
  { at: [-97.1, 91.3], wall: 11.1, drum: 13.9, box: 16.9 },
  { at: [99.8, 96.1], wall: 11.1, drum: 13.9, box: 16.9 },
  { at: [104, -101], wall: 12.9, drum: 13.1, box: 16.1 },
  { at: [-91.2, -104.4], wall: 12.9, drum: 13.1, box: 16 },
];
/** A wall whose foot and top may slope from one end to the other. */
function slopingWall(o, a, b, foot, top, w, color, slot = 'stone') {
  const [p, q, r, t] = rect(a, b, w),
    at = (point, y) => [point[0], y, point[1]],
    faces = [
      [at(p, top[0]), at(q, top[0]), at(r, top[1]), at(t, top[1])],
      [at(p, foot[0]), at(t, foot[1]), at(r, foot[1]), at(q, foot[0])],
      [at(p, foot[0]), at(p, top[0]), at(t, top[1]), at(t, foot[1])],
      [at(q, foot[0]), at(r, foot[1]), at(r, top[1]), at(q, top[0])],
      [at(p, foot[0]), at(q, foot[0]), at(q, top[0]), at(p, top[0])],
      [at(t, foot[1]), at(t, top[1]), at(r, top[1]), at(r, foot[1])],
    ],
    middle = [(a[0] + b[0]) / 2, (foot[0] + foot[1] + top[0] + top[1]) / 4, (a[1] + b[1]) / 2];
  for (const face of faces) {
    const n = normalFor(...face),
      out = n.reduce((sum, v, i) => sum + v * (face[0][i] - middle[i]), 0);
    if (out < 0) face.reverse();
    quad(o, slot, face, normalFor(...face), color);
  }
}
function castleBlock(o, x, z, w, d, height, detail) {
  B(o, 'stone', x, -3, z, w, height + 3, d, stone);
  B(o, 'concrete', x, height - 0.4, z, w + 0.5, 0.4, d + 0.5, pale);
  if (detail)
    for (const sign of [-1, 1])
      for (let j = 0; j < 3; j++) {
        B(
          o,
          'stone',
          x + (j - 1) * w * 0.34,
          height,
          z + sign * (d / 2 - 0.35),
          w * 0.2,
          1.2,
          0.75,
          weather,
        );
        B(
          o,
          'stone',
          x + sign * (w / 2 - 0.35),
          height,
          z + (j - 1) * d * 0.34,
          0.75,
          1.2,
          d * 0.2,
          weather,
        );
      }
}
function trianglePrism(o, points, front, back) {
  const a = points.map(([x, y]) => [x, y, front]),
    b = points.map(([x, y]) => [x, y, back]);
  for (const [p, n] of [
    [a, [0, 0, 1]],
    [b.slice().reverse(), [0, 0, -1]],
  ])
    o.addTriangle(
      'stone',
      'palette:#ffffff',
      p,
      n,
      p.map(([x, y]) => [x, y]),
      pale,
    );
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3,
      p = [a[i], b[i], b[j], a[j]];
    quad(o, 'stone', p, normalFor(...p), pale);
  }
}
/** The 1937 barbican is a deep entrance recess, not a black rectangle on a solid box. */
function barbican(o, x, detail) {
  const front = 101.8,
    back = 98.4,
    width = 9.8,
    opening = 2.6,
    height = 5.2,
    lintel = 3.7,
    jamb = (width - opening) / 2;
  for (const side of [-1, 1])
    B(
      o,
      'stone',
      x + (side * (opening + jamb)) / 2,
      -3,
      (front + back) / 2,
      jamb,
      height + 3,
      front - back,
      weather,
    );
  B(o, 'stone', x, lintel, (front + back) / 2, opening, height - lintel, front - back, weather);
  B(o, 'stone', x, -3, (front + back) / 2, opening, 3, front - back, weather);
  trianglePrism(
    o,
    [
      [x - 1.3, 3.3],
      [x - 0.95, 3.7],
      [x - 1.3, 3.7],
    ],
    front,
    back,
  );
  trianglePrism(
    o,
    [
      [x + 0.95, 3.7],
      [x + 1.3, 3.3],
      [x + 1.3, 3.7],
    ],
    front,
    back,
  );
  // The existing inner gatehouse remains opaque; no cell interiors or navigation are invented.
  quad(
    o,
    'glass',
    [
      [x - 1.3, 0, 98.14],
      [x + 1.3, 0, 98.14],
      [x + 1.3, 3.7, 98.14],
      [x - 1.3, 3.7, 98.14],
    ],
    [0, 0, 1],
    c.dark,
  );
  if (!detail) return;
  for (const side of [-1, 1]) B(o, 'stone', x + side * 1.55, 0, 101.89, 0.45, 4, 0.4, pale);
  B(o, 'stone', x, 3.75, 101.9, 3.6, 0.5, 0.4, pale);
  const count = detail === 1 ? 5 : 11;
  for (let i = 0; i < count; i++) {
    const xx = x - 1.1 + (2.2 * i) / (count - 1);
    if (detail === 1)
      quad(
        o,
        'metal',
        [
          [xx - 0.035, 0, 100.5],
          [xx + 0.035, 0, 100.5],
          [xx + 0.035, 3.35, 100.5],
          [xx - 0.035, 3.35, 100.5],
        ],
        [0, 0, 1],
        c.dark,
      );
    else B(o, 'metal', xx, 0, 100.5, 0.045, 3.35, 0.045, c.dark);
  }
  for (const y of [0.2, 1.8, 3.25])
    if (detail === 1)
      quad(
        o,
        'metal',
        [
          [x - 1.15, y, 100.52],
          [x + 1.15, y, 100.52],
          [x + 1.15, y + 0.045, 100.52],
          [x - 1.15, y + 0.045, 100.52],
        ],
        [0, 0, 1],
        c.dark,
      );
    else B(o, 'metal', x, y, 100.5, 2.3, 0.045, 0.045, c.dark);
  if (detail >= 2) {
    for (const side of [-1, 1]) {
      B(o, 'stone', x + side * 3.25, 4, 101.83, 0.55, 0.55, 0.12, pale);
      for (let i = 0; i < 3; i++)
        B(o, 'metal', x + side * 3.25, 4.07 + i * 0.13, 101.91, 0.42, 0.045, 0.04, c.dark);
    }
    // Small barred side hatch shown beside the main doorway.
    B(o, 'glass', x + 2.05, 0.15, 101.83, 0.75, 1.65, 0.04, c.dark);
    for (const xx of [1.85, 2.05, 2.25])
      B(o, 'metal', x + xx, 0.15, 101.88, 0.035, 1.65, 0.035, weather);
  }
}
function gatehouse(o, frame, detail) {
  const f = frame.features.find((f) => f.id === 'buildings/35184422281912');
  if (detail) prism(o, f.rings, -3, 3.9, stone);
  // The two-storey front building; its roof falls from the parapet to the yard side.
  const back = 85.6,
    front = 96.6;
  prism(
    o,
    [
      [
        [-20.8, back],
        [22.4, back],
        [22.4, front],
        [-20.8, front],
      ],
    ],
    -3,
    11,
    stone,
  );
  const roof = [
    [-20.8, 11.05, back],
    [-20.8, 12.5, front],
    [22.4, 12.5, front],
    [22.4, 11.05, back],
  ];
  quad(o, 'roof', roof, normalFor(...roof), roofColor);
  // Projecting towers flank the low, crenellated entrance elevation.
  for (const x of [-25.5, 27]) {
    castleBlock(o, x, 92.2, 9.4, 10.4, 16.2, detail);
    if (detail)
      for (const yy of [1.3, 6.9, 12.5])
        for (const dx of [-2, 0, 2])
          planeWindow(o, x + dx, yy, 97.4, 0.7, yy > 10 ? 1.8 : 3.2, 0, 1, detail);
  }
  bar(o, [-21.5, 96.9], [23, 98], -3, 15.4, 1.2, stone);
  if (detail) {
    bar(o, [-22, 96.9], [23, 98], 12.2, 0.45, 1.7, pale, 'concrete');
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      B(o, 'stone', -21.5 + t * 44.5, 12.65, 96.9 + t * 1.1, 1.8, 1.25, 1.3, weather);
    }
    for (const x of [-18, -12, -6, 9, 15, 21])
      planeWindow(o, x, 3.1, 97.55 + ((x + 21.5) / 44.5) * 1.1, 0.85, 6.4, -0.0247, 0.9997, detail);
  }
  castleBlock(o, 2.3, 85.8, 7.8, 8.6, 23.4, detail);
  if (detail) {
    planeWindow(o, 2.3, 15.3, 90.15, 0.8, 4.8, 0, 1, detail);
    planeWindow(o, 6.25, 15.3, 85.8, 0.8, 4.8, 1, 0, detail);
  }
  // A tall pointed portal is visible above the later low rectangular entrance barbican.
  if (detail) {
    const x = 1.5,
      z = 98.8;
    const p = [
      [x - 2.1, 0, z],
      [x + 2.1, 0, z],
      [x + 2.1, 8, z],
      [x, 10.3, z],
      [x - 2.1, 8, z],
    ];
    // Recessed faux-portcullis backing and actual stone reveals above the later barbican.
    const rear = p.map(([xx, yy]) => [xx, yy, 98.14]);
    o.addConvexPolygon('glass', 'palette:#ffffff', rear, [0, 0, 1], (q) => [q[0], q[1]], c.dark);
    for (let i = 0; i < p.length - 1; i++) {
      const q = [p[i], rear[i], rear[i + 1], p[i + 1]];
      quad(o, 'stone', q, normalFor(...q), weather);
    }
    for (const dx of [-1.6, -0.8, 0, 0.8, 1.6]) {
      const top = 10.3 - (Math.max(0, Math.abs(dx) - 0.05) * 2.3) / 2.1;
      if (detail >= 2) B(o, 'metal', x + dx, 5.2, 98.23, 0.05, top - 5.2, 0.05, pale);
    }
    if (detail >= 2)
      for (const y of [5.6, 6.4, 7.2, 8, 8.8, 9.6]) {
        const half = y <= 8 ? 2.05 : ((10.3 - y) * 2.1) / 2.3;
        B(o, 'metal', x, y, 98.23, half * 2, 0.05, 0.05, pale);
      }
    for (const sign of [-1, 1]) {
      bar(o, [x + sign * 3, 97.5], [x + sign * 3, 100.2], -3, 15.8, 0.8, weather);
      beam(o, 'stone', [x + sign * 3, 12.8, 98.5], [x + sign * 3, 14.7, 98.5], 0.65, 0.65, pale);
    }
    for (const sign of [-1, 1])
      beam(o, 'stone', [x + sign * 2.25, 8, 98.9], [x, 10.5, 98.9], 0.4, 0.4, pale);
    barbican(o, x, detail);
  } else barbican(o, 1.5, detail);
}
/** The stone hub with the wooden guard tower on its roof; the tall turret of the historic lithograph is not restored. */
function hub(o, detail) {
  const centre = [3.5, -4.6],
    ring = (y, r) => radialRing(y, r, r, 8, centre, Math.PI / 8),
    part = (slot, levels, color) =>
      loft(
        o,
        slot,
        levels.map(([y, r]) => ring(y, r)),
        color,
      );
  part(
    'stone',
    [
      [-3, 7],
      [11.5, 7],
    ],
    stone,
  );
  part(
    'roof',
    [
      [11.5, 7.35],
      [11.8, 7.35],
      [13.2, 2.7],
    ],
    roofColor,
  );
  if (!detail) {
    B(o, 'metal', centre[0], 12.5, centre[1], 4, 8.2, 4, weather);
    return;
  }
  part(
    'metal',
    [
      [12.9, 2.27],
      [17.45, 2.27],
    ],
    weather,
  );
  part(
    'metal',
    [
      [17.45, 3.45],
      [17.7, 3.45],
    ],
    weather,
  );
  part(
    'metal',
    [
      [17.7, 2.15],
      [18.7, 2.15],
    ],
    pale,
  );
  part(
    'glass',
    [
      [18.7, 2.08],
      [20.05, 2.08],
    ],
    c.dark,
  );
  part(
    'metal',
    [
      [20.05, 2.15],
      [20.4, 2.15],
    ],
    pale,
  );
  part(
    'roof',
    [
      [20.4, 2.95],
      [20.6, 2.95],
      [21.1, 0.4],
    ],
    roofColor,
  );
  if (detail < 2) return;
  const posts = ring(17.7, 3.35),
    corners = ring(18.7, 2.1);
  for (let i = 0; i < 8; i++) {
    const [x, y, z] = posts[i],
      next = posts[(i + 1) % 8],
      [u, v, w] = corners[i];
    beam(o, 'metal', [x, y, z], [x, y + 1, z], 0.08, 0.08, c.dark);
    beam(o, 'metal', [u, v, w], [u, v + 1.35, w], 0.16, 0.16, pale);
    for (const h of [0.55, 1])
      beam(o, 'metal', [x, y + h, z], [next[0], y + h, next[2]], 0.06, 0.06, c.dark);
  }
}
function build(o, frame, detail) {
  if (detail) prism(o, frame.features[0].rings, -3, infill, weather);
  for (const w of wings) {
    prism(o, [rect(w.a, w.b, w.w)], -3, w.e, stone);
    pitched(o, w.a, w.b, w.w + 0.6, w.e, w.r, detail);
  }
  for (const w of added) {
    prism(o, [rect(w.a, w.b, w.w)], -3, w.e, weather);
    pitched(o, w.a, w.b, w.w, w.e, w.r, detail > 1 ? 1 : 0);
  }
  for (const [ring, top] of blocks) prism(o, [ring], -3, top, weather);
  for (const [a, b, width, top] of links) {
    prism(o, [rect(a, b, width)], -3, top, weather);
    // Only the passages of the two-storey wings have windows; the long walls of the cellblocks are blank.
    if (detail < 2 || top < 10) continue;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    for (const side of [-1, 1])
      for (const along of [0.62, 0.84])
        for (const [y, h] of [
          [7.1, 1.7],
          [10.6, 1.5],
        ])
          planeWindow(
            o,
            a[0] + t[0] * length * along + t[1] * side * (width / 2),
            y,
            a[1] + t[1] * length * along - t[0] * side * (width / 2),
            0.9,
            h,
            t[1] * side,
            -t[0] * side,
            detail,
          );
  }
  hub(o, detail);
  // The far level keeps these too: the explorer takes the ground plan that replaces mapped buildings from it.
  for (const f of frame.features.slice(1, 7)) {
    if (f.id === 'buildings/35184422281912') continue;
    const parts = outbuildings[f.id];
    if (!detail) {
      const [top, rise] = parts[0];
      prism(o, f.rings, -3, top + rise / 2, stone);
      continue;
    }
    prism(o, f.rings, -3, Math.min(...parts.map(([top]) => top)), stone);
    ridges(f.rings[0]).forEach(([a, b, width], i) => {
      const [top, rise] = parts[i];
      if (i === 0 && parts.length > 1) prism(o, [rect(a, b, width)], -3, top, stone);
      pitched(o, a, b, width, top, rise, 0, false);
    });
  }
  // The outer wall follows three mapped corner towers; it stays level along the front and rises to the north with the street.
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4],
      runs =
        i === 0
          ? [
              [a.at, [-30.5, 92.9]],
              [[31.7, 94.6], b.at],
            ]
          : [[a.at, b.at]];
    for (const [from, to] of runs) {
      slopingWall(o, from, to, [-3, -3], [a.wall - 0.3, b.wall - 0.3], 1.8, stone);
      slopingWall(
        o,
        from,
        to,
        [a.wall - 0.3, b.wall - 0.3],
        [a.wall, b.wall],
        detail ? 2.15 : 1.8,
        pale,
        'concrete',
      );
    }
  }
  for (const { at, drum, box } of corners) {
    const n = detail ? 8 : 6,
      [x, z] = at;
    loft(
      o,
      'stone',
      [radialRing(-3, 3.75, 3.75, n, at), radialRing(drum - 0.4, 3.75, 3.75, n, at)],
      stone,
    );
    if (detail) {
      loft(
        o,
        'concrete',
        [radialRing(drum - 0.4, 4.1, 4.1, 8, at), radialRing(drum, 4.1, 4.1, 8, at)],
        pale,
      );
      B(o, 'brick', x, drum, z, 3.6, box - drum - 0.25, 3.6, 'brick');
      B(o, 'roof', x, box - 0.25, z, 4, 0.25, 4, 'dark');
      for (const sign of [-1, 1]) {
        planeWindow(o, x, drum + 0.6, z + sign * 1.82, 2.5, 1.6, 0, sign, detail);
        planeWindow(o, x + sign * 1.82, drum + 0.6, z, 2.5, 1.6, sign, 0, detail);
      }
    }
  }
  gatehouse(o, frame, detail);
}
export function easternState(o, frame) {
  build(o, frame, 3);
}
export const easternStateSkyline = layered(
  function easternStateSkyline(o) {
    // Match the darker shared masonry/slate appearance after those graphs disappear at skyline distance.
    const flat = Object.fromEntries(
      ['addTriangle', 'addQuad', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, ...args) => {
          const color = args.at(-1);
          if (Array.isArray(color))
            args[args.length - 1] = color.map((v) => v * (slot === 'roof' ? 0.3 : 0.65));
          o[name](slot, ref, ...args);
        },
      ]),
    );
    build(flat, JSON.parse(fs.readFileSync(framePath)), 0);
  },
  { over: LAYERS },
);
export const easternStateDistrict = layered(
  function easternStateDistrict(o) {
    build(o, JSON.parse(fs.readFileSync(framePath)), 1);
  },
  { over: LAYERS },
);
export const easternStateStreet = layered(
  function easternStateStreet(o) {
    build(o, JSON.parse(fs.readFileSync(framePath)), 2);
  },
  { over: LAYERS },
);
const surfaces = {
  ...landmarkSurfaces,
  glass: { ...landmarkSurfaces.glass, localRef: 'palette:#ffffff' },
};
export const easternStateModel = {
  id: 'eastern_state_penitentiary',
  recipe: 'structure-eastern-state-penitentiary.mjs',
  key: 'eastern_state_penitentiary',
  cell: 'dr/dr4',
  title: 'Eastern State Penitentiary',
  brief:
    'Surviving radial prison with seven original cellblock roofs, later infill blocks, central hub, castellated Fairmount Avenue gatehouse, deep chamfered barbican entrance with barred gate and recessed faux portcullis, high stone perimeter and watch boxes.',
  camera: [265, 180, 320],
  mediumFiContext: { scale: 2.5 },
  build: layered(easternState, { over: LAYERS }),
  qaCameras: [
    { name: 'front', position: [3.45, 17.355, 418], lookAt: [3.45, 7.245, -3.2] },
    { name: 'back', position: [3.45, 21.36, -424.4], lookAt: [3.45, 7.245, -3.2] },
    { name: 'barbican-entry', position: [7, 3.3, 111], lookAt: [1.5, 2.2, 99.7] },
    { name: 'entrance-depth', position: [1.61, 1.8, 104], lookAt: [1.61, 1.8, 98.14] },
    { name: 'portcullis-surround', position: [9, 10, 112], lookAt: [1.5, 8, 98.5] },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  groundContactBasis:
    'Fairmount Avenue entry [0,99] defines the 27.45 m Terrarium datum. Preserved coarse host elevations span -1.512113..3.535385 m across the mapped footprint; lower closures extend to -3 m. The yard inside the walls lies about 2.3 m above the entry in the United States Geological Survey bare-ground model (public domain): 29.3 to 30.1 m around the hub and cellblocks, 27.4 m at the gatehouse. Roof, wall and tower heights are given above the entry after its laser points of 2015.',
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-eastern-state-penitentiary.mjs',
    level: 'skyline',
    export: 'easternStateSkyline',
    errorMeters: 4,
    authoredLevels: {
      district: { export: 'easternStateDistrict', errorMeters: 1.4, surfaces },
      street: { export: 'easternStateStreet', errorMeters: 0.4, surfaces },
    },
  },
  limitations: [
    'Original medium-fi surviving exterior now controlled by individually inspected original HABS government photographs:1998front/barbican/reverse gate,1998hub with guard tower and2003aerial. Earlier CC photographs,museum visitor map and lithograph are excluded as current imagery controls. Not a measured survey or exact2026condition inventory.',
    'Seven original radial wings, later infill and separate gatehouse are differentiated. Detailed decay, exact skylight counts, the windows of the passages at the hub, hidden roof joins, smaller yard partitions and service fixtures are generalized.',
    'The 1855 hero lithograph is rejected as current form evidence; its historic central turret and rows of separate exercise yards are not restored.',
    'Three mapped corner controls and the surveyed northeast corner establish the perimeter. Roof lines, widths and the heights of wings, hub, walls and towers follow the United States Geological Survey laser points of 2015 (public domain); unseen wall details remain photographic interpretations, and the entrance barbican stands about 2.5 m further out than surveyed. Ground contact uses coarse host terrain, not surveyed pavement levels.',
    'No interiors, surrounding streets, temporary visitor attractions or reference-photo textures are included. Research images remain local and are not embedded in runtime packs.',
    'The barbican has real floor,jambs,chamfered lintel,recess and barred gate. It terminates at an opaque inner boundary;cell interiors and a navigable prison passage are excluded. Existing footprint/levels are retained;recess depth,bar spacing,vent/hatch proportions and unseen details are estimates. Monochrome originals do not establish material color.',
  ],
};
