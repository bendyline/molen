/** Public exterior: southwest terminal precinct, southern processor and three passenger piers. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  pale: { graph: 'metal_painted', slot: 'wall', roughness: 0.72, metallic: 0.08 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.78, metallic: 0.12 },
  grid: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.17 },
};

const aluminum = [0.75, 0.779, 0.765];
const white = [0.88, 0.887, 0.835];
const roof = [0.752, 0.785, 0.76];
const foundation = [0.525, 0.548, 0.536];
const glass = [0.225, 0.351, 0.392];
const darkGlass = [0.178, 0.275, 0.31];
const frame = [0.565, 0.621, 0.62];
const tint = (color, scale) => color.map((channel) => channel * scale);

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(points[0], points[1], points[2]), color);
}

function panelRoof(out, x0, x1, z0, z1, y0, y1, thickness, color) {
  const a = [x0, y0, z1],
    b = [x1, y0, z1],
    c = [x1, y1, z0],
    d = [x0, y1, z0];
  const below = ([x, y, z]) => [x, y - thickness, z];
  face(out, 'roof', [a, b, c, d], color);
  face(out, 'roof', [d, c, b, a].map(below), tint(color, 0.78));
  face(out, 'pale', [below(a), below(b), b, a], white);
  face(out, 'pale', [below(c), below(d), d, c], white);
  face(out, 'pale', [below(d), below(a), a, d], white);
  face(out, 'pale', [below(b), below(c), c, b], white);
}

function processor(out, tier) {
  const skyline = tier === 'skyline';
  const bays = tier === 'master' ? 44 : 22;
  box(out, 'base', [-144, 0, -58], [144, 4.3, 68], foundation);
  box(out, 'glass', [-143.9, 4.3, -57.8], [143.9, 22.3, 67.9], glass);
  box(out, 'pale', [-159, 22.2, -68], [161, 24.4, 75.4], aluminum);
  panelRoof(out, -162, 164, -71, 88, 25.4, 24.2, 0.86, white);
  box(out, 'pale', [-145, 7.1, 66.7], [145, 8.85, 69.1], aluminum);
  box(out, 'pale', [-145, 10.15, 67.3], [145, 10.68, 69.3], white);
  for (const x of [-118, -88, -57, -26, 26, 57, 88, 118]) {
    box(out, 'base', [x - 0.8, 0, 77.2], [x + 0.8, 9.1, 78.8], foundation);
  }
  box(out, 'base', [-150, 8.98, 68.7], [150, 9.74, 87.8], foundation);
  if (skyline) return;
  for (let i = 0; i < bays; i++) {
    const x = -144 + (i * 288) / bays;
    const edge = x + 288 / bays;
    const color = tint(i % 11 >= 7 ? darkGlass : glass, 0.89 + (i % 6) * 0.039);
    face(
      out,
      'glass',
      [
        [x, 10.72, 68.03],
        [edge, 10.72, 68.03],
        [edge, 22.3, 68.03],
        [x, 22.3, 68.03],
      ],
      color,
    );
    box(out, 'grid', [x - 0.085, 10.65, 67.9], [x + 0.085, 22.5, 68.24], frame);
    if (i % 3 === 1) box(out, 'pale', [x + 1.2, 4.6, 68.13], [edge - 1.2, 6.9, 68.31], aluminum);
  }
  for (const y of [12.9, 15.4, 17.9, 20.4]) {
    box(out, 'grid', [-144, y, 68], [144, y + 0.095, 68.26], frame);
  }
  for (const x of [-68, -18, 40]) {
    for (let i = 0; i < 7; i++) {
      const z = -46 + 13 * i;
      box(out, 'glass', [x, 25.21 - i * 0.02, z], [x + 7.2, 25.75 - i * 0.02, z + 7.5], glass);
    }
  }
}

function pier(out, bounds, height, axis, tier) {
  const [x0, x1, z0, z1] = bounds;
  box(out, 'base', [x0, 0, z0], [x1, 4.6, z1], foundation);
  const corners = [
    [x0, 4.6, z1],
    [x1, 4.6, z1],
    [x1, 4.6, z0],
    [x0, 4.6, z0],
  ];
  const ceiling = corners.map(([x, y, z], i) => [x, height - (i < 2 ? 0.89 : 2.19), z]);
  for (let i = 0; i < corners.length; i++) {
    const next = (i + 1) % corners.length;
    face(out, 'glass', [corners[i], corners[next], ceiling[next], ceiling[i]], glass);
  }
  box(out, 'pale', [x0 - 0.2, 8.8, z0 - 0.2], [x1 + 0.2, 9.5, z1 + 0.2], aluminum);
  panelRoof(out, x0 - 2.1, x1 + 2.1, z0 - 2, z1 + 2, height, height - 1.4, 0.84, roof);
  if (tier === 'skyline') return;
  const lo = axis === 'x' ? x0 : z0;
  const hi = axis === 'x' ? x1 : z1;
  const stride = tier === 'master' ? 8 : 17;
  for (let station = lo + stride; station < hi; station += stride) {
    const y = height - 2.24;
    if (axis === 'x') {
      for (const z of [z0, z1])
        box(out, 'grid', [station - 0.09, 4.65, z - 0.18], [station + 0.09, y, z + 0.18], frame);
    } else {
      for (const x of [x0, x1])
        box(out, 'grid', [x - 0.18, 4.65, station - 0.09], [x + 0.18, y, station + 0.09], frame);
    }
  }
}

function bridge(out, x, z, vx, vz, tier) {
  const offset = tier === 'master' ? 11 : 9;
  const width = 2.12;
  const step = 4.4;
  const location = ([cross, y, along]) => [
    x - vz * cross + vx * along,
    y,
    z + vx * cross + vz * along,
  ];
  const sizes = [
    [-width, 7.85, 0],
    [-width, 7.85, offset],
    [width, 7.85, offset],
    [width, 7.85, 0],
  ];
  const top = sizes.map(([cross, y, along]) => [cross, y + 3.1, along]);
  face(out, 'pale', [...top].reverse().map(location), aluminum);
  face(out, 'pale', sizes.map(location), foundation);
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ]) {
    face(out, 'glass', [sizes[b], sizes[a], top[a], top[b]].map(location), tint(glass, 1.12));
  }
  const center = location([0, 0, offset - step]);
  box(
    out,
    'base',
    [center[0] - 0.45, 0, center[2] - 0.45],
    [center[0] + 0.45, 7.86, center[2] + 0.45],
    foundation,
  );
  if (tier === 'master') {
    const a = location([0, 9.01, offset]);
    const b = [a[0] + vx * 12 + vz * 8, a[1] - 1.08, a[2] + vz * 12 - vx * 8];
    tube(out, 'pale', a, b, 1.44, aluminum, 4);
    box(out, 'base', [b[0] - 0.44, 0, b[2] - 0.44], [b[0] + 0.44, 6.9, b[2] + 0.44], foundation);
  }
}

function terminal(out, tier) {
  processor(out, tier);
  pier(out, [-334, -128, -94, -45], 18.6, 'x', tier);
  pier(out, [120, 331, -94, -45], 17.5, 'x', tier);
  pier(out, [-334, -282, -55, 106], 16.7, 'z', tier);
  pier(out, [279, 331, -55, 101], 16.9, 'z', tier);
  pier(out, [-27, 30, -361, -50], 19.6, 'z', tier);
  const step = tier === 'master' ? 34 : tier === 'district' ? 61 : 125;
  for (let z = -333; z < -94; z += step) {
    bridge(out, -26.8, z, -1, 0, tier);
    bridge(out, 29.8, z + 7, 1, 0, tier);
  }
  for (let x = 151; x < 278; x += step) {
    bridge(out, x, -93.8, 0, -1, tier);
    bridge(out, -x - 6, -93.8, 0, -1, tier);
  }
  for (let z = -19; z < 105; z += step) {
    bridge(out, -333.8, z, -1, 0, tier);
    bridge(out, 330.8, z - 5, 1, 0, tier);
  }
}

export const buildMaster = (out) => terminal(out, 'master');
export const buildDistrict = (out) => terminal(out, 'district');
export const buildSkyline = (out) => terminal(out, 'skyline');
