/** Pleated riverfront glass, folded gold upper roof, terraces and public pavilion. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  extrude,
  fbox,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.21 },
  gold: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.64, metallic: 0.19 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.18 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.17 },
  rail: {
    slot: 'window',
    localRef: 'palette:#fefefe',
    roughness: 0.26,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.58],
    doubleSided: true,
  },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
};

const roof = ['a7a9a2', 'a1a59d', 'a8aaa0'].map(rgb);
const stone = rgb('a8a49b');
const cream = ['c2b9a9', 'b9b2a3', 'c4bdb0', 'bbb6aa'].map(rgb);
const blue = ['4e7480', '5c828b', '668891', '5b7c85', '6e8f95', '507985'].map(rgb);
const amber = ['a29471', 'b6a78d', 'a79876', '9a896f'].map(rgb);
const metal = rgb('a99266');
const fin = rgb('9aa5a4');
const guard = rgb('8aa6ac');
const green = rgb('788965');
const doorGlass = rgb('3e595f');

// Trace of the mapped mall, with the recessed boundary kept beside the residential tower.
const building = [
  [-124.53, -75.87], [-98.2, -83.23], [56.54, -130.31], [65.07, -132.02],
  [98.2, -51.11], [96.33, -42.75], [17.92, -7.46], [31.63, 54.87], [45, 59.58],
  [57.98, 69.69], [67.04, 83.85], [70.93, 101.71], [52.22, 107.24],
  [43.4, 107.54], [34.01, 106.47], [22.97, 100.1], [15.12, 97.84],
  [-7.06, 100.82], [-28.16, 109.2], [-37.38, 107.5], [-44.04, 103.81],
  [-48.01, 107.57], [-45.9, 115.13], [-64.1, 118.79], [-75.08, 114.19],
  [-80.27, 107.54], [-83.29, 96.91], [-72.49, 91.78], [-77.29, 69.37],
  [-83.44, 59.37], [-92.04, 51.92],
].reverse();
const upperBuilding = building.map(([x, z]) => [x, z > 61 ? 61 + (z - 61) * 0.34 : z]);
const pleats = [
  { x: -83.44, z: 59.37, y: 21.0 },
  { x: -77.29, z: 69.37, y: 23.4 },
  { x: -72.49, z: 91.78, y: 25.2 },
  { x: -83.29, z: 96.91, y: 25.2 },
  { x: -75.08, z: 114.19, y: 24.6 },
  { x: -64.10, z: 118.79, y: 24.6 },
  { x: -45.90, z: 115.13, y: 24.5 },
  { x: -44.04, z: 103.81, y: 24.5 },
  { x: -28.16, z: 109.20, y: 25.2 },
  { x: -7.06, z: 100.82, y: 24.7 },
  { x: 15.12, z: 97.84, y: 25.2 },
  { x: 34.01, z: 106.47, y: 24.4 },
  { x: 43.4, z: 107.54, y: 24.7 },
  { x: 70.93, z: 101.71, y: 24.0 },
  { x: 67.04, z: 83.85, y: 23.7 },
  { x: 57.98, z: 69.7, y: 22.4 },
  { x: 45, z: 59.58, y: 20.5 },
];
const entrances = new Set([1, 4, 7, 8, 10, 13]);
const detail = {
  skyline: { subdivisions: 1, stories: 2, stairs: 3, rear: 2 },
  district: { subdivisions: 5, stories: 3, stairs: 6, rear: 6 },
  street: { subdivisions: 15, stories: 3, stairs: 11, rear: 12 },
  closeup: { subdivisions: 27, stories: 3, stairs: 15, rear: 19 },
};
const tint = (colors, i) => colors[i % colors.length];
const mix = (a, b, f) => a + (b - a) * f;
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function cap(out, slot, ring, height, color) {
  const triangles = triangulate(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((index) => ring[index]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const ordered = area > 0 ? [a, c, b] : [a, b, c];
    const [p, q, r] = ordered.map(([x, z]) => [x, height, z]);
    tri(out, slot, p, q, r, color);
  }
}

function lowerGlass(out, options, fine) {
  for (let i = 0; i < pleats.length - 1; i++) {
    const a = pleats[i];
    const b = pleats[i + 1];
    const count = options.subdivisions;
    const point = (column, rise, lip = 0) => {
      const u = column / count;
      const ply = column % 2 === 1 && column < count ? 1 : 0;
      const x = mix(a.x, b.x, u);
      const y = mix(1.2, mix(a.y, b.y, u), rise);
      const z = mix(a.z, b.z, u) + (fine ? 0.55 : 0.8) * ply - 1.5 * rise + lip;
      return [x, y, z];
    };
    const sillA = point(0, 0);
    const sillB = point(count, 0);
    quad(out, 'ground', [sillA[0], 0, sillA[2]], [sillB[0], 0, sillB[2]], sillB, sillA, stone);
    quad(
      out,
      'ground',
      sillA,
      sillB,
      [sillB[0], 1.2, sillB[2] - 14],
      [sillA[0], 1.2, sillA[2] - 14],
      stone,
    );
    for (let j = 0; j < count; j++) {
      // Lower twenty metres carry the shop fronts. The upper four are the glass guard.
      for (let k = 0; k < options.stories; k++) {
        const lo = (k * 0.83) / options.stories;
        const hi = ((k + 1) * 0.83) / options.stories;
        quad(
          out,
          'glass',
          point(j, lo),
          point(j + 1, lo),
          point(j + 1, hi),
          point(j, hi),
          tint(blue, i + k + (j % 2)),
        );
      }
      quad(out, 'rail', point(j, 0.83), point(j + 1, 0.83), point(j + 1, 1), point(j, 1), guard);
      if (fine) {
        const low = point(j, 0, 0.08);
        const high = point(j, 1, 0.08);
        beam(out, 'trim', low, high, 0.08, 0.09, fin);
      }
    }
    if (entrances.has(i)) {
      const F = wallFace([a.x, a.z], [b.x, b.z]);
      const left = F.length / 2 - 4.3;
      const right = F.length / 2 + 4.3;
      const jamb = 0.56;
      const lintel = 7.35;
      fbox(out, 'bronze', F, left, left + jamb, 1.2, lintel, 0.15, 1.42, metal);
      fbox(out, 'bronze', F, right - jamb, right, 1.2, lintel, 0.15, 1.42, metal);
      fbox(out, 'bronze', F, left, right, lintel, 7.72, 0.15, 1.42, metal, {
        bottom: true,
      });
      quad(
        out,
        'glass',
        F.P(left + jamb, 1.2, 0.74),
        F.P(right - jamb, 1.2, 0.74),
        F.P(right - jamb, lintel, 0.74),
        F.P(left + jamb, lintel, 0.74),
        doorGlass,
      );
    }
  }
}

function concreteBlock(out, options, fine) {
  extrude(out, 'ground', building, -2.35, 1.2, stone, { top: false });
  extrude(out, 'concrete', upperBuilding, 1.19, 33.8, cream[0], { top: false });
  cap(out, 'roof', upperBuilding, 33.8, roof[0]);
  // The upper concourse steps back behind the lower glazed river arcade.
  for (let i = 0; i < upperBuilding.length; i++) {
    const a = upperBuilding[i];
    const b = upperBuilding[(i + 1) % upperBuilding.length];
    const F = wallFace(a, b);
    if (F.length < 7 || F.normal[1] < 0.4 || Math.min(a[1], b[1]) < 42) continue;
    const count = Math.max(1, Math.round((F.length * options.rear) / 95));
    for (let j = 0; j < count; j++) {
      const x0 = (F.length * j) / count + 0.16;
      const x1 = (F.length * (j + 1)) / count - 0.16;
      quad(
        out,
        'glass',
        F.P(x0, 23.3, 0.067),
        F.P(x1, 23.3, 0.067),
        F.P(x1, 31.75, 0.067),
        F.P(x0, 31.75, 0.067),
        tint(blue, j + i),
      );
    }
    quad(
      out,
      'bronze',
      F.P(0, 31.84, 0.12),
      F.P(F.length, 31.84, 0.12),
      F.P(F.length, 32.16, 0.12),
      F.P(0, 32.16, 0.12),
      metal,
    );
  }
  // Rear service and transit side retain long, shaded horizontal openings.
  for (let i = 0; i < upperBuilding.length; i++) {
    const a = upperBuilding[i];
    const b = upperBuilding[(i + 1) % upperBuilding.length];
    const F = wallFace(a, b);
    if (F.length < 19 || Math.max(a[1], b[1]) > -49) continue;
    const columns = Math.max(2, Math.round((F.length / 135) * options.rear));
    for (const y of [4.75, 12.4, 20.15, 27.1]) {
      for (let j = 0; j < columns; j++) {
        const x = (j / columns) * F.length + 0.46;
        const right = ((j + 1) / columns) * F.length - 0.46;
        quad(
          out,
          'glass',
          F.P(x, y, 0.08),
          F.P(right, y, 0.08),
          F.P(right, y + 2.8, 0.08),
          F.P(x, y + 2.8, 0.08),
          tint(blue, j + i),
        );
      }
      if (fine)
        quad(
          out,
          'trim',
          F.P(0, y - 0.09, 0.11),
          F.P(F.length, y - 0.09, 0.11),
          F.P(F.length, y + 0.09, 0.11),
          F.P(0, y + 0.09, 0.11),
          fin,
        );
    }
  }
}

function foldedRoof(out, fine) {
  const sections = fine ? 16 : 8;
  // Generic leaf rule: centred on the centroid of the mapped outline (OSM way 680735864) west of
  // the residential-notch wall, long axis along local Z (normal to the mapped river frontage),
  // length half the 207 m mapped depth through that centroid, width half the length.
  const [leafX, leafZ, halfWidth, halfLength] = [-40.9, -3.1, 25.9, 51.75];
  const leafPoint = (across, along, height) => [leafX + across, height, leafZ + along];
  const edge = Array.from({ length: sections + 1 }, (_, index) => {
    const u = (index * 2) / sections - 1;
    const span = Math.sqrt(1 - u * u);
    const peak = 41.8 + 16.7 * Math.pow(1 - Math.abs(u), 0.82);
    return {
      front: leafPoint(halfWidth * u, halfLength * span, peak),
      frontSill: leafPoint(halfWidth * u, halfLength * span, 40.7),
      frontRim: leafPoint(halfWidth * u, halfLength * span + 0.13, peak - 0.85 - 1.8 * span),
      upper: leafPoint(halfWidth * u, 0.21 * halfLength * span, 41.8 + 11 * span),
      rear: leafPoint(halfWidth * u, -halfLength * span, 41.8 + 4.6 * span),
      rearSill: leafPoint(halfWidth * u, -halfLength * span, 33.85),
    };
  });

  const westernRoof = [[-85,-82], [-12,-104], [38,-114], [51,-74], [32,-47], [-72,-39]];
  extrude(out, 'concrete', westernRoof, 33.8, 37.45, cream[0], { top: false });
  cap(out, 'roof', westernRoof, 37.45, roof[1]);
  // The photo-estimated pedestal keeps its size and stays centred under the leaf.
  abox(out, 'concrete', [-72.4, 33.8, -38.1], [-9.4, 36.9, 27.9], cream[1]);
  abox(out, 'glass', [-66.4, 36.9, -31.1], [-10.4, 40.7, 28.9], blue[2]);
  abox(out, 'trim', [-70.4, 40.7, -36.1], [-8.4, 41.3, 31.9], roof[0]);
  abox(out, 'glass', [8, 33.8, 6], [23, 38.8, 35], blue[3]);
  abox(out, 'roof', [6, 38.8, 4], [25, 39.35, 37], roof[2]);

  for (let i = 0; i < edge.length - 1; i++) {
    const a = edge[i];
    const b = edge[i + 1];
    quad(out, 'glass', a.frontSill, b.frontSill, b.frontRim, a.frontRim, blue[2]);
    quad(out, 'gold', a.frontRim, b.frontRim, b.front, a.front, amber[1]);
    const roofStrip = (front, back, color) => {
      if (i !== sections - 1) tri(out, 'gold', a[front], b[front], b[back], color);
      if (i !== 0) tri(out, 'gold', a[front], b[back], a[back], color);
    };
    roofStrip('front', 'upper', tint(amber, i));
    roofStrip('upper', 'rear', tint(amber, i + 1));
    quad(out, 'concrete', a.rear, b.rear, b.rearSill, a.rearSill, cream[2]);
    const lowA = [a.frontSill[0], 33.8, a.frontSill[2]];
    const lowB = [b.frontSill[0], 33.8, b.frontSill[2]];
    quad(out, 'concrete', lowA, lowB, b.frontSill, a.frontSill, cream[1]);
    if (fine) beam(out, 'trim', a.frontSill, a.frontRim, 0.11, 0.12, fin);
  }
}

function publicDeck(out, options, fine) {
  // The ground-level river park stays clear in front of the structural glass.
  const promenade = [
    [-75, 103], [-52, 110], [-21, 108], [24, 105], [65, 108], [63, 127],
    [39, 127], [34, 123], [13, 123], [7, 127.5], [-70, 128],
  ];
  extrude(out, 'ground', promenade, -0.3, 0.38, stone, { top: false });
  cap(out, 'ground', promenade, 0.38, stone);
  abox(out, 'ground', [-55, 0.38, 95], [43, 1.2, 115], cream[1]);
  const n = options.stairs;
  for (let i = 0; i < n; i++) {
    const front = 121 - (i * 9.6) / n;
    abox(
      out,
      'ground',
      [-46, 0.38, front - 9.6 / n],
      [37, 0.38 + (0.82 * (i + 1)) / n, front],
      stone,
    );
  }
  abox(out, 'ground', [-66, 19.12, 64], [20, 20.9, 101], cream[0]);
  abox(out, 'lawn', [-63.5, 20.91, 90], [-38, 21.27, 99.7], green);
  abox(out, 'lawn', [-11, 20.91, 90.5], [18.6, 21.27, 100.4], green);
  // The unbranded upper pavilion is visible above the lower glazed façade.
  abox(out, 'glass', [-40.4, 20.91, 74.8], [-11.4, 31.51, 91], blue[3]);
  abox(out, 'bronze', [-41.5, 31.51, 73.9], [-10.3, 32.22, 92], amber[1]);
  if (fine) {
    for (let x = -40.25; x < -11.6; x += 2.4) {
      beam(out, 'trim', [x, 20.91, 91.08], [x, 31.53, 91.08], 0.072, 0.085, fin);
    }
  }
}

function build(out, tier) {
  const options = detail[tier];
  const fine = tier === 'street' || tier === 'closeup';
  concreteBlock(out, options, fine);
  lowerGlass(out, options, fine);
  foldedRoof(out, fine);
  publicDeck(out, options, fine);
}

export const buildSkyline = layered(outward((out) => build(out, 'skyline'), { open: ['rail'], maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 'district'), { open: ['rail'] }));
export const buildStreet = layered(outward((out) => build(out, 'street'), { open: ['rail'] }));
export const buildCloseup = layered(outward((out) => build(out, 'closeup'), { open: ['rail'] }));
