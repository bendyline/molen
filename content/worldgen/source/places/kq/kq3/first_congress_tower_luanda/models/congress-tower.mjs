/** Stacked projecting cornices above the transparent Largo Lumeji base. */
import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.31 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.5 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
};

const white = rgb('e5e3d8');
const cream = rgb('d2cdbd');
const blue = rgb('425a66');
const publicGlass = rgb('68848a');
const dark = rgb('6d7674');
const shade = rgb('bab9ac');

function mass(out, slot, width, depth, y0, y1, tint, x = 0, z = 0) {
  loft(
    out,
    slot,
    [
      chamferedRectangle(x, y0, z, width, depth, 1.5),
      chamferedRectangle(x, y1, z, width, depth, 1.5),
    ],
    tint,
  );
}
function course(out, detail, level, y) {
  const cut = 1.55;
  const radius = 18.03;
  const k = detail.corners;
  const phase = 0.61 * level;
  const height = level % 6 === 4 ? 1.86 : 1.68;
  const inner = [],
    outer = [];
  const signs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  for (const [nx, nz] of signs) {
    const px = nz,
      pz = -nx;
    for (let j = 0; j < k; j++) {
      const t = j / (k - 1);
      const a = (t - 0.5) * 2 * (radius - cut);
      const bulge =
        (1 - Math.abs(2 * t - 1)) * (0.42 + 0.55 * Math.cos(phase + (nx + nz) * t * 4.6)) +
        0.45 * Math.sin(phase + (nx - nz) * Math.PI * t) * Math.sin(Math.PI * t);
      const r = radius + 0.63 + bulge;
      outer.push([nx * r + px * a, y, nz * r + pz * a]);
      const innerA = (a * (radius - 2.33 - cut)) / (radius - cut);
      inner.push([nx * (radius - 2.33) + px * innerA, y, nz * (radius - 2.33) + pz * innerA]);
    }
  }
  if (detail.simple) {
    loft(out, 'concrete', [outer, outer.map(([x, y, z]) => [x, y + height, z])], white, {
      cap: false,
    });
    return;
  }
  const high = outer.map(([x, y, z]) => [x, y + height, z]);
  loft(out, 'concrete', [outer, high], white, { cap: false });
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const top = [
      high[i],
      high[j],
      [inner[j][0], y + height, inner[j][2]],
      [inner[i][0], y + height, inner[i][2]],
    ];
    const bottom = [outer[j], outer[i], inner[i], inner[j]];
    quad(out, 'concrete', top, normalFor(...top.slice(0, 3)), cream);
    quad(out, 'concrete', bottom, normalFor(...bottom.slice(0, 3)), shade);
  }
}

export const glazedProfile = [
  [-16.45, -7.15],
  [-9.1, 9.75],
  [6.8, 13.1],
  [25.75, 24.4],
];
const back = -17.15;
// Ground controls follow the graded pavement from Rua do Cazuno to Largo Lumeji.
const stations = [-18, -9, 0, 9, 18, 26];
const grades = [
  [24.81, 23.95, 23.24, 23.21, 23.45, 23.75],
  [24.3, 23.5, 22.84, 22.62, 22.8, 23.07],
  [24.12, 23.32, 22.65, 22.15, 22.42, 22.76],
  [23.87, 23.13, 22.53, 22.14, 22.15, 22.56],
  [23.67, 23.01, 22.36, 22.08, 21.91, 22.03],
  [23.91, 23.13, 22.2, 21.77, 21.56, 21.52],
];
function interpolationBracket(p) {
  const x = Math.max(stations[0], Math.min(stations.at(-1), p));
  const i = stations.findIndex((s, j) => j < stations.length - 1 && x <= stations[j + 1]);
  return [i, (x - stations[i]) / (stations[i + 1] - stations[i])];
}
export function approachFloor(x, z) {
  const [i, u] = interpolationBracket(x),
    [j, v] = interpolationBracket(z);
  const a = grades[j][i] * (1 - u) + grades[j][i + 1] * u;
  const b = grades[j + 1][i] * (1 - u) + grades[j + 1][i + 1] * u;
  return a * (1 - v) + b * v - 22.2;
}
const bankTint = rgb('638490');
const opening = rgb('333a39');

function at([x, z], y) {
  return [x, y, z];
}
function interpolation(a, b, t) {
  return a.map((value, i) => value + (b[i] - value) * t);
}
function ledge(out, slot, a, b, y0, y1, color) {
  const points = [at(a, y0), at(b, y0), at(b, y1), at(a, y1)];
  quad(out, slot, points, normalFor(...points), color);
}
function colorGlazing(out, detail) {
  for (let i = 1; i < glazedProfile.length; i++) {
    const a = glazedProfile[i - 1],
      b = glazedProfile[i];
    const points = [[a[0], 12.22, back], at(a, 12.22), at(b, 12.22), [b[0], 12.22, back]];
    quad(out, 'roof', points, [0, 1, 0], shade);
  }
  const glassPath = [[-16.45, back], ...glazedProfile, [25.75, back]];
  for (let i = 1; i < glassPath.length; i++) {
    const a = glassPath[i - 1],
      b = glassPath[i];
    const floorA = approachFloor(...a),
      floorB = approachFloor(...b);
    const sill = i === 1 ? 3.95 : Math.min(floorA, floorB) + 0.08;
    const bottomA = i === 1 ? sill : floorA - 0.22,
      bottomB = i === 1 ? sill : floorB - 0.22;
    const pane = [at(a, bottomA), at(b, bottomB), at(b, 12.18), at(a, 12.18)];
    quad(out, 'glass', pane, normalFor(...pane), i === 1 ? bankTint : publicGlass);
    const tangent = [b[0] - a[0], b[1] - a[1]];
    const length = Math.hypot(...tangent);
    const normal = [-tangent[1] / length, tangent[0] / length];
    const forward = (p, distance) => p.map((v, k) => v + normal[k] * distance);
    if (i > 1 && i < glassPath.length - 1) {
      for (const story of [4.0, 8.11])
        ledge(out, 'trim', forward(a, 0.025), forward(b, 0.025), story, story + 0.17, shade);
    }
    if (!detail.fins) continue;
    const n = Math.ceil(length / (detail.fins >= 16 ? 1.08 : 1.95));
    for (let j = 0; j <= n; j++) {
      const [x, z] = forward(interpolation(a, b, j / n), 0.055);
      const y = i === 1 ? sill : approachFloor(x, z) + 0.04;
      box(out, 'trim', [x - 0.037, y, z - 0.037], [x + 0.037, 12.19, z + 0.037], shade);
    }
  }
  const opaqueReturn = [
    [-16.48, back],
    [-5.3, back],
    [8.1, back],
    [25.76, back],
  ];
  for (let i = 1; i < opaqueReturn.length; i++) {
    const a = opaqueReturn[i],
      b = opaqueReturn[i - 1];
    ledge(out, 'concrete', a, b, -1.0, 12.18, shade);
  }
  const rearPortal = [
    [-16.53, -15.8],
    [-16.53, -8.14],
  ];
  ledge(out, 'base', ...rearPortal, -1.25, 3.92, opening);
  ledge(out, 'concrete', rearPortal[0], rearPortal[1], 3.8, 4.14, shade);
  for (const z of [-15.95, -8.1]) {
    box(out, 'concrete', [-16.7, -1.15, z - 0.3], [-16.25, 4.02, z + 0.3], cream);
  }
  const vestibule = [
    [-0.5, 11.66],
    [4.85, 12.79],
  ];
  if (detail.fins) {
    ledge(out, 'trim', ...vestibule, 2.78, 2.94, shade);
    for (const t of [0, 0.24, 0.5, 0.76, 1]) {
      const [x, z] = interpolation(...vestibule, t);
      box(
        out,
        'trim',
        [x - 0.063, approachFloor(x, z) + 0.03, z - 0.04],
        [x + 0.063, 2.9, z + 0.1],
        shade,
      );
    }
  }
}
function entrance(out, detail) {
  colorGlazing(out, detail);
  mass(out, 'concrete', 37.55, 37.62, 12.12, 13.3, white);
  for (const [x, z] of [
    [15.35, -15.3],
    [15.35, -7.6],
    [15.35, 0.05],
    [15.35, 7.65],
    [15.35, 15.32],
    [7.68, 15.32],
    [0.02, 15.32],
    [-7.63, 15.32],
    [-15.29, 15.32],
    [-15.29, 7.65],
    [-15.29, 0.05],
    [-15.29, -7.6],
    [-15.29, -15.3],
    [-7.63, -15.3],
    [0.02, -15.3],
    [7.68, -15.3],
  ]) {
    if (detail.simple && Math.abs(x) < 12 && z < 8) continue;
    tube(
      out,
      'concrete',
      [x, approachFloor(x, z) - 0.24, z],
      [x, 12.36, z],
      0.7,
      white,
      detail.columns,
    );
    if (detail.fins > 15) {
      tube(out, 'concrete', [x, 12.0, z], [x, 12.35, z], 0.83, cream, detail.columns);
    }
  }
}
function build(out, detail) {
  entrance(out, detail);
  mass(out, 'glass', 31.96, 31.96, 13.0, 109.1, blue);
  for (let i = 0; i < detail.stories; i++) {
    const id = Math.round((i * 23) / (detail.stories - 1));
    const y = 13.1 + 4.134 * id;
    course(out, detail, id, y);
  }
  mass(out, 'roof', 32.03, 32.03, 108.92, 109.35, dark);
  for (const edge of [-15.88, 15.88]) {
    box(out, 'trim', [edge - 0.105, 109.3, -15.97], [edge + 0.105, 110, 15.97], shade);
    box(out, 'trim', [-15.97, 109.3, edge - 0.105], [15.97, 110, edge + 0.105], shade);
  }
  if (detail.stories < 8) return;
  for (const side of [-1, 1]) {
    for (let i = 0; i < detail.fins; i++) {
      const a = -14.69 + (29.38 * i) / (detail.fins - 1);
      const b = side * 16.01;
      box(out, 'trim', [a - 0.043, 13.87, b - 0.06], [a + 0.043, 107.85, b + 0.06], dark);
      box(out, 'trim', [b - 0.06, 13.87, a - 0.043], [b + 0.06, 107.85, a + 0.043], dark);
    }
  }
}

export const buildSkyline = (out) =>
  build(out, { stories: 12, corners: 4, columns: 5, fins: 0, simple: true });
export const buildDistrict = (out) => build(out, { stories: 12, corners: 6, columns: 8, fins: 8 });
export const buildStreet = (out) => build(out, { stories: 19, corners: 7, columns: 12, fins: 12 });
export const buildCloseup = (out) => build(out, { stories: 24, corners: 9, columns: 16, fins: 17 });
