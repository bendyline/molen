/** Low enclosed arena roof, concourse bays and Strand Road entry. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.61, metallic: 0.1 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.38, metallic: 0.1 },
};

const slate = [0.46, 0.53, 0.55];
const roof = [0.56, 0.623, 0.63];
const concrete = [0.52, 0.579, 0.586];
const ground = [0.53, 0.52, 0.49];
const blue = [0.238, 0.456, 0.56];
const deep = [0.135, 0.285, 0.376];
const window = [0.13, 0.225, 0.257];
const tau = 2 * Math.PI;
const tint = (color, amount) => color.map((value) => value * amount);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function edge(t, y, r = 0) {
  return [(53.2 + r) * Math.cos(t), y, (48.4 + r) * Math.sin(t)];
}

function cladding(out, bays, tier) {
  const step = -tau / bays;
  for (let bay = 0; bay < bays; bay++) {
    const a = bay * step;
    const b = a + step;
    const face = (slot, y0, y1, r0, r1, rgb) =>
      panel(out, slot, [edge(a, y0, r0), edge(b, y0, r0), edge(b, y1, r1), edge(a, y1, r1)], rgb);
    // Continue the low concrete wall down to the retained sloping terrain.
    face('wall', -7.2, 0.95, -2.13, -2.13, ground);
    face('wall', 0.95, 3.02, -2.13, -1.37, tint(blue, 0.72 + (bay % 4) * 0.049));
    face('glass', 3.02, 7.55, -1.37, -1.37, tint(window, 0.85 + (bay % 5) * 0.056));
    face('wall', 7.55, 9.01, -1.37, 0.37, blue);
    face('wall', 9.01, 12.65, 0.37, 0.37, tint(blue, 0.92 + (bay % 7) * 0.024));
    face('frame', 12.65, 13.05, 0.37, 0.58, deep);
    const trimFace = (angle, thetaWidth, y0, y1, radius, rgb) =>
      panel(
        out,
        'frame',
        [
          edge(angle + thetaWidth, y0, radius),
          edge(angle - thetaWidth, y0, radius),
          edge(angle - thetaWidth, y1, radius),
          edge(angle + thetaWidth, y1, radius),
        ],
        rgb,
      );
    trimFace(a, 0.011, 0.95, 12.8, 0.64, concrete);
    const depth = [
      [0.95, -2.13],
      [3.02, -1.37],
      [7.55, -1.37],
      [9.01, 0.37],
      [12.8, 0.37],
    ];
    for (const side of [-1, 1]) {
      const theta = a + side * 0.011;
      for (let row = 1; row < depth.length; row++) {
        const [y0, r0] = depth[row - 1];
        const [y1, r1] = depth[row];
        const points = [
          edge(theta, y0, r0),
          edge(theta, y0, 0.64),
          edge(theta, y1, 0.64),
          edge(theta, y1, r1),
        ];
        panel(out, 'frame', side === 1 ? points : points.reverse(), concrete);
      }
    }
    if (tier === 'master') {
      trimFace((a + b) / 2, 0.0018, 3.02, 7.48, -1.22, slate);
      face('frame', 5.13, 5.25, -1.21, -1.21, deep);
    }
  }
}

function entry(out, tier) {
  box(out, 'wall', [-11.5, -1.1, 47], [11.5, 0.51, 57.85], ground);
  box(out, 'glass', [-10.8, 0.5, 47.42], [10.8, 5.1, 48.42], window);
  box(out, 'frame', [-12.9, 4.95, 47.8], [12.9, 6.04, 59.11], blue);
  box(out, 'roof', [-12.84, 6.04, 48.1], [12.84, 6.27, 59.02], slate);
  for (const x of [-12, 12]) {
    box(out, 'frame', [x - 0.38, -1.1, 57.85], [x + 0.38, 5.02, 58.62], deep);
    box(out, 'wall', [x - 1.05, -1.1, 52.3], [x + 1.05, 2.88, 56.4], blue);
  }
  if (tier === 'skyline') return;
  for (const x of [-18.6, 18.6]) {
    for (let step = 0; step < 10; step++) {
      const z = 47.3 + 0.44 * step;
      box(out, 'wall', [x - 2.15, -1.1, z], [x + 2.15, (2.62 * (10 - step)) / 10, z + 0.44], concrete);
    }
    box(out, 'frame', [x - 2.27, -1.1, 47.1], [x - 2.09, 2.93, 51.71], deep);
    box(out, 'frame', [x + 2.09, -1.1, 47.1], [x + 2.27, 2.93, 51.71], deep);
  }
}

function arena(out, tier) {
  const bays = tier === 'master' ? 52 : tier === 'district' ? 30 : 18;
  cladding(out, bays, tier);
  profile(
    out,
    [
      [12.87, 54.5, 49.7, 'roof', slate],
      [13.13, 54.51, 49.71, 'roof', slate],
      [14.16, 49.23, 44.87, 'roof', roof],
      [15.45, 41.51, 38.83, 'roof', roof],
      [16.68, 32.22, 29.82, 'roof', roof],
      [17.27, 20.1, 18.7, 'roof', roof],
      [17.44, 9.13, 8.42, 'roof', roof],
      [17.48, 3, 2.75, 'roof', roof],
    ],
    bays,
  );
  entry(out, tier);
}

export const buildMaster = (out) => arena(out, 'master');
export const buildDistrict = (out) => arena(out, 'district');
export const buildSkyline = (out) => arena(out, 'skyline');
