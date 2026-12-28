/** Tokyo Big Sight's Conference Tower, reconstructed from exterior photographs and venue data. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { pedestrianDeck } from './station-deck.mjs';

export const towerSurfaces = {
  shell: { slot: 'wall', graph: 'metal_stainless', roughness: 0.43, metallic: 0.52 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.52, metallic: 0.22 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'blue-grey curtain wall',
    roughness: 0.3,
    metallic: 0.22,
  },
};

const titanium = [0.53, 0.48, 0.414];
const titaniumSeam = [0.30, 0.273, 0.253];
const rim = [0.58, 0.53, 0.46];
const concrete = [0.55, 0.53, 0.48];
const paving = [0.65, 0.62, 0.55];
const roof = [0.38, 0.4, 0.37];
const glass = [0.2, 0.282, 0.348];
const frame = [0.31, 0.35, 0.34];
const brightFrame = [0.53, 0.56, 0.53];
const padPaint = [0.8, 0.82, 0.76];
const pierOffset = 24.5;
const crownHalfWidth = 23.9;
const crownHeight = 53;
export const footingBottom = -0.75;

function square(x, z, half, y) {
  return [
    [x - half, y, z + half],
    [x + half, y, z + half],
    [x + half, y, z - half],
    [x - half, y, z - half],
  ];
}

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

/** Fine inset titanium panels over a continuous slope. The seam stays legible in closer views. */
function skin(out, x, z, sides, detailed) {
  const neck = square(x, z, 4.7, 30.6);
  const edge = square(x, z, crownHalfWidth, crownHeight - 0.48);
  for (let side = 0; side < 4; side++) {
    const next = (side + 1) % 4;
    const a = neck[side];
    const b = neck[next];
    const c = edge[next];
    const d = edge[side];
    const normal = normalFor(a, b, c);
    quad(out, 'shell', [a, b, c, d], normal, detailed ? titaniumSeam : titanium);
    if (!detailed) continue;
    const point = (u, v) =>
      a.map((value, axis) => {
        const lower = value + (b[axis] - value) * u;
        const upper = d[axis] + (c[axis] - d[axis]) * u;
        return lower + (upper - lower) * v + normal[axis] * 0.018;
      });
    const rows = 12;
    for (let row = 0; row < rows; row++) {
      const v0 = (row + 0.014) / rows;
      const v1 = (row + 0.986) / rows;
      for (let col = 0; col < sides; col++) {
        const u0 = (col + 0.015) / sides;
        const u1 = (col + 0.985) / sides;
        const shade = 0.94 + ((col * 13 + row * 17 + side * 7) % 11) * 0.007;
        quad(
          out,
          'shell',
          [point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1)],
          normal,
          titanium.map((value) => value * shade),
        );
      }
    }
  }
  // A continuous narrow coping leaves the flat square profile intact through every LOD.
  loft(out, 'frame', [edge, square(x, z, crownHalfWidth, crownHeight)], rim, { cap: false });
  const roofHalfWidth = crownHalfWidth - 0.05;
  box(out, 'roof', [x - roofHalfWidth, 52.65, z - roofHalfWidth],
    [x + roofHalfWidth, 52.94, z + roofHalfWidth], roof);
  box(out, 'paving', [x - 4.7, 52.94, z - 4.7], [x + 4.7, 57.7, z + 4.7], concrete);
  box(out, 'frame', [x - 4.9, 57.7, z - 4.9], [x + 4.9, 58, z + 4.9], brightFrame);
  if (!detailed) return;
  for (const side of [-1, 1]) {
    const ridge = side * 21.25;
    box(out, 'frame', [x + ridge - 0.11, 52.94, z - 23], [x + ridge + 0.11, 53, z + 23], rim);
    box(out, 'frame', [x - 22.9, 52.94, z + ridge - 0.11], [x + 22.9, 53, z + ridge + 0.11], rim);
  }
}

function pier(out, x, z, segments, detailed) {
  const ring = (y, rx, rz) => radialRing(y, rx, rz, segments, [x, z], Math.PI / segments);
  loft(out, 'concrete', [ring(footingBottom, 5.7, 6.3), ring(7.1, 5.7, 6.3)], concrete);
  loft(out, 'frame', [ring(7.1, 5.25, 6), ring(9.1, 5.25, 6)], brightFrame);
  loft(out, 'glass', [ring(9.1, 5.15, 5.85), ring(27.3, 5.15, 5.85)], glass);
  loft(out, 'frame', [ring(27.3, 5.25, 6), ring(30.7, 5.15, 5.15)], brightFrame);
  if (!detailed) return;
  for (const y of [10, 14.1, 18.2, 22.3, 26.4])
    loft(out, 'frame', [ring(y, 5.2, 5.9), ring(y + 0.13, 5.2, 5.9)], brightFrame, { cap: false });
  // Mullions are shallow strips on the cylindrical glazed exterior.
  for (let i = 0; i < segments; i += 2) {
    const t = (Math.PI * (1 - 2 * i)) / segments;
    const at = (offset, y) => [x + 5.17 * Math.cos(t + offset), y, z + 5.87 * Math.sin(t + offset)];
    face(
      out,
      'frame',
      [at(0.017, 9.1), at(-0.017, 9.1), at(-0.017, 27.3), at(0.017, 27.3)],
      brightFrame,
    );
  }
}

function glazedBox(out, x0, x1, y0, y1, z0, z1, detailed) {
  box(out, 'glass', [x0, y0, z0], [x1, y1, z1], glass);
  if (!detailed) return;
  const floor = (y0 + y1) / 2;
  box(
    out,
    'frame',
    [x0 - 0.08, floor - 0.13, z0 - 0.08],
    [x1 + 0.08, floor + 0.13, z1 + 0.08],
    frame,
  );
  for (let x = x0 + 1.6; x < x1 - 1; x += 1.6) {
    const front = z1 + 0.025;
    const rear = z0 - 0.025;
    quad(
      out,
      'frame',
      [
        [x - 0.056, y0, front],
        [x + 0.056, y0, front],
        [x + 0.056, y1, front],
        [x - 0.056, y1, front],
      ],
      [0, 0, 1],
      frame,
    );
    quad(
      out,
      'frame',
      [
        [x + 0.056, y0, rear],
        [x - 0.056, y0, rear],
        [x - 0.056, y1, rear],
        [x + 0.056, y1, rear],
      ],
      [0, 0, -1],
      frame,
    );
  }
  for (let z = z0 + 1.6; z < z1 - 1; z += 1.6) {
    const left = x0 - 0.025;
    const right = x1 + 0.025;
    quad(
      out,
      'frame',
      [
        [left, y0, z - 0.056],
        [left, y0, z + 0.056],
        [left, y1, z + 0.056],
        [left, y1, z - 0.056],
      ],
      [-1, 0, 0],
      frame,
    );
    quad(
      out,
      'frame',
      [
        [right, y0, z + 0.056],
        [right, y0, z - 0.056],
        [right, y1, z - 0.056],
        [right, y1, z + 0.056],
      ],
      [1, 0, 0],
      frame,
    );
  }
}

function podium(out, detail) {
  // Two plazas wrap the columns. The entrance and escalator canopy leave the tall bays open.
  box(out, 'concrete', [-43.5, footingBottom, -40.5], [43.5, 5.65, 35], concrete);
  box(out, 'paving', [-44.5, 5.65, -41], [44.5, 6.05, 35.5], paving);
  box(out, 'concrete', [-16, footingBottom, 35], [16, 2.6, 41], concrete);
  glazedBox(out, -23.7, 23.7, 6.05, 13.7, -15.7, 14.3, detail === 'master');
  glazedBox(out, -26.1, 25.1, 0.2, 5.2, -41.1, -40.6, detail === 'master');
  box(out, 'frame', [-24.5, 13.7, -16.1], [24.5, 14.25, 15.1], brightFrame);
  box(out, 'frame', [-14.3, 11.7, 14.3], [14.3, 12.38, 35.5], brightFrame);
  for (const x of [-13.45, 13.45])
    box(out, 'frame', [x - 0.21, 6.05, 33.65], [x + 0.21, 11.7, 34.08], frame);

  if (detail !== 'skyline') {
    // The projecting metal rim and its V-braces frame the entrance from the public deck.
    box(out, 'frame', [-16.4, 12.34, 32.2], [16.4, 12.78, 36.4], brightFrame);
    for (const side of [-1,1]) {
      for (const direction of [-1,1]) {
        beam(out, 'frame', [side*13.45, 9.3, 33.88],
          [side*13.45+direction*2.8, 12.48, 35.7], 0.23, 0.28, brightFrame);
      }
    }
  }
  pedestrianDeck(out, detail);
}

function tower(out, detail) {
  const segments = detail === 'master' ? 20 : detail === 'district' ? 12 : 8;
  for (const x of [-pierOffset, pierOffset]) {
    for (const z of [-pierOffset, pierOffset]) {
      pier(out, x, z, segments, detail === 'master');
      skin(out, x, z, 11, detail === 'master');
    }
  }
  // Recess the inter-pyramid connectors below the four roof edges.
  const details = detail === 'master';
  for (const z of [-pierOffset, pierOffset])
    glazedBox(out, -7.3, 7.3, 43.5, 52.5, z - 12, z + 12, details);
  for (const x of [-pierOffset, pierOffset])
    glazedBox(out, x - 10, x + 10, 43.5, 52.5, -7.3, 7.3, details);
  box(out, 'roof', [-12.5, 43.1, -12.5], [12.5, 54.25, 12.5], roof);
  box(out, 'paving', [-14.7, 53.25, -14.7], [14.7, 55, 14.7], concrete);
  box(out, 'roof', [-11.2, 55, -11.2], [11.2, 55.04, 11.2], [0.29, 0.48, 0.4]);
  for (const x of [-3.4, 3.4])
    box(out, 'paving', [x - 0.42, 55.04, -4.8], [x + 0.42, 55.055, 4.8], padPaint);
  box(out, 'paving', [-3.4, 55.04, -0.42], [3.4, 55.055, 0.42], padPaint);
  podium(out, detail);
}

export const buildConferenceTower = (out) => tower(out, 'master');
export const buildSkyline = (out) => tower(out, 'skyline');
export const buildDistrict = (out) => tower(out, 'district');
