import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.91, metallic: 0 },
  cornice: { graph: 'stone_limestone', slot: 'trim', roughness: 0.85, metallic: 0 },
  roof: { graph: 'tile_flat', slot: 'roof', roughness: 0.87, metallic: 0 },
  windows: {
    localRef: 'palette:#ffffff',
    name: 'historic recessed windowpanes',
    slot: 'window',
    roughness: 0.33,
    metallic: 0.15,
  },
};
const chalk = [0.81, 0.79, 0.72],
  light = [0.88, 0.84, 0.75],
  grey = [0.55, 0.55, 0.51],
  stone = [0.67, 0.66, 0.6];
const dark = [0.063, 0.071, 0.063],
  bronze = [0.437, 0.386, 0.26],
  roof = [0.39, 0.39, 0.36];

// Way 289694858, inset from the contiguous shop row by about half a meter.
const outline = [
  [-11.97, -15.72],
  [18.78, -16.31],
  [15.11, 8.11],
  [13.68, 11.79],
  [11.24, 14.32],
  [7.77, 16.03],
  [-11.97, 19.92],
];

// The upper pediment and balcony follow the rounded northeast corner.
function cornerFrame(out) {
  const c = Math.cos(0.8),
    s = Math.sin(0.8);
  const point = ([x, y, z]) => [
    12.48 + c * (x - 2.1) * 0.61 + s * (z - 15.91),
    y,
    13.12 - s * (x - 2.1) * 0.61 + c * (z - 15.91),
  ];
  const normal = ([x, y, z]) => [c * x + s * z, y, c * z - s * x];
  const map = (method) => (slot, ref, pts, n, uv, tint) =>
    out[method](slot, ref, pts.map(point), normal(n), uv, tint);
  return { addQuad: map('addQuad'), addTriangle: map('addTriangle') };
}

function emit(out, slot, p, n, color) {
  const normal = normalFor(...p.slice(0, 3));
  const order = normal.reduce((s, v, i) => s + v * n[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}

function bay(out, at, t, y0, y1, width, arch, detail, n) {
  const wing = (x, y, d) => at(t + x, y, d);
  const fitting = arch ? y1 - 0.58 : y1;
  emit(
    out,
    'windows',
    [
      wing(-width, y0, 0.047),
      wing(width, y0, 0.047),
      wing(width, fitting, 0.047),
      wing(-width, fitting, 0.047),
    ],
    n,
    dark,
  );
  if (arch) {
    const steps = detail > 1 ? 7 : 4;
    const point = (i, inset) => {
      const theta = (Math.PI * i) / steps;
      return wing(
        (width + inset) * Math.cos(theta),
        fitting + (0.58 + inset) * Math.sin(theta),
        0.052 + inset * 0.2,
      );
    };
    for (let i = 0; i < steps; i++) {
      const tri = [wing(0, fitting, 0.052), point(i, 0), point(i + 1, 0)];
      const normal = normalFor(...tri);
      const ordered = normal.reduce((s, v, k) => s + v * n[k], 0) > 0 ? tri : tri.toReversed();
      out.addTriangle(
        'windows',
        'palette:#ffffff',
        ordered,
        n,
        [
          [0.5, 0],
          [0, 1],
          [1, 1],
        ],
        dark,
      );
      if (detail > 1)
        emit(
          out,
          'cornice',
          [point(i, 0), point(i, 0.12), point(i + 1, 0.12), point(i + 1, 0)],
          n,
          light,
        );
    }
  }
  if (detail) {
    emit(
      out,
      'cornice',
      [
        wing(-0.042, y0, 0.067),
        wing(0.042, y0, 0.067),
        wing(0.042, fitting, 0.067),
        wing(-0.042, fitting, 0.067),
      ],
      n,
      chalk,
    );
  }
}

function store(out, detail) {
  const plan = outline;
  const grow = (gain) => plan.map(([x, z]) => [x * gain, z * gain]);
  prism(out, 'base', grow(1.011), 0, 0.83, grey);
  prism(out, 'wall', plan, 0.83, 24.01, chalk);
  for (const y of [5.69, 11.36, 17.51, 23.7]) {
    prism(out, 'cornice', grow(y > 20 ? 1.016 : 1.014), y, y + (y > 20 ? 0.78 : 0.22), light);
  }
  prism(out, 'roof', grow(0.931), 24.43, 24.92, roof);
  for (let side = 0; side < plan.length; side++) {
    const [x, z] = plan[side],
      [b, c] = plan[(side + 1) % plan.length];
    const length = Math.hypot(b - x, c - z),
      ux = (b - x) / length,
      uz = (c - z) / length,
      n = [uz, 0, -ux];
    const at = (t, y, o) => [x + ux * t + n[0] * o, y, z + uz * t + n[2] * o];
    const subdivisions = Math.max(1, Math.round(length / (detail > 1 ? 3.22 : detail ? 4.0 : 6.8)));
    for (let i = 0; i < subdivisions; i++) {
      const t = (length * (i + 0.5)) / subdivisions,
        width = Math.min((length / subdivisions) * 0.32, 0.87);
      const floors = [
        [1.02, 4.51],
        [6.59, 10.61],
        [12.44, 16.77],
        [18.51, 22.75],
      ];
      for (const [index, [y0, y1]] of floors.entries())
        bay(
          out,
          at,
          t,
          y0,
          y1,
          width,
          detail > 0 && (index === 0 || index === floors.length - 1),
          detail,
          n,
        );
      if (detail && side < plan.length - 2) {
        const u = (length * i) / subdivisions + 0.14;
        emit(
          out,
          'cornice',
          [
            at(u - 0.12, 6.13, 0.159),
            at(u + 0.12, 6.13, 0.159),
            at(u + 0.12, 22.96, 0.159),
            at(u - 0.12, 22.96, 0.159),
          ],
          n,
          stone,
        );
      }
    }
  }
  pediment(cornerFrame(out), detail);
}

function pediment(out, detail) {
  const faceZ = 16.15;
  if (detail) {
    for (const x of [-4.51, 8.72])
      box(out, 'cornice', [x - 0.29, 5.61, 15.07], [x + 0.29, 25.98, 16.18], stone);
    box(out, 'cornice', [-4.92, 17.12, 15.11], [9.13, 17.55, 17.18], light);
    box(out, 'cornice', [-4.83, 18.22, 16.87], [9.04, 18.35, 17.16], light);
    for (let i = 0; i <= 20; i++) {
      const x = -4.73 + i * 0.679;
      box(out, 'wall', [x - 0.084, 17.53, 16.92], [x + 0.084, 18.25, 17.09], light);
    }
  }
  box(out, 'wall', [-5.35, 23.61, 11.93], [9.55, 26.16, faceZ], chalk);
  box(out, 'cornice', [-5.53, 25.93, 11.77], [9.73, 26.38, faceZ + 0.12], light);
  bay(out, (x, y, o) => [x, y, o + faceZ], 2.1, 24.56, 25.94, 1.8, true, detail, [0, 0, 1]);
  const vertices = [
    [-5.5, 26.31, faceZ + 0.09],
    [9.7, 26.31, faceZ + 0.09],
    [2.1, 29.12, faceZ + 0.09],
  ];
  out.addTriangle(
    'wall',
    'palette:#ffffff',
    vertices,
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    chalk,
  );
  const rear = vertices.map(([x, y]) => [x, y, 11.77]);
  out.addTriangle(
    'wall',
    'palette:#ffffff',
    rear.toReversed(),
    [0, 0, -1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    chalk,
  );
  emit(out, 'roof', [vertices[0], vertices[2], rear[2], rear[0]], [0, 1, 0], roof);
  emit(out, 'roof', [vertices[2], vertices[1], rear[1], rear[2]], [0, 1, 0], roof);
  const plateN = [0, 0, 1];
  emit(
    out,
    'windows',
    [
      [0.99, 26.44, faceZ + 0.11],
      [3.25, 26.44, faceZ + 0.11],
      [3.25, 27.58, faceZ + 0.11],
      [0.99, 27.58, faceZ + 0.11],
    ],
    plateN,
    bronze,
  );
}

export const buildSkyline = outward((out) => store(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => store(out, 2), { maxTriangles: 4000 });
export const buildMaster = outward((out) => store(out, 2), { maxTriangles: 16000 });
