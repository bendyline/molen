import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  tent: { slot: 'roof', graph: 'wood_vertical', roughness: 0.92 },
  cupola: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
};

const board = rgb('9b8466');
const lowerBoard = rgb('86735a');
const edge = rgb('a79a82');
const galleryWood = rgb('c1af8b');
const roof = rgb('a29f8d');
const ash = rgb('b2b2a8');
const stone = rgb('8b8a81');
const shadow = rgb('504839');
const bronze = rgb('71604c');
const angle = Math.atan2(-0.111, 4.891);
const C = Math.cos(angle),
  S = Math.sin(angle);
const point = (x, y, z) => [x * C - z * S, y, x * S + z * C];
const plan = (x, z) => {
  const [u, , v] = point(x, 0, z);
  return [u, v];
};
const rectangle = (hx, hz) =>
  outwardRing([plan(-hx, -hz), plan(hx, -hz), plan(hx, hz), plan(-hx, hz)]);
const octagon = (radius) =>
  outwardRing(
    Array.from({ length: 8 }, (_, i) => {
      const angle = ((i + 0.5) * Math.PI) / 4;
      return plan(radius * Math.cos(angle), radius * Math.sin(angle));
    }),
  );
const atHeight = (ring, y) => ring.map(([x, z]) => [x, y, z]);

function lowerTower(out, level) {
  const lower = rectangle(2.445, 2.533);
  extrude(out, 'stone', rectangle(2.42, 2.51), -1.25, 0.46, stone);
  extrude(out, 'wall', lower, 0.43, 11.77, lowerBoard);
  loft(
    out,
    'tent',
    [atHeight(rectangle(2.79, 2.88), 11.54), atHeight(rectangle(2.44, 2.52), 12.02)],
    roof,
  );
  extrude(out, 'wall', octagon(2.55), 11.99, 17.75, board);
  loft(out, 'tent', [atHeight(octagon(2.91), 17.57), atHeight(octagon(2.57), 18.12)], roof);
  extrude(out, 'trim', octagon(2.69), 17.96, 18.33, lowerBoard);
  if (level === 0) return;
  for (const [i, a] of lower.entries()) {
    const F = wallFace(a, lower[(i + 1) % lower.length]);
    const front = F.normal[0] < -0.9;
    const east = F.normal[0] > 0.9;
    const u = F.length / 2;
    const bottom = front ? 0.69 : east ? 4.45 : 3.7;
    const width = front ? 1.51 : east ? 0.81 : 1.22;
    const height = front ? 3.66 : east ? 1.1 : 2.37;
    opening(out, F, u, bottom, width, height, {
      head: east ? 'flat' : 'pointed',
      glassSlot: 'trim',
      frameSlot: 'trim',
      glass: shadow,
      frame: edge,
      frameWidth: 0.1,
      frameDepth: 0.12,
      mullions: front ? 0 : 1,
      transoms: front || east ? 0 : 1,
    });
    if (front) {
      fbox(out, 'trim', F, u - 0.69, u + 0.69, 0.69, 3.0, 0.036, 0.09, board);
      fbox(out, 'trim', F, u - 0.036, u + 0.036, 0.69, 3.0, 0.091, 0.114, shadow);
      fbox(out, 'trim', F, u - 0.72, u + 0.72, 2.98, 3.09, 0.093, 0.14, edge);
      fbox(out, 'stone', F, u - 0.94, u + 0.94, -0.16, 0.37, 0, 0.58, stone);
      fbox(out, 'stone', F, u - 0.84, u + 0.84, 0.31, 0.63, 0, 0.32, stone);
    }
    if (level < 2) continue;
    for (const u of [0.27, F.length - 0.27])
      fbox(out, 'trim', F, u - 0.048, u + 0.048, 0.48, 11.53, 0.013, 0.076, edge);
  }
}

function openBelfry(out, level) {
  const edgeRing = octagon(2.42);
  for (const [i, a] of edgeRing.entries()) {
    const b = edgeRing[(i + 1) % edgeRing.length];
    beam(out, 'trim', [a[0], 18.26, a[1]], [a[0], 21.43, a[1]], 0.26, 0.29, galleryWood);
    beam(out, 'trim', [a[0], 18.95, a[1]], [b[0], 18.95, b[1]], 0.17, 0.12, edge);
    if (level < 2) continue;
    for (const t of [0.21, 0.4, 0.6, 0.79]) {
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t;
      beam(out, 'trim', [x, 18.29, z], [x, 18.98, z], 0.084, 0.084, galleryWood);
    }
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2;
    beam(out, 'trim', [a[0], 20.6, a[1]], [x, 21.25, z], 0.14, 0.15, galleryWood);
    beam(out, 'trim', [b[0], 20.6, b[1]], [x, 21.25, z], 0.14, 0.15, galleryWood);
  }
  if (level > 0) {
    for (const [x, z, scale] of [
      [0, 0, 1],
      [0.98, 0.65, 0.64],
      [-0.92, -0.63, 0.61],
    ]) {
      const sides = level === 1 ? 6 : 12;
      const profile = [
        [19.2, 0.46],
        [19.32, 0.43],
        [19.67, 0.3],
        [20.04, 0.25],
        [20.16, 0.12],
      ];
      const rings = profile.map(([y, radius]) =>
        Array.from({ length: sides }, (_, i) => {
          const angle = (-2 * Math.PI * i) / sides;
          return [
            x + radius * scale * Math.cos(angle),
            20.35 + (y - 20.35) * scale,
            z + radius * scale * Math.sin(angle),
          ];
        }),
      );
      loft(out, 'metal', rings, bronze, { cap: false });
      beam(out, 'trim', [x, 20.35, z], [x, 21.27, z], 0.1, 0.1, board);
    }
  }
}

function roofCrown(out, level) {
  loft(
    out,
    'tent',
    [
      atHeight(octagon(2.91), 21.28),
      atHeight(octagon(2.64), 21.66),
      atHeight(octagon(0.54), 27.6),
      atHeight(octagon(0.235), 28.13),
    ],
    roof,
  );
  if (level > 1) {
    for (const [x, z] of octagon(2.64))
      beam(out, 'trim', [x, 21.66, z], [x * 0.204, 27.6, z * 0.204], 0.064, 0.063, edge);
  }
  loft(
    out,
    'cupola',
    [
      atHeight(octagon(0.24), 28.11),
      atHeight(octagon(0.36), 28.39),
      atHeight(octagon(0.31), 28.72),
      atHeight(octagon(0.155), 28.98),
      atHeight(octagon(0.045), 29.24),
    ],
    ash,
  );
  beam(out, 'metal', [0, 29.21, 0], [0, 30, 0], 0.035, 0.036, bronze);
  beam(out, 'metal', [-0.22, 29.71, 0], [0.22, 29.71, 0], 0.038, 0.04, bronze);
  if (level < 3) return;
  for (const [y, radius] of [
    [17.58, 2.9],
    [21.29, 2.9],
  ]) {
    const ring = octagon(radius);
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const F = wallFace(a, b);
      for (let u = 0.085; u < F.length - 0.08; u += 0.16)
        fbox(out, 'trim', F, u - 0.052, u + 0.052, y - 0.025, y + 0.061, -0.05, 0.12, edge);
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  lowerTower(out, level);
  openBelfry(out, level);
  roofCrown(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
