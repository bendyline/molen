/**
 * Centro Cultural Gabriela Mistral: a flat steel roof as deep as a storey, on thick concrete
 * columns, over closed blocks of perforated weathering steel with an open plaza between them.
 *
 * The mapped outline is the edge of the roof. The south front follows open photographs whose
 * camera was solved from the mapped tower behind the building; others show the west side and the
 * open east end with its glass hall. Local +Z faces Alameda, +X runs
 * along it to the north-east, y 0 is the plaza.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};
const rust = rgb('8a4a30'),
  rustDark = rgb('5f3527'),
  rustPale = rgb('a06a52'),
  band = rgb('5c3830'),
  bandDark = rgb('492c27'),
  bandLight = rgb('75504a'),
  soffit = rgb('3f322e'),
  slit = rgb('c4c0bb'),
  concrete = rgb('a5a096'),
  pale = rgb('bdb9b0'),
  white = rgb('d9d7d0'),
  paving = rgb('a09c94'),
  roofing = rgb('6b6a67'),
  dark = rgb('38393a'),
  panes = ['5d6b70', '53626a', '66747a'].map(rgb),
  sign = rgb('c9493a'),
  module = rgb('2f3a49'),
  moduleEdge = rgb('d6d8da');

/** Roof edge, underside and blocks, scaled by the mapped tower behind and the cars before them. */
const TOP = 23.4,
  SOFFIT = 18.6,
  BLOCK = 14.8,
  UPPER = 17,
  FRONT = 19.5,
  REAR = -19,
  FOOT = -2.4;
/** Closed blocks along x with the plaza between them; east of the second one the roof is open. */
const WEST = [-65, -25.1],
  EAST = [-4, 54];
/** Paving under the roof: the mapped outline without the notches of the roof edge. */
const PLAZA = [
  [-73.9, -25.1],
  [-75.1, 25.8],
  [73.8, 26.2],
  [78, -21.5],
  [74.7, -25],
];
const COLUMNS = [-57.5, -42.8, -28.5, -0.5, 13.8, 28.1, 57.2];

const strip = (out, slot, F, a, b, y0, y1, d, color) =>
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
/** A band that leans along the wall, for the trusses behind the roof edge. */
const lean = (out, slot, F, a, b, y0, y1, w, d, color) =>
  quad4(out, slot, F.P(a - w, y0, d), F.P(a + w, y0, d), F.P(b + w, y1, d), F.P(b - w, y1, d), color);
const mix = (i, j) => (((i * 73856093) ^ (j * 19349663)) >>> 0) % 97;

/** The roof: a deck, its deep perforated edge with trusses behind, a dark underside, modules. */
function roof(out, rank) {
  const ring = (rank === 0 ? site.skyline : site.full).roofRim;
  extrude(out, 'steel', ring, SOFFIT, TOP, band, { topSlot: 'roof', topColor: roofing });
  extrude(out, 'trim', ring, SOFFIT - 0.05, SOFFIT, soffit, { top: false, bottom: true });
  if (rank > 0)
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[(i + 1) % ring.length], ring[i]).normal,
        a = ring[i],
        b = ring[(i + 1) % ring.length];
      // The rim runs clockwise or anticlockwise; take the direction that faces out.
      const middle = [(a[0] + b[0]) / 2 + F[0], (a[1] + b[1]) / 2 + F[1]];
      const E = inside(middle, ring) ? wallFace(a, b) : wallFace(b, a);
      if (E.length < 3.2) continue;
      const bays = Math.max(1, Math.round(E.length / (rank === 2 ? 4.7 : 9.4))),
        w = E.length / bays;
      strip(out, 'steel', E, 0.05, E.length - 0.05, SOFFIT + 0.05, SOFFIT + 0.35, 0.05, bandLight);
      for (let k = 0; k < bays; k++) {
        const u = (k + 0.5) * w,
          s = Math.min(1.75, w * 0.36);
        for (const t of [-1, 1])
          lean(out, 'steel', E, u + t * 0.3, u + t * s, SOFFIT + 0.4, TOP - 1.2, 0.17, 0.05, bandLight);
        if (rank < 2) continue;
        strip(out, 'steel', E, u - 0.45, u + 0.45, SOFFIT + 0.36, SOFFIT + 1.1, 0.09, bandLight);
        for (const [y, n] of [
          [TOP - 1.05, 1],
          [TOP - 1.35, 2],
        ]) {
          const h = mix(k + i * 5, n);
          if (h > 60) continue;
          const at = u - w * 0.4 + (h % 7) * 0.2;
          strip(out, 'trim', E, at, at + 0.9 + (h % 5) * 0.3, y, y + 0.13, 0.09, slit);
        }
      }
    }
  // Three plain banks of modules; the documents give 324 of them but not their rows.
  if (rank === 0) return;
  for (const [x, z, count] of [
    [-66, -20, 6],
    [-20, -20, 6],
    [4, 4, 5],
  ])
    for (let i = 0; i < count; i++) {
      const a = z + i * 2.6;
      quad4(out, 'trim', [x, TOP + 0.12, a + 1.5], [x + 31, TOP + 0.12, a + 1.5], [x + 31, TOP + 0.62, a], [x, TOP + 0.62, a], module);
      quad4(out, 'trim', [x + 31, TOP + 0.02, a], [x, TOP + 0.02, a], [x, TOP + 0.62, a], [x + 31, TOP + 0.62, a], moduleEdge);
    }
  if (rank < 2) return;
  // Row of modules whose pale ends show over the edge on Alameda and on the west side.
  for (let i = 0; i < 62; i++) {
    const x = -73.6 + i * 1.8;
    edgeModule(out, facade([x, 25.5], [1, 0]));
  }
  for (let i = 0; i < 26; i++) edgeModule(out, facade([-74.2, -22.6 + i * 1.8], [0, 1]));
}
function edgeModule(out, F) {
  strip(out, 'trim', F, 0, 1.35, TOP + 0.02, TOP + 0.42, 0, moduleEdge);
  quad4(out, 'trim', F.P(1.35, TOP + 0.02, -1), F.P(0, TOP + 0.02, -1), F.P(0, TOP + 0.42, 0), F.P(1.35, TOP + 0.42, 0), module);
}
function inside([x, z], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit;
  }
  return hit;
}

/** Darker upright fields where the sheets are punched more densely, in clusters along a wall. */
function punched(out, F, a, b, y0, y1, seed, rank) {
  if (rank < 1) return;
  const step = rank === 2 ? 1.25 : 5;
  for (let i = 0; i * step + a < b - step * 0.7; i++) {
    const u = a + i * step;
    if (rank === 1) {
      if (i % 2) strip(out, 'steel', F, u, u + 2.2, y0 + (y1 - y0) * 0.2, y0 + (y1 - y0) * 0.8, 0.04, rustDark);
      continue;
    }
    for (let j = 0; j < 3; j++) {
      const h = mix(i + seed, j + seed),
        busy = Math.sin(i * 0.52 + j * 1.9 + seed) > -0.15;
      if (!busy || h > 58) continue;
      const cell = (y1 - y0) / 3,
        low = y0 + cell * (j + 0.08 + (h % 5) * 0.06),
        high = Math.min(y1 - 0.15, low + cell * (0.45 + (h % 7) * 0.08));
      strip(out, 'steel', F, u + 0.12, u + 0.12 + 0.55 + (h % 4) * 0.13, low, high, 0.04, h % 6 === 0 ? rustPale : rustDark);
    }
  }
}
/** Glass wall in dark posts. */
function glazed(out, F, a, b, y0, y1, d, rank, bay = 2.4) {
  const n = Math.max(1, Math.round((b - a) / (rank === 2 ? bay : bay * 3))),
    w = (b - a) / n;
  for (let i = 0; i < n; i++) strip(out, 'glass', F, a + i * w, a + (i + 1) * w, y0, y1, d, panes[i % 3]);
  if (rank < 2) return;
  for (let i = 0; i <= n; i++) {
    const u = Math.min(b - 0.05, Math.max(a + 0.05, a + i * w));
    strip(out, 'trim', F, u - 0.05, u + 0.05, y0, y1, d + 0.05, dark);
  }
}
/** Glass box that stands out from the steel front. */
function box(out, F, a, b, y0, y1, d, rank, color) {
  fbox(out, 'trim', F, a, b, y0, y1, 0, d, pale, { bottom: true });
  if (color) {
    // Red sheet behind the glass with two cut corners; the letters are left out.
    strip(out, 'glass', F, a + 0.15, b - 0.15, y0 + 0.15, y1 - 0.15, d + 0.04, panes[1]);
    const u = (t) => a + 0.15 + (b - a - 0.3) * t,
      y = (t) => y0 + 0.15 + (y1 - y0 - 0.3) * t,
      p = (s, t) => F.P(u(s), y(t), d + 0.1);
    quad4(out, 'trim', p(0, 0.62), p(0.38, 0.1), p(0.62, 1), p(0, 1), color);
    quad4(out, 'trim', p(0.38, 0.1), p(1, 0.1), p(1, 0.45), p(0.62, 1), color);
  } else glazed(out, F, a + 0.15, b - 0.15, y0 + 0.15, y1 - 0.15, d + 0.04, rank, 2.9);
  if (rank < 2) return;
  for (const [p, q, r, s] of [
    [a, b, y0, y0 + 0.15],
    [a, b, y1 - 0.15, y1],
    [a, a + 0.15, y0 + 0.15, y1 - 0.15],
    [b - 0.15, b, y0 + 0.15, y1 - 0.15],
  ])
    strip(out, 'trim', F, p, q, r, s, d + 0.05, dark);
}

const south = facade([0, FRONT], [1, 0]),
  north = facade([0, REAR], [-1, 0]);
const rect = ([x0, x1], z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

function westBlock(out, rank) {
  const [x0, x1] = WEST;
  extrude(out, 'steel', rect(WEST, REAR, FRONT), 0.1, BLOCK, rust, { topSlot: 'ground', topColor: concrete });
  // Set-back top storey under the roof: pale beside the first glass box, dark behind the rest.
  abox(out, 'ground', [x0 + 6, BLOCK, REAR + 3], [-50.8, UPPER, FRONT - 1.2], pale, { bottom: false });
  abox(out, 'trim', [-50.8, BLOCK, REAR + 3], [x1 - 1, UPPER, 9], soffit, { bottom: false });
  box(out, south, -59.5, -50.8, 6.9, 16.6, 1, rank);
  box(out, south, -38.2, x1 + 0.1, 4.1, 16.5, 1.1, rank, sign);
  glazed(out, south, -47.6, -38.8, 12.1, BLOCK, 0.05, rank);
  if (rank === 0) return;
  punched(out, south, -50, -39, 0.6, 11.9, 3, rank);
  punched(out, south, x0 + 0.5, -59.8, 0.6, 14.2, 11, rank);
  punched(out, south, -59.6, -50.6, 0.6, 6.6, 17, rank);
  punched(out, south, -38, x1 - 0.4, 0.6, 3.9, 23, rank);
  const side = facade([x0, 0], [0, 1]),
    court = facade([x1, 0], [0, -1]);
  // West side: tall fields where the sheets thin out before the windows.
  for (const [a, b] of [
    [-6, 1],
    [3.5, 11.5],
  ])
    for (let u = a; u < b - 0.4; u += rank === 2 ? 1.05 : 3.2)
      strip(out, 'steel', side, u, u + (rank === 2 ? 0.7 : 2), 3.2, 13.4, 0.04, rustPale);
  punched(out, side, 12.4, FRONT - 0.5, 0.6, 14.2, 31, rank);
  // White frame with a tall window near the rear corner.
  fbox(out, 'trim', side, -17.6, -7.4, 5.4, 15.4, 0, 1.6, white, { bottom: true });
  glazed(out, side, -16.9, -8.1, 6.1, 14.7, 1.65, rank, 1.6);
  punched(out, court, -FRONT + 0.5, 3, 0.6, 14.2, 37, rank);
  glazed(out, court, 4, -REAR - 0.6, 0.3, 11.5, 0.05, rank, 3);
  rear(out, x0, x1, rank);
}
function eastBlock(out, rank) {
  const [x0, x1] = EAST,
    shop = FRONT - 2.6,
    hall = 40;
  // Steel boxes over a glazed ground floor; the rest of the front stands on the pavement.
  extrude(out, 'steel', rect([x0, 27], REAR, FRONT), 4.1, 15.1, rust, { bottom: true, topSlot: 'ground', topColor: concrete });
  extrude(out, 'steel', rect([27, hall], REAR, FRONT), 0.1, BLOCK, rust, { topSlot: 'ground', topColor: concrete });
  extrude(out, 'steel', rect([hall, x1], 12, FRONT), 0.1, BLOCK, rust, { topSlot: 'ground', topColor: concrete });
  abox(out, 'ground', [x0 + 0.8, 0.1, REAR + 0.4], [27, 4.1, shop], concrete, { bottom: false });
  abox(out, 'ground', [7, BLOCK, REAR + 3], [hall, 16, FRONT - 1.2], pale, { bottom: false });
  const inner = facade([0, shop], [1, 0]);
  glazed(out, inner, 1.4, 26.6, 0.2, 4, 0.05, rank, 2.6);
  glazed(out, south, 9.4, 26.4, 5.9, 9.4, 0.05, rank);
  strip(out, 'trim', south, 9.4, 26.4, 5, 5.85, 0.07, dark);
  box(out, south, 30, 37.6, 3.4, 14.9, 1, rank);
  // Glass hall behind the last steel wall, as high as the roof, with dark bracing on its open sides.
  abox(out, 'glass', [hall, 0.1, REAR + 4], [x1 - 1.5, SOFFIT, 12], panes[1], { bottom: false });
  const open = [
    [facade([x1 - 1.5, 0], [0, -1]), -12, -REAR - 4],
    [facade([0, REAR + 4], [-1, 0]), 1.5 - x1, -hall],
  ];
  for (const [F, a, b] of open) {
    glazed(out, F, a, b, 0.2, SOFFIT, 0.05, rank, 1.9);
    if (rank === 0) continue;
    for (const y of [4.4, 9.4, 14.2]) strip(out, 'trim', F, a, b, y, y + 0.22, 0.14, dark);
    if (rank < 2) continue;
    const w = (b - a) / 4;
    for (let i = 0; i < 4; i++) {
      strip(out, 'trim', F, a + i * w, a + i * w + 0.3, 0.2, SOFFIT, 0.18, dark);
      const up = i % 2 ? [9.4, SOFFIT] : [0.4, 9.4];
      lean(out, 'trim', F, a + (i + 0.1) * w, a + (i + 0.95) * w, up[0], up[1], 0.2, 0.22, dark);
    }
  }
  // White entrance frame on the terrace, on the open east side.
  if (rank > 0) fbox(out, 'trim', open[0][0], -8, 4, 0.1, 4.2, 0, 2.2, white);
  if (rank === 0) return;
  punched(out, south, x0 + 0.4, 9, 4.6, 14.8, 5, rank);
  punched(out, south, 9.6, 26.5, 9.7, 14.8, 41, rank);
  punched(out, south, 27.2, 29.8, 0.6, 14.4, 47, rank);
  punched(out, south, 37.8, x1 - 0.4, 0.6, 14.4, 53, rank);
  const court = facade([x0, 0], [0, 1]);
  glazed(out, court, REAR + 0.5, FRONT - 6, 4.6, 14.6, 0.05, rank, 3);
  rear(out, 27, hall, rank);
  rear(out, x0, 27, rank, 4.6);
}
/** Rear walls: steel between two long rows of windows. */
function rear(out, a, b, rank, low = 0.6) {
  if (low < 1) glazed(out, north, -b + 1.2, -a - 1.2, 0.8, 4, 0.05, rank, 3);
  glazed(out, north, -b + 1.2, -a - 1.2, 9.2, 12.2, 0.05, rank, 3);
  punched(out, north, -b + 0.6, -a - 0.6, Math.max(4.4, low), 9, 67, rank);
}

function build(out, rank) {
  extrude(out, 'ground', PLAZA, FOOT, 0.1, paving);
  roof(out, rank);
  westBlock(out, rank);
  eastBlock(out, rank);
  for (const x of COLUMNS)
    for (const z of [16.6, -16.6]) {
      const under = x > 50 ? 0.1 : UPPER;
      if (x > -1 && x < 27 && z > 0) abox(out, 'ground', [x - 1.3, 0.1, FRONT - 2.4], [x + 1.3, 4.1, FRONT - 0.15], pale, { bottom: false });
      abox(out, 'ground', [x - 1.3, under, z - 1.2], [x + 1.3, SOFFIT, z + 1.2], concrete, { bottom: false });
    }
  // Four rooflights in a frame under the open east end.
  for (const [i, j] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]) {
    const x = 60.4 + i * 7.2,
      z = -8.6 + j * 8.4;
    if (rank > 0) abox(out, 'trim', [x - 0.6, SOFFIT - 0.5, z - 0.6], [x + 6.6, SOFFIT - 0.05, z + 7.8], band);
    quad4(out, 'trim', [x, SOFFIT - 0.56, z], [x + 6, SOFFIT - 0.56, z], [x + 6, SOFFIT - 0.56, z + 7.2], [x, SOFFIT - 0.56, z + 7.2], white);
  }
  // Behind the plaza dark steel posts carry a lattice beam below the roof.
  for (const x of [-23.6, -5.6]) abox(out, 'trim', [x - 0.6, 0.1, -24.2], [x + 0.6, SOFFIT, -23], dark, { bottom: false });
  abox(out, 'trim', [-29, 15.4, -23.9], [0, SOFFIT, -23.3], soffit);
  for (const z of [16.6, -16.6]) abox(out, 'trim', [-25, 17.4, z - 0.6], [-4, SOFFIT, z + 0.6], soffit);
  if (rank < 2) return;
  const lattice = facade([0, -23.3], [1, 0]);
  for (let i = 0; i < 26; i++)
    for (const y of [16, 16.9, 17.8])
      if (mix(i, y * 10) < 70) strip(out, 'trim', lattice, -28.4 + i * 1.08, -27.6 + i * 1.08, y, y + 0.2, 0.05, slit);
  // Light troughs under the roof of the plaza.
  for (const [x, z, w] of [
    [-19.5, 21.6, 3.6],
    [-14.6, 8, 4],
    [-20.5, -2, 3],
    [-8.5, -2, 3],
  ])
    abox(out, 'trim', [x - w, SOFFIT - 0.45, z - 0.5], [x + w, SOFFIT - 0.05, z + 0.5], bandDark);
}
export const buildMaster = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }));
export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }));
