import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'concrete_panel', slot: 'wall', metallic: 0, roughness: 0.81 },
  limestone: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.87 },
  canopy: { graph: 'metal_stainless_beadblasted', slot: 'roof', metallic: 0.35, roughness: 0.54 },
  frame: { graph: 'metal_bronze_cast', slot: 'trim', metallic: 0.53, roughness: 0.57 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'warm blue-gray glazing',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.26,
  },
};

const stone = [0.69, 0.62, 0.49];
const plaster = [0.72, 0.7, 0.62];
const warm = [0.78, 0.74, 0.63];
const bronze = [0.44, 0.33, 0.19];
const glass = [0.22, 0.35, 0.39];
const ribbon = [0.32, 0.4, 0.41];
const edge = [
  [-16.5, -53, 15.4],
  [12.5, -53, 14.7],
  [22.5, -38, 15.9],
  [25.5, -15, 19.0],
  [25.2, 10, 24.6],
  [19.8, 25, 27.5],
  [10.8, 36.4, 30.5],
  [0, 45.6, 34.2],
  [-9.9, 34.2, 30.3],
  [-21.4, 21.2, 25.2],
  [-24.8, 3, 21.8],
  [-24.2, -17, 19.7],
  [-21.4, -37.6, 17.6],
];
const low = ([x, z]) => [x * 0.85, 1.55, z * 0.89];
const high = ([x, z, h]) => [x, h, z];
const overhang = ([x, z, h]) => [x * 1.102, h + 0.28, z * 1.053];
const blend = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);

function panel(out, slot, points, outward, color) {
  const normal = normalFor(...points.slice(0, 3));
  const reverse = normal.reduce((total, n, i) => total + n * outward[i], 0) < 0;
  const vertices = reverse ? points.toReversed() : points;
  if (vertices.length === 4) quad(out, slot, vertices, normalFor(...vertices.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      vertices,
      normalFor(...vertices),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
}

function opera(out, detail) {
  prism(
    out,
    'limestone',
    edge.map((point) => {
      const [x, , z] = low(point);
      return [x, z];
    }),
    0,
    1.55,
    stone,
  );
  for (let i = 0; i < edge.length; i++) {
    const a = edge[i];
    const b = edge[(i + 1) % edge.length];
    const c = overhang(a);
    const d = overhang(b);
    const p = low(a);
    const q = low(b);
    const r = high(a);
    const s = high(b);
    const outward = [a[0] + b[0], 0, a[1] + b[1]];
    const bow = i > 3 && i < 10;
    panel(out, bow ? 'glass' : 'plaster', [p, q, s, r], outward, bow ? glass : plaster);
    panel(out, 'canopy', [c, d, [0, 24.2, 2]], [0, 1, 0], warm);
    panel(out, 'canopy', [c, r, s, d], [0, -1, 0], stone);
    if (detail && bow) {
      const divisions = detail > 1 ? 9 : 3;
      for (let j = 0; j < divisions; j++) {
        const t = j / divisions;
        tube(out, 'frame', blend(p, q, t), blend(r, s, t), 0.13, bronze, 4);
      }
      for (const band of [0.28, 0.56, 0.81])
        tube(out, 'frame', blend(p, r, band), blend(q, s, band), 0.115, bronze, 4);
    }
    if (detail && !bow) {
      const offset = (v) => [v[0] + outward[0] * 0.0009, v[1], v[2] + outward[2] * 0.0009];
      for (const y of [0.37, 0.58]) {
        panel(
          out,
          'glass',
          [
            offset(blend(p, r, y)),
            offset(blend(q, s, y)),
            offset(blend(q, s, y + 0.055)),
            offset(blend(p, r, y + 0.055)),
          ],
          outward,
          ribbon,
        );
      }
    }
  }
  box(out, 'plaster', [-13, 10.6, -50], [12, 13.5, -29.3], stone);
  box(out, 'canopy', [-14.5, 13.45, -50.8], [14, 14, -27.6], warm);
}

export const buildSkyline = (out) => opera(out, 0);
export const buildDistrict = (out) => opera(out, 1);
export const buildMaster = (out) => opera(out, 2);
