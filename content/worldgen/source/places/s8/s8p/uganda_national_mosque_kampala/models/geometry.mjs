import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.91, metallic: 0 },
  trim: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.88, metallic: 0 },
  dome: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.74, metallic: 0.23 },
  window: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.49,
    metallic: 0.1,
    name: 'Recessed cool mosque glazing',
  },
};

const wall = [0.85, 0.79, 0.67];
const light = [0.9, 0.85, 0.74];
const earth = [0.67, 0.64, 0.54];
const trim = [0.65, 0.57, 0.45];
const shadow = [0.28, 0.34, 0.34];
const gold = [0.65, 0.53, 0.34];
const goldLight = [0.74, 0.61, 0.4];
const darkGold = [0.55, 0.45, 0.31];

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function pointsFor(x, y, width, height, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const a = (Math.PI * (count - i)) / count;
    return [x + (width / 2) * Math.cos(a), y + height * Math.sin(a)];
  });
}

function archWindow(out, x, y, width, height, z, dir, detail) {
  const spring = y + height * 0.56;
  const shape = [
    [x - width * 0.5, y],
    [x + width * 0.5, y],
    ...pointsFor(x, spring, width, height * 0.44, detail ? 9 : 5).reverse(),
  ];
  const point = ([a, b]) =>
    dir === 0 ? [a, b, z] : dir === 1 ? [z, b, -a] : dir === 2 ? [-a, b, -z] : [-z, b, a];
  const polygon = shape.map(point);
  out.addConvexPolygon(
    'window',
    'palette:#ffffff',
    polygon,
    normalFor(...polygon.slice(0, 3)),
    (p) => [p[0] + p[2], p[1]],
    shadow,
  );
}

function arcade(out, detail) {
  const front = 29.59;
  const rear = 24.1;
  const top = 17.2;
  for (const [left, right] of [
    [-24.6, -22.35],
    [-15.65, -5.65],
    [5.65, 15.65],
    [22.35, 24.6],
  ]) {
    box(out, 'wall', [left, 2.95, rear], [right, top, front], wall);
  }
  for (const [x, width, spring, rise] of [
    [-19, 6.7, 9.55, 3.35],
    [0, 11.3, 9.75, 5.1],
    [19, 6.7, 9.55, 3.35],
  ]) {
    const coords = pointsFor(x, spring, width, rise, detail ? 12 : 5);
    const p = ([x, y], z) => [x, y, z];
    for (let i = 0; i < coords.length - 1; i++) {
      const [a, b] = [coords[i], coords[i + 1]];
      face(out, 'wall', [p(a, front), p(b, front), [b[0], top, front], [a[0], top, front]], wall);
      face(out, 'trim', [p(b, front), p(a, front), p(a, rear), p(b, rear)], trim);
      if (detail) {
        const rim = ([u, v]) => [x + (u - x) * 1.07, v + 0.37];
        face(
          out,
          'trim',
          [
            p(a, front + 0.018),
            p(b, front + 0.018),
            p(rim(b), front + 0.018),
            p(rim(a), front + 0.018),
          ],
          light,
        );
      }
    }
    if (detail)
      for (const side of [-1, 1]) {
        const edge = x + (side * width) / 2;
        box(
          out,
          'trim',
          [edge - 0.21, 2.95, front - 0.17],
          [edge + 0.21, spring, front + 0.036],
          light,
        );
      }
    archWindow(out, x, 2.98, width * 0.72, rise + 2.61, 24.14, 0, detail);
  }
  box(out, 'trim', [-24.93, 16.78, 29.32], [24.93, 17.48, 30.04], light);
}

function domedRoof(out, x, z, y, r, rise, detail) {
  const n = detail === 2 ? 24 : detail === 1 ? 16 : 7;
  const layers = [
    [y, r * 0.9, r * 0.9, 'trim', trim],
    [y + 1.42, r * 0.91, r * 0.91, 'wall', wall],
    [y + 2.01, r, r, 'trim', light],
    [y + 2.42, r, r, 'dome', gold],
    [y + 2.54 + rise * 0.22, r * 0.98, r * 0.98, 'dome', gold],
    [y + 2.54 + rise * 0.46, r * 0.86, r * 0.86, 'dome', goldLight],
    [y + 2.54 + rise * 0.68, r * 0.64, r * 0.64, 'dome', gold],
    [y + 2.54 + rise * 0.86, r * 0.37, r * 0.37, 'dome', goldLight],
    [y + 2.54 + rise, r * 0.1, r * 0.1, 'dome', gold],
    [y + 2.97 + rise, r * 0.044, r * 0.044, 'dome', darkGold],
  ];
  const selected = detail ? layers : [0, 3, 6, 9].map((i) => layers[i]);
  profile(out, selected, n, [x, z]);
}

function prayerHall(out, detail) {
  box(out, 'stone', [-47.5, 0, -38.75], [42.55, 0.7, 39.6], earth);
  box(out, 'stone', [-32.4, 0.66, -30.2], [32.4, 2.98, 32.2], earth);
  box(out, 'wall', [-29.65, 2.93, -27.7], [29.65, 16.71, 24.09], wall);
  box(out, 'wall', [-24.65, 16.47, -24.8], [24.65, 20.53, 20.9], light);
  if (detail) box(out, 'trim', [-29.95, 15.93, -28.02], [29.95, 16.34, 24.49], trim);
  box(out, 'trim', [-30.23, 16.5, -28.2], [30.23, 17.05, 24.67], light);
  box(out, 'trim', [-25, 20.18, -25.3], [25, 21.14, 21.29], light);
  box(out, 'wall', [-14.83, 20.8, -15.52], [14.83, 23.88, 13.3], wall);
  box(out, 'trim', [-15.16, 23.4, -15.81], [15.16, 23.95, 13.64], light);
  arcade(out, detail);
  const stairCount = detail ? 12 : 4;
  for (let i = 0; i < stairCount; i++) {
    const front = 39.65 - (i * 8.15) / stairCount;
    const top = 0.7 + (2.27 * (i + 1)) / stairCount;
    box(out, 'stone', [-25.6, 0.67, 31.0], [25.6, top, front], earth);
  }
  for (const x of [-26.4, 26.4]) {
    const ledge = [
      [x - 0.48, 1.18, 39.4],
      [x + 0.48, 1.18, 39.4],
      [x + 0.48, 3.48, 31.17],
      [x - 0.48, 3.48, 31.17],
    ];
    face(out, 'wall', ledge, light);
    for (const side of [-1, 1]) {
      const edge = x + 0.48 * side;
      const points = [
        [edge, 0.69, 39.4],
        [edge, 1.18, 39.4],
        [edge, 3.48, 31.17],
        [edge, 0.69, 31.17],
      ];
      face(out, 'wall', side > 0 ? points.reverse() : points, wall);
    }
    face(
      out,
      'wall',
      [
        [x - 0.48, 0.69, 39.4],
        [x + 0.48, 0.69, 39.4],
        [x + 0.48, 1.18, 39.4],
        [x - 0.48, 1.18, 39.4],
      ],
      wall,
    );
    face(
      out,
      'wall',
      [
        [x + 0.48, 0.69, 31.17],
        [x - 0.48, 0.69, 31.17],
        [x - 0.48, 3.48, 31.17],
        [x + 0.48, 3.48, 31.17],
      ],
      wall,
    );
  }
  for (const dir of [1, 2, 3]) {
    const slots = detail
      ? [-23, -17.25, -11.5, -5.75, 0, 5.75, 11.5, 17.25, 23]
      : [-19.5, -6.5, 6.5, 19.5];
    for (const x of slots) {
      const z = dir === 2 ? 27.72 : 29.67;
      archWindow(out, x, 5.55, 2.76, 6.9, z, dir, detail);
      if (detail) {
        const p =
          dir === 1
            ? [z + 0.034, 5.33, -x]
            : dir === 2
              ? [-x, 5.33, -z - 0.034]
              : [-z - 0.034, 5.33, x];
        const [a, b, c] = p;
        const d = dir === 2 ? [1.52, 0.16, 0.14] : [0.14, 0.16, 1.52];
        box(out, 'trim', [a - d[0], b - d[1], c - d[2]], [a + d[0], b + d[1], c + d[2]], light);
      }
    }
  }
  domedRoof(out, 0, -1.8, 23.93, 12.55, 10.07, detail);
  for (const x of [-19.1, 19.1])
    for (const z of [-18.25, 13.9]) domedRoof(out, x, z, 21.14, 4.57, 3.58, detail);
}

function minaret(out, detail) {
  const center = [-39.5, 2.32];
  const [x, z] = center;
  box(out, 'stone', [x - 4.4, 0, z - 4.4], [x + 4.4, 1.23, z + 4.4], earth);
  box(out, 'wall', [x - 3.12, 1.2, z - 3.12], [x + 3.12, 7.32, z + 3.12], wall);
  const layers = [
    [7.08, 2.67, 2.67, 'wall', wall],
    [7.74, 2.75, 2.75, 'trim', light],
    [8.39, 2.13, 2.13, 'trim', trim],
    [15.7, 1.95, 1.95, 'wall', wall],
    [16.23, 2.44, 2.44, 'trim', light],
    [16.81, 2.56, 2.56, 'trim', trim],
    [17.61, 2.43, 2.43, 'wall', light],
    [18.2, 1.8, 1.8, 'trim', trim],
    [32.35, 1.67, 1.67, 'wall', wall],
    [33.16, 2.43, 2.43, 'trim', light],
    [33.83, 2.56, 2.56, 'trim', trim],
    [34.77, 2.5, 2.5, 'wall', light],
    [35.44, 1.47, 1.47, 'trim', trim],
    [42.81, 1.44, 1.44, 'wall', wall],
    [43.3, 1.78, 1.78, 'trim', light],
    [44.04, 1.48, 1.48, 'trim', trim],
    [47.79, 0.49, 0.49, 'dome', gold],
    [49.68, 0.12, 0.12, 'dome', darkGold],
    [50.5, 0.045, 0.045, 'dome', darkGold],
  ];
  const select = detail ? layers : [0, 2, 3, 5, 7, 8, 10, 12, 14, 16, 18].map((i) => layers[i]);
  profile(out, select, [7, 12, 20][detail], center);
  if (detail)
    for (const y of [11.35, 21.07, 28.92, 38.76]) {
      archWindow(out, x, y, 0.55, 2.32, z + (y > 35 ? 1.53 : y > 17 ? 1.86 : 2.06), 0, detail);
    }
}

function build(out, detail) {
  prayerHall(out, detail);
  minaret(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
