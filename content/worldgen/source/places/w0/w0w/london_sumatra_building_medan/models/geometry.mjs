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
const dark = [0.185, 0.26, 0.274],
  bronze = [0.437, 0.386, 0.26],
  roof = [0.39, 0.39, 0.36];

function outline(steps) {
  const plan = [
    [-21, -17],
    [22, -17],
  ];
  for (let i = 0; i <= steps; i++) {
    const a = (i * Math.PI) / (2 * steps);
    plan.push([11.5 + 10.5 * Math.cos(a), 5.5 + 10.5 * Math.sin(a)]);
  }
  return [...plan, [-21, 16]];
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
  const plan = outline(detail > 1 ? 14 : detail ? 9 : 6);
  const grow = (gain) => plan.map(([x, z]) => [x * gain, z * gain]);
  prism(out, 'base', grow(1.026), 0, 0.83, grey);
  prism(out, 'wall', plan, 0.83, 24.01, chalk);
  for (const y of [5.69, 10.27, 14.55, 19.06, 23.7]) {
    prism(out, 'cornice', grow(y > 20 ? 1.04 : 1.014), y, y + (y > 20 ? 0.78 : 0.22), light);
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
    const subdivisions = Math.max(1, Math.round(length / (detail > 1 ? 3.22 : detail ? 4.9 : 6.8)));
    for (let i = 0; i < subdivisions; i++) {
      const t = (length * (i + 0.5)) / subdivisions,
        width = Math.min((length / subdivisions) * 0.32, 0.87);
      const floors = detail
        ? [
            [1.02, 4.55],
            [6.7, 9.68],
            [11.08, 13.99],
            [15.43, 18.43],
            [19.83, 22.77],
          ]
        : [
            [1.62, 4.43],
            [8.1, 10.0],
            [16, 18.4],
            [20.05, 22.62],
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
  const faceZ = 15.91;
  box(out, 'wall', [-5.35, 23.61, 11.93], [9.55, 26.16, faceZ], chalk);
  box(out, 'cornice', [-5.53, 25.93, 11.77], [9.73, 26.38, faceZ + 0.12], light);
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

export const buildSkyline = (out) => store(out, 0);
export const buildDistrict = (out) => store(out, 1);
export const buildMaster = (out) => store(out, 2);
