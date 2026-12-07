import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'wood_painted_shingle', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.77, metallic: 0.2 },
  chimney: { slot: 'trim', graph: 'brick', roughness: 0.95 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'recessed-window-glass',
    roughness: 0.25,
    metallic: 0.12,
  },
};
const p = palette({
  wall: 'e4ecff',
  surround: 'cbd2df',
  timber: 'b7a88f',
  roof: '8c897e',
  roofEdge: '73736c',
  stone: 'aaa18a',
  chimney: 'a5937d',
  metal: '676b63',
  glass: '374a4d',
  door: '6c6a55',
});
const [[left, right], [back, front]] = site.extents;
const eaves = 6.4,
  ridge = 10.6,
  base = -0.65;
const wall = (a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz),
    u = [dx / l, dz / l],
    n = [-u[1], u[0]];
  return { l, n, at: (x, y, d = 0) => [a[0] + u[0] * x + n[0] * d, y, a[1] + u[1] * x + n[1] * d] };
};
const walls = [
  wall([left, front], [right, front]),
  wall([right, front], [right, back]),
  wall([right, back], [left, back]),
  wall([left, back], [left, front]),
];
function panel(out, slot, w, x0, x1, y0, y1, d, color) {
  if (x1 - x0 < 0.0001 || y1 - y0 < 0.0001) return;
  face(
    out,
    slot,
    [w.at(x0, y0, d), w.at(x1, y0, d), w.at(x1, y1, d), w.at(x0, y1, d)],
    [w.n[0], 0, w.n[1]],
    color,
  );
}
function rail(out, slot, w, x0, y0, x1, y1, d, size, color) {
  beam(out, slot, w.at(x0, y0, d), w.at(x1, y1, d), size, size, color);
}
function opening(out, w, o, lod) {
  const { x, y, width, height, door } = o,
    a = x - width / 2,
    b = x + width / 2,
    top = y + height;
  panel(out, door ? 'timber' : 'glass', w, a, b, y, top, -0.16, door ? p.door : p.glass);
  const border = lod === 0 ? 0.07 : 0.055;
  if (lod === 0) {
    for (const [x0, x1, y0, y1] of [
      [a, a + border, y, top],
      [b - border, b, y, top],
      [a, b, top - border, top],
      [a, b, y, y + border],
    ])
      panel(out, 'timber', w, x0, x1, y0, y1, -0.12, p.timber);
    return;
  }
  for (const [x0, x1, y0, y1] of [
    [a - 0.12, a, y - 0.07, top + 0.1],
    [b, b + 0.12, y - 0.07, top + 0.1],
    [a - 0.12, b + 0.12, top, top + 0.1],
    [a - 0.12, b + 0.12, y - 0.09, y],
  ])
    panel(out, 'plaster', w, x0, x1, y0, y1, 0.014, p.surround);
  for (const [start, end] of [
    [
      [a, y],
      [a, top],
    ],
    [
      [b, y],
      [b, top],
    ],
    [
      [a, top],
      [b, top],
    ],
    [
      [a, y],
      [b, y],
    ],
  ]) {
    rail(out, 'timber', w, ...start, ...end, -0.11, 0.058, p.timber);
    const pts = [w.at(...start, 0), w.at(...end, 0), w.at(...end, -0.17), w.at(...start, -0.17)];
    face(out, 'plaster', pts, [w.n[0], 0.1, w.n[1]], p.surround);
  }
  if (door) {
    rail(out, 'timber', w, x, y, x, top, -0.105, 0.055, p.timber);
    if (lod >= 2) {
      for (const yy of [y + 0.35, y + 1.05, y + 1.62])
        rail(out, 'timber', w, a + 0.1, yy, b - 0.1, yy, -0.08, 0.05, p.timber);
      rail(out, 'metal', w, x + 0.24, y + 0.9, x + 0.24, y + 1.08, -0.04, 0.026, p.metal);
    }
  } else {
    rail(out, 'timber', w, x, y, x, top, -0.105, lod === 1 ? 0.045 : 0.035, p.timber);
    for (const yy of [y + height / 3, y + (height * 2) / 3])
      rail(out, 'timber', w, a, yy, b, yy, -0.1, lod === 1 ? 0.04 : 0.028, p.timber);
  }
}
function facade(out, w, openings, lod, trellis = true) {
  const xs = [0, w.l, ...openings.flatMap((o) => [o.x - o.width / 2, o.x + o.width / 2])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1],
      b = xs[i],
      mid = (a + b) / 2;
    const holes = openings
      .filter((o) => mid > o.x - o.width / 2 && mid < o.x + o.width / 2)
      .sort((a, b) => a.y - b.y);
    let y = base;
    for (const o of holes) {
      panel(out, 'plaster', w, a, b, y, o.y, 0, p.wall);
      y = o.y + o.height;
    }
    panel(out, 'plaster', w, a, b, y, eaves, 0, p.wall);
  }
  for (const o of openings) opening(out, w, o, lod);
  if (!trellis || lod === 0) return;
  const crossesOpening = (x, y, axis) =>
    openings.some((o) =>
      axis === 'horizontal'
        ? y > o.y - 0.13 && y < o.y + o.height + 0.14
        : x > o.x - o.width / 2 - 0.2 && x < o.x + o.width / 2 + 0.2,
    );
  // Broad continuous rails stop at the actual window openings. These are plant supports,
  // not false exposed structural timber on the plaster wall.
  const step = lod === 1 ? 0.67 : 0.44;
  for (let y = 0.3; y < 6.3; y += step) {
    const holes = openings
      .filter((o) => y > o.y - 0.14 && y < o.y + o.height + 0.16)
      .sort((a, b) => a.x - b.x);
    let x = 0.09;
    for (const o of holes) {
      if (o.x - o.width / 2 - 0.18 > x)
        rail(
          out,
          'timber',
          w,
          x,
          y,
          o.x - o.width / 2 - 0.18,
          y,
          0.085,
          lod === 1 ? 0.035 : 0.026,
          p.timber,
        );
      x = o.x + o.width / 2 + 0.18;
    }
    if (x < w.l - 0.09)
      rail(out, 'timber', w, x, y, w.l - 0.09, y, 0.085, lod === 1 ? 0.035 : 0.026, p.timber);
  }
  for (let x = 0.12; x < w.l; x += 1.05) {
    const height = crossesOpening(x, 5.45, 'vertical') ? 4.45 : 6.3;
    const holes = openings
      .filter((o) => x > o.x - o.width / 2 - 0.15 && x < o.x + o.width / 2 + 0.15)
      .sort((a, b) => a.y - b.y);
    let y = 0.15;
    for (const o of holes) {
      if (o.y - 0.12 > y)
        rail(out, 'timber', w, x, y, x, Math.min(height, o.y - 0.12), 0.12, 0.045, p.timber);
      y = o.y + o.height + 0.15;
    }
    if (y < height) rail(out, 'timber', w, x, y, x, height, 0.12, 0.045, p.timber);
  }
}
function roof(out, lod) {
  const x0 = left - 0.3,
    x1 = right + 0.3,
    z0 = back - 0.3,
    z1 = front + 0.3,
    hip = 4.2;
  const r0 = [x0 + hip, ridge, 0],
    r1 = [x1 - hip, ridge, 0];
  const planes = [
    [[x0, eaves, z1], [x1, eaves, z1], r1, r0],
    [[x1, eaves, z1], [x1, eaves, z0], r1],
    [[x1, eaves, z0], [x0, eaves, z0], r0, r1],
    [[x0, eaves, z0], [x0, eaves, z1], r0],
  ];
  for (const points of planes) face(out, 'roof', points, [0, 1, 0], p.roof);
  const outer = [
      [x0, z1],
      [x1, z1],
      [x1, z0],
      [x0, z0],
    ],
    inner = [
      [left, front],
      [right, front],
      [right, back],
      [left, back],
    ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(
      out,
      'timber',
      [[...outer[i]], [...outer[j]], [...inner[j]], [...inner[i]]].map(([x, z]) => [
        x,
        eaves - 0.04,
        z,
      ]),
      [0, -1, 0],
      p.roofEdge,
    );
    const a = outer[i],
      b = outer[j],
      n = [a[0] + b[0], 0, a[1] + b[1]];
    face(
      out,
      'timber',
      [
        [a[0], eaves - 0.04, a[1]],
        [b[0], eaves - 0.04, b[1]],
        [b[0], eaves, b[1]],
        [a[0], eaves, a[1]],
      ],
      n,
      p.roofEdge,
    );
  }

  for (const [a, b] of [
    [
      [x0, eaves, z1],
      [x1, eaves, z1],
    ],
    [
      [x1, eaves, z1],
      [x1, eaves, z0],
    ],
    [
      [x1, eaves, z0],
      [x0, eaves, z0],
    ],
    [
      [x0, eaves, z0],
      [x0, eaves, z1],
    ],
    [r0, r1],
  ])
    beam(out, 'metal', a, b, 0.09, 0.09, p.roofEdge);
  if (lod >= 2)
    for (const poly of planes) {
      const bottomA = poly[0],
        bottomB = poly[1],
        topA = poly.at(-1),
        topB = poly.length === 3 ? poly[2] : poly[2];
      const rows = 25;
      for (let i = 1; i < rows; i++) {
        const t = i / rows,
          A = bottomA.map((v, k) => v + (topA[k] - v) * t),
          B = bottomB.map((v, k) => v + (topB[k] - v) * t);
        A[1] += 0.009;
        B[1] += 0.009;
        if (lod === 2) beam(out, 'roof', A, B, 0.014, 0.015, p.roofEdge);
        else {
          const n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[2] - A[2]) / 0.22));
          const down = bottomA.map((v, k) => ((topA[k] - v) / rows) * 0.17);
          for (let j = 0; j < n; j++) {
            const C = A.map((v, k) => v + ((B[k] - v) * (j + 0.035)) / n),
              D = A.map((v, k) => v + ((B[k] - v) * (j + 0.965)) / n);
            face(
              out,
              'roof',
              [C, D, D.map((v, k) => v + down[k]), C.map((v, k) => v + down[k])],
              [0, 1, 0],
              (i + j) % 5 === 0 ? p.roofEdge : p.roof,
            );
          }
        }
      }
    }
  // One shed dormer on each of the two photographed southwest and southeast slopes.
  for (const isEnd of [false, true]) {
    const at = ([u, y, v]) => (isEnd ? [right - 0.6 + v, y, u] : [u, y, front - 0.6 + v]);
    const frontY = 7.36,
      top = 8.43,
      depth = 1.8;
    for (const side of [-1, 1])
      face(
        out,
        'timber',
        [
          at([side * 0.53, frontY, 0]),
          at([side * 0.53, top, 0]),
          at([side * 0.53, top + 0.6, -depth]),
          at([side * 0.53, frontY, -depth]),
        ],
        isEnd ? [0, 0, side] : [side, 0, 0],
        p.timber,
      );
    face(
      out,
      'roof',
      [
        at([-0.65, top + 0.06, 0.13]),
        at([0.65, top + 0.06, 0.13]),
        at([0.65, top + 0.72, -depth - 0.07]),
        at([-0.65, top + 0.72, -depth - 0.07]),
      ],
      [0, 1, 0],
      p.roof,
    );
    const w = isEnd
      ? wall([right - 0.6, 0.53], [right - 0.6, -0.53])
      : wall([-0.53, front - 0.6], [0.53, front - 0.6]);
    for (const [a, b, y0, y1] of [
      [0, 0.15, frontY, top],
      [0.91, 1.06, frontY, top],
      [0.15, 0.91, frontY, frontY + 0.12],
      [0.15, 0.91, frontY + 0.91, top],
    ])
      panel(out, 'timber', w, a, b, y0, y1, 0, p.timber);
    opening(out, w, { x: 0.53, y: frontY + 0.12, width: 0.76, height: 0.79 }, lod);
  }
  box(out, 'chimney', [1.58, 10.35, -0.4], [2.22, 11.19, 0.22], p.chimney);
  if (lod >= 1) box(out, 'stone', [1.52, 11.13, -0.46], [2.28, 11.25, 0.28], p.chimney);
}
function build(out, lod) {
  const frontOpen = [];
  for (const x of [2.35, 6.03, 9.72])
    for (const [y, h] of [
      [0.95, 1.52],
      [4.92, 1.17],
    ])
      frontOpen.push({ x, y, width: 0.88, height: h });
  facade(out, walls[0], frontOpen, lod);
  facade(
    out,
    walls[1],
    [
      { x: 1.9, y: 4.92, width: 0.88, height: 1.17 },
      { x: 6.0, y: 4.92, width: 0.88, height: 1.17 },
    ],
    lod,
    false,
  );
  const rearDoor = right - site.entry.local[0];
  const rear = [{ x: rearDoor, y: 0.45, width: 1.12, height: 2.2, door: true }];
  for (const x of [2.35, 6.03, 9.72]) rear.push({ x, y: 4.92, width: 0.88, height: 1.17 });
  for (const x of [2.35, 9.72]) rear.push({ x, y: 1.5, width: 0.88, height: 1.4 });
  facade(out, walls[2], rear, lod);
  facade(
    out,
    walls[3],
    [
      { x: 2.0, y: 4.92, width: 0.88, height: 1.17 },
      { x: 6.0, y: 4.92, width: 0.88, height: 1.17 },
      { x: 2.0, y: 1.3, width: 0.88, height: 1.45 },
    ],
    lod,
    false,
  );
  roof(out, lod);
  // Photographed tapered sandstone buttress supports the south garden corner.
  loft(
    out,
    'stone',
    [
      [
        [right - 0.6, base, front - 0.13],
        [right - 0.6, base, front + 0.65],
        [right + 0.18, base, front + 0.65],
        [right + 0.18, base, front - 0.13],
      ],
      [
        [right - 0.44, 2.7, front - 0.08],
        [right - 0.44, 2.7, front + 0.08],
        [right + 0.12, 2.7, front + 0.08],
        [right + 0.12, 2.7, front - 0.08],
      ],
    ],
    p.stone,
  );
  if (lod >= 1) {
    for (const x of [left + 0.08, right - 0.08])
      beam(out, 'metal', [x, -0.45, front + 0.05], [x, 6.4, front + 0.05], 0.065, 0.065, p.metal);
    const x = site.entry.local[0];
    box(out, 'stone', [x - 0.65, 0.36, back - 0.3], [x + 0.65, 0.48, back + 0.04], p.stone);
  }
  if (lod >= 2) {
    for (let y = 0.1; y < 2.5; y += 0.32) {
      const t = (y - base) / (2.7 - base),
        z = front + 0.65 * (1 - t) + 0.08 * t;
      beam(
        out,
        'stone',
        [right - 0.6 + 0.16 * t, y, z + 0.005],
        [right + 0.18 - 0.06 * t, y, z + 0.005],
        0.018,
        0.018,
        p.roofEdge,
      );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
