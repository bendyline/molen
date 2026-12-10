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
  canopy: { graph: 'metal_stainless', slot: 'roof', metallic: 0.35, roughness: 0.54 },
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
// Simplified roof control from the named Protomaps/OSM outline in the local site frame.
// Heights follow the photographed rise from the broad stern to the narrower glazed bow.
const edge = [
  [-29.8, -59.1, 15.4],
  [-12.8, -63.5, 15.1],
  [13.3, -64.7, 14.7],
  [30.4, -61.8, 15.2],
  [37.4, -33.5, 16.7],
  [38, -11.3, 19.6],
  [36, 11, 24.2],
  [30.5, 33, 28.1],
  [21.2, 56.6, 31.9],
  [15.7, 62.6, 33.4],
  [8.6, 64.9, 34.2],
  [1.3, 62.8, 33.6],
  [-8.5, 53.4, 30.9],
  [-20.4, 36.9, 27.2],
  [-29.8, 19, 24.3],
  [-35.9, 1.5, 22.0],
  [-38.2, -23.7, 19.5],
  [-36.5, -40.8, 17.4],
];
const low = ([x, z]) => [x * 0.91, 1.55, z * 0.94];
const high = ([x, z, h]) => [x * 0.97, h, z * 0.98];
const overhang = ([x, z, h]) => [x, h + 0.28, z];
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
    // Carry the plinth down to the rendered waterfront grade while keeping its visible rim.
    -4.5,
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
    const bow = a[1] >= 10 && b[1] >= 10;
    if (bow || !detail) {
      panel(out, bow ? 'glass' : 'plaster', [p, q, s, r], outward, bow ? glass : plaster);
    } else {
      // Split the wall around its ribbon windows so nearby views never blend overlapping faces.
      const bands = [
        [0, 0.37, 'plaster', plaster],
        [0.37, 0.425, 'glass', ribbon],
        [0.425, 0.58, 'plaster', plaster],
        [0.58, 0.635, 'glass', ribbon],
        [0.635, 1, 'plaster', plaster],
      ];
      for (const [base, top, slot, color] of bands) {
        panel(out, slot, [blend(p, r, base), blend(q, s, base), blend(q, s, top), blend(p, r, top)], outward, color);
      }
    }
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
  }
  box(out, 'plaster', [-19, 10.6, -60], [20, 13.5, -33], stone);
  box(out, 'canopy', [-20, 13.45, -60.8], [21, 14, -31.5], warm);
}

export const buildSkyline = (out) => opera(out, 0);
export const buildDistrict = (out) => opera(out, 1);
export const buildMaster = (out) => opera(out, 2);
