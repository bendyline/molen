/** A white gallery tower, gold distillery house and varied lower court volumes. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  tower: { slot: 'wall', graph: 'concrete_plain', roughness: 0.78, metallic: 0.02 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.82, metallic: 0 },
  gold: {
    slot: 'wall',
    localRef: 'palette:#ddae45',
    name: 'Gold-leaf plaster',
    roughness: 0.49,
    metallic: 0.27,
  },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69, metallic: 0.15 },
  tile: {
    slot: 'roof',
    localRef: 'palette:#9c6954',
    name: 'Existing clay roofs',
    roughness: 0.86,
    metallic: 0,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#687c7e',
    name: 'Gallery glazing',
    roughness: 0.32,
    metallic: 0.18,
  },
  mirror: {
    slot: 'wall',
    localRef: 'palette:#869798',
    name: 'Reflective cinema cladding',
    roughness: 0.31,
    metallic: 0.27,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#454946',
    name: 'Workshop doorways',
    roughness: 0.6,
    metallic: 0.1,
  },
};
const gray = [0.56, 0.55, 0.51],
  pale = [0.76, 0.75, 0.69],
  white = [0.83, 0.84, 0.79],
  silver = [0.64, 0.68, 0.67],
  black = [0.35, 0.4, 0.38];
const ochre = [
  [0.74, 0.55, 0.2],
  [0.79, 0.61, 0.21],
  [0.73, 0.56, 0.24],
  [0.82, 0.63, 0.27],
];
const glass = [
  [0.25, 0.36, 0.4],
  [0.31, 0.42, 0.45],
  [0.34, 0.44, 0.46],
  [0.27, 0.4, 0.44],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function block(out, slot, x, z, w, d, y, h, c) {
  box(out, slot, [x - w * 0.5, y, z - d * 0.5], [x + w * 0.5, h, z + d * 0.5], c);
}
function tiles(out, x, z, w, d, y, raised, c, slot = 'tile') {
  const a = chamferedRectangle(x, y, z, w, d, 0.32);
  const b = chamferedRectangle(x, y + raised, z, w * 0.28, d * 0.93, 0.19);
  loft(out, slot, [a, b], c);
}
function stripedFace(out, slot, x, z, w, y, h, n, c, side = 1) {
  for (let i = 0; i < n; i++) {
    const a = x - w * 0.5 + (i * w) / n,
      b = a + w / n - 0.14;
    const q = [
      [a, y, z],
      [b, y, z],
      [b, h, z],
      [a, h, z],
    ];
    face(out, slot, side > 0 ? q : q.reverse(), c[i % c.length]);
  }
}
function torre(out, tier) {
  const cx = 31.8,
    cz = -59;
  const floors = [
    [0.45, 4.42, -0.3, 0.0, 17.6, 15.7],
    [4.41, 8.9, 0.4, 0.1, 21.0, 16.9],
    [8.88, 13.71, 2.1, -1.0, 21.9, 18.8],
    [13.69, 19.22, 0.0, -0.7, 19.3, 15.3],
    [19.19, 25.22, 2.65, 1.1, 23.5, 19.1],
    [25.18, 31.98, 0.8, 0.6, 19.0, 16.2],
    [31.93, 39.18, 1.95, -0.45, 24.5, 19.4],
    [39.12, 47.25, 1.15, 0.48, 19.6, 17.4],
    [47.16, 58.4, 4.09, 0.68, 25.2, 20.4],
  ];
  for (const [i, [y, h, dx, dz, w, d]] of floors.entries()) {
    const p = cx + dx,
      q = cz + dz;
    const ring = (a, b, offs) => chamferedRectangle(p + offs, a, q, w + b, d + b, 0.41);
    if (i % 2 === 0) loft(out, 'tower', [ring(y, -0.57, -0.41), ring(h, 0, 0.5)], white);
    else block(out, 'tower', p, q, w, d, y, h, white);
    const side = i % 3 === 1 ? -1 : 1,
      z = q + side * (d * 0.5 + 0.08);
    const n = tier === 2 ? 8 : tier === 1 ? 4 : 1;
    if (i < 8) stripedFace(out, 'glass', p - 1.0, z, w - 4.02, y + 0.47, h - 0.7, n, glass, side);
    if (tier !== 0 && i % 2 === 0) {
      const X = p + w * 0.5 + 0.5;
      const a = q - d * 0.42,
        b = q + d * 0.41;
      face(
        out,
        'glass',
        [
          [X, y + 0.54, b],
          [X, y + 0.54, a],
          [X, h - 0.62, a],
          [X, h - 0.62, b],
        ],
        glass[i % glass.length],
      );
    }
  }
  block(out, 'tower', 31.0, -60.2, 16.2, 15.8, 58.3, 60, white);
  beam(out, 'tower', [cx - 12.0, 2.2, cz + 6.1], [cx - 9.05, 56.92, cz - 7.9], 3.25, 2.58, pale);
  if (tier !== 0)
    beam(
      out,
      'trim',
      [cx - 13.05, 3.28, cz + 6.18],
      [cx - 10.33, 57.62, cz - 7.4],
      1.05,
      0.34,
      silver,
    );
}
function haunted(out, tier) {
  const x = -13.36,
    z = 53.84,
    w = 13.8,
    d = 16.6;
  block(out, 'gold', x, z, w, d, 0.47, 17.65, ochre[1]);
  tiles(out, x, z, 14.05, 16.9, 17.56, 2.88, [0.39, 0.35, 0.26], 'roof');
  for (const side of [-1, 1]) {
    const zz = z + side * (d * 0.5 + 0.04);
    for (let level = 0; level < (tier === 0 ? 2 : 4); level++) {
      const floor = tier === 0 ? 1 + level * 2 : level,
        y = 1.85 + floor * 4.0;
      const n = tier === 0 ? 2 : 4;
      for (let col = 0; col < n; col++) {
        const center = x + ((col + 0.5) / n - 0.5) * (w - 1.5),
          half = tier === 0 ? 0.74 : 0.62;
        const q = [
          [center - half, y, zz],
          [center + half, y, zz],
          [center + half, y + 2.4, zz],
          [center - half, y + 2.4, zz],
        ];
        face(out, 'glass', side === 1 ? q : q.reverse(), glass[(col + floor) % glass.length]);
        if (tier === 2)
          box(
            out,
            'gold',
            [center - half - 0.12, y - 0.15, zz - 0.13],
            [center + half + 0.12, y + 0.01, zz + 0.13],
            ochre[3],
          );
      }
    }
  }
  if (tier !== 0) block(out, 'gold', x, z, w + 0.31, d + 0.31, 17.16, 17.64, ochre[3]);
  if (tier === 2) {
    for (const side of [-1, 1]) {
      const faceX = x + side * (w * 0.5 + 0.03);
      for (let floor = 0; floor < 4; floor++)
        for (let i = 0; i < 4; i++) {
          const zz = z - 6.3 + i * 4.15,
            y = 1.8 + floor * 4.0;
          const a = [
            [faceX, y, zz + 0.61],
            [faceX, y, zz - 0.61],
            [faceX, y + 2.31, zz - 0.61],
            [faceX, y + 2.31, zz + 0.61],
          ];
          face(out, 'glass', side === 1 ? a : a.reverse(), glass[(floor + i) % glass.length]);
        }
    }
  }
}
function retained(out, tier) {
  const range = [
    [-43, 23, 19.5, 49, 11.26, 2.4],
    [-42, -44, 19.2, 49, 12.1, 3.03],
    [57, 23, 15.7, 61, 13.05, 3.25],
    [55, -28, 18.2, 31, 10.1, 2.37],
    [-17, -57, 16.1, 20, 13.0, 1.66],
  ];
  for (const [x, z, w, d, h, roof] of range) {
    block(out, 'plaster', x, z, w, d, 0.42, h, pale);
    tiles(out, x, z, w + 0.42, d + 0.52, h - 0.09, roof, [0.48, 0.31, 0.24]);
    const n = tier === 2 ? 9 : tier === 1 ? 5 : 2;
    stripedFace(out, 'glass', x, z + d * 0.5 + 0.045, w - 2.1, 3.1, 6.1, n, glass);
    if (tier !== 0)
      stripedFace(out, 'glass', x, z + d * 0.5 + 0.036, w - 2.65, h - 3.6, h - 1.5, n, glass);
  }
}
function assembly(out, tier) {
  block(out, 'stone', 6, -5, 123, 153, 0, 0.42, gray);
  torre(out, tier);
  haunted(out, tier);
  retained(out, tier);
  block(out, 'tower', 1.8, 15.1, 19.9, 35, 0.42, 7.1, black);
  for (const side of [-1, 1])
    stripedFace(
      out,
      'glass',
      1.8,
      15.1 + side * 17.56,
      19.74,
      0.51,
      6.51,
      tier === 2 ? 14 : tier === 1 ? 7 : 2,
      glass,
      side,
    );
  block(out, 'mirror', 1.8, 15.1, 22.4, 36.3, 7.09, 13.96, silver);
  block(out, 'roof', 1.8, 15.1, 22.65, 36.55, 13.93, 14.4, silver);
  block(out, 'mirror', -1.0, -27.7, 25.6, 26.2, 0.42, 13.8, [0.46, 0.54, 0.54]);
  block(out, 'roof', -1.0, -27.7, 26.0, 26.6, 13.77, 14.16, silver);
  if (tier !== 0) {
    block(out, 'door', 0.9, -14.4, 9.6, 0.25, 0.43, 3.86, black);
    block(out, 'plaster', 42, 57, 15.3, 12, 0.42, 7.25, pale);
    tiles(out, 42, 57, 15.7, 12.49, 7.22, 2.48, [0.47, 0.31, 0.26]);
  }
}
export const buildModel = (out) => assembly(out, 2);
export const buildDistrict = (out) => assembly(out, 1);
export const buildSkyline = (out) => assembly(out, 0);
