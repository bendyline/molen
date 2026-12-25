/**
 * Aleppo's Baghdad Railway station as the photographs of 2007 and 2008 show it: a two-storey entrance
 * pavilion of rock-faced limestone under a deep red-tiled hipped roof on timber brackets, a small hipped
 * porch, long flat-roofed wings with orange pointed windows, and a hipped pavilion at each end.
 * +X runs along the building to the north-east, +Z faces the station square; the plan is the mapped
 * outline (OpenStreetMap way 450876394).
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ashlar: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.9, metallic: 0 },
  dressed: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  foundation: { graph: 'stone_basalt', slot: 'foundation', roughness: 0.92, metallic: 0 },
  tiles: { graph: 'tile_flat', slot: 'roof', roughness: 0.88, metallic: 0 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.85, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark station glazing',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.05,
  },
};

const stone = rgb('d6c8ab'),
  smooth = rgb('e0d5bd'),
  plinth = rgb('8f8c86'),
  roofRed = rgb('b97866'),
  deck = rgb('c9bda4'),
  eaves = rgb('5f5145'),
  orange = rgb('b8703a'),
  pane = rgb('39434a'),
  glow = rgb('6a5a48');

// Mapped outline, meters: [x0, x1, z0, z1].
const CENTER = [-8.44, 8.44, -10.03, 12.96];
const WINGS = [
  [-36.69, -8.44, -7.44, 4.69],
  [8.44, 36.85, -8.15, 4.69],
];
const ENDS = [
  [-52.14, -36.69, -7.44, 10.34],
  [36.85, 51.8, -10.43, 9.47],
];
const EAVE = 10.4;
const PARAPET = 11.2;
const BASE = -2.4;

const front = (x0, z) => facade([x0, z], [1, 0]);
const back = (x1, z) => facade([x1, z], [-1, 0]);
const right = (x, z1) => facade([x, z1], [0, -1]);
const left = (x, z0) => facade([x, z0], [0, 1]);

/** Hipped roof with a fascia and a closed soffit; the ridge follows the longer side. */
function hip(out, [x0, x1, z0, z1], y, ridge, over, color) {
  const a = x0 - over,
    b = x1 + over,
    c = z0 - over,
    d = z1 + over;
  const w = b - a,
    l = d - c,
    r = Math.min(w, l) / 2,
    mx = (a + b) / 2,
    mz = (c + d) / 2;
  const P = w > l ? [a + r, ridge, mz] : [mx, ridge, c + r];
  const Q = w > l ? [b - r, ridge, mz] : [mx, ridge, d - r];
  const A = [a, y, d],
    B = [b, y, d],
    C = [b, y, c],
    D = [a, y, c];
  if (w > l) {
    quad4(out, 'tiles', A, B, Q, P, color);
    quad4(out, 'tiles', C, D, P, Q, color);
    tri(out, 'tiles', D, A, P, color);
    tri(out, 'tiles', B, C, Q, color);
  } else {
    tri(out, 'tiles', A, B, Q, color);
    tri(out, 'tiles', C, D, P, color);
    quad4(out, 'tiles', D, A, Q, P, color);
    quad4(out, 'tiles', B, C, P, Q, color);
  }
  const t = 0.24;
  const low = (p) => [p[0], p[1] - t, p[2]];
  for (const [p, q] of [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
  ])
    quad4(out, 'timber', low(p), low(q), q, p, eaves);
  quad4(out, 'timber', low(D), low(C), low(B), low(A), eaves);
}

/** Curved timber brackets under the eaves: one on each side of every window group and at the corners. */
function brackets(out, F, length, groups, reach) {
  for (const u of [0.45, ...groups.flatMap((g) => [g - 2.1, g + 2.1]), length - 0.45]) {
    beam(out, 'timber', F.P(u, EAVE - 1.9, 0.1), F.P(u, EAVE - 0.7, 0.55), 0.16, 0.2, eaves);
    beam(out, 'timber', F.P(u, EAVE - 0.7, 0.55), F.P(u, EAVE + 0.12, reach), 0.16, 0.2, eaves);
  }
}

/** Three narrow round-headed lights over pierced panels, in a frame of dressed stone. */
function triple(out, F, u, detail) {
  fbox(out, 'dressed', F, u - 1.9, u + 1.9, 5.15, 9.6, 0, 0.1, smooth);
  for (const s of [-1.2, 0, 1.2]) {
    opening(out, F, u + s, 6.35, 0.86, 2.6, {
      head: 'round',
      d: 0.14,
      frameWidth: 0,
      sill: false,
      glass: pane,
      frame: smooth,
    });
    if (detail > 1) fbox(out, 'glass', F, u + s - 0.33, u + s + 0.33, 5.4, 6.05, 0.1, 0.14, glow);
  }
  if (detail > 1) fbox(out, 'dressed', F, u - 1.95, u + 1.95, 9.45, 9.75, 0.1, 0.22, smooth);
}

/** Small rectangular lights, singly or in rows, for the lower walls. */
function light(out, F, u, y, w, h, detail, color = pane, frame = smooth, head = 'round') {
  opening(out, F, u, y, w, h, {
    head,
    d: 0.05,
    frameWidth: detail > 1 ? 0.14 : 0,
    frameDepth: 0.13,
    frameSlot: 'dressed',
    sill: detail > 1,
    glass: color,
    frame,
  });
}

function pavilion(out, box, ridge, detail, sides) {
  const [x0, x1, z0, z1] = box;
  abox(out, 'ashlar', [x0, 0.9, z0], [x1, EAVE + 0.02, z1], stone, { bottom: false });
  abox(out, 'foundation', [x0 - 0.18, BASE, z0 - 0.18], [x1 + 0.18, 0.92, z1 + 0.18], plinth);
  hip(out, box, EAVE + 0.35, ridge, 2, roofRed);
  if (!detail) return;
  const w = x1 - x0,
    l = z1 - z0;
  for (const [name, F, length] of [
    ['front', front(x0, z1), w],
    ['back', back(x1, z0), w],
    ['left', left(x0, z0), l],
    ['right', right(x1, z1), l],
  ]) {
    const groups = sides[name] ?? [];
    if (detail > 1 && sides.brackets.includes(name)) brackets(out, F, length, groups, 1.85);
    for (const u of groups) triple(out, F, u, detail);
  }
}

function center(out, detail) {
  pavilion(out, CENTER, 17, detail, {
    front: [3.2, 8.44, 13.68],
    back: [3.2, 8.44, 13.68],
    left: [18.6],
    right: [4.4],
    brackets: ['front', 'back'],
  });
  // Entrance porch with its own hipped roof, meters from the photographs.
  const [px0, px1, pz0, pz1] = [-3.55, 3.55, 12.96, 17];
  abox(out, 'dressed', [px0, 0.9, pz0 - 0.1], [px1, 4.62, pz1], smooth, { bottom: false });
  abox(out, 'foundation', [px0 - 0.15, BASE, pz0], [px1 + 0.15, 0.92, pz1 + 0.15], plinth);
  hip(out, [px0, px1, pz0 - 4.5, pz1], 4.72, 6.55, 0.55, roofRed);
  if (!detail) return;
  const F = front(px0, pz1);
  for (const s of [-1.2, 0, 1.2])
    light(out, F, 3.55 + s, 1.75, 0.86, 2.2, detail, pane, smooth, 'pointed');
  for (const G of [left(px0, pz0), right(px1, pz1)]) {
    light(out, G, 2.02, 0.95, 1.5, 3, detail, glow, smooth, 'round');
    if (detail > 1) {
      fbox(out, 'foundation', G, 0.7, 3.34, BASE, 0.6, 0.15, 0.9, plinth);
      fbox(out, 'foundation', G, 0.7, 3.34, BASE, 0.3, 0.9, 1.3, plinth);
    }
  }
  // Smooth dressed panels of the ground floor beside the porch.
  if (detail > 1) {
    const W = front(CENTER[0], CENTER[3]);
    fbox(out, 'dressed', W, 1.5, 4.89, 0.95, 5.0, 0, 0.06, smooth);
    fbox(out, 'dressed', W, 11.99, 15.38, 0.95, 5.0, 0, 0.06, smooth);
  }
  // Tall doors to the platform.
  const B = back(CENTER[1], CENTER[2]);
  for (const u of [4, 8.44, 12.88]) light(out, B, u, 0.95, 2.1, 3.9, detail, glow);
}

function wing(out, box, detail, dir) {
  const [x0, x1, z0, z1] = box;
  abox(out, 'ashlar', [x0, 0.5, z0], [x1, PARAPET - 0.9, z1], stone, { bottom: false });
  abox(out, 'foundation', [x0, BASE, z0 - 0.12], [x1, 0.52, z1 + 0.12], plinth);
  // Flat roof behind a parapet.
  quad4(
    out,
    'dressed',
    [x0, PARAPET - 0.88, z1],
    [x1, PARAPET - 0.88, z1],
    [x1, PARAPET - 0.88, z0],
    [x0, PARAPET - 0.88, z0],
    deck,
  );
  for (const [a, b] of [
    [z0 - 0.06, z0 + 0.4],
    [z1 - 0.4, z1 + 0.06],
  ])
    abox(out, 'ashlar', [x0, PARAPET - 1, a], [x1, PARAPET, b], stone);
  if (!detail) return;
  const near = dir > 0 ? x0 : x1;
  const at = [1.8, 5.9, 10, 14.1, 18.2, 22.3, 26.3].map((v) => near + dir * v);
  const F = front(x0, z1),
    B = back(x1, z0);
  for (const [i, x] of at.entries()) {
    const u = x - x0,
      v = x1 - x;
    for (const [G, w] of [
      [F, u],
      [B, v],
    ]) {
      fbox(out, 'glass', G, w - 0.8, w + 0.8, 7.95, 9.2, 0.02, 0.05, pane);
      if (detail > 1) {
        fbox(out, 'dressed', G, w - 1.05, w + 1.05, 9.2, 9.45, 0, 0.2, smooth);
        fbox(out, 'dressed', G, w - 1.05, w + 1.05, 7.7, 7.95, 0, 0.2, smooth);
      }
    }
    if (i > 1)
      opening(out, F, u, 0.95, 1.75, 4.1, {
        head: 'pointed',
        rise: 1.15,
        d: 0.05,
        frameWidth: 0.2,
        frameDepth: 0.13,
        frameSlot: 'timber',
        glass: glow,
        frame: orange,
        mullions: detail > 1 ? 2 : 0,
        transoms: detail > 1 ? 2 : 0,
        sill: false,
      });
    opening(out, B, v, 0.95, 1.75, 4.1, {
      head: 'pointed',
      rise: 1.15,
      d: 0.05,
      frameWidth: detail > 1 ? 0.2 : 0,
      frameDepth: 0.13,
      frameSlot: 'timber',
      glass: glow,
      frame: orange,
      sill: false,
    });
  }
  if (detail > 1)
    for (const G of [F, B]) fbox(out, 'dressed', G, 0, x1 - x0, 10.15, 10.35, 0, 0.16, smooth);
  // Single-storey annex between the pavilion and the wing, with a tiled lean-to roof.
  const far = near + dir * 8.3,
    a = Math.min(near, far),
    b = Math.max(near, far),
    q = z1 + 3.2;
  abox(out, 'ashlar', [a, 0.5, z1 - 0.1], [b, 4.42, q], stone, { bottom: false });
  abox(out, 'foundation', [a - 0.1, BASE, z1], [b + 0.1, 0.52, q + 0.12], plinth);
  const o = 0.6,
    ea = dir > 0 ? a : a - o,
    eb = dir > 0 ? b + o : b,
    zt = z1 - 0.05,
    e = 4.5,
    top = 6.2;
  const R = [
    [ea, e, q + o],
    [eb, e, q + o],
    [dir > 0 ? eb - 3 : eb, top, zt],
    [dir > 0 ? ea : ea + 3, top, zt],
  ];
  quad4(out, 'tiles', ...R, roofRed);
  if (dir > 0) tri(out, 'tiles', R[1], [eb, e, zt], R[2], roofRed);
  else tri(out, 'tiles', [ea, e, zt], R[0], R[3], roofRed);
  abox(out, 'timber', [ea, e - 0.2, zt], [eb, e, q + o], eaves);
  const G = front(a, q);
  for (const u of [1.2, 3.1, 5.1, 7]) light(out, G, u, 1.35, 0.95, 2.35, detail);
}

function ends(out, detail) {
  for (const [i, box] of ENDS.entries()) {
    const w = box[1] - box[0],
      l = box[3] - box[2];
    pavilion(out, box, 15.4, detail, {
      front: [w / 2 - 3.2, w / 2 + 3.2],
      back: [w / 2 - 3.2, w / 2 + 3.2],
      [i ? 'right' : 'left']: [l / 2 - 5.5, l / 2, l / 2 + 5.5],
      brackets: ['front', 'back', i ? 'right' : 'left'],
    });
    if (!detail) continue;
    const walls = [
      [front(box[0], box[3]), w],
      [back(box[1], box[2]), w],
      [i ? right(box[1], box[3]) : left(box[0], box[2]), l],
    ];
    for (const [F, length] of walls) {
      const n = Math.round(length / 3.7);
      for (let k = 0; k < n; k++)
        light(out, F, (length * (k + 0.5)) / n, 1.4, 1.15, 2.7, detail);
    }
    // Chimneys at the inner corners, seen over the end roof in the photograph.
    if (detail > 1) {
      const x = i ? box[0] + 2.4 : box[1] - 2.4;
      abox(out, 'ashlar', [x - 0.55, 11, -4.9], [x + 0.55, 14.6, -3.8], stone);
      abox(out, 'dressed', [x - 0.7, 14.5, -5.05], [x + 0.7, 14.8, -3.65], smooth);
    }
  }
}

function station(out, detail) {
  center(out, detail);
  wing(out, WINGS[0], detail, -1);
  wing(out, WINGS[1], detail, 1);
  ends(out, detail);
}
const OVER = ['ashlar', 'foundation', 'dressed', 'timber', 'glass', 'tiles'];
export const buildMaster = layered(outward((out) => station(out, 2), { grade: 0 }), {
  over: OVER,
});
export const buildDistrict = layered(outward((out) => station(out, 1), { maxTriangles: 4000 }), {
  over: OVER,
});
export const buildSkyline = layered(outward((out) => station(out, 0), { maxTriangles: 1000 }), {
  over: OVER,
});
