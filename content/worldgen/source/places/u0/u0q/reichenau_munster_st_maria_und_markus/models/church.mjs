import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face as rawFace,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.25 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'recessed-leaded-glass',
    roughness: 0.32,
    metallic: 0.12,
  },
};
const p = palette({
  wall: 'ebe9dc',
  foundation: 'c2bdae',
  roof: '897364',
  roofNew: 'a87965',
  ridge: '8b6b5d',
  stone: 'ad8276',
  paleStone: 'c8bdab',
  dark: '393936',
  wood: '5b5048',
  glass: '394748',
  metal: '69726b',
  green: '536966',
  gold: 'c6ae70',
});
const base = -1.85;
let activeLod = 0;
function face(out, slot, pts, normal, color) {
  const unique = pts.filter(
    (p, i) => !i || Math.hypot(...p.map((v, k) => v - pts[i - 1][k])) > 1e-6,
  );
  if (unique.length > 1 && Math.hypot(...unique[0].map((v, k) => v - unique.at(-1)[k])) < 1e-6)
    unique.pop();
  if (unique.length >= 3) rawFace(out, slot, unique, normal, color);
}
const wall = (a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz),
    u = [dx / l, dz / l],
    n = [-u[1], u[0]];
  return { l, n, at: (x, y, d = 0) => [a[0] + u[0] * x + n[0] * d, y, a[1] + u[1] * x + n[1] * d] };
};
const panel = (out, slot, w, a, b, y0, y1, d, color) => {
  if (b - a > 1e-5 && y1 - y0 > 1e-5)
    face(
      out,
      slot,
      [w.at(a, y0, d), w.at(b, y0, d), w.at(b, y1, d), w.at(a, y1, d)],
      [w.n[0], 0, w.n[1]],
      color,
    );
};
function stroke(out, slot, w, a, b, d, width, color) {
  if (activeLod <= 2) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy),
      ox = ((-dy / l) * width) / 2,
      oy = ((dx / l) * width) / 2;
    face(
      out,
      slot,
      [
        [a[0] + ox, a[1] + oy],
        [b[0] + ox, b[1] + oy],
        [b[0] - ox, b[1] - oy],
        [a[0] - ox, a[1] - oy],
      ].map((p) => w.at(...p, d)),
      [w.n[0], 0, w.n[1]],
      color,
    );
  } else beam(out, slot, w.at(...a, d), w.at(...b, d), width, width, color);
}
function archPoints(o, n) {
  const r = o.width / 2;
  if (o.pointed) {
    const sy = o.y + o.height - Math.sqrt(3) * r,
      arc = Array.from({ length: n + 1 }, (_, i) => {
        const a = ((i / n) * Math.PI) / 3;
        return [o.x - r + 2 * r * Math.cos(a), sy + 2 * r * Math.sin(a)];
      });
    return [
      [o.x - r, o.y],
      [o.x + r, o.y],
      ...arc,
      ...arc
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => [2 * o.x - x, y]),
    ];
  }
  const sy = o.y + o.height - r;
  return [
    [o.x - r, o.y],
    [o.x + r, o.y],
    ...Array.from({ length: n + 1 }, (_, i) => [
      o.x + r * Math.cos((i * Math.PI) / n),
      sy + r * Math.sin((i * Math.PI) / n),
    ]),
  ];
}
function aperture(out, w, o, lod) {
  const n = lod === 0 ? 4 : lod === 1 ? 6 : 10,
    poly = archPoints(o, n),
    top = o.y + o.height,
    sy = top - o.width / 2;
  face(
    out,
    o.louver || o.door ? 'timber' : 'glass',
    poly.map((v) => w.at(...v, -0.18)),
    [...w.n.slice(0, 1), 0, w.n[1]],
    o.louver ? p.dark : o.door ? p.wood : p.glass,
  );
  // The wall closes only the corners above the rounded opening; the recess stays open.
  for (let i = 2; i < poly.length - 1; i++) {
    const a = poly[i],
      b = poly[i + 1];
    if (Math.abs(a[0] - b[0]) > 1e-5)
      face(
        out,
        'plaster',
        [w.at(a[0], top, 0), w.at(b[0], top, 0), w.at(...b, 0), w.at(...a, 0)],
        [w.n[0], 0, w.n[1]],
        p.wall,
      );
  }
  if (lod === 0) return;
  const rim = o.louver ? 0.22 : 0.12;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    if (lod >= 2)
      face(
        out,
        'stone',
        [w.at(...a, 0), w.at(...b, 0), w.at(...b, -0.18), w.at(...a, -0.18)],
        [w.n[0], 0.1, w.n[1]],
        o.louver ? p.stone : p.paleStone,
      );
    if (i !== 1 && i !== poly.length - 1)
      stroke(out, 'stone', w, a, b, 0.025, rim, o.louver ? p.stone : p.paleStone);
  }
  if (o.louver) {
    if (lod >= 2)
      for (let y = o.y + 0.12; y < sy + 0.1; y += 0.2)
        stroke(
          out,
          'timber',
          w,
          [o.x - o.width * 0.45, y],
          [o.x + o.width * 0.45, y],
          -0.1,
          0.075,
          p.wood,
        );
  } else if (!o.door) {
    stroke(
      out,
      'metal',
      w,
      [o.x, o.y],
      [o.x, top - 0.08],
      -0.12,
      lod === 1 ? 0.045 : 0.035,
      p.metal,
    );
    if (lod >= 2) {
      for (let y = o.y + 0.32; y < sy; y += 0.42)
        stroke(
          out,
          'metal',
          w,
          [o.x - o.width / 2 + 0.045, y],
          [o.x + o.width / 2 - 0.045, y],
          -0.12,
          0.023,
          p.metal,
        );
    }
  } else if (lod >= 2) {
    stroke(out, 'stone', w, [o.x, o.y], [o.x, sy], -0.11, 0.08, p.paleStone);
    for (const x of [o.x - o.width * 0.25, o.x + o.width * 0.25])
      stroke(out, 'timber', w, [x, o.y + 0.12], [x, sy - 0.12], -0.1, 0.06, p.wood);
  }
}
function facade(out, w, height, openings, lod, ybase = base) {
  const xs = [0, w.l, ...openings.flatMap((o) => [o.x - o.width / 2, o.x + o.width / 2])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1],
      b = xs[i],
      mid = (a + b) / 2,
      holes = openings
        .filter((o) => mid > o.x - o.width / 2 && mid < o.x + o.width / 2)
        .sort((a, b) => a.y - b.y);
    let y = ybase;
    for (const o of holes) {
      panel(out, 'plaster', w, a, b, y, o.y, 0, p.wall);
      y = o.y + o.height;
    }
    panel(out, 'plaster', w, a, b, y, height, 0, p.wall);
  }
  for (const o of openings) aperture(out, w, o, lod);
}
function walls(out, x0, x1, z0, z1, height, lod, openingLists = [[], [], [], []], ybase = base) {
  const ws = [
    wall([x0, z1], [x1, z1]),
    wall([x1, z1], [x1, z0]),
    wall([x1, z0], [x0, z0]),
    wall([x0, z0], [x0, z1]),
  ];
  ws.forEach((w, i) => facade(out, w, height, openingLists[i], lod, ybase));
  return ws;
}
function ridgeRoof(out, x0, x1, z0, z1, eave, ridge, lod, color = p.roof, axis = 'x') {
  const rot = axis === 'z' ? ([x, y, z]) => [z, y, x] : (p) => p;
  if (axis === 'z') {
    [x0, x1, z0, z1] = [z0, z1, x0, x1];
  }
  const zm = (z0 + z1) / 2,
    A = rot([x0 - 0.2, eave, z1 + 0.25]),
    B = rot([x1 + 0.2, eave, z1 + 0.25]),
    C = rot([x1 + 0.2, ridge, zm]),
    D = rot([x0 - 0.2, ridge, zm]);
  const E = rot([x0 - 0.2, eave, z0 - 0.25]),
    F = rot([x1 + 0.2, eave, z0 - 0.25]);
  face(out, 'roof', [A, B, C, D], [0, 1, 0], color);
  face(out, 'roof', [F, E, D, C], [0, 1, 0], color);
  face(
    out,
    'plaster',
    [rot([x0, eave, z0]), rot([x0, eave, z1]), rot([x0, ridge, zm])],
    axis === 'z' ? [0, 0, -1] : [-1, 0, 0],
    p.wall,
  );
  face(
    out,
    'plaster',
    [rot([x1, eave, z1]), rot([x1, eave, z0]), rot([x1, ridge, zm])],
    axis === 'z' ? [0, 0, 1] : [1, 0, 0],
    p.wall,
  );
  for (const side of [z0, z1])
    face(
      out,
      'timber',
      [
        rot([x0 - 0.2, eave - 0.06, side + (side === z0 ? -0.25 : 0.25)]),
        rot([x1 + 0.2, eave - 0.06, side + (side === z0 ? -0.25 : 0.25)]),
        rot([x1, eave - 0.06, side]),
        rot([x0, eave - 0.06, side]),
      ],
      [0, -1, 0],
      p.wood,
    );
  if (lod >= 1)
    for (const [a, b] of [
      [A, B],
      [E, F],
      [C, D],
    ])
      beam(out, 'roof', a, b, 0.13, 0.12, p.ridge);
  if (lod >= 2)
    for (const [a, b, c, d] of [
      [A, B, C, D],
      [F, E, D, C],
    ]) {
      const rows = Math.ceil(Math.hypot(ridge - eave, zm - z0) / 0.3);
      for (let i = 1; i < rows; i++) {
        const t = i / rows,
          P = a.map((v, k) => v + (d[k] - v) * t),
          Q = b.map((v, k) => v + (c[k] - v) * t);
        P[1] += 0.012;
        Q[1] += 0.012;
        if (lod === 2) {
          if (i % 2 === 0) beam(out, 'roof', P, Q, 0.018, 0.016, p.ridge);
        } else {
          const cells = Math.ceil(Math.hypot(Q[0] - P[0], Q[2] - P[2]) / 0.48);
          for (let j = 0; j < cells; j++) {
            const u = j / cells,
              v = (j + 0.9) / cells,
              R = P.map((x, k) => x + (Q[k] - x) * u),
              S = P.map((x, k) => x + (Q[k] - x) * v);
            const delta = d.map((x, k) => ((x - a[k]) / rows) * 0.11);
            face(
              out,
              'roof',
              [R, S, S.map((x, k) => x + delta[k]), R.map((x, k) => x + delta[k])],
              [0, 1, 0],
              (i + j) % 9 === 0 ? p.roofNew : color,
            );
          }
        }
      }
    }
}
const win = (x, y = 9.7, width = 1.15, height = 2.6) => ({ x, y, width, height });
function aisle(out, x0, x1, side, lod) {
  const outer = side < 0 ? -13.15 : 13.9,
    inner = side * 5.9,
    w = side > 0 ? wall([x0, outer], [x1, outer]) : wall([x1, outer], [x0, outer]);
  const holes = Array.from({ length: lod === 0 ? 4 : 7 }, (_, i) =>
    win(2.5 + (i * (x1 - x0 - 5)) / (lod === 0 ? 3 : 6), 2.2, 0.95, 2.15),
  );
  facade(out, w, 6.7, holes, lod);
  face(
    out,
    'roof',
    [
      [x0, 6.7, outer + side * 0.22],
      [x1, 6.7, outer + side * 0.22],
      [x1, 9.3, inner],
      [x0, 9.3, inner],
    ],
    [0, 1, 0],
    p.roof,
  );
  face(
    out,
    'plaster',
    [
      [x0, base, outer],
      [x0, base, inner],
      [x0, 9.3, inner],
      [x0, 6.7, outer],
    ],
    [-1, 0, 0],
    p.wall,
  );
  face(
    out,
    'plaster',
    [
      [x1, base, inner],
      [x1, base, outer],
      [x1, 6.7, outer],
      [x1, 9.3, inner],
    ],
    [1, 0, 0],
    p.wall,
  );
  if (lod >= 1)
    beam(
      out,
      'metal',
      [x0, 6.66, outer + side * 0.23],
      [x1, 6.66, outer + side * 0.23],
      0.1,
      0.1,
      p.metal,
    );
}
function tower(out, lod) {
  const x0 = -43,
    x1 = -34.25,
    z0 = -6,
    z1 = 6.4,
    eave = 28.8;
  const holes = [
    [-1.5, 1.5].map((x) => ({ ...win(4.375 + x, 23.0, 1.1, 3), louver: true })),
    [-4.4, -1.5, 1.5, 4.4].map((z) => ({ ...win(6.2 + z, 23.0, 1.25, 3), louver: true })),
    [-2.3, 0, 2.3].map((x) => ({ ...win(4.375 + x, 23.0, 1.1, 3), louver: true })),
    [-4.4, -1.5, 1.5, 4.4].map((z) => ({ ...win(6.2 + z, 23.0, 1.25, 3), louver: true })),
  ];
  // The long west face carries three blind-arcade fields and the paired belfry openings.
  if (lod >= 1)
    for (const y of [5.2, 9.3, 14.2, 18.3])
      for (const x of [2.0, 6.2, 10.4]) holes[3].push(win(x, y, 0.65, 1.25));
  const ws = walls(out, x0, x1, z0, z1, eave, lod, holes);
  ridgeRoof(out, x0, x1, z0, z1, eave, 38.6, lod, p.roofNew, 'z');
  for (const side of [-1, 1]) {
    const x = side < 0 ? x0 : x1;
    face(
      out,
      'roof',
      [
        [x + side * 0.55, eave - 0.22, z0 - 0.25],
        [x + side * 0.55, eave - 0.22, z1 + 0.25],
        [x - side * 0.5, eave + 1.02, z1 + 0.25],
        [x - side * 0.5, eave + 1.02, z0 - 0.25],
      ],
      [side, 1, 0],
      p.roofNew,
    );
  }
  if (lod >= 1) {
    const w = ws[2];
    const pts = archPoints({ x: 4.375, y: 34.0, width: 0.5, height: 1.8 }, 6);
    face(
      out,
      'timber',
      pts.map((p) => w.at(...p, 0.02)),
      [w.n[0], 0, w.n[1]],
      p.dark,
    );
  }

  if (lod >= 1) {
    for (const w of [ws[0], ws[2], ws[3]]) {
      for (const x of [0, w.l / 3, (w.l * 2) / 3, w.l])
        panel(
          out,
          'stone',
          w,
          Math.max(0, x - 0.15),
          Math.min(w.l, x + 0.15),
          2.1,
          22.55,
          0.04,
          p.stone,
        );
      for (const y of [10.6, 18.5, 22.5])
        panel(out, 'stone', w, 0, w.l, y, y + 0.14, 0.055, p.paleStone);
      if (lod >= 2)
        for (const y of [10.6, 18.5])
          for (let x = 0.35; x < w.l - 0.3; x += 0.9) {
            const arc = archPoints({ x: x + 0.35, y: y - 0.75, width: 0.7, height: 0.7 }, 8).slice(
              2,
            );
            for (let j = 1; j < arc.length; j++) {
              const previous = activeLod;
              activeLod = 2;
              stroke(out, 'plaster', w, arc[j - 1], arc[j], 0.018, 0.16, p.foundation);
              activeLod = previous;
            }
          }
    }
    const w = ws[0];
    panel(out, 'metal', w, 3.22, 5.52, 31.2, 33.5, 0.015, p.green);
    const clock = [4.37, 32.35],
      r = 0.93;
    const points = Array.from({ length: 24 }, (_, i) =>
      w.at(
        clock[0] + r * Math.cos((i * Math.PI) / 12),
        clock[1] + r * Math.sin((i * Math.PI) / 12),
        0.04,
      ),
    );
    face(out, 'stone', points, [w.n[0], 0, w.n[1]], p.paleStone);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      stroke(
        out,
        'metal',
        w,
        [clock[0] + r * 0.77 * Math.sin(a), clock[1] + r * 0.77 * Math.cos(a)],
        [clock[0] + r * 0.94 * Math.sin(a), clock[1] + r * 0.94 * Math.cos(a)],
        0.07,
        0.045,
        p.dark,
      );
    }
    stroke(out, 'metal', w, clock, [clock[0] - 0.43, clock[1] + 0.48], 0.08, 0.05, p.dark);
    stroke(out, 'metal', w, clock, [clock[0] + 0.48, clock[1] + 0.1], 0.08, 0.04, p.dark);
  }
  const cx = (x0 + x1) / 2,
    cz = 0.2;
  box(out, 'metal', [cx - 0.53, 38.5, cz - 0.53], [cx + 0.53, 38.7, cz + 0.53], p.green);
  for (const x of [-0.44, 0.44])
    for (const z of [-0.44, 0.44])
      beam(out, 'timber', [cx + x, 38.7, cz + z], [cx + x, 40.8, cz + z], 0.14, 0.14, p.wood);
  const corners = [
    [-0.73, -0.73],
    [0.73, -0.73],
    [0.73, 0.73],
    [-0.73, 0.73],
  ];
  for (let i = 0; i < 4; i++)
    face(
      out,
      'metal',
      [
        [cx + corners[i][0], 40.8, cz + corners[i][1]],
        [cx + corners[(i + 1) % 4][0], 40.8, cz + corners[(i + 1) % 4][1]],
        [cx, 43.4, cz],
      ],
      [corners[i][0], 1, corners[i][1]],
      p.green,
    );
  if (lod >= 1) {
    beam(out, 'metal', [cx, 43.3, cz], [cx, 44.5, cz], 0.065, 0.065, p.gold);
    beam(out, 'metal', [cx - 0.32, 44.15, cz], [cx + 0.32, 44.15, cz], 0.055, 0.055, p.gold);
  }
  // Low flanking west vestibules leave the tower face and the south public portal legible.
  for (const side of [-1, 1]) {
    const a = side < 0 ? -11.86 : 6.4,
      b = side < 0 ? -6 : 12.7;
    const openings = [
      [],
      [],
      [],
      side > 0
        ? [{ x: 3.0, y: 0.65, width: 2.45, height: 4.2, door: true }]
        : [win(3, 2.3, 1.3, 2.6)],
    ];
    walls(out, -43, -34.25, a, b, 5.8, lod, openings);
    face(
      out,
      'roof',
      [
        [-43.2, 5.8, side < 0 ? a - 0.2 : b + 0.2],
        [-34.05, 5.8, side < 0 ? a - 0.2 : b + 0.2],
        [-34.05, 8.5, side < 0 ? b : a],
        [-43.2, 8.5, side < 0 ? b : a],
      ],
      [0, 1, 0],
      p.roof,
    );
  }
}
function choir(out, lod) {
  const outline = [
    [20.3, -6.55],
    [36.9, -6.1],
    [40.9, -3.1],
    [41.55, 0.85],
    [38.6, 5.1],
    [20.3, 5.5],
  ];
  for (let i = 0; i < outline.length - 1; i++) {
    const a = outline[i],
      b = outline[i + 1],
      w = wall(b, a),
      holes = [];
    if (lod >= 1) {
      const count = w.l > 12 ? 2 : 1;
      for (let j = 0; j < count; j++)
        holes.push({
          x: (w.l * (j + 1)) / (count + 1),
          y: 4.2,
          width: Math.min(2.5, w.l * 0.55),
          height: 8.6,
          pointed: true,
        });
    }
    facade(out, w, 16.6, holes, lod);
    if (lod >= 2)
      for (const o of holes)
        stroke(out, 'stone', w, [o.x, o.y], [o.x, o.y + o.height - 0.5], -0.08, 0.11, p.paleStone);
  }
  // Five-sided eastern roof closes at the polygonal sanctuary, retaining a short straight ridge.
  const r0 = [20.1, 23.7, -0.5],
    r1 = [35, 23.7, -0.5];
  face(out, 'roof', [[20.1, 16.6, -6.75], [37.1, 16.6, -6.3], r1, r0], [0, 1, 0], p.roof);
  face(out, 'roof', [[38.7, 16.6, 5.3], [20.1, 16.6, 5.7], r0, r1], [0, 1, 0], p.roof);
  for (let i = 1; i < 4; i++)
    face(
      out,
      'roof',
      [[outline[i][0], 16.6, outline[i][1]], [outline[i + 1][0], 16.6, outline[i + 1][1]], r1],
      [0, 1, 0],
      p.roof,
    );
  face(
    out,
    'plaster',
    [
      [20.3, 16.6, -6.55],
      [20.3, 16.6, 5.5],
      [20.3, 23.7, -0.5],
    ],
    [-1, 0, 0],
    p.wall,
  );
  if (lod >= 1) {
    for (const i of [1, 2, 3, 4]) {
      const [x, z] = outline[i],
        nx = x - 33,
        nz = z + 0.5,
        l = Math.hypot(nx, nz),
        v = [nx / l, nz / l];
      beam(
        out,
        'stone',
        [x + v[0] * 0.65, base, z + v[1] * 0.65],
        [x + v[0] * 0.15, 15.9, z + v[1] * 0.15],
        0.72,
        0.9,
        p.paleStone,
      );
    }
    for (const z of [-6.5, 5.5])
      for (const x of [25.5, 33.3])
        beam(
          out,
          'stone',
          [x, base, z + Math.sign(z) * 0.55],
          [x, 15.7, z],
          0.65,
          0.75,
          p.paleStone,
        );
  }
  // The mapped northern sacristy is integral to the church, unlike the separate southern convent.
  walls(out, 20.3, 30.4, -15.25, -6.55, 7.5, lod, [
    [],
    [win(4.1, 2.8, 1, 1.8)],
    [win(2.5, 2.5, 1, 2), win(7.4, 2.5, 1, 2)],
    [],
  ]);
  ridgeRoof(out, 20.3, 30.4, -15.25, -6.55, 7.5, 12.7, lod, p.roof, 'z');
  // This low mapped southern return is enclosed by the church footprint, not a monastery replacement.
  walls(out, 19.7, 29.8, 5.5, 16.0, 6.7, lod, [
    [win(2.8, 2.5, 1, 2), win(7.4, 2.5, 1, 2)],
    [],
    [],
    [],
  ]);
  ridgeRoof(out, 19.7, 29.8, 5.5, 16, 6.7, 11.7, lod, p.roof, 'z');
}
function build(out, lod) {
  activeLod = lod;
  const nave = [];
  for (let i = 0; i < (lod === 0 ? 4 : 7); i++) nave.push(win(2.2 + i * (lod === 0 ? 8.9 : 4.45)));
  walls(out, -22.8, 8.6, -5.9, 5.9, 13.5, lod, [nave, [], nave, []], 5.8);
  ridgeRoof(out, -22.8, 8.6, -5.9, 5.9, 13.5, 20.2, lod);
  aisle(out, -22.8, 19.7, 1, lod);
  aisle(out, -22.8, 8.6, -1, lod);
  for (const [x0, x1, z0, z1] of [
    [-34.25, -22.8, -14.95, 13.9],
    [8.6, 20.3, -15.2, 13.9],
  ]) {
    const side = [win(3.1, 9.3, 1.15, 2.55), win(8.4, 9.3, 1.15, 2.55)];
    walls(out, x0, x1, z0, z1, 13.8, lod, [side, [], side, []]);
    ridgeRoof(out, x0, x1, z0, z1, 13.8, 20.7, lod, p.roof, 'z');
    if (lod >= 2)
      for (const z of [z0, z1])
        for (const x of [x0, x1])
          for (let y = 0.4; y < 13.4; y += lod === 2 ? 1.2 : 0.6)
            box(out, 'stone', [x - 0.08, y, z - 0.08], [x + 0.32, y + 0.24, z + 0.32], p.stone);
  }
  tower(out, lod);
  choir(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
