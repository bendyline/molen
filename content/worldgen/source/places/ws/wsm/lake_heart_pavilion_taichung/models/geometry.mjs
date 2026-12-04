import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pier: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.83 },
  plaster: { graph: 'stucco', slot: 'wall', roughness: 0.86 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.72 },
  roof: { graph: 'slate', slot: 'roof', roughness: 0.85 },
};
const white = rgb('d3cbb9');
const wall = rgb('d5ccbb');
const wood = rgb('705541');
const trim = rgb('423a33');
const slate = rgb('45524e');
const skirt = rgb('aaa697');
const cornerSigns = [
  [-1, -1],
  [-1, 1],
  [1, 1],
  [1, -1],
];

function square(x, z, y, half, yCorner = 0, yEdge = y) {
  if (yCorner === 0) return cornerSigns.map(([a, b]) => [x + a * half, y, z + b * half]);
  const corners = [];
  for (let i = 0; i < cornerSigns.length; i++) {
    const [a, b] = cornerSigns[i];
    const [c, d] = cornerSigns[(i + 1) % cornerSigns.length];
    corners.push([x + a * half, y + yCorner, z + b * half]);
    corners.push([x + ((a + c) * half) / 2, yEdge, z + ((b + d) * half) / 2]);
  }
  return corners;
}

function pavilion(out, x, z, detail) {
  box(out, 'pier', [x - 3.8, 0.52, z - 3.8], [x + 3.8, 0.93, z + 3.8], white);
  box(out, 'timber', [x - 3.73, 0.91, z - 3.73], [x + 3.73, 1.09, z + 3.73], wood);
  for (const [a, b] of cornerSigns) {
    const px = x + a * 3.24,
      pz = z + b * 3.24;
    loft(out, 'pier', [square(px, pz, -2.3, 0.47), square(px, pz, 0.69, 0.72)], skirt);
    loft(out, 'plaster', [square(px, pz, 0.87, 0.66), square(px, pz, 4.48, 0.35)], wall);
  }
  for (const orientation of [false, true]) {
    for (const side of [-1, 1]) {
      const face = (u, v, w) => (orientation ? [x + w * side, v, z + u] : [x + u, v, z + w * side]);
      const point = (u, v) => face(u, v, 3.56);
      for (const y of [1.31, 2.16, 4.31])
        beam(
          out,
          'timber',
          point(-3.36, y),
          point(3.36, y),
          y > 4 ? 0.27 : 0.115,
          y > 4 ? 0.24 : 0.15,
          y > 4 ? trim : wood,
        );
      for (const u of detail === 0 ? [-1.67, 1.67] : [-2.58, -1.72, -0.86, 0, 0.86, 1.72, 2.58]) {
        beam(out, 'timber', point(u, 1.12), point(u, 2.18), 0.11, 0.11, wood);
      }
      if (detail < 2) continue;
      for (const u of [-2.58, -1.72, -0.86, 0, 0.86, 1.72]) {
        beam(out, 'timber', point(u, 1.37), point(u + 0.86, 2.11), 0.07, 0.06, wood);
        beam(out, 'timber', point(u + 0.86, 1.37), point(u, 2.11), 0.07, 0.06, wood);
      }
      for (const u of [-1.44, 0, 1.44])
        beam(out, 'timber', point(u, 2.16), point(u, 4.32), 0.13, 0.15, trim);
    }
  }
  box(out, 'timber', [x - 4.22, 4.26, z - 4.22], [x + 4.22, 4.49, z + 4.22], trim);
  const profile =
    detail === 0
      ? [
          [4.46, 4.4],
          [5.02, 3.62],
          [6.28, 1.97],
          [8.12, 0.05],
        ]
      : [
          [4.38, 4.44],
          [4.46, 4.3],
          [4.6, 3.8],
          [4.96, 3.26],
          [5.63, 2.55],
          [6.51, 1.72],
          [7.49, 0.74],
          [8.12, 0.05],
        ];
  const rings = profile.map(([y, r], i) => {
    const lift = i < 3 ? 0.21 - i * 0.05 : 0.018;
    return square(x, z, y, r, lift, y);
  });
  loft(out, 'roof', rings, slate, { cap: false });
  for (const [a, b] of cornerSigns) {
    const corner = (y, r) => [x + a * r, y, z + b * r];
    if (detail > 0)
      for (let i = 1; i < profile.length; i++) {
        const [prevY, prevR] = profile[i - 1],
          [y, r] = profile[i];
        beam(out, 'roof', corner(prevY + 0.12, prevR), corner(y + 0.12, r), 0.115, 0.09, slate);
      }
  }
}

function build(out, detail) {
  pavilion(out, -3.92, 4.3, detail);
  pavilion(out, 3.87, -4.09, detail);
  beam(out, 'pier', [-1.85, 0.78, 2.07], [1.94, 0.78, -2.02], 2.9, 0.48, white);
  beam(out, 'timber', [-1.85, 0.95, 2.07], [1.94, 0.95, -2.02], 2.78, 0.19, wood);
  for (const side of [-1, 1]) {
    const start = [-1.85 + side * 0.95, 2.03, 2.07 + side * 0.95];
    const end = [1.94 + side * 0.95, 2.03, -2.02 + side * 0.95];
    const railPoint = (t) =>
      start.map((coordinate, axis) => coordinate + (end[axis] - coordinate) * t);
    if (side < 0) beam(out, 'timber', start, end, 0.12, 0.14, wood);
    else {
      beam(out, 'timber', start, railPoint(0.31), 0.12, 0.14, wood);
      beam(out, 'timber', railPoint(0.69), end, 0.12, 0.14, wood);
    }
    const railSections = detail === 0 ? 2 : 4;
    for (let i = 0; i <= railSections; i++) {
      const t = i / railSections;
      if (side > 0 && t > 0.31 && t < 0.69) continue;
      const [x, , z] = railPoint(t);
      beam(out, 'timber', [x, 1.03, z], [x, 2.08, z], 0.12, 0.11, wood);
    }
  }
  beam(out, 'roof', [-1.85, 4.4, 2.07], [1.94, 4.4, -2.02], 2.51, 0.29, slate);
  const at = (along, across, y) => [
    0.96 + 0.7071 * (along + across),
    y,
    0.98 + 0.7071 * (along - across),
  ];
  const ring = (inner, outer, y) => [
    at(inner, -1.02, y),
    at(outer, -1.02, y),
    at(outer, 1.02, y),
    at(inner, 1.02, y),
  ];
  const treads = detail === 0 ? 2 : 6;
  for (let i = 0; i < treads; i++) {
    const inner = (1.85 * i) / treads;
    const outer = (1.85 * (i + 1)) / treads;
    const height = 1.04 - (1.02 * (i + 1)) / treads;
    loft(out, 'pier', [ring(inner, outer, -0.36), ring(inner, outer, height)], white);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
