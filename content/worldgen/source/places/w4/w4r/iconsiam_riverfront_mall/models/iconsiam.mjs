/** Pleated riverfront glass, folded gold upper roof, terraces and public pavilion. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.21 },
  gold: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.64, metallic: 0.19 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.18 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.17 },
  rail: {
    slot: 'window',
    localRef: 'palette:#ffffff',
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

const building = [
  [-97, 37],
  [-81, 73],
  [-48, 73],
  [17, 72],
  [62, 65],
  [90, 49],
  [82, -107],
  [52, -132],
  [-46, -123],
  [-91, -103],
];
const pleats = [
  { x: -99, z: 41, y: 20.5 },
  { x: -87, z: 72, y: 23.4 },
  { x: -67, z: 96, y: 25.2 },
  { x: -43, z: 103, y: 24.5 },
  { x: -21, z: 99, y: 23.5 },
  { x: 2, z: 109, y: 25.2 },
  { x: 24, z: 104, y: 23.9 },
  { x: 45, z: 111, y: 24.7 },
  { x: 65, z: 92, y: 24.1 },
  { x: 82, z: 74, y: 22.4 },
  { x: 91, z: 50, y: 20.5 },
];
const crowns = [
  { x: -91, front: 46, peak: 39.2, crest: 17 },
  { x: -73, front: 59, peak: 45.1, crest: 11 },
  { x: -53, front: 57, peak: 41.6, crest: 17 },
  { x: -34, front: 66, peak: 51.5, crest: 21 },
  { x: -16, front: 59, peak: 45.5, crest: 21 },
  { x: 2, front: 68, peak: 58.5, crest: 21 },
  { x: 21, front: 58, peak: 46.6, crest: 17 },
  { x: 41, front: 62, peak: 51.9, crest: 8 },
  { x: 57, front: 53, peak: 42.8, crest: 5 },
  { x: 73, front: 53, peak: 47.6, crest: 1 },
  { x: 87, front: 39, peak: 38.7, crest: 1 },
];

const detail = {
  skyline: { subdivisions: 2, stories: 2, stairs: 3, rear: 3 },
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
    if (i % 2 === 0 || i === 9) {
      const t = (a.z + b.z) * 0.5 + 1.2;
      const x = (a.x + b.x) / 2;
      const front = 4.3;
      abox(out, 'bronze', [x - front, 1.2, t - 1.6], [x - front + 0.56, 7.35, t], metal);
      abox(out, 'bronze', [x + front - 0.56, 1.2, t - 1.6], [x + front, 7.35, t], metal);
      abox(out, 'bronze', [x - front, 7.35, t - 1.6], [x + front, 7.72, t], metal);
    }
  }
}

function concreteBlock(out, options, fine) {
  extrude(out, 'ground', building, 0, 1.2, stone, { top: false });
  extrude(out, 'concrete', building, 1.2, 33.8, cream[0], { top: false });
  // The upper concourse steps back behind the lower glazed river arcade.
  for (let i = 0; i < 5; i++) {
    const F = wallFace(building[i], building[i + 1]);
    const count = options.rear;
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
    beam(out, 'bronze', F.P(0, 32.0, 0.12), F.P(F.length, 32.0, 0.12), 0.24, 0.32, metal);
  }
  // Rear service and transit side retain long, shaded horizontal openings.
  for (let i = 5; i < building.length; i++) {
    const F = wallFace(building[i], building[(i + 1) % building.length]);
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
      if (fine) beam(out, 'trim', F.P(0, y, 0.12), F.P(F.length, y, 0.12), 0.12, 0.18, fin);
    }
  }
  for (let i = 0; i < building.length; i++) {
    const a = building[i];
    const b = building[(i + 1) % building.length];
    tri(out, 'roof', [0, 33.81, -32], [a[0], 33.81, a[1]], [b[0], 33.81, b[1]], roof[0]);
  }
}

function foldedRoof(out, fine) {
  const wall = (p, x) => [p.x, 28, p.front - x];
  const tip = (p) => [p.x, p.peak - 3.3, p.front];
  const apex = (p) => [p.x, p.peak, p.crest];
  const rear = (p) => [p.x, 35, -80 + 0.05 * Math.abs(p.x)];
  const rowTint = (i) => tint(amber, i);
  for (let i = 0; i < crowns.length - 1; i++) {
    const a = crowns[i];
    const b = crowns[i + 1];
    const p = wall(a, 5.6);
    const q = wall(b, 5.6);
    const left = tip(a);
    const right = tip(b);
    quad(
      out,
      i === 4 || i === 5 ? 'glass' : 'bronze',
      p,
      q,
      right,
      left,
      i === 4 || i === 5 ? blue[1] : rowTint(i),
    );
    tri(out, 'gold', left, right, apex(b), rowTint(i + 1));
    tri(out, 'gold', left, apex(b), apex(a), rowTint(i));
    quad(out, 'roof', apex(a), apex(b), rear(b), rear(a), tint(roof, i));
    if (fine) {
      beam(out, 'bronze', left, apex(a), 0.25, 0.17, metal);
      beam(out, 'bronze', left, right, 0.23, 0.2, metal);
    }
  }
}

function publicDeck(out, options, fine) {
  // The ground-level river park stays clear in front of the structural glass.
  abox(out, 'ground', [-71, 0, 103], [65, 0.38, 126], stone);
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
  abox(out, 'ground', [-36, 19.12, 57], [51, 20.9, 91], cream[0]);
  abox(out, 'lawn', [-33.5, 20.91, 79], [-8, 21.27, 89.7], green);
  abox(out, 'lawn', [19, 20.91, 80.5], [49.6, 21.27, 90.4], green);
  // The unbranded upper pavilion is visible above the lower glazed façade.
  abox(out, 'glass', [-10.4, 20.91, 62.8], [18.6, 31.51, 79], blue[3]);
  abox(out, 'bronze', [-11.5, 31.51, 61.9], [19.7, 32.22, 80], amber[1]);
  if (fine) {
    for (let x = -10.25; x < 18.4; x += 2.4) {
      beam(out, 'trim', [x, 20.91, 79.08], [x, 31.53, 79.08], 0.072, 0.085, fin);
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

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
