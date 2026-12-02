import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const controls = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_vertical', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.93 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0.25 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'guardhouse-window-glass',
    roughness: 0.28,
    metallic: 0.12,
  },
};
const wall = rgb('8a8172'),
  trim = rgb('756e62'),
  windowTrim = rgb('a9a497'),
  roof = rgb('535b59'),
  brick = rgb('ae8062'),
  concrete = rgb('a4a196'),
  glass = rgb('526163');
const outline = outwardRing(controls.outline),
  west = 4.9296408618,
  east = -4.99,
  north = 13.75,
  south = -13.79,
  eave = 3.12,
  ridge = 5.15;
const tower = controls.parts.find((p) => p.way === 1427671775).outline;
const annexY = (x) => eave + (x + 4.94) * 0.078;
const wallTop = (x, z) => (x < -4.941 && z < -9.6 ? annexY(x) : eave);
function shell(out, ring, y0, y1, slot, color) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  }
}
function framedWindow(out, F, u, y, width, height, tier) {
  const P = (a, b, d) => F.P(a, b, d),
    d = 0.045;
  quad4(
    out,
    'glass',
    P(u - width / 2, y, d),
    P(u + width / 2, y, d),
    P(u + width / 2, y + height, d),
    P(u - width / 2, y + height, d),
    glass,
  );
  if (!tier) return;
  const w = 0.065,
    fc = windowTrim;
  for (const a of [u - width / 2, u + width / 2])
    fbox(out, 'trim', F, a - w / 2, a + w / 2, y - w, y + height + w, 0.02, 0.105, fc);
  for (const b of [y, y + height])
    fbox(
      out,
      'trim',
      F,
      u - width / 2 - w,
      u + width / 2 + w,
      b - w / 2,
      b + w / 2,
      0.02,
      0.105,
      fc,
    );
  if (tier > 1) {
    for (const x of [-width / 6, width / 6])
      fbox(out, 'trim', F, u + x - 0.018, u + x + 0.018, y, y + height, 0.05, 0.09, fc);
    fbox(
      out,
      'trim',
      F,
      u - width / 2,
      u + width / 2,
      y + height * 0.53 - 0.018,
      y + height * 0.53 + 0.018,
      0.05,
      0.09,
      fc,
    );
    fbox(
      out,
      'trim',
      F,
      u - width / 2 - 0.1,
      u + width / 2 + 0.1,
      y - 0.09,
      y - 0.035,
      0.015,
      0.17,
      trim,
    );
  }
}
function door(out, F, u, width, tier) {
  fbox(out, 'trim', F, u - width / 2, u + width / 2, 0.12, 2.52, 0.025, 0.075, trim);
  if (!tier) return;
  for (const x of [u - width / 2, u, u + width / 2])
    fbox(out, 'trim', F, x - 0.035, x + 0.035, 0.12, 2.57, 0.04, 0.12, windowTrim);
  fbox(
    out,
    'trim',
    F,
    u - width / 2 - 0.05,
    u + width / 2 + 0.05,
    2.48,
    2.57,
    0.04,
    0.12,
    windowTrim,
  );
  const glazed = { ...F, P: (a, b, d = 0) => F.P(a, b, d + 0.075) };
  for (const side of [-1, 1])
    framedWindow(out, glazed, u + (side * width) / 4, 1.69, width * 0.33, 0.56, tier > 1 ? 2 : 0);
  if (tier > 1)
    for (const y of [0.35, 0.85, 1.4])
      fbox(out, 'trim', F, u - width / 2 + 0.1, u + width / 2 - 0.1, y, y + 0.03, 0.08, 0.1, wall);
  if (tier > 2) fbox(out, 'metal', F, u + 0.11, u + 0.25, 1.06, 1.11, 0.12, 0.17, rgb('777d77'));
}
function details(out, F, tier) {
  if (!tier) return;
  const a = F.P(0, 0),
    b = F.P(F.length, 0),
    top = Math.min(wallTop(a[0], a[2]), wallTop(b[0], b[2])) - 0.12;
  for (const y of [0.16, top]) fbox(out, 'trim', F, 0, F.length, y, y + 0.07, -0.015, 0.045, trim);
  if (tier < 2) return;
  // Sparse raised battens give a readable profile; the shared graph supplies board grain.
  const step = tier === 2 ? 0.6 : 0.3;
  for (let u = 0.1; u < F.length; u += step)
    fbox(out, 'trim', F, u - 0.018, u + 0.018, 0.22, top, -0.005, 0.025, trim);
}
function roofAndGables(out, tier) {
  const z0 = south - 0.34,
    z1 = north + 0.34,
    x0 = east - 0.4,
    x1 = west + 0.4,
    y = eave - 0.16;
  const slopes = [
    [
      [x1, y, z1],
      [x1, y, z0],
      [0, ridge, z0],
      [0, ridge, z1],
    ],
    [
      [x0, y, z0],
      [x0, y, z1],
      [0, ridge, z1],
      [0, ridge, z0],
    ],
  ];
  for (const p of slopes) {
    quad4(out, 'roof', ...p, roof);
    quad4(out, 'roof', ...p.map((q) => [q[0], q[1] - 0.03, q[2]]).reverse(), roof);
  }
  for (const [z, rev] of [
    [north, false],
    [south, true],
  ]) {
    const p = [
      [east, eave, z],
      [west, eave, z],
      [0, ridge, z],
    ];
    if (rev) p.reverse();
    tri(out, 'timber', ...p, wall);
    if (tier)
      beamPath(
        out,
        'trim',
        [
          [east - 0.36, eave - 0.12, z],
          [0, ridge + 0.035, z],
          [west + 0.36, eave - 0.12, z],
        ],
        0.11,
        0.14,
        trim,
      );
  }
  if (tier) {
    for (const x of [x0, x1])
      beam(out, 'trim', [x, y - 0.08, z0], [x, y - 0.08, z1], 0.13, 0.11, trim);
    beam(out, 'roof', [0, ridge + 0.025, z0], [0, ridge + 0.025, z1], 0.18, 0.08, roof);
  }
  // Integral gate-end skillion: high at the main body, falling toward geographic SE.
  const annex = controls.parts.find((p) => p.way === 1427671771).outline,
    yAt = annexY;
  const ar = outwardRing(annex),
    q = ar.map(([x, z]) => [x, yAt(x), z]);
  quad4(out, 'roof', ...q, roof);
  if (tier > 1)
    for (let z = south + 1.4; z < north; z += 2)
      for (const side of [-1, 1])
        beam(
          out,
          'roof',
          [0, ridge + 0.013, z],
          [side * (side > 0 ? x1 : -x0), y + 0.013, z],
          0.013,
          0.015,
          rgb('5c625d'),
        );
}
function watchRoom(out, tier) {
  shell(out, tower, eave, 7.1, 'timber', rgb('b9b8ad'));
  shell(out, tower, 7.1, 8.08, 'glass', glass);
  const ring = outwardRing(tower),
    cx = tower.reduce((s, p) => s + p[0], 0) / 4,
    cz = tower.reduce((s, p) => s + p[1], 0) / 4;
  for (let i = 0; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4];
    if (tier) {
      beam(out, 'trim', [a[0], eave, a[1]], [a[0], 8.18, a[1]], 0.13, 0.13, trim);
      const F = wallFace(a, b);
      for (const y of [6.92, 7.1, 8.08])
        fbox(out, 'trim', F, 0, F.length, y, y + 0.1, -0.01, 0.08, windowTrim);
      if (tier > 1)
        for (const u of [F.length / 3, (F.length * 2) / 3])
          fbox(out, 'trim', F, u - 0.04, u + 0.04, 7.15, 8.08, -0.01, 0.08, windowTrim);
    }
    const A = [cx + (a[0] - cx) * 1.18, 8.14, cz + (a[1] - cz) * 1.18],
      B = [cx + (b[0] - cx) * 1.18, 8.14, cz + (b[1] - cz) * 1.18];
    tri(out, 'roof', A, B, [cx, 8.6, cz], roof);
  }
}
function chimneys(out, tier) {
  for (const [z, x, height] of [
    [9.5, -1.1, 7.05],
    [5.4, 0.3, 7.85],
    [0.6, -0.8, 6.8],
    [-3.4, 0.2, 7.25],
    [-7.5, -0.5, 6.65],
  ]) {
    box(out, 'brick', [x - 0.31, 4.45, z - 0.3], [x + 0.31, height, z + 0.3], brick);
    if (tier) {
      box(
        out,
        'brick',
        [x - 0.36, height - 0.12, z - 0.35],
        [x + 0.36, height, z + 0.35],
        rgb('ab836d'),
      );
      quad4(
        out,
        'roof',
        [x - 0.19, height + 0.006, z + 0.17],
        [x + 0.19, height + 0.006, z + 0.17],
        [x + 0.19, height + 0.006, z - 0.17],
        [x - 0.19, height + 0.006, z - 0.17],
        rgb('414746'),
      );
    }
  }
}
function build(out, tier) {
  shell(out, outline, -0.4, 0.18, 'footing', concrete);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      points = [a];
    if (a[1] < -13 && b[1] < -13 && (a[0] + 4.94) * (b[0] + 4.94) < 0) {
      const t = (-4.94 - a[0]) / (b[0] - a[0]);
      points.push([-4.94, a[1] + t * (b[1] - a[1])]);
    }
    points.push(b);
    for (let j = 1; j < points.length; j++) {
      const p = points[j - 1],
        q = points[j];
      quad4(
        out,
        'timber',
        [p[0], 0.16, p[1]],
        [q[0], 0.16, q[1]],
        [q[0], wallTop(...q), q[1]],
        [p[0], wallTop(...p), p[1]],
        wall,
      );
    }
  }
  const faces = outline.map((p, i) => wallFace(p, outline[(i + 1) % outline.length]));
  for (const F of faces) details(out, F, tier);
  const front = wallFace([east, north], [west, north]),
    back = wallFace([west, south], [east, south]);
  framedWindow(out, front, 1.6, 0.91, 1.35, 1.46, tier);
  framedWindow(out, front, 7.62, 0.91, 2.0, 1.46, tier);
  door(out, front, 4.66, 1.6, tier);
  const W = wallFace([west, north], [west, south]),
    E = wallFace([east, -9.78], [east, north]);
  for (const z of [-10.5, -5.4, 0.2, 5.7, 10.6])
    framedWindow(out, W, north - z, 0.96, 1.6, 1.35, tier);
  door(out, W, north + 2.45, 1.0, tier);
  for (const z of [9, 3, -3.4, -8]) framedWindow(out, E, z + 9.78, 0.96, 1.6, 1.35, tier);
  framedWindow(out, back, 1.5, 1.0, 1.3, 1.3, tier);
  framedWindow(out, back, 8.1, 1.0, 1.3, 1.3, tier);
  const A = wallFace([-9.576, -9.703], [-5.05, -9.779]);
  framedWindow(out, A, 2.1, 0.95, 1.85, 1.4, tier);
  const B = wallFace([-4.93, -13.732], [-9.572, -13.808]);
  framedWindow(out, B, 2.4, 0.9, 1.2, 1.35, tier);
  roofAndGables(out, tier);
  watchRoom(out, tier);
  chimneys(out, tier);
  if (tier > 1) {
    for (const [x, z] of [
      [west, north - 0.3],
      [west, south + 0.3],
      [east, north - 0.3],
    ])
      beamPath(
        out,
        'metal',
        [
          [x + 0.15, 3.01, z],
          [x + 0.23, 2.8, z],
          [x + 0.23, 0.2, z],
        ],
        0.07,
        0.07,
        rgb('7f8984'),
      );
  }
  if (tier > 2) {
    // Fine gable boards follow the same shared 150 mm board module.
    for (const z of [north, south])
      for (let x = east + 0.15; x < west; x += 0.3) {
        const y = ridge - (Math.abs(x) * (ridge - eave)) / west,
          F = wallFace(z > 0 ? [east, z] : [west, z], z > 0 ? [west, z] : [east, z]);
        const u = z > 0 ? x - east : west - x;
        if (y > eave + 0.05)
          fbox(out, 'trim', F, u - 0.012, u + 0.012, eave, y - 0.02, 0.005, 0.025, trim);
      }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
