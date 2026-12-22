/** The shallow Corniche girder and four neo-Islamic ornamental kiosks. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fbox,
  opening,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88, metallic: 0 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85, metallic: 0 },
  brick: { slot: 'trim', graph: 'brick_stack', roughness: 0.89, metallic: 0 },
  asphalt: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.14 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.1 },
};

const sand = rgb('b9b0a0');
const edge = rgb('c2b5a0');
const rust = rgb('a37663');
const red = rgb('9e6253');
const road = rgb('646963');
const pavement = rgb('a49c8b');
const concrete = rgb('a19b8c');
const steel = rgb('535b55');
const shadow = rgb('605c51');
const rail = rgb('b5ae9b');
const lamp = rgb('cbb98a');

const levels = {
  skyline: { girder: 2, arch: 2, balusters: 0, lamps: 0, detailed: false },
  district: { girder: 5, arch: 4, balusters: 28, lamps: 0, detailed: false },
  street: { girder: 9, arch: 8, balusters: 64, lamps: 12, detailed: true },
  closeup: { girder: 16, arch: 12, balusters: 98, lamps: 16, detailed: true },
};

const center = (x) => 8.15 * (x / 200) * (x / 200);
const deck = (x) => 11.58 - 0.36 * (x / 200) * (x / 200);
const P = (x, height, offset) => [x, height, center(x) + offset];

function deckBay(out, x0, x1, y0, y1, depth0, depth1) {
  const plane = (slot, left, right, a, b, color) =>
    quad4(out, slot, P(x0, a, right), P(x1, b, right), P(x1, b, left), P(x0, a, left), color);
  plane('asphalt', -11.2, 11.2, y0, y1, road);
  plane('stone', -15, -11.2, y0 + 0.15, y1 + 0.15, pavement);
  plane('stone', 11.2, 15, y0 + 0.15, y1 + 0.15, pavement);
  const girderBottom0 = y0 - depth0;
  const girderBottom1 = y1 - depth1;
  for (const side of [-1, 1]) {
    const lower = (x, y) => P(x, y, side * 12.25);
    const upper = (x, y) => P(x, y + 0.16, side * 15);
    const points = [
      lower(x0, girderBottom0),
      lower(x1, girderBottom1),
      upper(x1, y1),
      upper(x0, y0),
    ];
    quad4(out, 'concrete', ...(side > 0 ? points : points.reverse()), concrete);
  }
  quad4(
    out,
    'concrete',
    P(x0, girderBottom0, -12.25),
    P(x1, girderBottom1, -12.25),
    P(x1, girderBottom1, 12.25),
    P(x0, girderBottom0, 12.25),
    sand,
  );
}

function spans(out, options) {
  for (let i = 0; i < 6; i++) {
    const from = -138 + 46 * i;
    const depth = (t) => 3.0 - 1.75 * Math.sin(Math.PI * t);
    for (let j = 0; j < options.girder; j++) {
      const a = j / options.girder;
      const b = (j + 1) / options.girder;
      const x0 = from + 46 * a;
      const x1 = from + 46 * b;
      deckBay(out, x0, x1, deck(x0), deck(x1), depth(a), depth(b));
    }
  }
  for (const [start, end] of [
    [-200, -138],
    [138, 200],
  ]) {
    const mid = (start + end) / 2;
    deckBay(out, start, mid, deck(start), deck(mid), 2.95, 2.82);
    deckBay(out, mid, end, deck(mid), deck(end), 2.82, 2.95);
  }
  for (let i = 0; i <= 6; i++) {
    const x = -138 + 46 * i;
    const z = center(x);
    if (i % 6 === 0 && options.detailed) {
      abox(out, 'concrete', [x - 5.2, 0, z - 15.22], [x + 5.2, 8.65, z + 15.22], concrete);
    } else {
      abox(out, 'concrete', [x - 2.12, 0, z - 8.68], [x + 2.12, 8.5, z + 8.68], concrete);
      if (options.balusters)
        abox(out, 'concrete', [x - 3.15, 7.2, z - 10.8], [x + 3.15, 8.73, z + 10.8], sand);
    }
  }
}

function tower(out, x, z, options) {
  const half = 3.74;
  const rim = [
    [x - half, z + half],
    [x + half, z + half],
    [x + half, z - half],
    [x - half, z - half],
  ];
  abox(out, 'stone', [x - 4.38, 0, z - 4.35], [x + 4.38, 11.96, z + 4.35], sand);
  abox(out, 'stone', [x - half, 11.89, z - half], [x + half, 20.87, z + half], edge);
  if (options.arch > 2)
    for (const [y, h] of [
      [13.3, 0.32],
      [15.96, 0.38],
      [18.97, 0.32],
      [20.53, 0.36],
    ]) {
      abox(
        out,
        'brick',
        [x - half - 0.06, y, z - half - 0.06],
        [x + half + 0.06, y + h, z + half + 0.06],
        rust,
      );
    }
  const arch = pointedArch(2.23, 1.59, options.arch);
  for (let index = 0; index < rim.length; index++) {
    const F = wallFace(rim[index], rim[(index + 1) % rim.length]);
    const u = F.length / 2;
    fbox(out, 'brick', F, 0.01, u - 2.22, 20.79, 25.5, -0.52, 0.014, rust);
    fbox(out, 'brick', F, u + 2.22, F.length - 0.01, 20.79, 25.5, -0.52, 0.014, rust);
    for (let i = 0; i < arch.length - 1; i++) {
      const [a, h] = arch[i];
      const [b, k] = arch[i + 1];
      quad4(
        out,
        'brick',
        F.P(u + a, 22.9 + h),
        F.P(u + b, 22.9 + k),
        F.P(u + b, 25.5),
        F.P(u + a, 25.5),
        rust,
      );
      if (options.detailed)
        quad4(
          out,
          'stone',
          F.P(u + a, 22.9 + h, -0.49),
          F.P(u + b, 22.9 + k, -0.49),
          F.P(u + b, 22.9 + k),
          F.P(u + a, 22.9 + h),
          sand,
        );
    }
    if (options.detailed) {
      opening(out, F, u, 14.25, 1.5, 4.74, {
        head: 'pointed',
        glassSlot: 'glass',
        frameSlot: 'stone',
        glass: shadow,
        frame: edge,
        frameWidth: 0.12,
        frameDepth: 0.18,
        d: 0.082,
      });
    }
  }
  abox(out, 'stone', [x - 4.2, 25.41, z - 4.2], [x + 4.2, 26.08, z + 4.2], edge);
  const eaves = [
    [x - 4.3, 26.03, z + 4.3],
    [x + 4.3, 26.03, z + 4.3],
    [x + 4.3, 26.03, z - 4.3],
    [x - 4.3, 26.03, z - 4.3],
  ];
  for (let i = 0; i < eaves.length; i++)
    tri(out, 'clay', eaves[i], eaves[(i + 1) % eaves.length], [x, 28.58, z], red);
  abox(out, 'metal', [x - 0.092, 28.17, z - 0.092], [x + 0.092, 28.75, z + 0.092], steel);
}

function rails(out, options) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const x0 = -200 + 50 * i;
      const x1 = x0 + 50;
      if (!options.balusters) {
        const y0 = deck(x0) + 0.11;
        const y1 = deck(x1) + 0.11;
        const k = 14.75 * side;
        const p = [P(x0, y0, k), P(x1, y1, k), P(x1, y1 + 1.17, k), P(x0, y0 + 1.17, k)];
        quad4(out, 'stone', ...(side > 0 ? p : p.reverse()), rail);
      } else {
        beam(
          out,
          'stone',
          P(x0, deck(x0) + 1.31, 14.75 * side),
          P(x1, deck(x1) + 1.31, 14.75 * side),
          0.28,
          0.44,
          rail,
        );
      }
    }
    for (let i = 0; i < options.balusters; i++) {
      const x = -195 + (390 * i) / options.balusters;
      const y = deck(x);
      beam(
        out,
        'stone',
        P(x, y + 0.12, 14.75 * side),
        P(x, y + 1.38, 14.75 * side),
        0.22,
        0.23,
        rail,
      );
    }
    for (let i = 0; i < options.lamps; i++) {
      const x = -182.4 + (366 * i) / options.lamps;
      const y = deck(x);
      const base = P(x, y + 0.16, 13.55 * side);
      const top = P(x, y + 5.51, 13.55 * side);
      beam(out, 'metal', base, top, 0.16, 0.16, steel);
      const crown = P(x, y + 5.9, 12.83 * side);
      beam(out, 'metal', top, crown, 0.13, 0.17, steel);
      beam(out, 'glass', crown, P(x, y + 5.55, 12.61 * side), 0.25, 0.27, lamp);
    }
  }
}

function build(out, options) {
  spans(out, options);
  rails(out, options);
  for (const x of [-92, 92])
    for (const side of [-1, 1]) tower(out, x, center(x) + side * 18.07, options);
}

export const buildSkyline = outward((out) => build(out, levels.skyline), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, levels.district));
export const buildStreet = outward((out) => build(out, levels.street));
export const buildCloseup = outward((out) => build(out, levels.closeup));
