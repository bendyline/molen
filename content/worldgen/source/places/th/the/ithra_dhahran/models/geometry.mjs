import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  steel: { graph: 'metal_stainless_beadblasted', slot: 'wall', roughness: 0.64, metallic: 0.29 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.2 },
  stone: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glaze: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.46,
    metallic: 0.18,
    name: 'Blue gray glazed skin',
  },
};

const pebbles = [
  {
    center: [-30, -7],
    tone: [0.66, 0.68, 0.67],
    rings: [
      [1, 0, 0, 11, 10, 0.21],
      [9, -2, -0.8, 13.8, 12.5, 0.16],
      [27, -5, -2, 16.5, 16, 0.08],
      [54, -4, -3.5, 17.6, 16.5, -0.04],
      [76, 0.2, -5.5, 17.5, 15.8, -0.12],
      [94, 7, -6.5, 14.7, 12.5, -0.19],
      [105, 12, -7.8, 8.2, 7.7, -0.25],
      [109, 16, -8.25, 2.2, 3.3, -0.25],
    ],
    tip: [16.8, 110, -8.5],
  },
  {
    center: [-53, 18],
    tone: [0.59, 0.62, 0.63],
    rings: [
      [0.55, 0.2, 0, 14.6, 10, 0.43],
      [4.6, -3.4, 0.9, 19.4, 15, 0.39],
      [12, -5.1, 1, 22, 17.6, 0.34],
      [20, -2, 0.7, 20, 16.1, 0.26],
      [26, 3, -1.5, 13.2, 11.2, 0.23],
      [29, 7.1, -3.3, 6.2, 5.8, 0.23],
    ],
    tip: [8, 29.7, -5.3],
  },
  {
    center: [31, 10],
    tone: [0.67, 0.69, 0.68],
    rings: [
      [0.7, 3.9, 0.7, 20, 14.2, -0.37],
      [5.3, 3.1, 1.1, 29.3, 18.3, -0.31],
      [12.7, 2.1, 1.6, 32, 20.4, -0.25],
      [21.6, 0, 1, 29.8, 18.7, -0.22],
      [28.9, -4.1, -1, 24.8, 17.5, -0.17],
      [34.6, -9.2, -2.7, 15.7, 12.8, -0.16],
      [37.5, -14, -3.2, 7.8, 7.5, -0.15],
    ],
    tip: [-16.8, 38.8, -3.4],
    glassBand: [1, 4, 0.15, 0.51],
  },
  {
    center: [15, -29],
    tone: [0.63, 0.65, 0.65],
    rings: [
      [0.8, 0, 0, 16.7, 10, 0.14],
      [6.6, 1.1, -2.4, 27.1, 16.8, 0.15],
      [14.3, 0.7, -1.6, 32, 21.5, 0.21],
      [24.1, -1.5, -0.2, 30.2, 20.9, 0.23],
      [31.1, -6, 2.9, 23.1, 15, 0.26],
      [35, -10, 5.8, 9.2, 7.3, 0.27],
    ],
    tip: [-11.8, 36.5, 6.3],
  },
  {
    center: [-11, 5.4],
    tone: [0.7, 0.71, 0.69],
    rings: [
      [25, 7, 2.4, 4.3, 3.5, -0.27],
      [29, 6.3, 1.8, 9.5, 8.2, -0.25],
      [37.3, 3.8, 1.2, 15.3, 11.5, -0.24],
      [46, -1.5, -1, 13.8, 10.6, -0.31],
      [53.2, -4.3, -2.5, 10.2, 7.9, -0.33],
      [57.9, -7.8, -4.3, 5.8, 4.1, -0.33],
    ],
    tip: [-9.8, 59, -5.3],
  },
];

function shapePoint([cx, cz], [y, x, z, rx, rz, rotation], i, count) {
  const angle = (Math.PI * 2 * i) / count;
  const variation = 1 + 0.073 * Math.cos(3 * angle + 0.45) + 0.036 * Math.sin(2 * angle);
  const u = rx * Math.cos(angle) * variation;
  const v = rz * Math.sin(angle) * variation;
  const c = Math.cos(rotation);
  const s = Math.sin(rotation);
  return [cx + x + c * u + s * v, y, cz + z + c * v - s * u];
}

function triangle(out, material, points, uv, tint) {
  out.addTriangle(material, 'palette:#ffffff', points, normalFor(...points), uv, tint);
}

function pebble(out, design, detail) {
  const count = [10, 18, 30][detail];
  const { center, rings, tip, tone, glassBand } = design;
  const p = (j, i) => shapePoint(center, rings[j], i, count);
  const tint = (i) => tone.map((c) => c * (0.92 + 0.07 * Math.cos((i * Math.PI * 2) / count)));
  const a = [center[0] + tip[0], tip[1], center[1] + tip[2]];
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < rings.length - 1; j++) {
      const vertices = [p(j, i), p(j + 1, i), p(j + 1, i + 1), p(j, i + 1)];
      const glass =
        glassBand &&
        j >= glassBand[0] &&
        j < glassBand[1] &&
        (i + 0.5) / count >= glassBand[2] &&
        (i + 0.5) / count <= glassBand[3];
      const material = glass ? 'glaze' : 'steel';
      const color = glass ? [0.3, 0.39, 0.42] : tint(i);
      const u0 = i * 1.35;
      const u1 = (i + 1) * 1.35;
      const v0 = rings[j][0] / 7;
      const v1 = rings[j + 1][0] / 7;
      triangle(
        out,
        material,
        vertices.slice(0, 3),
        [
          [u0, v0],
          [u0, v1],
          [u1, v1],
        ],
        color,
      );
      triangle(
        out,
        material,
        [vertices[0], vertices[2], vertices[3]],
        [
          [u0, v0],
          [u1, v1],
          [u1, v0],
        ],
        color,
      );
      if (detail === 2 && glass) {
        const depth = 0.052;
        const n = normalFor(...vertices.slice(0, 3));
        const mix = (a, b, f) => a.map((v, k) => v + (b[k] - v) * f + n[k] * depth);
        const bar = [
          mix(vertices[0], vertices[3], 0.02),
          mix(vertices[1], vertices[2], 0.02),
          mix(vertices[1], vertices[2], 0.08),
          mix(vertices[0], vertices[3], 0.08),
        ];
        quad(out, 'frame', bar, normalFor(...bar.slice(0, 3)), [0.45, 0.48, 0.48]);
      }
    }
    const last = rings.length - 1;
    triangle(
      out,
      'steel',
      [p(last, i), a, p(last, i + 1)],
      [
        [i, 0],
        [i + 0.5, 1],
        [i + 1, 0],
      ],
      tint(i),
    );
    const base = [center[0] + rings[0][1], rings[0][0], center[1] + rings[0][2]];
    triangle(
      out,
      'steel',
      [p(0, i), p(0, i + 1), base],
      [
        [i, 0],
        [i + 1, 0],
        [i + 0.5, 1],
      ],
      tint(i),
    );
  }
}

function plinth(out, detail) {
  const paving = [0.64, 0.58, 0.47];
  const edges = [
    [-76, 25],
    [-47, 43],
    [25, 44],
    [66, 30],
    [73, 5],
    [57, -38],
    [17, -52],
    [-44, -38],
    [-76, -8],
  ];
  const p = ([a, b], y) => [a, y, b];
  const surface = edges.map((e) => p(e, 0.75));
  out.addConvexPolygon(
    'stone',
    'palette:#ffffff',
    surface,
    [0, 1, 0],
    ([x, , z]) => [x / 8, z / 8],
    paving,
  );
  out.addConvexPolygon(
    'stone',
    'palette:#ffffff',
    [...edges].reverse().map((e) => p(e, 0)),
    [0, -1, 0],
    ([x, , z]) => [x / 8, z / 8],
    paving,
  );
  for (let i = 0; i < edges.length; i++) {
    const a = edges[i];
    const b = edges[(i + 1) % edges.length];
    const points = [p(a, 0), p(b, 0), p(b, 0.75), p(a, 0.75)];
    quad(out, 'stone', points, normalFor(...points.slice(0, 3)), paving);
  }
  box(out, 'frame', [-25, 0.72, -7], [27, 7.8, 18.3], [0.35, 0.38, 0.37]);
  box(out, 'glaze', [-20, 1.68, 18.26], [24, 6.62, 18.56], [0.23, 0.32, 0.34]);
  box(out, 'stone', [-32, 0.73, 18], [29, 1.25, 24.6], paving);
  if (detail) {
    const panes = detail === 2 ? 22 : 12;
    for (let i = 0; i <= panes; i++) {
      const x = -20 + (44 * i) / panes;
      box(out, 'frame', [x - 0.07, 1.66, 18.52], [x + 0.07, 6.65, 18.6], [0.37, 0.4, 0.39]);
    }
  }
}

function build(out, detail) {
  plinth(out, detail);
  for (const pebbleSpec of pebbles) pebble(out, pebbleSpec, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
