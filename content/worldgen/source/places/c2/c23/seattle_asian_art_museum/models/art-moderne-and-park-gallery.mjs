import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.87, metallic: 0 },
  trimmedStone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.79, metallic: 0 },
  plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.25 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.89, metallic: 0 },
  modern: { graph: 'metal_standing_seam', slot: 'wall', roughness: 0.66, metallic: 0.28 },
  aluminum: { graph: 'metal_stainless', slot: 'trim', roughness: 0.58, metallic: 0.29 },
  water: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.3, metallic: 0.16 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.22 },
};
const stone = [0.78, 0.74, 0.63];
const trim = [0.88, 0.84, 0.72];
const plinth = [0.47, 0.44, 0.4];
const roof = [0.6, 0.56, 0.48];
const concrete = [0.61, 0.59, 0.53];
const dark = [0.31, 0.3, 0.26];
const metal = [0.65, 0.64, 0.57];
const aluminum = [0.58, 0.6, 0.58];
const glass = [0.2, 0.29, 0.27];
const front = 19.58;
const mainFloor = (451.5 - 442) * 0.3048;
const center = -3.05;

function masonry(out, x0, x1, z0, z1, y, high) {
  box(out, 'plinth', [x0, y, z0], [x1, mainFloor, z1], plinth);
  box(out, 'stone', [x0, mainFloor, z0], [x1, high - 0.57, z1], stone);
  box(
    out,
    'trimmedStone',
    [x0 - 0.12, high - 0.57, z0 - 0.13],
    [x1 + 0.12, high - 0.27, z1 + 0.13],
    trim,
  );
  box(out, 'roof', [x0, high - 0.28, z0], [x1, high, z1], roof);
}

function glassWall(out, x0, x1, y0, y1, z, sign, count, detail, tint = glass) {
  const points = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  quad(out, 'glass', sign > 0 ? points : points.reverse(), [0, 0, sign], tint);
  if (detail === 0) return;
  for (let i = 1; i < count; i++) {
    const x = x0 + (i / count) * (x1 - x0);
    beam(
      out,
      'aluminum',
      [x, y0, z + sign * 0.06],
      [x, y1, z + sign * 0.06],
      0.075,
      0.081,
      aluminum,
    );
  }
  if (detail === 2) {
    const y = y0 + (y1 - y0) * 0.6;
    beam(out, 'aluminum', [x0, y, z + sign * 0.06], [x1, y, z + sign * 0.06], 0.08, 0.07, aluminum);
  }
}

function frontWing(out, sign, detail) {
  const end = sign < 0 ? -39.15 : 32.92;
  const joint = center + sign * 8.9;
  const x0 = Math.min(end, joint),
    x1 = Math.max(end, joint);
  masonry(out, x0, x1, sign < 0 ? -6.65 : -4.81, front, -3.83, 9.65);
  if (detail > 0) {
    for (const y of [mainFloor + 0.42, 5.66, 6.17, 8.1, 8.28])
      box(out, 'trimmedStone', [x0, y, front - 0.038], [x1, y + 0.057, front + 0.115], trim);
    const x = end - sign * 3.63;
    const z = front + 0.91;
    for (let i = -4; i < 5; i++) {
      const ribX = x + i * 0.36;
      const protrusion = 0.2 + i * i * 0.01;
      box(
        out,
        'trimmedStone',
        [ribX - 0.11, mainFloor, front],
        [ribX + 0.1, 8.68, front + protrusion],
        trim,
      );
    }
    profile(
      out,
      [
        [mainFloor - 0.18, 2.08, 1.11],
        [mainFloor + 0.35, 2.03, 1.08, 'plinth', plinth],
      ],
      detail === 2 ? 18 : 9,
      [x, z],
    );
    profile(
      out,
      [
        [mainFloor + 0.34, 1.91, 0.98],
        [mainFloor + 0.36, 1.91, 0.98, 'water', [0.24, 0.35, 0.3]],
      ],
      detail === 2 ? 18 : 9,
      [x, z],
    );
  }
}

function entrance(out, detail) {
  const r = 8.96;
  masonry(out, center - r, center + r, -12.46, front + 0.58, -3.9, 9.65 + 10 * 0.3048);
  const features = detail === 0 ? [0] : [-4.69, 0, 4.69];
  for (const u of features) {
    const x = center + u,
      z = front + 0.73;
    const w = detail === 0 ? 5.85 : 1.93;
    box(
      out,
      'trimmedStone',
      [x - w - 0.27, mainFloor, z - 0.15],
      [x + w + 0.27, 9.76, z + 0.028],
      trim,
    );
    glassWall(out, x - w, x + w, mainFloor, 9.39, z + 0.055, 5, detail, [0.14, 0.22, 0.23]);
    if (detail > 0) {
      box(out, 'aluminum', [x - w, 5.57, z], [x + w, 5.72, z + 0.15], aluminum);
      for (const off of [-w - 0.15, w + 0.15])
        beam(
          out,
          'trimmedStone',
          [x + off, mainFloor + 0.21, z + 0.1],
          [x + off, 9.68, z + 0.11],
          0.14,
          0.16,
          trim,
        );
    }
  }
  const stairBase = mainFloor - 0.86;
  for (const u of detail === 0 ? [0] : [-7.2, 0, 7.2]) {
    const x = center + u;
    const half = detail === 0 ? 10.7 : 3.17;
    for (let i = 0; i < 5; i++)
      box(
        out,
        'plinth',
        [x - half, stairBase + i * 0.172, front - 0.02],
        [x + half, stairBase + (i + 1) * 0.172, front + 4.31 - i * 0.53],
        concrete,
      );
  }
  if (detail === 2)
    for (let i = 0; i < 13; i++) {
      const x = center - 7.21 + i * 1.2;
      box(out, 'trimmedStone', [x, 10.14, front + 0.6], [x + 0.47, 10.44, front + 0.79], trim);
    }
}

function parkGallery(out, detail) {
  masonry(out, -38.4, -9.72, -9.25, 4.3, -4.21, 9.24);
  masonry(out, -9.68, 6.2, -13.62, 0.1, -4.21, 9.64);
  box(out, 'plinth', [0.06, -5.1, -27.45], [25.95, -1.37, -2.25], plinth);
  box(out, 'modern', [0.12, -1.37, -27.36], [26.2, 6.59, -11.2], metal);
  box(out, 'roof', [-0.17, 6.59, -27.56], [26.38, 6.93, -11.02], roof);
  const linkZ = -14.13;
  box(out, 'roof', [-0.1, 7.48, linkZ], [8.47, 7.81, -6.23], roof);
  glassWall(out, -0.04, 8.24, -1.15, 7.46, -27.49, -1, 7, detail, [0.24, 0.36, 0.37]);
  glassWall(out, 9.44, 25.8, -0.91, 1.69, -27.43, -1, 10, detail);
  if (detail > 0) {
    const x = 26.24;
    const pane = [
      [x, -1.17, -26.94],
      [x, -1.17, -12.0],
      [x, 6.42, -12.0],
      [x, 6.42, -26.94],
    ].reverse();
    quad(out, 'glass', pane, normalFor(...pane.slice(0, 3)), glass);
    if (detail === 2)
      for (let i = 0; i < 12; i++) {
        const z = -26.55 + i * 1.22;
        beam(out, 'steel', [x + 0.03, -1.11, z], [x + 0.03, 6.42, z], 0.07, 0.08, dark);
      }
  }
}

function build(out, detail) {
  frontWing(out, -1, detail);
  frontWing(out, 1, detail);
  entrance(out, detail);
  parkGallery(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
