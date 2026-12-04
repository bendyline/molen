import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  screen: { graph: 'metal_perforated_square', slot: 'wall', roughness: 0.63, metallic: 0.23 },
  back: { graph: 'concrete_panel', slot: 'wall', roughness: 0.79, metallic: 0 },
  stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.66, metallic: 0.24 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.14 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed foyer glazing',
    roughness: 0.29,
    metallic: 0.19,
    slot: 'window',
  },
};

const silver = [0.81, 0.79, 0.72],
  pale = [0.85, 0.82, 0.75],
  stone = [0.52, 0.48, 0.42];
const russet = [0.58, 0.27, 0.19],
  glass = [0.19, 0.3, 0.31],
  shade = [0.39, 0.34, 0.29];
const cases = [
  { center: [-46, -2], width: 25, depth: 29, height: 29, tilt: 5 },
  { center: [-23, -17], width: 24, depth: 23, height: 35, tilt: -3 },
  { center: [19, -18], width: 28, depth: 24, height: 35, tilt: 2 },
  { center: [46, 2], width: 22, depth: 27, height: 30, tilt: -5 },
];

function patch(out, slot, quadPoints, intent, color) {
  const normal = normalFor(...quadPoints.slice(0, 3));
  const order =
    normal.reduce((sum, v, i) => sum + v * intent[i], 0) > 0 ? quadPoints : quadPoints.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}

function shell(out, { center, width, depth, height, tilt }, n, detail) {
  const [cx, cz] = center;
  function point(theta, y, top) {
    const a = Math.cos(theta),
      b = Math.sin(theta);
    const corner = Math.sin(theta * 2 + 0.3);
    const scale = top ? 0.94 + 0.11 * corner : 0.95;
    return [
      cx + width * a * scale + (top ? tilt : 0),
      y,
      cz + depth * b * scale + (top ? 1.25 : 0),
    ];
  }
  function rim(t) {
    return point(t, height + 2.5 * Math.sin(t - 0.37) + 1.25 * Math.cos(2 * t), true);
  }
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n,
      m = (a + b) / 2;
    const p = point(a, 1.1, false),
      q = point(b, 1.1, false),
      r = rim(a),
      s = rim(b);
    const outward = [Math.cos(m), 0, Math.sin(m)];
    const front = Math.sin(m) > -0.29;
    patch(out, front ? 'screen' : 'back', [p, q, s, r], outward, front ? silver : shade);
    if (front) {
      const inset = [p, q, s, r].map((v) => v.map((value, k) => value - outward[k] * 0.68));
      patch(out, 'back', inset, outward, [0.59, 0.58, 0.54]);
    }
    const target = [cx + tilt * 0.6, height - 1.55, cz];
    const normal = normalFor(r, s, target);
    const tri = normal[1] > 0 ? [r, s, target] : [s, r, target];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      tri,
      normalFor(...tri),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      pale,
    );
    if (detail > 1 && front) {
      const move = (v) => v.map((value, k) => value + outward[k] * 0.08);
      tube(out, 'frame', move(p), move(r), 0.038, pale, 4);
    }
  }
}

function theatre(out, detail) {
  box(out, 'stone', [-68.7, 0, -42.85], [69.2, 0.93, 33.7], stone);
  for (const volume of cases) shell(out, volume, detail > 1 ? 40 : detail === 1 ? 20 : 10, detail);
  box(out, 'back', [-23.5, 1.0, -15.4], [27.35, 23.6, 14.9], russet);
  box(out, 'glass', [-21, 3.6, 15], [25, 21.4, 15.47], glass);
  box(out, 'frame', [-20.9, 3.1, 15.31], [24.8, 3.64, 16.6], shade);
  box(out, 'roof', [-26.7, 23.6, -3], [28.66, 24.28, 29.6], pale);
  box(out, 'back', [-25.9, 22.53, 0], [27.73, 23.58, 29.1], russet);
  box(out, 'stone', [-26.8, 0, 31.55], [28.9, 0.41, 34.65], stone);
  if (detail) {
    for (let i = 0; i <= (detail > 1 ? 24 : 10); i++) {
      const x = -20.85 + (i * 45.7) / (detail > 1 ? 24 : 10);
      tube(out, 'frame', [x, 3.62, 15.51], [x, 21.45, 15.51], 0.07, shade, 4);
      if (detail > 1 && i % 2 === 0)
        tube(out, 'frame', [x, 22.54, 29.01], [x, 22.54, 8.25], 0.12, shade, 4);
    }
    for (const y of [8.5, 13.5, 18.5])
      tube(out, 'frame', [-20.85, y, 15.54], [24.85, y, 15.54], 0.066, shade, 4);
  }
}

export const buildSkyline = (out) => theatre(out, 0);
export const buildDistrict = (out) => theatre(out, 1);
export const buildMaster = (out) => theatre(out, 2);
