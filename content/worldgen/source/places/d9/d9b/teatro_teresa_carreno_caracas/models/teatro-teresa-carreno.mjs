/** The Los Caobos theatre's stepped concrete volumes and outdoor approach decks. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { caps, deck, rim, stairRuns } from './site-outline.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.87 },
  slab: { slot: 'trim', graph: 'concrete_panel', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.42, roughness: 0.67 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.21, roughness: 0.39 },
};
export const foundationInset = 0.96;
const warm = rgb('bbaa90');
const pale = rgb('c9bba5');
const darkStone = rgb('a99880');
const under = rgb('8a7968');
const concrete = rgb('aa9b86');
const paving = rgb('aaa090');
const foundation = rgb('7e776b');
const glass = rgb('49626a');
const shadowGlass = rgb('3b4b4b');
const rail = rgb('6e6d63');
const lightFrame = rgb('a1a39a');

function renderCap(out, slot, points, faces, tint) {
  for (let i = 0; i < faces.length; i += 3)
    tri(out, slot, points[faces[i]], points[faces[i + 2]], points[faces[i + 1]], tint);
}

function warp(out, slot, plate, profiles, tint, roofTint = pale, shadedSoffit = false) {
  const flat = plate.rings.flat();
  const [x, z] = flat.reduce(
    ([x, z], [a, b]) => [x + a / flat.length, z + b / flat.length],
    [0, 0],
  );
  const native = ([y, u, v, dx = 0, dz = 0], [a, b]) => [
    x + (a - x) * u + dx,
    y,
    z + (b - z) * v + dz,
  ];
  for (let i = 1; i < profiles.length; i++) {
    const p = profiles[i - 1],
      q = profiles[i];
    for (const ring of plate.rings)
      for (let k = 0; k < ring.length; k++) {
        const a = ring[k],
          b = ring[(k + 1) % ring.length];
        const aa = native(p, a),
          bb = native(p, b),
          A = native(q, a),
          B = native(q, b);
        tri(out, slot, aa, A, B, tint);
        tri(out, slot, aa, B, bb, tint);
      }
  }
  if (shadedSoffit) {
    const floor = flat.map((point) => native(profiles[0], point));
    const indices = plate.triangles;
    for (let i = 0; i < indices.length; i += 3) {
      tri(out, 'slab', floor[indices[i]], floor[indices[i + 1]], floor[indices[i + 2]], under);
    }
  }
  renderCap(
    out,
    'roof',
    flat.map((part) => native(profiles.at(-1), part)),
    plate.triangles,
    roofTint,
  );
}

function groundDeck(out, tier) {
  for (let i = 0; i < rim.length; i++) {
    const k = (i + 1) % rim.length;
    const [x, y, z] = rim[i],
      [X, Y, Z] = rim[k];
    const a = [x, y - foundationInset, z],
      b = [X, Y - foundationInset, Z];
    const A = deck.points[i],
      B = deck.points[k];
    quad4(out, 'footing', a, A, B, b, i % 4 === 1 ? under : foundation);
    if (i % 2 === 0 && tier)
      beam(out, 'slab', [A[0], A[1] - 0.07, A[2]], [B[0], B[1] - 0.07, B[2]], 0.23, 0.2, darkStone);
  }
  for (let i = 0; i < deck.surface.length; i += 3)
    tri(out, 'slab', deck.surface[i], deck.surface[i + 2], deck.surface[i + 1], paving);
}

function terrace(out, plate, low, high, wide, depth, tint) {
  warp(
    out,
    'slab',
    plate,
    [
      [low, wide, depth],
      [high, wide, depth],
    ],
    tint,
    paving,
  );
}

function mainHalls(out, tier) {
  for (const plate of caps.main) {
    warp(
      out,
      'shell',
      plate,
      [
        [9.35, 0.83, 0.85],
        [17.8, 0.9, 0.92],
        [24.6, 0.994, 0.98],
        [27.36, 0.96, 0.96],
        [32.8, 0.76, 0.79, 2.4, -1.6],
        [35.7, 0.65, 0.69, 2.4, -1.6],
      ],
      warm,
      concrete,
    );
    if (tier) terrace(out, plate, 22.18, 23.58, 0.955, 0.957, darkStone);
  }
  for (const plate of caps.ribas) {
    warp(
      out,
      'shell',
      plate,
      [
        [10.52, 0.79, 0.86],
        [13.78, 0.93, 0.952],
        [17.1, 0.997, 0.985],
        [21.4, 0.831, 0.84, 0.34, -0.65],
      ],
      pale,
      darkStone,
      tier > 0,
    );
  }
  for (const x of [-18, -14.5, 0.1]) {
    box(out, 'shell', [x - 0.42, 7.35, 41.4], [x + 0.42, 10.69, 42.26], warm);
  }
  for (const plate of caps.outerStage) {
    warp(
      out,
      'shell',
      plate,
      [
        [9.55, 0.916, 0.88],
        [14.97, 0.976, 0.965],
        [20.52, 0.959, 0.94],
        [24.82, 0.73, 0.8, -1.58, -0.68],
      ],
      darkStone,
      concrete,
    );
  }
  box(out, 'shell', [8.72, 33.21, -23.35], [30.46, 40.97, -9.82], pale);
  box(out, 'roof', [8.3, 40.94, -23.85], [31, 42.42, -9.39], concrete);
  if (tier) {
    for (const y of [34.98, 37.51, 39.03])
      box(out, 'shell', [9.1, y, -9.8], [29.72, y + 0.32, -9.65], darkStone);
    for (const x of [11.12, 16.27, 22.59, 27.72])
      box(out, 'slab', [x - 0.18, 35.44, -23.87], [x + 0.18, 40.98, -23.46], paving);
  }
}

function glassBank(out, x, z, X, Z, y, h, tier) {
  box(out, 'glass', [x, y, z], [X, y + h, Z], shadowGlass);
  const n = [0, 5, 9, 12][tier];
  for (let i = 0; i <= n && n > 0; i++) {
    const a = x + ((X - x) * i) / n;
    box(out, 'metal', [a - 0.065, y, Z + 0.023], [a + 0.065, y + h, Z + 0.13], lightFrame);
  }
  if (tier >= 2)
    box(out, 'metal', [x, y + h * 0.59, Z + 0.023], [X, y + h * 0.59 + 0.13, Z + 0.13], lightFrame);
}

function publicTerraces(out, tier) {
  for (const plate of caps.lobby) {
    terrace(out, plate, 9.71, 10.89, 0.96, 0.99, pale);
    terrace(out, plate, 16.82, 17.92, 0.921, 0.93, pale);
    if (tier) terrace(out, plate, 12.44, 13.03, 0.93, 0.964, darkStone);
  }
  glassBank(out, -13.15, 34.1, -3.3, 36.55, 8.63, 3.28, tier);
  glassBank(out, -23.1, 16.38, 11.2, 23.3, 10.23, 6.2, tier);
  glassBank(out, 4.32, 19.58, 14.09, 23.02, 10.1, 4.68, tier);
  for (const [x, z] of [
    [-25.23, 16.69],
    [-18.9, 21.3],
    [-10.53, 24.5],
    [1.1, 22.92],
    [10.7, 22.35],
    [15.4, 19.5],
  ]) {
    box(out, 'shell', [x - 0.46, 8.78, z - 0.45], [x + 0.46, 16.94, z + 0.45], pale);
  }
  for (const [x, z, y, h, w, d] of [
    [-18.57, 32.6, 8.3, 14.9, 2.11, 2.24],
    [21.8, 3.39, 9.18, 13.24, 2.25, 2.2],
  ]) {
    box(
      out,
      'shell',
      [x - w - 0.21, y, z - d - 0.21],
      [x + w + 0.21, y + 1.08, z + d + 0.21],
      warm,
    );
    box(out, 'glass', [x - w, y + 0.71, z - d], [x + w, y + h, z + d], glass);
    box(
      out,
      'slab',
      [x - w - 0.22, y + h - 0.07, z - d - 0.22],
      [x + w + 0.22, y + h + 0.36, z + d + 0.24],
      paving,
    );
    if (tier) {
      for (const a of [-w, 0, w])
        box(
          out,
          'metal',
          [x + a - 0.071, y + 0.74, z + d + 0.032],
          [x + a + 0.075, y + h, z + d + 0.18],
          lightFrame,
        );
      for (let v = 2.16; v < h; v += 2.82)
        box(
          out,
          'metal',
          [x - w, y + v, z + d + 0.024],
          [x + w, y + v + 0.1, z + d + 0.175],
          lightFrame,
        );
    }
  }
  if (tier) {
    for (const [a, b] of [
      [
        [-27.4, 11.45, 26.4],
        [-12.6, 11.45, 34.5],
      ],
      [
        [-12.5, 11.45, 34.5],
        [4.5, 11.45, 25.5],
      ],
      [
        [13.1, 18.58, 20.1],
        [27.4, 18.58, 16.44],
      ],
      [
        [13.7, 11.41, 22.9],
        [19.3, 11.41, 21.4],
      ],
    ]) {
      beam(out, 'metal', a, b, 0.12, 0.18, rail);
      if (tier >= 2)
        for (let i = 0; i <= 5; i++) {
          const j = i / 5,
            p = a.map((x, k) => x + (b[k] - x) * j);
          beam(out, 'metal', [p[0], p[1] - 0.7, p[2]], p, 0.08, 0.088, rail);
        }
    }
  }
}

function exteriorSteps(out, tier) {
  for (const { x, X, near, far, low, high, base } of stairRuns) {
    const steps = [2, 5, 8, 13][tier];
    const depth = (near - far) / steps;
    for (let i = 0; i < steps; i++) {
      const top = low + ((high - low) * (i + 1)) / steps;
      const edge = near - depth * i;
      box(out, 'slab', [x, base, edge - depth], [X, top, edge], paving);
    }
  }
}

function build(out, tier) {
  groundDeck(out, tier);
  mainHalls(out, tier);
  publicTerraces(out, tier);
  exteriorSteps(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
