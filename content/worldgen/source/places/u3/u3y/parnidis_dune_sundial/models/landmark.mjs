import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  normalFor,
  beam,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.73 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
};
const C = {
  pillar: rgb('a29a90'),
  upper: rgb('b2b0a7'),
  slab: rgb('98958e'),
  dark: rgb('41474c'),
  line: rgb('d4d0bd'),
  base: rgb('85817a'),
};
function face(o, k, p, n, color) {
  if (normalFor(...p.slice(0, 3)).reduce((s, v, i) => s + v * n[i], 0) < 0) p.reverse();
  const normal = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    o.addTriangle(
      k,
      'palette:#ffffff',
      p,
      normal,
      [
        [0, 0],
        [Math.hypot(...p[1].map((v, i) => v - p[0][i])), 0],
        [0, Math.hypot(...p[2].map((v, i) => v - p[0][i]))],
      ],
      color,
    );
  else quad(o, k, p, normal, color);
}
function wedge(o, r0, r1, a, b, top, bottom, color, n) {
  const p = (r, t, y) => [r * Math.cos(t), y, r * Math.sin(t)];
  for (let i = 0; i < n; i++) {
    const t = a + ((b - a) * i) / n,
      u = a + ((b - a) * (i + 1)) / n;
    face(
      o,
      'paving',
      [p(r0, t, top), p(r1, t, top), p(r1, u, top), p(r0, u, top)],
      [0, 1, 0],
      color,
    );
    face(
      o,
      'paving',
      [p(r0, t, bottom), p(r0, u, bottom), p(r1, u, bottom), p(r1, t, bottom)],
      [0, -1, 0],
      C.base,
    );
    for (const [r, sign] of [
      [r1, 1],
      [r0, -1],
    ])
      face(
        o,
        'paving',
        [p(r, t, bottom), p(r, u, bottom), p(r, u, top), p(r, t, top)],
        [Math.cos((t + u) / 2) * sign, 0, Math.sin((t + u) / 2) * sign],
        color,
      );
  }
  face(
    o,
    'paving',
    [p(r0, a, bottom), p(r1, a, bottom), p(r1, a, top), p(r0, a, top)],
    [Math.sin(a), 0, -Math.cos(a)],
    color,
  );
  face(
    o,
    'paving',
    [p(r0, b, bottom), p(r0, b, top), p(r1, b, top), p(r1, b, bottom)],
    [-Math.sin(b), 0, Math.cos(b)],
    color,
  );
}
function blade(o) {
  // Broad sides face east/west; the higher northern tip and diagonal crown follow the 2023 east-side view.
  const rings = [
    { y: 0.18, x: 0.29, z: 0.73 },
    { y: 5.5, x: 0.25, z: 0.64 },
    { y: 11.35, x: 0.2, z: 0.55 },
  ];
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i],
      col = i === 1 ? C.pillar : C.upper;
    for (const sign of [-1, 1]) {
      face(
        o,
        'granite',
        [
          [sign * a.x, a.y, -a.z],
          [sign * a.x, a.y, a.z],
          [sign * b.x, b.y, b.z],
          [sign * b.x, b.y, -b.z],
        ],
        [sign, 0, 0],
        col,
      );
      face(
        o,
        'granite',
        [
          [-a.x, a.y, sign * a.z],
          [a.x, a.y, sign * a.z],
          [b.x, b.y, sign * b.z],
          [-b.x, b.y, sign * b.z],
        ],
        [0, 0, sign],
        col,
      );
    }
  }
  const a = rings.at(-1),
    n = [-0.17, 13.8, -0.51],
    s = [-0.2, 11.35, 0.55],
    nn = [0.17, 13.8, -0.51],
    ss = [0.2, 11.35, 0.55];
  for (const sign of [-1, 1])
    face(
      o,
      'granite',
      [
        [sign * a.x, a.y, -a.z],
        [sign * a.x, a.y, a.z],
        [sign * 0.17, 13.8, -0.51],
      ],
      [sign, 0, 0],
      C.upper,
    );
  face(o, 'granite', [[-a.x, a.y, -a.z], [0.2, a.y, -a.z], nn, n], [0, 0, -1], C.upper);
  face(o, 'granite', [s, ss, nn, n], [0, 1, 1], C.upper);
  face(
    o,
    'granite',
    [
      [-0.29, 0.18, -0.73],
      [0.29, 0.18, -0.73],
      [0.29, 0.18, 0.73],
      [-0.29, 0.18, 0.73],
    ],
    [0, -1, 0],
    C.pillar,
  );
}
export function build(o, tier = 4) {
  const segments = [1, 2, 3, 4, 5][tier],
    baseY = 0.08;
  box(o, 'paving', [-0.72, -0.45, -1.15], [0.72, 0.18, 1.15], C.base);
  blade(o);
  // Compact stone dial inside the independent ~13 m radius wooden perimeter route.
  // The hour wedges rise toward geographic north/noon; concentric light/dark bands suggest calendar rows.
  const bands =
    tier === 0
      ? [[1.5, 10.7]]
      : [
          [1.5, 3.15],
          [3.15, 4.4],
          [4.4, 5.65],
          [5.65, 6.9],
          [6.9, 8.15],
          [8.15, 9.4],
          [9.4, 10.7],
        ];
  for (let hour = 0; hour < 12; hour++) {
    const a = Math.PI + (hour * Math.PI) / 12,
      b = a + Math.PI / 12,
      h = baseY + (5.5 - Math.abs(5.5 - hour)) * 0.19;
    for (let j = 0; j < bands.length; j++) {
      let [r0, r1] = bands[j];
      const gap = tier > 0 ? 0.008 : 0;
      wedge(
        o,
        r0 + gap,
        r1 - gap,
        a + gap / r1,
        b - gap / r1,
        h,
        -0.68,
        tier === 0 ? C.slab : j === 0 || j === 4 ? C.dark : C.slab,
        segments,
      );
    }
  }
  // Three independent inclined calendar stones visible in the south-side daylight overview.
  // Their low buried footings follow the local stock approach without replacing its gravel/path.
  // Width/depth/slope are photo proportions, not a measured plan or a continuous front terrace.
  for (const cx of [-3.6, 0, 3.6]) {
    const x0 = cx - 1.4,
      x1 = cx + 1.4,
      z0 = 7.2,
      z1 = 10.0,
      back = 0.94,
      front = 0.63,
      bottom = -0.68;
    face(
      o,
      'paving',
      [
        [x0, back, z0],
        [x1, back, z0],
        [x1, front, z1],
        [x0, front, z1],
      ],
      [0, 1, 0],
      C.slab,
    );
    face(
      o,
      'paving',
      [
        [x0, bottom, z0],
        [x1, bottom, z0],
        [x1, back, z0],
        [x0, back, z0],
      ],
      [0, 0, -1],
      C.base,
    );
    face(
      o,
      'paving',
      [
        [x0, bottom, z1],
        [x0, front, z1],
        [x1, front, z1],
        [x1, bottom, z1],
      ],
      [0, 0, 1],
      C.base,
    );
    for (const [x, sign] of [
      [x0, -1],
      [x1, 1],
    ])
      face(
        o,
        'paving',
        [
          [x, bottom, z0],
          [x, back, z0],
          [x, front, z1],
          [x, bottom, z1],
        ],
        [sign, 0, 0],
        C.base,
      );
    face(
      o,
      'paving',
      [
        [x0, bottom, z0],
        [x0, bottom, z1],
        [x1, bottom, z1],
        [x1, bottom, z0],
      ],
      [0, -1, 0],
      C.base,
    );
  }
  if (tier > 0) {
    for (let j = 0; j <= 12; j++) {
      const a = Math.PI + (j * Math.PI) / 12;
      const h = baseY + (6 - Math.abs(6 - j)) * 0.19 + 0.012;
      for (const r of [3.2, 5.7, 8.2, 10.2]) {
        const p = [r * Math.cos(a), h, r * Math.sin(a)],
          q = [(r + 0.24) * Math.cos(a), h, (r + 0.24) * Math.sin(a)];
        beam(o, 'paving', p, q, 0.024, 0.012, C.line);
      }
    }
    // Engraved-calendar impression: shallow muted strokes on both broad faces, no image decal.
    const rows = [0, 20, 40, 55, 65][tier];
    for (const sign of [-1, 1])
      for (let i = 0; i < rows; i++) {
        const y = 0.6 + (i * 10.1) / rows,
          x = sign * (0.29 - ((y - 0.18) / 11.17) * 0.09 + 0.0015),
          z = -0.18;
        beam(o, 'granite', [x, y, z - 0.18], [x, y, z + 0.3], 0.009, 0.008, C.line);
        if (i % 5 === 0) {
          beam(o, 'granite', [x, y, z + 0.3], [x, y + 0.15, z + 0.44], 0.009, 0.008, C.line);
          beam(o, 'granite', [x, y, z + 0.44], [x, y + 0.15, z + 0.3], 0.009, 0.008, C.line);
        }
      }
  }
  if (tier > 1) tube(o, 'granite', [0, 13.8, -0.51], [0, 14.18, -0.51], 0.012, C.dark, 6);
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = (o) => build(o, 4);
